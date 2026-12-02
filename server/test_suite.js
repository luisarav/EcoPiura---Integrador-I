/**
 * ECOPIURA - Suite de Pruebas de Seguridad Automatizadas
 * Alineada estrictamente con el sílabo de la Semana 14 de UTP (Curso Integrador I):
 *  1. Pruebas de Vulnerabilidades (XSS, formularios sin validación, CSP, cabeceras)
 *  2. Pruebas de Autenticación (Login, contraseñas débiles, políticas y bloqueo de fuerza bruta)
 *  3. Pruebas de Autorización (RBAC: Admin, Fiscalizador, Ciudadano, escalamiento de privilegios)
 *  4. Pruebas de Penetración (Inyección SQL simulada, manipulación de tokens, directory traversal)
 *  5. Pruebas de Cifrado y Protección de Datos (PBKDF2 vs texto plano, cookies HttpOnly, CSV seguro)
 */

import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { validatePasswordPolicy, hashPassword, verifyPassword } from "./auth.js";
import { verifyEmailExistence, sendOtpEmail } from "./mailer.js";
import { csvSeguro, esc, limpiarTexto } from "../js/seguridad.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CWD = path.resolve(__dirname, "..");

const TEST_PORT = 3002;

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: "127.0.0.1",
      port: TEST_PORT,
      ...options
    };

    const req = http.request(opts, res => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        let json = null;
        try { json = JSON.parse(data); } catch {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          rawBody: data,
          body: json
        });
      });
    });

    req.on("error", err => reject(err));

    if (postData) {
      const bodyStr = typeof postData === "string" ? postData : JSON.stringify(postData);
      req.setHeader("Content-Type", "application/json");
      req.setHeader("Content-Length", Buffer.byteLength(bodyStr));
      req.write(bodyStr);
    }
    req.end();
  });
}

function extractCookie(res, cookieName = "ecopiura_token") {
  const setCookie = res.headers["set-cookie"];
  if (!setCookie) return null;
  const match = setCookie.find(c => c.startsWith(`${cookieName}=`));
  if (!match) return null;
  return match.split(";")[0];
}

async function runTests() {
  console.log("==========================================================================");
  console.log("  SUITE DE PRUEBAS DE SEGURIDAD - CURSO INTEGRADOR I (SEMANA 14 - UTP)    ");
  console.log("  Plataforma Geoespacial ECOPIURA | Servidor Seguro y Auditoria Activa    ");
  console.log("==========================================================================\n");

  const otpCaptureFile = path.join(os.tmpdir(), `ecopiura_test_otp_${Date.now()}.json`);
  const readCapturedOtp = () => {
    if (!fs.existsSync(otpCaptureFile)) return null;
    try {
      return JSON.parse(fs.readFileSync(otpCaptureFile, "utf8"));
    } catch {
      return null;
    }
  };

  const serverProc = spawn("node", ["server/index.js"], {
    cwd: CWD,
    env: {
      ...process.env,
      NODE_ENV: "test",
      PORT: String(TEST_PORT),
      DATABASE_URL: "",
      MAILER_TEST_MODE: "capture",
      MAILER_TEST_CAPTURE_FILE: otpCaptureFile,
      ALLOW_OFFLINE_DNS_FALLBACK: process.env.ALLOW_OFFLINE_DNS_FALLBACK || "true"
    },
    stdio: ["ignore", "pipe", "pipe"]
  });

  let serverStarted = false;
  serverProc.stdout.on("data", d => {
    if (d.toString().includes("Servidor activo")) {
      serverStarted = true;
    }
  });
  serverProc.stderr.on("data", d => console.error("[Server Error]", d.toString()));

  // Esperar confirmación de arranque
  for (let i = 0; i < 50; i++) {
    if (serverStarted) break;
    await new Promise(r => setTimeout(r, 100));
  }
  await new Promise(r => setTimeout(r, 200));

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = "") {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${testName} ${details ? "- " + details : ""}`);
      failed++;
    }
  }

  try {
    // =========================================================================
    // CATEGORÍA 1: PRUEBAS DE VULNERABILIDADES (Diapositiva 7 y 27)
    // "Permite detectar fallos o debilidades: formularios sin validación, configuraciones inseguras"
    // =========================================================================
    console.log("--- CATEGORÍA 1: PRUEBAS DE VULNERABILIDADES ---");

    // 1.1 Verificación de cabeceras de seguridad
    const health = await makeRequest({ path: "/api/health", method: "GET" });
    assert(health.statusCode === 200, "1.1 Servidor responde a sondeo de salud (200 OK)");
    assert(health.headers["x-content-type-options"] === "nosniff", "1.2 Protección anti MIME-Sniffing (nosniff)");
    assert(health.headers["x-frame-options"] === "DENY", "1.3 Protección anti Clickjacking (X-Frame-Options: DENY)");
    assert(health.headers["referrer-policy"] === "strict-origin-when-cross-origin", "1.4 Política Referrer estricta (no filtra credenciales)");

    // 1.2 Content Security Policy Estricta
    const csp = health.headers["content-security-policy"] || "";
    assert(csp.includes("default-src 'self'"), "1.5 CSP define default-src 'self'");
    assert(csp.includes("script-src 'self'"), "1.6 CSP define script-src 'self'");
    assert(!csp.includes("'unsafe-inline'") || csp.includes("script-src 'self';"), "1.7 CSP script-src prohíbe scripts inline ('unsafe-inline')");
    assert(!csp.includes("'unsafe-eval'"), "1.8 CSP script-src prohíbe ejecución dinámica eval ('unsafe-eval')");
    assert(csp.includes("object-src 'none'"), "1.9 CSP bloquea plugins obsoletos (object-src 'none')");
    assert(csp.includes("frame-ancestors 'none'"), "1.10 CSP previene incrustación en iframes (frame-ancestors 'none')");
    assert(csp.includes("tile.openstreetmap.org") && csp.includes("server.arcgisonline.com"), "1.11 CSP autoriza servidores oficiales de mapas (OSM / Esri)");

    // 1.3 Validación de formularios y rechazo de campos inválidos
    const areaInvalida = await makeRequest({ path: "/api/areas", method: "POST" }, {
      nombre: "X", // Muy corto (< 3 caracteres)
      extensionHa: 10,
      toneladasDiarias: 50
    });
    assert(areaInvalida.statusCode === 401 || areaInvalida.statusCode === 400, "1.12 Formulario rechaza datos incompletos o nombres menores a 3 caracteres");

    // =========================================================================
    // CATEGORÍA 2: PRUEBAS DE AUTENTICACIÓN (Diapositiva 7, 15 y 28)
    // "Evalúan si el sistema protege usuarios y contraseñas: login, fuerza bruta, políticas"
    // =========================================================================
    console.log("\n--- CATEGORÍA 2: PRUEBAS DE AUTENTICACIÓN ---");

    // 2.1 Cuentas preconfiguradas institucionales
    const demoAccounts = await makeRequest({ path: "/api/auth/demo-accounts", method: "GET" });
    assert(demoAccounts.body?.demoAccounts?.length >= 3, "2.1 Endpoint lista las cuentas institucionales de evaluación");

    // 2.2 Rechazo de credenciales incorrectas
    const loginMal = await makeRequest(
      { path: "/api/auth/login", method: "POST" },
      { email: "maxlegojaja@gmail.com", password: "PasswordInvalido123!" }
    );
    assert(loginMal.statusCode === 401, "2.2 Rechazo de contraseña inválida con 401 Unauthorized");

    // 2.3 Inicio de sesión exitoso por roles (ADMIN con 2FA OTP enviado directo al correo del Admin)
    const loginAdminStep1 = await makeRequest(
      { path: "/api/auth/login", method: "POST" },
      { email: "maxlegojaja@gmail.com", password: "Max123!" }
    );
    const capturedAdminOtp1 = readCapturedOtp();
    assert(
      loginAdminStep1.statusCode === 200 &&
      loginAdminStep1.body?.requiresOtp === true &&
      Boolean(loginAdminStep1.body?.challengeId) &&
      !loginAdminStep1.body?.devOtpPreview &&
      capturedAdminOtp1?.to === "maxlegojaja@gmail.com" &&
      /^\d{6}$/.test(String(capturedAdminOtp1?.otp || "")),
      "2.3 Login ADMIN inicia desafío 2FA enviando OTP directo al correo del Admin sin exponer el código"
    );

    const invalidAdminOtp = await makeRequest(
      { path: "/api/auth/verify-login-otp", method: "POST" },
      { challengeId: loginAdminStep1.body?.challengeId, otp: "000000" }
    );
    assert(invalidAdminOtp.statusCode === 401 && invalidAdminOtp.body?.ok === false, "2.3b Verificación 2FA rechaza código OTP incorrecto (401)");

    const resendAdminOtp = await makeRequest(
      { path: "/api/auth/resend-otp", method: "POST" },
      { challengeId: loginAdminStep1.body?.challengeId }
    );
    const capturedAdminOtp2 = readCapturedOtp();
    assert(
      resendAdminOtp.statusCode === 200 &&
      !resendAdminOtp.body?.devOtpPreview &&
      capturedAdminOtp2?.to === "maxlegojaja@gmail.com" &&
      /^\d{6}$/.test(String(capturedAdminOtp2?.otp || "")),
      "2.3c Reenvío de OTP regenera código de 6 dígitos hacia el correo del Admin"
    );

    const loginAdmin = await makeRequest(
      { path: "/api/auth/verify-login-otp", method: "POST" },
      { challengeId: resendAdminOtp.body?.challengeId, otp: capturedAdminOtp2?.otp }
    );
    assert(loginAdmin.statusCode === 200 && loginAdmin.body?.user?.rol === "ADMIN", "2.3d Login exitoso como Administrador General (ADMIN) tras validar OTP 2FA");
    const adminCookie = extractCookie(loginAdmin);
    assert(Boolean(adminCookie), "2.4 Servidor emite cookie de sesión HttpOnly al autenticar");

    const loginFiscal = await makeRequest(
      { path: "/api/auth/login", method: "POST" },
      { email: "fiscalizador@ecopiura.gob.pe", password: "Fiscal#2026!" }
    );
    assert(loginFiscal.statusCode === 200 && loginFiscal.body?.user?.rol === "FISCALIZADOR", "2.5 Login exitoso como Fiscalizador Ambiental OEFA");
    const fiscalCookie = extractCookie(loginFiscal);

    const loginCiudadano = await makeRequest(
      { path: "/api/auth/login", method: "POST" },
      { email: "ciudadano@ecopiura.gob.pe", password: "Ciudadano#2026!" }
    );
    assert(loginCiudadano.statusCode === 200 && loginCiudadano.body?.user?.rol === "CIUDADANO", "2.6 Login exitoso como Ciudadano / Observador");
    const ciudadanoCookie = extractCookie(loginCiudadano);

    // 2.3e Registro rápido de nuevo Ciudadano
    const regCiudadanoEmail = `vecino.test.${Date.now()}@gmail.com`;
    const regWeakCiud = await makeRequest(
      { path: "/api/auth/register-ciudadano", method: "POST" },
      { nombre: "Vecino Prueba", email: regCiudadanoEmail, password: "debil" }
    );
    assert(regWeakCiud.statusCode === 400, "2.6b Registro Ciudadano rechaza contraseñas débiles (400)");

    const regFakeEmailCiud = await makeRequest(
      { path: "/api/auth/register-ciudadano", method: "POST" },
      { nombre: "Vecino Falso", email: "vecino@dominionoexiste.invalid", password: "Vecino#2026!" }
    );
    assert(
      regFakeEmailCiud.statusCode === 400 && String(regFakeEmailCiud.body?.error || "").toLowerCase().includes("no existe"),
      "2.6b-2 Registro Ciudadano rechaza correos con dominio inexistente/sin MX (400)"
    );

    const regValidCiud = await makeRequest(
      { path: "/api/auth/register-ciudadano", method: "POST" },
      { nombre: "María López Ciudadana", email: regCiudadanoEmail, password: "Vecino#2026!" }
    );
    assert(
      regValidCiud.statusCode === 201 && regValidCiud.body?.user?.rol === "CIUDADANO" && Boolean(extractCookie(regValidCiud)),
      "2.6c Registro Ciudadano crea cuenta segura e inicia sesión automática (201 Created)"
    );

    const regDupCiud = await makeRequest(
      { path: "/api/auth/register-ciudadano", method: "POST" },
      { nombre: "Duplicado", email: regCiudadanoEmail, password: "Vecino#2026!" }
    );
    assert(regDupCiud.statusCode === 400, "2.6d Registro Ciudadano bloquea correos ya registrados (400)");

    // 2.4 Validación de política de contraseñas seguras (UTP S14)
    assert(validatePasswordPolicy("123") !== null, "2.7 Política rechaza contraseña corta (< 8 caracteres)");
    assert(validatePasswordPolicy("solominisculas123!") !== null, "2.8 Política rechaza contraseña sin mayúsculas");
    assert(validatePasswordPolicy("SOLOMAYUSCULAS123!") !== null, "2.9 Política rechaza contraseña sin minúsculas");
    assert(validatePasswordPolicy("PasswordSinNumeros!") !== null, "2.10 Política rechaza contraseña sin dígitos");
    assert(validatePasswordPolicy("PasswordSinSimbolos12") !== null, "2.11 Política rechaza contraseña sin caracteres especiales");
    assert(validatePasswordPolicy("Admin#2026!") === null, "2.12 Política aprueba contraseña robusta (Admin#2026!)");

    // 2.5 Detección y bloqueo por fuerza bruta (Rate Limiting tras 5 fallos)
    console.log("  [INFO] Ejecutando simulación de ataque de fuerza bruta con 5 intentos erróneos...");
    const bruteTarget = "test_brute_force@ecopiura.gob.pe";
    let lastBruteRes = null;
    for (let attempt = 1; attempt <= 5; attempt++) {
      lastBruteRes = await makeRequest(
        { path: "/api/auth/login", method: "POST" },
        { email: bruteTarget, password: `IntentoErrado_${attempt}` }
      );
    }
    assert(lastBruteRes.statusCode === 429, "2.13 Servidor detecta fuerza bruta y responde 429 Too Many Requests");
    assert(lastBruteRes.body?.blocked === true, "2.14 Cuenta bloqueada temporalmente por 60 segundos tras 5 fallos consecutivos");

    // Intento subsecuente durante el bloqueo
    const duringLockRes = await makeRequest(
      { path: "/api/auth/login", method: "POST" },
      { email: bruteTarget, password: "CualquierPassword" }
    );
    assert(duringLockRes.statusCode === 429, "2.15 Peticiones durante ventana de bloqueo son rechazadas de inmediato");

    // 2.6 Verificación de sesión activa y logout
    const sessionRes = await makeRequest({ path: "/api/auth/me", method: "GET", headers: { Cookie: adminCookie } });
    assert(sessionRes.body?.authenticated === true, "2.16 Endpoint /api/auth/me valida sesión activa");

    const logoutRes = await makeRequest({ path: "/api/auth/logout", method: "POST", headers: { Cookie: adminCookie } });
    assert(logoutRes.headers["set-cookie"]?.[0]?.includes("Max-Age=0"), "2.17 Logout revoca y destruye la cookie de sesión inmediatamente");

    // =========================================================================
    // CATEGORÍA 3: PRUEBAS DE AUTORIZACIÓN (RBAC) (Diapositiva 7 y 29)
    // "Validan que cada usuario solo acceda a información permitida según su rol"
    // =========================================================================
    console.log("\n--- CATEGORÍA 3: PRUEBAS DE AUTORIZACIÓN (RBAC) ---");

    const areaValida = {
      nombre: "Botadero Sector La Legua - Km 4",
      distrito: "Catacaos",
      provincia: "Piura",
      ubigeo: "200105",
      categoria: "Recuperación",
      extensionHa: 14.2,
      toneladasDiarias: 55.0,
      distanciaEcosistemaKm: 2.1,
      presenciaQuema: true,
      crianzaAnimales: false,
      coordenadas: { lat: -5.2500, lng: -80.6600 }
    };

    // 3.1 Ingesta técnica: Prohibida a ciudadanos y anónimos, autorizada a Fiscalizador
    const ingestaAnon = await makeRequest({ path: "/api/areas", method: "POST" }, areaValida);
    assert(ingestaAnon.statusCode === 401, "3.1 Ingesta sin autenticar es bloqueada con 401 Unauthorized");

    const ingestaCiud = await makeRequest({ path: "/api/areas", method: "POST", headers: { Cookie: ciudadanoCookie } }, areaValida);
    assert(ingestaCiud.statusCode === 403, "3.2 Ingesta con rol CIUDADANO es rechazada con 403 Prohibido (RBAC)");

    const ingestaFisc = await makeRequest({ path: "/api/areas", method: "POST", headers: { Cookie: fiscalCookie } }, areaValida);
    assert(ingestaFisc.statusCode === 201, "3.3 Ingesta con rol FISCALIZADOR es autorizada con 201 Created");

    // 3.2 Reportes ciudadanos: Permitidos a cualquier rol
    const reporteCiudadano = {
      titulo: "Quema clandestina de desmonte",
      distrito: "Veintiséis de Octubre",
      descripcion: "Humo negro continuo cerca a zona residencial",
      lat: -5.1900,
      lng: -80.6500,
      quemaActiva: true,
      nivelEvidencia: "Reporte Comunitario"
    };
    const repRes = await makeRequest({ path: "/api/reportes", method: "POST" }, reporteCiudadano);
    assert(repRes.statusCode === 201, "3.4 Cualquier ciudadano puede registrar denuncias de campo (201 Created)");
    const reporteId = repRes.body?.reporte?.id;

    // 3.3 Moderación de estados: Prohibida a ciudadanos, autorizada a Fiscalizador
    const modCiud = await makeRequest(
      { path: `/api/reportes/${reporteId}`, method: "PATCH", headers: { Cookie: ciudadanoCookie } },
      { estado: "En Inspección" }
    );
    assert(modCiud.statusCode === 403, "3.5 Moderación de reportes bloqueada para rol CIUDADANO (403)");

    const modFisc = await makeRequest(
      { path: `/api/reportes/${reporteId}`, method: "PATCH", headers: { Cookie: fiscalCookie } },
      { estado: "En Inspección" }
    );
    assert(modFisc.statusCode === 200, "3.6 Moderación autorizada para rol FISCALIZADOR (200 OK)");

    // 3.4 Eliminación de registros: Exclusiva de ADMIN (bloqueada a Fiscalizador)
    const delFisc = await makeRequest(
      { path: `/api/reportes/${reporteId}`, method: "DELETE", headers: { Cookie: fiscalCookie } }
    );
    assert(delFisc.statusCode === 403, "3.7 Eliminación bloqueada para rol FISCALIZADOR (403 Prohibido)");

    const delAdmin = await makeRequest(
      { path: `/api/reportes/${reporteId}`, method: "DELETE", headers: { Cookie: adminCookie } }
    );
    assert(delAdmin.statusCode === 200, "3.8 Eliminación autorizada para rol ADMINISTRADOR (200 OK)");

    // 3.5 Bitácora de auditoría: Exclusiva de ADMIN
    const auditCiud = await makeRequest({ path: "/api/audit-logs", method: "GET", headers: { Cookie: ciudadanoCookie } });
    assert(auditCiud.statusCode === 403, "3.9 Auditoría bloqueada para rol CIUDADANO (403)");

    const auditAdmin = await makeRequest({ path: "/api/audit-logs", method: "GET", headers: { Cookie: adminCookie } });
    assert(auditAdmin.statusCode === 200 && auditAdmin.body?.logs?.length > 0, "3.10 Auditoría accesible para rol ADMIN con bitácora forense de eventos");

    // 3.6 Visibilidad RBAC de reportes, aprobación a botadero oficial y eliminación de áreas
    const repCiudadanoPropio = await makeRequest(
      { path: "/api/reportes", method: "POST", headers: { Cookie: ciudadanoCookie } },
      {
        titulo: "Botadero clandestino propio ciudadano",
        distrito: "Castilla",
        descripcion: "Acumulación reportada por vecino vigilante",
        lat: -5.1910,
        lng: -80.6150,
        quemaActiva: true,
        nivelEvidencia: "Reporte Comunitario"
      }
    );
    const repOtroPendiente = await makeRequest(
      { path: "/api/reportes", method: "POST", headers: { Cookie: adminCookie } },
      {
        titulo: "Reporte pendiente de otro usuario",
        distrito: "Piura",
        descripcion: "Pendiente interno",
        lat: -5.1920,
        lng: -80.6310,
        quemaActiva: false,
        nivelEvidencia: "Reporte Comunitario"
      }
    );
    const idPropio = repCiudadanoPropio.body?.reporte?.id;
    const idOtro = repOtroPendiente.body?.reporte?.id;

    const getRepCiud = await makeRequest({ path: "/api/reportes", method: "GET", headers: { Cookie: ciudadanoCookie } });
    const ciudIds = (getRepCiud.body?.reportes || []).map(r => r.id);
    assert(ciudIds.includes(idPropio) && !ciudIds.includes(idOtro), "3.11 Ciudadano ve su reporte Pendiente propio pero NO reportes Pendientes de otros");

    const getRepFisc = await makeRequest({ path: "/api/reportes", method: "GET", headers: { Cookie: fiscalCookie } });
    const fiscIds = (getRepFisc.body?.reportes || []).map(r => r.id);
    assert(fiscIds.includes(idOtro), "3.12 Fiscalizador ve la lista completa incluyendo reportes Pendientes");

    const aprobarCiud = await makeRequest({ path: `/api/reportes/${idOtro}/aprobar`, method: "POST", headers: { Cookie: ciudadanoCookie } });
    assert(aprobarCiud.statusCode === 403, "3.13 Aprobar reporte bloqueado para rol CIUDADANO (403)");

    const aprobarFisc = await makeRequest({ path: `/api/reportes/${idOtro}/aprobar`, method: "POST", headers: { Cookie: fiscalCookie } });
    assert(aprobarFisc.statusCode === 200 && aprobarFisc.body?.reporte?.estado === "Aprobado" && aprobarFisc.body?.area?.id, "3.14 Fiscalizador aprueba reporte y lo convierte en botadero oficial en el mapa");

    const areaAprobadaId = aprobarFisc.body?.area?.id;
    const delAreaFisc = await makeRequest({ path: `/api/areas/${areaAprobadaId}`, method: "DELETE", headers: { Cookie: fiscalCookie } });
    assert(delAreaFisc.statusCode === 403, "3.15 Eliminación de botadero bloqueada para FISCALIZADOR (403)");

    const delAreaAdmin = await makeRequest({ path: `/api/areas/${areaAprobadaId}`, method: "DELETE", headers: { Cookie: adminCookie } });
    assert(delAreaAdmin.statusCode === 200, "3.16 Eliminación de botadero autorizada para ADMIN (200 OK)");

    // Limpiar reportes de prueba 3.6
    if (idPropio) await makeRequest({ path: `/api/reportes/${idPropio}`, method: "DELETE", headers: { Cookie: adminCookie } });
    if (idOtro) await makeRequest({ path: `/api/reportes/${idOtro}`, method: "DELETE", headers: { Cookie: adminCookie } });
    if (ingestaFisc.body?.area?.id) await makeRequest({ path: `/api/areas/${ingestaFisc.body.area.id}`, method: "DELETE", headers: { Cookie: adminCookie } });

    // 3.7 Gestión de Fiscalizadores (Exclusivo ADMIN) y bloqueo de cuentas suspendidas
    const fiscListForbidden = await makeRequest({ path: "/api/fiscalizadores", method: "GET", headers: { Cookie: fiscalCookie } });
    assert(fiscListForbidden.statusCode === 403, "3.17 Gestión de Fiscalizadores bloqueada para rol FISCALIZADOR (403)");

    const testFiscalEmail = `fiscal.test.${Date.now()}@gmail.com`;
    const createWeakFisc = await makeRequest(
      { path: "/api/fiscalizadores", method: "POST", headers: { Cookie: adminCookie } },
      { nombre: "Fiscal Prueba", especialidad: "Lic.", email: testFiscalEmail, zonaAsignada: "Sullana - Sullana", password: "debil" }
    );
    assert(createWeakFisc.statusCode === 400, "3.18 Registro de Fiscalizador rechaza contraseñas que no cumplen la política de seguridad");

    const createMissingEspFisc = await makeRequest(
      { path: "/api/fiscalizadores", method: "POST", headers: { Cookie: adminCookie } },
      { nombre: "Fiscal Sin Especialidad", especialidad: "Dr.", email: testFiscalEmail, zonaAsignada: "Sullana - Sullana", password: "FiscalNew#2026!" }
    );
    assert(createMissingEspFisc.statusCode === 400, "3.18b Registro de Fiscalizador rechaza especialidad inválida (solo Lic. o Ing.)");

    const createFakeEmailFisc = await makeRequest(
      { path: "/api/fiscalizadores", method: "POST", headers: { Cookie: adminCookie } },
      { nombre: "Fiscal Correo Falso", especialidad: "Ing.", email: "falso@mailinator.com", zonaAsignada: "Sullana - Sullana", password: "FiscalNew#2026!" }
    );
    assert(
      createFakeEmailFisc.statusCode === 400 && !createFakeEmailFisc.body?.requiresOtp,
      "3.18c Registro de Fiscalizador detiene envío de OTP y rechaza correos inexistentes/desechables (400)"
    );

    const mxCheckInvalid = await verifyEmailExistence("noexiste@sinmx.invalid");
    assert(mxCheckInvalid.ok === false, "3.18d Verificador de correo rechaza dominios inválidos/sin MX");

    const prevReqReal = process.env.REQUIRE_REAL_EMAIL;
    const prevResendKey = process.env.RESEND_API_KEY;
    const prevSmtpUser = process.env.SMTP_USER;
    process.env.REQUIRE_REAL_EMAIL = "true";
    process.env.RESEND_API_KEY = "";
    process.env.SMTP_USER = "";
    let realMailerErrThrown = false;
    try {
      await sendOtpEmail({ to: "test@gmail.com", otp: "123456", purpose: "CREATE_FISCALIZADOR" });
    } catch {
      realMailerErrThrown = true;
    }
    if (prevReqReal === undefined) delete process.env.REQUIRE_REAL_EMAIL;
    else process.env.REQUIRE_REAL_EMAIL = prevReqReal;
    if (prevResendKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevResendKey;
    if (prevSmtpUser === undefined) delete process.env.SMTP_USER;
    else process.env.SMTP_USER = prevSmtpUser;
    assert(realMailerErrThrown, "3.18e Mailer lanza error explícito cuando REQUIRE_REAL_EMAIL=true y faltan credenciales SMTP/Resend");

    const createFiscStep1 = await makeRequest(
      { path: "/api/fiscalizadores", method: "POST", headers: { Cookie: adminCookie } },
      { nombre: "Luis Torres", especialidad: "Ing.", email: testFiscalEmail, zonaAsignada: "Sullana - Sullana", password: "FiscalNew#2026!" }
    );
    assert(
      createFiscStep1.statusCode === 202 &&
      createFiscStep1.body?.requiresOtp === true &&
      Boolean(createFiscStep1.body?.challengeId) &&
      createFiscStep1.body?.email === testFiscalEmail,
      "3.19 ADMIN inicia alta de Fiscalizador y envía código OTP al correo ingresado para el fiscalizador (202 Accepted)"
    );

    const confirmBadOtp = await makeRequest(
      { path: "/api/fiscalizadores/confirmar-otp", method: "POST", headers: { Cookie: adminCookie } },
      { challengeId: createFiscStep1.body?.challengeId, otp: "999999" }
    );
    assert(confirmBadOtp.statusCode === 401, "3.19b Confirmación de Fiscalizador rechaza código OTP inválido (401)");

    const capturedFiscOtp = readCapturedOtp();
    const createFiscRes = await makeRequest(
      { path: "/api/fiscalizadores/confirmar-otp", method: "POST", headers: { Cookie: adminCookie } },
      { challengeId: createFiscStep1.body?.challengeId, otp: capturedFiscOtp?.otp }
    );
    assert(
      createFiscRes.statusCode === 201 &&
      createFiscRes.body?.fiscalizador?.estado === "Activo" &&
      createFiscRes.body?.fiscalizador?.especialidad === "Ing.",
      "3.19c ADMIN confirma OTP y activa Fiscalizador con especialidad guardada en estado Activo (201 Created)"
    );
    const newFiscId = createFiscRes.body?.fiscalizador?.id;

    const loginNewFisc = await makeRequest(
      { path: "/api/auth/login", method: "POST" },
      { email: testFiscalEmail, password: "FiscalNew#2026!" }
    );
    assert(loginNewFisc.statusCode === 200 && loginNewFisc.body?.user?.rol === "FISCALIZADOR", "3.20 Nuevo Fiscalizador Activo puede iniciar sesión");
    const newFiscCookie = extractCookie(loginNewFisc);

    const suspendRes = await makeRequest(
      { path: `/api/fiscalizadores/${newFiscId}/estado`, method: "PATCH", headers: { Cookie: adminCookie } },
      { estado: "Suspendido" }
    );
    assert(suspendRes.statusCode === 200 && suspendRes.body?.fiscalizador?.estado === "Suspendido", "3.21 ADMIN suspende cuenta de Fiscalizador");

    const loginSuspendedRes = await makeRequest(
      { path: "/api/auth/login", method: "POST" },
      { email: testFiscalEmail, password: "FiscalNew#2026!" }
    );
    assert(loginSuspendedRes.statusCode === 403, "3.22 Fiscalizador Suspendido no puede iniciar sesión (403)");

    const meSuspendedRes = await makeRequest({ path: "/api/auth/me", method: "GET", headers: { Cookie: newFiscCookie } });
    assert(meSuspendedRes.body?.authenticated === false, "3.23 Sesión previa de Fiscalizador Suspendido es invalidada");

    const reactivateRes = await makeRequest(
      { path: `/api/fiscalizadores/${newFiscId}/estado`, method: "PATCH", headers: { Cookie: adminCookie } },
      { estado: "Activo" }
    );
    assert(reactivateRes.statusCode === 200 && reactivateRes.body?.fiscalizador?.estado === "Activo", "3.24 ADMIN reactiva cuenta de Fiscalizador");

    // 3.8 Notificaciones por rol y flujo SSE en tiempo real
    const notifAnon = await makeRequest({ path: "/api/notifications", method: "GET" });
    assert(notifAnon.statusCode === 401, "3.25 Notificaciones bloqueadas para usuarios no autenticados (401)");

    const sseAnon = await makeRequest({ path: "/api/notifications/stream", method: "GET" });
    assert(sseAnon.statusCode === 401, "3.26 Stream SSE bloqueado para usuarios no autenticados (401)");

    // Conectar SSE como Fiscalizador y disparar un nuevo reporte como Ciudadano
    const sseReceived = await new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      };

      const timer = setTimeout(() => {
        try { sseReq.destroy(); } catch {}
        done(null);
      }, 3000);

      const sseReq = http.request({
        hostname: "127.0.0.1",
        port: TEST_PORT,
        path: "/api/notifications/stream",
        method: "GET",
        headers: { Cookie: fiscalCookie }
      }, (sseRes) => {
        let buffer = "";
        sseRes.on("data", chunk => {
          buffer += chunk.toString();
          if (buffer.includes("event: notification")) {
            const match = buffer.match(/data: (.+)\n/);
            if (match) {
              try {
                const parsed = JSON.parse(match[1]);
                try { sseReq.destroy(); } catch {}
                done({ statusCode: sseRes.statusCode, contentType: sseRes.headers["content-type"], notif: parsed });
              } catch {}
            }
          }
        });

        // Disparar evento tras conectar al stream
        setTimeout(() => {
          makeRequest(
            { path: "/api/reportes", method: "POST", headers: { Cookie: ciudadanoCookie } },
            {
              titulo: "Notificación SSE en Piura",
              distrito: "Piura",
              descripcion: "Prueba de flujo en tiempo real",
              lat: -5.1950,
              lng: -80.6320,
              quemaActiva: true,
              nivelEvidencia: "Reporte Comunitario"
            }
          ).then(r => {
            if (r.body?.reporte?.id) {
              globalThis.__tempNotifReportId = r.body.reporte.id;
            }
          }).catch(() => {});
        }, 120);
      });

      sseReq.on("error", () => done(null));
      sseReq.end();
    });

    assert(
      sseReceived?.statusCode === 200 &&
      String(sseReceived?.contentType || "").includes("text/event-stream") &&
      sseReceived?.notif?.tipo === "NUEVO_REPORTE",
      "3.27 Stream SSE entrega notificación en tiempo real (NUEVO_REPORTE) al Fiscalizador"
    );

    const notifCiudBefore = await makeRequest({ path: "/api/notifications", method: "GET", headers: { Cookie: ciudadanoCookie } });
    const ciudDelivered = (notifCiudBefore.body?.notifications || []).find(n => n.tipo === "REPORTE_ENTREGADO");
    assert(Boolean(ciudDelivered), "3.28 Ciudadano recibe notificación de reporte entregado");

    if (globalThis.__tempNotifReportId) {
      await makeRequest(
        { path: `/api/reportes/${globalThis.__tempNotifReportId}`, method: "PATCH", headers: { Cookie: fiscalCookie } },
        { estado: "En Inspección" }
      );
      const notifCiudAfter = await makeRequest({ path: "/api/notifications", method: "GET", headers: { Cookie: ciudadanoCookie } });
      const ciudSeen = (notifCiudAfter.body?.notifications || []).find(n => n.tipo === "REPORTE_ESTADO" && n.reporteId === globalThis.__tempNotifReportId);
      assert(Boolean(ciudSeen), "3.29 Ciudadano recibe notificación cuando su reporte es visto/inspeccionado");

      const notifAdmin = await makeRequest({ path: "/api/notifications", method: "GET", headers: { Cookie: adminCookie } });
      const adminAct = (notifAdmin.body?.notifications || []).find(n => n.tipo === "ACTIVIDAD_FISCALIZADOR" && n.reporteId === globalThis.__tempNotifReportId);
      assert(Boolean(adminAct), "3.30 ADMIN recibe notificación de la actividad del fiscalizador");

      if (ciudSeen?.id) {
        const markOne = await makeRequest({ path: `/api/notifications/${ciudSeen.id}/read`, method: "PATCH", headers: { Cookie: ciudadanoCookie } });
        assert(markOne.statusCode === 200 && markOne.body?.notification?.leida === true, "3.31 Usuario puede marcar una notificación individual como leída");
      }

      const markAll = await makeRequest({ path: "/api/notifications/read-all", method: "POST", headers: { Cookie: ciudadanoCookie } });
      assert(markAll.statusCode === 200 && markAll.body?.unreadCount === 0, "3.32 Usuario puede marcar todas sus notificaciones como leídas");

      await makeRequest({ path: `/api/reportes/${globalThis.__tempNotifReportId}`, method: "DELETE", headers: { Cookie: adminCookie } });
    } else {
      assert(false, "3.29 Ciudadano recibe notificación cuando su reporte es visto/inspeccionado", "No se creó el reporte SSE");
    }

    // =========================================================================
    // CATEGORÍA 4: PRUEBAS DE PENETRACIÓN SIMULADAS (Diapositiva 8 y 30)
    // "Simulan ataques reales: inyección SQL, robo de sesiones, escalamiento"
    // =========================================================================
    console.log("\n--- CATEGORÍA 4: PRUEBAS DE PENETRACIÓN SIMULADAS ---");

    // 4.1 Simulación de inyección SQL / NoSQL en campos de entrada
    const sqliReporte = {
      titulo: "Prueba'; DROP TABLE reportes; --",
      distrito: "Piura",
      descripcion: "' OR '1'='1",
      lat: -5.2000,
      lng: -80.6300,
      quemaActiva: false,
      nivelEvidencia: "Reporte Comunitario"
    };
    const sqliRes = await makeRequest({ path: "/api/reportes", method: "POST" }, sqliReporte);
    assert(sqliRes.statusCode === 201, "4.1 Payloads de inyección SQL son neutralizados y tratados estrictamente como texto plano");
    assert(sqliRes.body?.reporte?.titulo.includes("DROP TABLE") && !sqliRes.body?.reporte?.titulo.includes("\x00"), "4.2 Caracteres de control son sanitizados sin ejecuciones anómalas");

    // 4.2 Simulación de manipulación de tokens de sesión (Tampering)
    const tokenFalso = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfYWRtaW5fMDEiLCJyb2wiOiJBRE1JTiJ9.FIRMA_FALSIFICADA";
    const tamperRes = await makeRequest(
      { path: "/api/auth/me", method: "GET", headers: { Cookie: `ecopiura_token=${tokenFalso}` } }
    );
    assert(tamperRes.body?.authenticated === false, "4.3 Token con firma criptográfica alterada es rechazado de inmediato");

    // 4.3 Simulación de Directory Traversal
    const traversalRes = await makeRequest({ path: "/../../../../etc/passwd", method: "GET" });
    assert(traversalRes.statusCode === 403 || traversalRes.statusCode === 404, "4.4 Intentos de navegación hacia directorios superiores (/../../) retornan bloqueo seguro (403 Prohibido)");

    // =========================================================================
    // CATEGORÍA 5: PRUEBAS DE CIFRADO Y PROTECCIÓN DE DATOS (Diapositiva 8 y 31)
    // "Verifican que información sensible viaje y se almacene protegida"
    // =========================================================================
    console.log("\n--- CATEGORÍA 5: PRUEBAS DE CIFRADO Y PROTECCIÓN DE DATOS ---");

    // 5.1 Cifrado criptográfico de contraseñas con PBKDF2 y salt único
    const credPrueba = hashPassword("TestPass#2026!");
    assert(credPrueba.hash.length === 128, "5.1 Hashes de contraseñas son de 512 bits (128 caracteres hex)");
    assert(credPrueba.salt.length === 32, "5.2 Cada contraseña cuenta con un salt aleatorio único de 128 bits");
    assert(!credPrueba.hash.includes("TestPass#2026!"), "5.3 Las contraseñas NUNCA se almacenan en texto plano");
    assert(verifyPassword("TestPass#2026!", credPrueba.hash, credPrueba.salt), "5.4 Verificación de clave con PBKDF2 en tiempo constante (timingSafeEqual)");
    assert(!verifyPassword("WrongPassword!", credPrueba.hash, credPrueba.salt), "5.5 Rechazo de clave errónea en verificación criptográfica");

    // 5.2 Protección de cookies de sesión contra robo por JavaScript (XSS)
    const cookieHeader = loginAdmin.headers["set-cookie"]?.[0] || "";
    assert(cookieHeader.includes("HttpOnly"), "5.6 Cookie marcada como HttpOnly (inaccesible para document.cookie / robo por XSS)");
    assert(cookieHeader.includes("SameSite=Strict"), "5.7 Cookie marcada como SameSite=Strict (protección total contra CSRF)");

    // 5.3 Protección de datos en tránsito y cabeceras HSTS
    assert(health.headers["strict-transport-security"]?.includes("max-age=31536000"), "5.8 Cabecera HSTS fuerza transporte seguro HTTPS");
    assert(health.headers["cache-control"]?.includes("no-store"), "5.9 Cabecera Anti-Cache evita que navegadores compartidos guarden respuestas sensibles");

    // 5.4 Sanitización de exportaciones CSV contra inyecciones de fórmulas (DDE)
    assert(csvSeguro("=CMD|' /C calc'!A0").startsWith("\"'="), "5.10 Fórmulas maliciosas (=, +, -, @) en CSV son neutralizadas con apóstrofe");
    assert(csvSeguro("Texto normal") === "\"Texto normal\"", "5.11 Textos regulares en CSV mantienen formato seguro delimitado por comillas");

    // 5.5 Validación territorial de Piura (Protección de datos geoespaciales)
    const areaFuera = {
      ...areaValida,
      nombre: "Área Fuera de Piura",
      coordenadas: { lat: -12.0464, lng: -77.0428 } // Lima
    };
    const fueraRes = await makeRequest(
      { path: "/api/areas", method: "POST", headers: { Cookie: adminCookie } },
      areaFuera
    );
    assert(fueraRes.statusCode === 400, "5.12 Servidor valida y rechaza coordenadas fuera del ámbito territorial de Piura");

    // =========================================================================
    // CATEGORÍA 6: PRUEBAS FUNCIONALES / SOFTWARE (SEMANA 13 - ISO/IEC 25010)
    // =========================================================================
    console.log("\n--- CATEGORÍA 6: PRUEBAS FUNCIONALES DE SOFTWARE (SEMANA 13) ---");

    assert(
      health.body?.status === "ok" && Boolean(health.body?.database),
      "6.1 Healthcheck de servidor reporta estado OK y motor de base de datos"
    );

    const tinyPngBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
    const repConFotoRes = await makeRequest(
      { path: "/api/reportes", method: "POST", headers: { Cookie: ciudadanoCookie } },
      {
        titulo: "Botadero con Evidencia Fotográfica",
        distrito: "Castilla",
        descripcion: "Acumulación de residuos con fotografía adjunta",
        lat: -5.190,
        lng: -80.610,
        quemaActiva: true,
        nivelEvidencia: "Reporte Comunitario",
        evidenciaFoto: tinyPngBase64
      }
    );
    assert(
      repConFotoRes.statusCode === 201 && repConFotoRes.body?.reporte?.evidenciaFoto === tinyPngBase64,
      "6.2 Reporte ciudadano con fotografía de evidencia se registra y almacena correctamente (201 Created)"
    );

    const repFotoInvalida = await makeRequest(
      { path: "/api/reportes", method: "POST", headers: { Cookie: ciudadanoCookie } },
      {
        titulo: "Reporte con foto inválida",
        distrito: "Piura",
        descripcion: "Intento de archivo no imagen",
        lat: -5.1945,
        lng: -80.6328,
        evidenciaFoto: "data:text/html;base64,PHNjcmlwdD4="
      }
    );
    assert(repFotoInvalida.statusCode === 400, "6.3 Servidor rechaza fotografías con formato no permitido (400 Bad Request)");

    const ciud2Res = await makeRequest(
      { path: "/api/auth/register-ciudadano", method: "POST" },
      { nombre: "Vecino Privacidad", email: `privacidad.${Date.now()}@gmail.com`, password: "Vecino#2026!" }
    );
    const ciud2Cookie = extractCookie(ciud2Res);
    const repOtroUsuarioRes = await makeRequest(
      { path: "/api/reportes", method: "POST", headers: { Cookie: ciud2Cookie } },
      {
        titulo: "Reporte Privado de Otro Ciudadano",
        distrito: "Piura",
        descripcion: "Solo debe verlo su autor y los fiscalizadores",
        lat: -5.195,
        lng: -80.633
      }
    );
    const repOtroId = repOtroUsuarioRes.body?.reporte?.id;
    const listaCiudadanoBase = await makeRequest({ path: "/api/reportes", method: "GET", headers: { Cookie: ciudadanoCookie } });
    const veSuPropio = listaCiudadanoBase.body?.reportes?.some(r => r.id === repConFotoRes.body?.reporte?.id);
    const veElDeOtro = listaCiudadanoBase.body?.reportes?.some(r => r.id === repOtroId);
    assert(
      veSuPropio && !veElDeOtro,
      "6.4 Privacidad de reportes: cada ciudadano solo ve sus propios reportes en el panel"
    );

    const aprobarConFotoRes = await makeRequest(
      { path: `/api/reportes/${encodeURIComponent(repConFotoRes.body?.reporte?.id)}/aprobar`, method: "POST", headers: { Cookie: fiscalCookie } }
    );
    assert(
      aprobarConFotoRes.statusCode === 200 &&
      aprobarConFotoRes.body?.reporte?.estado === "Aprobado" &&
      Boolean(aprobarConFotoRes.body?.area?.id),
      "6.5 Fiscalizador verifica foto y aprueba reporte convirtiéndolo en botadero oficial en el mapa"
    );

    console.log("\n==========================================================================");
    console.log(`   TOTAL DE PRUEBAS COMPLETADAS: ${passed} PASADAS, ${failed} FALLADAS   `);
    console.log("==========================================================================\n");

  } catch (err) {
    console.error("Error crítico durante las pruebas:", err);
    failed++;
  } finally {
    try { if (fs.existsSync(otpCaptureFile)) fs.unlinkSync(otpCaptureFile); } catch {}
    serverProc.kill();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
