/**
 * ECOPIURA - Servidor Principal de Producción y Seguridad
 * Integra:
 *  - Servidor HTTP nativo de Node.js (cero dependencias externas)
 *  - Content Security Policy (CSP) Estricta y cabeceras OWASP
 *  - Autenticación con Cookies HttpOnly + RBAC (Roles: ADMIN, FISCALIZADOR, CIUDADANO)
 *  - Endpoints REST para áreas degradadas OEFA, reportes ciudadanos y auditoría
 *  - Servidor de archivos estáticos para la aplicación web
 */

import "dotenv/config";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { applySecurityHeaders, CSP_DIRECTIVES } from "./securityHeaders.js";
import {
  ROLES,
  PERMISOS_POR_ROL,
  USUARIOS,
  authenticate,
  getUserFromRequest,
  getAllRegisteredUsers,
  createSessionToken,
  verifySessionToken,
  createOtpChallenge,
  verifyOtpChallenge,
  regenerateOtpChallenge,
  deleteOtpChallenge,
  buildAuthCookie,
  buildLogoutCookie,
  setUserLookup
} from "./auth.js";
import { sendOtpEmail, verifyEmailExistence, getMailerStatus } from "./mailer.js";
import {
  initStore,
  getAreas,
  addArea,
  deleteArea,
  getReportes,
  addReporte,
  updateReporteEstado,
  aprobarReporteYCrearBotadero,
  deleteReporte,
  getFiscalizadoresRaw,
  getFiscalizadores,
  prepareFiscalizadorRegistration,
  commitFiscalizadorRegistration,
  prepareCiudadanoRegistration,
  commitCiudadanoRegistration,
  addCiudadano,
  updateFiscalizadorEstado,
  deleteFiscalizador,
  setNotificationListener,
  isNotificationVisibleToUser,
  formatNotificationForUser,
  getNotificationsForUser,
  markNotificationRead,
  markAllNotificationsRead,
  getAuditLogs,
  logAudit,
  getDbStatus
} from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.resolve(PROJECT_ROOT, "dist");

const PORT = parseInt(process.env.PORT || "3000", 10);
const HOST = process.env.HOST || "0.0.0.0";
// Dirección configurada para el Administrador y recepción de códigos OTP 2FA vía Resend
const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || "luisaravenna06@gmail.com").trim().toLowerCase();

// Mapa de tipos MIME
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf"
};

/**
 * Envía una respuesta JSON con cabeceras de seguridad
 */
function sendJson(res, statusCode, data, additionalHeaders = {}) {
  applySecurityHeaders(res, true);
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  for (const [key, value] of Object.entries(additionalHeaders)) {
    res.setHeader(key, value);
  }
  res.end(JSON.stringify(data));
}

/**
 * Lee y analiza el cuerpo JSON de la petición con límite de tamaño (Anti-DoS)
 */
function parseJsonBody(req, maxBytes = 1048576) {
  return new Promise((resolve, reject) => {
    let body = "";
    let received = 0;

    req.on("data", chunk => {
      received += chunk.length;
      if (received > maxBytes) {
        reject(new Error("Cuerpo de petición excede el tamaño máximo permitido (1MB)"));
        req.destroy();
        return;
      }
      body += chunk;
    });

    req.on("end", () => {
      if (!body.trim()) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(body);
        resolve(parsed);
      } catch (err) {
        reject(new Error("Formato JSON inválido"));
      }
    });

    req.on("error", err => reject(err));
  });
}

/**
 * Extrae la IP del cliente
 */
function getClientIp(req) {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "127.0.0.1"
  );
}

/**
 * Servidor de archivos estáticos con CSP y seguridad
 */
function serveStaticFile(req, res, pathname) {
  applySecurityHeaders(res, false);

  // Prevenir Directory Traversal explícito
  if (pathname.includes("..")) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("404 Recurso no encontrado (Ruta no permitida)");
    return;
  }

  // Normalizar ruta para servir archivos estáticos
  let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, "");
  if (safePath === "/" || safePath === "\\") safePath = "/index.html";

  // 1. Intentar servir desde dist/ (build optimizado para producción)
  let filePath = path.join(DIST_DIR, safePath);
  let exists = fs.existsSync(filePath) && fs.statSync(filePath).isFile();

  // 2. Si no existe en dist/, buscar en la raíz del proyecto
  if (!exists) {
    filePath = path.join(PROJECT_ROOT, safePath);
    exists = fs.existsSync(filePath) && fs.statSync(filePath).isFile();
  }

  // 3. Fallback a index.html para Single Page Application si la ruta no tiene extensión
  if (!exists && !path.extname(safePath)) {
    const distIndex = path.join(DIST_DIR, "index.html");
    const rootIndex = path.join(PROJECT_ROOT, "index.html");
    if (fs.existsSync(distIndex)) {
      filePath = distIndex;
      exists = true;
    } else if (fs.existsSync(rootIndex)) {
      filePath = rootIndex;
      exists = true;
    }
  }

  if (!exists) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("404 Recurso no encontrado");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  res.statusCode = 200;
  res.setHeader("Content-Type", contentType);

  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    res.statusCode = 500;
    res.end("Error al leer el archivo");
  });
  stream.pipe(res);
}

// Inicializar base de datos y vincular lookup de usuarios dinámicos + SSE
await initStore();
setUserLookup(getFiscalizadoresRaw);

const sseClients = new Set();

setNotificationListener((notif) => {
  for (const client of sseClients) {
    try {
      if (isNotificationVisibleToUser(notif, client.user)) {
        const formatted = formatNotificationForUser(notif, client.user);
        client.res.write(`event: notification\ndata: ${JSON.stringify(formatted)}\n\n`);
      }
    } catch {
      sseClients.delete(client);
    }
  }
});

// Crear servidor HTTP
const server = http.createServer(async (req, res) => {
  const ip = getClientIp(req);
  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  // Logging de depuración para endpoints API
  if (pathname.startsWith("/api/")) {
    console.log(`[API] ${method} ${pathname} desde ${ip}`);
  }

  // Protección Global contra Directory Traversal (Semana 14 UTP)
  if (req.url.includes("..") || req.url.toLowerCase().includes("%2e%2e")) {
    applySecurityHeaders(res, false);
    res.statusCode = 403;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("403 Prohibido: Intento de Directory Traversal neutralizado");
    return;
  }

  try {
    // =========================================================================
    // ENDPOINTS DE API
    // =========================================================================

    // 1. Healthcheck y Verificación de Cabeceras
    if (pathname === "/api/health" && method === "GET") {
      const mailerStatus = getMailerStatus();
      const dbStatus = getDbStatus();
      return sendJson(res, 200, {
        status: "ok",
        app: "ECOPIURA Server",
        version: "2.0.0-security",
        cspStrict: true,
        database: dbStatus.engine,
        mailer: mailerStatus.provider,
        timestamp: new Date().toISOString()
      });
    }

    // 2. Información de cuentas del sistema (sin exponer contraseñas ni códigos)
    if (pathname === "/api/auth/demo-accounts" && method === "GET") {
      const demoList = USUARIOS.map(u => ({
        email: u.email,
        nombre: u.nombre,
        cargo: u.cargo,
        rol: u.rol
      }));
      return sendJson(res, 200, {
        demoAccounts: demoList
      });
    }

    // 3. Login de Usuario con Protección contra Fuerza Bruta y 2FA OTP para ADMIN (POST /api/auth/login)
    if (pathname === "/api/auth/login" && method === "POST") {
      const body = await parseJsonBody(req);
      const { email, password } = body;

      const authResult = authenticate(email, password, ip);
      if (!authResult.ok) {
        logAudit(
          authResult.status === 429 ? "BLOQUEO_FUERZA_BRUTA" : "LOGIN_FALLIDO",
          null,
          `Fallo de autenticación para ${email}: ${authResult.error}`,
          ip
        );
        return sendJson(res, authResult.status || 401, {
          ok: false,
          blocked: Boolean(authResult.blocked),
          error: authResult.error || "Credenciales inválidas. Verifica tu correo y contraseña."
        });
      }

      // 2FA obligatorio por código OTP para rol ADMIN (enviado directamente al correo del Administrador)
      if (authResult.requiresOtp) {
        const adminRecipientEmail = authResult.user.email;
        const challenge = createOtpChallenge({
          purpose: "ADMIN_2FA",
          email: adminRecipientEmail,
          payload: {
            userId: authResult.user.id,
            nombre: authResult.user.nombre,
            otpRecipientEmail: adminRecipientEmail
          }
        });
        try {
          const mailRes = await sendOtpEmail({
            to: adminRecipientEmail,
            otp: challenge.otp,
            purpose: "ADMIN_2FA",
            recipientName: authResult.user.nombre
          });
          logAudit("ADMIN_2FA_OTP_ENVIADO", authResult.user, `Código OTP 2FA enviado por correo a ${mailRes.maskedEmail}`, ip);

          return sendJson(res, 200, {
            ok: true,
            requiresOtp: true,
            challengeId: challenge.challengeId,
            maskedEmail: mailRes.maskedEmail,
            expiresInSeconds: challenge.expiresInSeconds,
            deliveryMode: mailRes.deliveryMode
          });
        } catch (mailErr) {
          deleteOtpChallenge(challenge.challengeId);
          const safeMsg = String(mailErr.message || "Error al enviar el código de verificación 2FA.");
          logAudit("ADMIN_2FA_OTP_ERROR", authResult.user, `Fallo enviando OTP 2FA: ${safeMsg}`, ip);
          return sendJson(res, 502, {
            ok: false,
            error: safeMsg
          });
        }
      }

      logAudit("LOGIN_EXITOSO", authResult.user, `Inicio de sesión exitoso como ${authResult.user.rol}`, ip);

      return sendJson(
        res,
        200,
        {
          ok: true,
          requiresOtp: false,
          user: authResult.user,
          token: authResult.token
        },
        {
          "Set-Cookie": buildAuthCookie(authResult.token)
        }
      );
    }

    // 3b. Verificación OTP 2FA para acceso ADMIN (POST /api/auth/verify-login-otp)
    if (pathname === "/api/auth/verify-login-otp" && method === "POST") {
      const body = await parseJsonBody(req);
      const { challengeId, otp } = body;

      const check = verifyOtpChallenge(challengeId, otp, "ADMIN_2FA");
      if (!check.ok) {
        logAudit("ADMIN_2FA_FALLIDO", null, `Fallo de verificación OTP 2FA: ${check.error}`, ip);
        return sendJson(res, check.status || 401, {
          ok: false,
          expired: Boolean(check.expired),
          locked: Boolean(check.locked),
          error: check.error
        });
      }

      const allUsers = getAllRegisteredUsers();
      const userRecord = allUsers.find(
        u => u.id === check.challenge.payload.userId || u.email.toLowerCase() === check.challenge.email
      );
      if (!userRecord || userRecord.rol !== ROLES.ADMIN) {
        return sendJson(res, 403, { ok: false, error: "Cuenta de administrador no válida." });
      }

      const token = createSessionToken(userRecord);
      const safeUser = {
        id: userRecord.id,
        email: userRecord.email,
        nombre: userRecord.nombre,
        especialidad: userRecord.especialidad || null,
        cargo: userRecord.cargo,
        rol: userRecord.rol,
        zonaAsignada: userRecord.zonaAsignada || null,
        permisos: PERMISOS_POR_ROL[userRecord.rol] || []
      };

      logAudit("LOGIN_EXITOSO_2FA", safeUser, `Acceso ADMIN autorizado tras verificación 2FA OTP`, ip);

      return sendJson(
        res,
        200,
        {
          ok: true,
          user: safeUser,
          token
        },
        {
          "Set-Cookie": buildAuthCookie(token)
        }
      );
    }

    // 3c. Reenviar código OTP (POST /api/auth/resend-otp)
    if (pathname === "/api/auth/resend-otp" && method === "POST") {
      const body = await parseJsonBody(req);
      const { challengeId } = body;
      const regenerated = regenerateOtpChallenge(challengeId);
      if (!regenerated) {
        return sendJson(res, 404, {
          ok: false,
          error: "La solicitud de verificación expiró. Inicia el proceso nuevamente."
        });
      }

      const isAdminOtp = regenerated.purpose === "ADMIN_2FA";
      const recipientEmail = isAdminOtp
        ? (regenerated.payload?.otpRecipientEmail || regenerated.email)
        : regenerated.email;

      try {
        const mailRes = await sendOtpEmail({
          to: recipientEmail,
          otp: regenerated.otp,
          purpose: regenerated.purpose,
          recipientName: regenerated.payload?.nombre || ""
        });

        return sendJson(res, 200, {
          ok: true,
          challengeId: regenerated.challengeId,
          maskedEmail: mailRes.maskedEmail,
          expiresInSeconds: regenerated.expiresInSeconds,
          deliveryMode: mailRes.deliveryMode
        });
      } catch (mailErr) {
        const safeMsg = String(mailErr.message || "No se pudo reenviar el código OTP por correo.");
        return sendJson(res, 502, {
          ok: false,
          error: safeMsg
        });
      }
    }

    // 3d. Registro rápido de Ciudadano desde Login (POST /api/auth/register-ciudadano)
    if (pathname === "/api/auth/register-ciudadano" && method === "POST") {
      const body = await parseJsonBody(req);
      try {
        const prepared = prepareCiudadanoRegistration(body);
        const emailCheck = await verifyEmailExistence(prepared.email);
        if (!emailCheck.ok) {
          return sendJson(res, 400, {
            ok: false,
            error: emailCheck.error || "El correo ingresado no existe o no puede recibir mensajes."
          });
        }

        const nuevoCiudadano = commitCiudadanoRegistration(prepared, ip);
        const token = createSessionToken(nuevoCiudadano);
        const safeUser = {
          id: nuevoCiudadano.id,
          email: nuevoCiudadano.email,
          nombre: nuevoCiudadano.nombre,
          cargo: nuevoCiudadano.cargo,
          rol: nuevoCiudadano.rol,
          zonaAsignada: null,
          permisos: PERMISOS_POR_ROL[ROLES.CIUDADANO] || []
        };

        return sendJson(
          res,
          201,
          {
            ok: true,
            mensaje: "Cuenta ciudadana creada exitosamente",
            user: safeUser,
            token
          },
          {
            "Set-Cookie": buildAuthCookie(token)
          }
        );
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 4. Logout de Usuario (POST /api/auth/logout)
    if (pathname === "/api/auth/logout" && method === "POST") {
      const user = getUserFromRequest(req);
      if (user) {
        logAudit("LOGOUT", user, `Cierre de sesión de ${user.email}`, ip);
      }
      return sendJson(
        res,
        200,
        { ok: true, mensaje: "Sesión cerrada correctamente" },
        { "Set-Cookie": buildLogoutCookie() }
      );
    }

    // 5. Perfil de Usuario y Sesión Actual (GET /api/auth/me)
    if (pathname === "/api/auth/me" && method === "GET") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 200, {
          authenticated: false,
          user: null
        });
      }
      return sendJson(res, 200, {
        authenticated: true,
        user
      });
    }

    // 6. Obtener Áreas Degradadas (GET /api/areas) - Público / Todos
    if (pathname === "/api/areas" && method === "GET") {
      const areas = getAreas();
      return sendJson(res, 200, {
        total: areas.length,
        areas
      });
    }

    // 7. Crear Nueva Área Degradada / Ingesta (POST /api/areas) - Requiere FISCALIZADOR o ADMIN
    if (pathname === "/api/areas" && method === "POST") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para registrar áreas degradadas."
        });
      }

      if (user.rol !== ROLES.ADMIN && user.rol !== ROLES.FISCALIZADOR) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Se requiere rol de FISCALIZADOR o ADMINISTRADOR para realizar ingesta de áreas."
        });
      }

      const body = await parseJsonBody(req);
      try {
        const nuevaArea = addArea(body, user, ip);
        return sendJson(res, 201, {
          ok: true,
          mensaje: "Área degradada registrada y auditada correctamente en el servidor",
          area: nuevaArea
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 7b. Eliminar Área Degradada (DELETE /api/areas/:id) - Requiere ADMIN
    if (pathname.startsWith("/api/areas/") && method === "DELETE") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para eliminar botaderos."
        });
      }

      if (user.rol !== ROLES.ADMIN) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Solo el rol ADMINISTRADOR puede eliminar botaderos del sistema."
        });
      }

      const id = decodeURIComponent(pathname.replace("/api/areas/", ""));
      try {
        const resultado = deleteArea(id, user, ip);
        return sendJson(res, 200, {
          ok: true,
          mensaje: `Botadero ${id} eliminado satisfactoriamente`,
          detalles: resultado
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 8. Obtener Reportes Ciudadanos (GET /api/reportes) - Filtrado por RBAC
    if (pathname === "/api/reportes" && method === "GET") {
      const user = getUserFromRequest(req);
      let reportes = getReportes();

      if (!user || user.rol === ROLES.CIUDADANO) {
        reportes = reportes.filter(r => {
          const esPropio = user && (
            (r.reportanteId && r.reportanteId === user.id) ||
            (r.reportanteEmail && user.email && r.reportanteEmail.toLowerCase() === user.email.toLowerCase())
          );
          const esValidado = r.estado !== "Pendiente" && r.estado !== "Rechazado";
          return esPropio || esValidado;
        });
      }

      return sendJson(res, 200, {
        total: reportes.length,
        reportes
      });
    }

    // 9. Registrar Reporte Ciudadano (POST /api/reportes) - Ciudadano / Cualquier usuario
    if (pathname === "/api/reportes" && method === "POST") {
      const user = getUserFromRequest(req);
      const body = await parseJsonBody(req);

      try {
        const nuevoReporte = addReporte(body, user, ip);
        return sendJson(res, 201, {
          ok: true,
          mensaje: "Reporte ciudadano recibido, georreferenciado y almacenado de forma segura",
          reporte: nuevoReporte
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 9b. Aprobar Reporte y convertirlo en Botadero Oficial (POST /api/reportes/:id/aprobar) - Requiere FISCALIZADOR o ADMIN
    if (pathname.startsWith("/api/reportes/") && pathname.endsWith("/aprobar") && method === "POST") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para aprobar reportes."
        });
      }

      if (user.rol !== ROLES.ADMIN && user.rol !== ROLES.FISCALIZADOR) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Se requiere rol de FISCALIZADOR o ADMINISTRADOR para aprobar reportes."
        });
      }

      const id = decodeURIComponent(
        pathname.slice("/api/reportes/".length, -"/aprobar".length)
      );

      try {
        const resultado = aprobarReporteYCrearBotadero(id, user, ip);
        return sendJson(res, 200, {
          ok: true,
          mensaje: `Reporte ${id} aprobado y convertido en botadero oficial en el mapa`,
          reporte: resultado.reporte,
          area: resultado.area
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 10. Actualizar Estado de Reporte (PATCH /api/reportes/:id) - Requiere FISCALIZADOR o ADMIN
    if (pathname.startsWith("/api/reportes/") && method === "PATCH") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para moderar reportes."
        });
      }

      if (user.rol !== ROLES.ADMIN && user.rol !== ROLES.FISCALIZADOR) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Se requiere rol de FISCALIZADOR o ADMINISTRADOR para moderar reportes."
        });
      }

      const id = decodeURIComponent(pathname.replace("/api/reportes/", ""));
      const body = await parseJsonBody(req);
      const { estado } = body;

      try {
        const reporteActualizado = updateReporteEstado(id, estado, user, ip);
        return sendJson(res, 200, {
          ok: true,
          mensaje: `Estado de reporte ${id} actualizado a "${estado}"`,
          reporte: reporteActualizado
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 11. Eliminar Reporte (DELETE /api/reportes/:id) - Requiere ADMIN
    if (pathname.startsWith("/api/reportes/") && method === "DELETE") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para eliminar registros."
        });
      }

      if (user.rol !== ROLES.ADMIN) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Solo el rol ADMINISTRADOR puede eliminar reportes del sistema."
        });
      }

      const id = decodeURIComponent(pathname.replace("/api/reportes/", ""));
      try {
        const resultado = deleteReporte(id, user, ip);
        return sendJson(res, 200, {
          ok: true,
          mensaje: `Reporte ${id} eliminado satisfactoriamente`,
          detalles: resultado
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 11b. Gestión de Fiscalizadores (GET /api/fiscalizadores) - Exclusivo ADMIN
    if (pathname === "/api/fiscalizadores" && method === "GET") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para consultar fiscalizadores."
        });
      }
      if (user.rol !== ROLES.ADMIN) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Solo el rol ADMINISTRADOR puede gestionar fiscalizadores."
        });
      }

      const fiscalizadores = getFiscalizadores();
      return sendJson(res, 200, {
        ok: true,
        total: fiscalizadores.length,
        fiscalizadores
      });
    }

    // 11c. Iniciar Registro de Fiscalizador enviando OTP al correo (POST /api/fiscalizadores) - Exclusivo ADMIN
    if (pathname === "/api/fiscalizadores" && method === "POST") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para registrar fiscalizadores."
        });
      }
      if (user.rol !== ROLES.ADMIN) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Solo el rol ADMINISTRADOR puede crear cuentas de fiscalizador."
        });
      }

      const body = await parseJsonBody(req);
      try {
        const prepared = prepareFiscalizadorRegistration(body);
        const emailCheck = await verifyEmailExistence(prepared.email);
        if (!emailCheck.ok) {
          logAudit(
            "FISCALIZADOR_CORREO_INVALIDO",
            user,
            `Registro detenido: correo inválido o inexistente (${prepared.email})`,
            ip
          );
          return sendJson(res, 400, {
            ok: false,
            error: emailCheck.error || "El correo ingresado no existe o no puede recibir mensajes."
          });
        }

        const challenge = createOtpChallenge({
          purpose: "CREATE_FISCALIZADOR",
          email: prepared.email,
          payload: prepared
        });

        try {
          const mailRes = await sendOtpEmail({
            to: prepared.email,
            otp: challenge.otp,
            purpose: "CREATE_FISCALIZADOR",
            recipientName: prepared.nombre
          });
          logAudit(
            "FISCALIZADOR_OTP_ENVIADO",
            user,
            `Código OTP enviado a ${prepared.email} previo a activar cuenta de fiscalizador`,
            ip
          );

          return sendJson(res, 202, {
            ok: true,
            requiresOtp: true,
            challengeId: challenge.challengeId,
            email: prepared.email,
            maskedEmail: mailRes.maskedEmail,
            expiresInSeconds: challenge.expiresInSeconds,
            deliveryMode: mailRes.deliveryMode
          });
        } catch (mailErr) {
          deleteOtpChallenge(challenge.challengeId);
          logAudit(
            "FISCALIZADOR_OTP_ERROR",
            user,
            `Error enviando OTP a ${prepared.email}: ${mailErr.message}`,
            ip
          );
          const isRecipientError = String(mailErr.message || "").includes("no existe");
          return sendJson(res, isRecipientError ? 400 : 502, {
            ok: false,
            error: mailErr.message || "No se pudo enviar el código OTP al correo ingresado."
          });
        }
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 11c-2. Confirmar OTP para activar y guardar Fiscalizador (POST /api/fiscalizadores/confirmar-otp) - Exclusivo ADMIN
    if (pathname === "/api/fiscalizadores/confirmar-otp" && method === "POST") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para confirmar el registro."
        });
      }
      if (user.rol !== ROLES.ADMIN) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Solo el rol ADMINISTRADOR puede activar cuentas de fiscalizador."
        });
      }

      const body = await parseJsonBody(req);
      const { challengeId, otp } = body;
      const check = verifyOtpChallenge(challengeId, otp, "CREATE_FISCALIZADOR");
      if (!check.ok) {
        return sendJson(res, check.status || 400, {
          ok: false,
          expired: Boolean(check.expired),
          locked: Boolean(check.locked),
          error: check.error
        });
      }

      try {
        const fiscalizador = commitFiscalizadorRegistration(check.challenge.payload, user, ip);
        return sendJson(res, 201, {
          ok: true,
          mensaje: "Cuenta de fiscalizador verificada por OTP y activada correctamente",
          fiscalizador
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 11d. Cambiar Estado de Fiscalizador (PATCH /api/fiscalizadores/:id/estado) - Exclusivo ADMIN
    if (pathname.startsWith("/api/fiscalizadores/") && pathname.endsWith("/estado") && method === "PATCH") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para modificar estados de fiscalizadores."
        });
      }
      if (user.rol !== ROLES.ADMIN) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Solo el rol ADMINISTRADOR puede suspender o activar fiscalizadores."
        });
      }

      const id = decodeURIComponent(
        pathname.slice("/api/fiscalizadores/".length, -"/estado".length)
      );
      const body = await parseJsonBody(req);
      try {
        const fiscalizador = updateFiscalizadorEstado(id, body.estado, user, ip);
        return sendJson(res, 200, {
          ok: true,
          mensaje: `Estado actualizado a ${fiscalizador.estado}`,
          fiscalizador
        });
      } catch (err) {
        return sendJson(res, 400, {
          ok: false,
          error: err.message
        });
      }
    }

    // 11e. Eliminar Fiscalizador (DELETE /api/fiscalizadores/:id o /api/admin/fiscalizadores/:id) - Exclusivo ADMIN
    if (
      (pathname.startsWith("/api/fiscalizadores/") || pathname.startsWith("/api/admin/fiscalizadores/")) &&
      method === "DELETE"
    ) {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, {
          ok: false,
          error: "Debes iniciar sesión para eliminar fiscalizadores."
        });
      }
      if (user.rol !== ROLES.ADMIN) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: Solo el rol ADMINISTRADOR puede eliminar fiscalizadores."
        });
      }

      const prefix = pathname.startsWith("/api/admin/fiscalizadores/")
        ? "/api/admin/fiscalizadores/"
        : "/api/fiscalizadores/";
      const idOrEmail = decodeURIComponent(pathname.slice(prefix.length));
      try {
        const resultado = deleteFiscalizador(idOrEmail, user, ip);
        return sendJson(res, 200, {
          ok: true,
          mensaje: `Fiscalizador eliminado satisfactoriamente`,
          ...resultado
        });
      } catch (err) {
        const isProtected = String(err.message || "").includes("Administrador");
        return sendJson(res, isProtected ? 403 : 404, {
          ok: false,
          error: err.message
        });
      }
    }

    // 12. Bitácora de Auditoría (GET /api/audit-logs) - Requiere ADMIN
    if (pathname === "/api/audit-logs" && method === "GET") {
      const user = getUserFromRequest(req);
      if (!user || user.rol !== ROLES.ADMIN) {
        return sendJson(res, 403, {
          ok: false,
          error: "Acceso denegado: La bitácora de auditoría solo es accesible para ADMINISTRADORES."
        });
      }

      const logs = getAuditLogs();
      return sendJson(res, 200, {
        total: logs.length,
        logs
      });
    }

    // 13. Notificaciones por Rol (GET /api/notifications)
    if (pathname === "/api/notifications" && method === "GET") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, { ok: false, error: "Debes iniciar sesión para ver notificaciones." });
      }
      const result = getNotificationsForUser(user);
      return sendJson(res, 200, {
        ok: true,
        ...result
      });
    }

    // 13b. Stream SSE en Tiempo Real de Notificaciones (GET /api/notifications/stream)
    if (pathname === "/api/notifications/stream" && method === "GET") {
      let user = getUserFromRequest(req);
      if (!user) {
        const queryToken = parsedUrl.searchParams.get("token");
        if (queryToken) {
          const sess = verifySessionToken(queryToken);
          if (sess) {
            user = {
              id: sess.sub,
              email: sess.email,
              nombre: sess.nombre,
              rol: sess.rol,
              zonaAsignada: sess.zonaAsignada || null
            };
          }
        }
      }

      if (!user) {
        return sendJson(res, 401, { ok: false, error: "No autorizado para stream de notificaciones." });
      }

      applySecurityHeaders(res, true);
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive"
      });
      res.write(`: connected as ${user.rol}\n\n`);

      const client = { res, user };
      sseClients.add(client);

      const keepAlive = setInterval(() => {
        try {
          res.write(`: ping\n\n`);
        } catch {
          clearInterval(keepAlive);
          sseClients.delete(client);
        }
      }, 25000);

      req.on("close", () => {
        clearInterval(keepAlive);
        sseClients.delete(client);
      });
      return;
    }

    // 13c. Marcar todas las notificaciones como leídas (POST /api/notifications/read-all)
    if (pathname === "/api/notifications/read-all" && method === "POST") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, { ok: false, error: "Debes iniciar sesión." });
      }
      const result = markAllNotificationsRead(user);
      return sendJson(res, 200, { ok: true, ...result });
    }

    // 13d. Marcar una notificación como leída (PATCH /api/notifications/:id/read)
    if (pathname.startsWith("/api/notifications/") && pathname.endsWith("/read") && method === "PATCH") {
      const user = getUserFromRequest(req);
      if (!user) {
        return sendJson(res, 401, { ok: false, error: "Debes iniciar sesión." });
      }
      const id = decodeURIComponent(
        pathname.slice("/api/notifications/".length, -"/read".length)
      );
      try {
        const notification = markNotificationRead(id, user);
        return sendJson(res, 200, { ok: true, notification });
      } catch (err) {
        return sendJson(res, 404, { ok: false, error: err.message });
      }
    }

    // =========================================================================
    // SERVICIO DE ARCHIVOS ESTÁTICOS DE LA WEB (CON CSP Y CABECERAS OWASP)
    // =========================================================================
    serveStaticFile(req, res, pathname);
  } catch (globalErr) {
    console.error("[SERVER ERROR]", globalErr);
    if (!res.headersSent) {
      sendJson(res, 500, {
        ok: false,
        error: "Error interno del servidor"
      });
    }
  }
});

server.listen(PORT, HOST, () => {
  const mailerInfo = getMailerStatus();
  const dbInfo = getDbStatus();
  console.log("=================================================================");
  console.log("   SERVIDOR SEGURO ECOPIURA - PRODUCCIÓN & SEGURIDAD ESTRICTA   ");
  console.log("=================================================================");
  console.log(`[INFO] Servidor activo en http://localhost:${PORT}`);
  console.log(`[DB] Base de datos activa: ${dbInfo.engine.toUpperCase()}`);
  console.log(`[MAILER] Modo de correo: ${mailerInfo.configured ? `${mailerInfo.provider.toUpperCase()} (${mailerInfo.from})` : "NO CONFIGURADO (falta RESEND_API_KEY)"}`);
  console.log(`[SEGURIDAD] Content Security Policy (CSP): ESTRICTA (script-src 'self')`);
  console.log(`[SEGURIDAD] Cabeceras: X-Content-Type-Options, X-Frame-Options, HSTS, SameSite=Strict`);
  console.log(`[AUTH] Roles configurados: ADMIN, FISCALIZADOR, CIUDADANO`);
  console.log("=================================================================");
});
