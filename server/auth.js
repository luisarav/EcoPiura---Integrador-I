/**
 * ECOPIURA - Módulo de Autenticación, Sesiones y Control de Acceso basado en Roles (RBAC)
 * Utiliza criptografía nativa de Node.js (PBKDF2 + HMAC-SHA256) sin dependencias externas.
 */

import "dotenv/config";
import crypto from "node:crypto";

const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");
const TOKEN_EXPIRATION_SECONDS = 24 * 60 * 60; // 24 horas

// Definición de Roles y Permisos en el Sistema de Gestión Ambiental
export const ROLES = {
  ADMIN: "ADMIN",
  FISCALIZADOR: "FISCALIZADOR",
  CIUDADANO: "CIUDADANO"
};

export const PERMISOS = {
  VER_MAPA: "VER_MAPA",
  VER_DASHBOARD: "VER_DASHBOARD",
  CREAR_REPORTE: "CREAR_REPORTE",
  MODERAR_REPORTES: "MODERAR_REPORTES",
  INGESTA_AREAS: "INGESTA_AREAS",
  ELIMINAR_REGISTROS: "ELIMINAR_REGISTROS",
  EXPORTAR_DATOS: "EXPORTAR_DATOS"
};

// Permisos asignados a cada Rol
export const PERMISOS_POR_ROL = {
  [ROLES.ADMIN]: [
    PERMISOS.VER_MAPA,
    PERMISOS.VER_DASHBOARD,
    PERMISOS.CREAR_REPORTE,
    PERMISOS.MODERAR_REPORTES,
    PERMISOS.INGESTA_AREAS,
    PERMISOS.ELIMINAR_REGISTROS,
    PERMISOS.EXPORTAR_DATOS
  ],
  [ROLES.FISCALIZADOR]: [
    PERMISOS.VER_MAPA,
    PERMISOS.VER_DASHBOARD,
    PERMISOS.CREAR_REPORTE,
    PERMISOS.MODERAR_REPORTES,
    PERMISOS.INGESTA_AREAS,
    PERMISOS.EXPORTAR_DATOS
  ],
  [ROLES.CIUDADANO]: [
    PERMISOS.VER_MAPA,
    PERMISOS.VER_DASHBOARD,
    PERMISOS.CREAR_REPORTE
  ]
};

/**
 * Genera hash seguro de contraseña usando PBKDF2 (OWASP recommended)
 */
export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return { hash, salt };
}

/**
 * Verifica si una contraseña coincide con el hash almacenado en tiempo constante
 */
export function verifyPassword(password, hash, salt) {
  const computedHash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(computedHash, "hex"), Buffer.from(hash, "hex"));
}

// Cuentas de demostración iniciales con contraseñas pre-hasheadas
const adminCreds = hashPassword("Admin#2026!", "salt_admin_ecopiura_2026");
const adminMaxCreds = hashPassword("Max123!", "salt_admin_max_ecopiura_2026");
const fiscalCreds = hashPassword("Fiscal#2026!", "salt_fiscal_ecopiura_2026");
const ciudadCreds = hashPassword("Ciudadano#2026!", "salt_ciudad_ecopiura_2026");

const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || "luisaravenna06@gmail.com").trim().toLowerCase();

export const USUARIOS = [
  {
    id: "usr_admin_01",
    email: "luisaravenna06@gmail.com",
    nombre: "Ing. Carlos Mendoza",
    especialidad: "Ing.",
    cargo: "Administrador General del Sistema",
    rol: ROLES.ADMIN,
    estado: "Activo",
    hash: adminCreds.hash,
    salt: adminCreds.salt
  },
  {
    id: "usr_admin_02",
    email: "maxlegojaja@gmail.com",
    nombre: "Administrador EcoPiura",
    especialidad: "Ing.",
    cargo: "Administrador del Sistema",
    rol: ROLES.ADMIN,
    estado: "Activo",
    hash: adminMaxCreds.hash,
    salt: adminMaxCreds.salt
  },
  {
    id: "usr_fiscal_02",
    email: "fiscalizador@ecopiura.gob.pe",
    nombre: "Lic. Sofía Valverde",
    especialidad: "Lic.",
    cargo: "Fiscalizadora Ambiental OEFA / MINAM",
    rol: ROLES.FISCALIZADOR,
    zonaAsignada: "Piura - Piura",
    estado: "Activo",
    hash: fiscalCreds.hash,
    salt: fiscalCreds.salt
  },
  {
    id: "usr_ciudad_03",
    email: "ciudadano@ecopiura.gob.pe",
    nombre: "Vecino Vigilante Piurano",
    cargo: "Comunidad y Ciencia Ciudadana",
    rol: ROLES.CIUDADANO,
    estado: "Activo",
    hash: ciudadCreds.hash,
    salt: ciudadCreds.salt
  }
];

let externalUsersResolver = () => [];

/**
 * Registra un proveedor dinámico de usuarios almacenados (ej. fiscalizadores en db.js)
 */
export function setUserLookup(resolverFn) {
  externalUsersResolver = typeof resolverFn === "function" ? resolverFn : () => [];
}

/**
 * Combina usuarios base con usuarios dinámicos persistidos en store.json
 */
export function getAllRegisteredUsers() {
  const dynamicUsers = Array.isArray(externalUsersResolver()) ? externalUsersResolver() : [];
  const merged = new Map();

  for (const u of USUARIOS) {
    merged.set(u.email.toLowerCase(), u);
  }
  for (const u of dynamicUsers) {
    if (u && u.email) {
      merged.set(u.email.toLowerCase(), u);
    }
  }
  return Array.from(merged.values());
}

/**
 * Codifica objeto a Base64URL
 */
function base64UrlEncode(str) {
  return Buffer.from(str)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * Decodifica Base64URL a string
 */
function base64UrlDecode(str) {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) base64 += "=";
  return Buffer.from(base64, "base64").toString("utf8");
}

/**
 * Genera un token de sesión firmado criptográficamente (HMAC-SHA256)
 */
export function createSessionToken(user) {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const exp = Math.floor(Date.now() / 1000) + TOKEN_EXPIRATION_SECONDS;
  const payload = base64UrlEncode(JSON.stringify({
    sub: user.id,
    email: user.email,
    nombre: user.nombre,
    especialidad: user.especialidad || null,
    rol: user.rol,
    cargo: user.cargo,
    exp
  }));

  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${header}.${payload}.${signature}`;
}

/**
 * Verifica y valida un token de sesión firmado
 */
export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  // Comparación en tiempo constante para mitigar ataques de temporización
  if (signature.length !== expectedSig.length) return null;
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const data = JSON.parse(base64UrlDecode(payload));
    const now = Math.floor(Date.now() / 1000);
    if (data.exp && data.exp < now) return null; // Expirado
    return data;
  } catch {
    return null;
  }
}

/**
 * Analiza cookies de la cabecera HTTP
 */
export function parseCookies(cookieHeader = "") {
  const cookies = {};
  cookieHeader.split(";").forEach(cookie => {
    const parts = cookie.split("=");
    const name = parts[0]?.trim();
    const value = parts.slice(1).join("=").trim();
    if (name) cookies[name] = decodeURIComponent(value);
  });
  return cookies;
}

/**
 * Obtiene el usuario autenticado a partir de la petición (Cookie o Header Authorization)
 */
export function getUserFromRequest(req) {
  // 1. Intentar por Cookie HttpOnly 'ecopiura_token'
  const cookies = parseCookies(req.headers.cookie);
  let token = cookies.ecopiura_token;

  // 2. Si no hay cookie, intentar por Bearer header
  if (!token && req.headers.authorization) {
    const authHeader = req.headers.authorization;
    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7).trim();
    }
  }

  if (!token) return null;

  const session = verifySessionToken(token);
  if (!session) return null;

  // Verificar si la cuenta fue suspendida o eliminada posteriormente
  const allUsers = getAllRegisteredUsers();
  const userRecord = allUsers.find(
    u => u.id === session.sub || u.email.toLowerCase() === String(session.email || "").toLowerCase()
  );
  if (session.rol === ROLES.FISCALIZADOR && !userRecord) {
    return null;
  }
  if (userRecord && userRecord.estado === "Suspendido") {
    return null;
  }

  const permisos = PERMISOS_POR_ROL[session.rol] || [];
  return {
    id: session.sub,
    email: session.email,
    nombre: session.nombre,
    especialidad: userRecord?.especialidad || session.especialidad || null,
    cargo: session.cargo,
    rol: session.rol,
    zonaAsignada: userRecord?.zonaAsignada || null,
    permisos
  };
}

// Control de Intentos Fallidos y Bloqueo de Fuerza Bruta (Semana 14 UTP)
const MAX_ATTEMPTS = 5;
const LOCKOUT_TIME_MS = 60 * 1000; // 60 segundos de bloqueo
const loginAttempts = new Map();

/**
 * Valida la robustez de una contraseña según políticas de seguridad UTP
 */
export function validatePasswordPolicy(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }
  if (!/[A-Z]/.test(password)) {
    return "La contraseña debe contener al menos una letra mayúscula.";
  }
  if (!/[a-z]/.test(password)) {
    return "La contraseña debe contener al menos una letra minúscula.";
  }
  if (!/[0-9]/.test(password)) {
    return "La contraseña debe contener al menos un número.";
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return "La contraseña debe contener al menos un carácter especial (!@#$%...).";
  }
  return null;
}

/**
 * Verifica si el usuario o IP se encuentra bloqueado por fuerza bruta
 */
export function checkBruteForce(identifier) {
  const now = Date.now();
  const record = loginAttempts.get(identifier);
  if (record) {
    if (record.lockedUntil && record.lockedUntil > now) {
      const remainingSeconds = Math.ceil((record.lockedUntil - now) / 1000);
      return {
        blocked: true,
        remainingSeconds,
        message: `Acceso temporalmente bloqueado por seguridad: Demasiados intentos fallidos. Intente nuevamente en ${remainingSeconds} segundos.`
      };
    }
    if (record.lockedUntil && record.lockedUntil <= now) {
      loginAttempts.delete(identifier);
    }
  }
  return { blocked: false };
}

/**
 * Registra un intento fallido y activa bloqueo si se alcanza el umbral
 */
export function recordFailedAttempt(identifier) {
  const now = Date.now();
  let record = loginAttempts.get(identifier) || { count: 0, lockedUntil: 0 };
  record.count += 1;
  if (record.count >= MAX_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_TIME_MS;
  }
  loginAttempts.set(identifier, record);
  return {
    attemptsRemaining: Math.max(0, MAX_ATTEMPTS - record.count),
    isLocked: record.count >= MAX_ATTEMPTS,
    lockoutSeconds: 60
  };
}

/**
 * Limpia intentos fallidos tras login exitoso
 */
export function clearFailedAttempts(identifier) {
  loginAttempts.delete(identifier);
}

/**
 * Autentica credenciales y devuelve el usuario y su nuevo token de sesión
 */
export function authenticate(email, password, ip = "127.0.0.1") {
  const identifier = `${String(email).trim().toLowerCase()}_${ip}`;

  const bruteCheck = checkBruteForce(identifier);
  if (bruteCheck.blocked) {
    return {
      ok: false,
      blocked: true,
      status: 429,
      error: bruteCheck.message
    };
  }

  if (!email || !password) {
    return { ok: false, status: 400, error: "Credenciales incompletas." };
  }

  const normalEmail = String(email).trim().toLowerCase();
  const allUsers = getAllRegisteredUsers();
  const user = allUsers.find(u => u.email.toLowerCase() === normalEmail);

  if (!user) {
    const attempt = recordFailedAttempt(identifier);
    const errorMsg = attempt.isLocked
      ? "Acceso bloqueado: Demasiados intentos fallidos consecutivos (5). Espere 60 segundos."
      : `Credenciales inválidas. Intentos restantes antes del bloqueo: ${attempt.attemptsRemaining}`;
    return { ok: false, status: attempt.isLocked ? 429 : 401, error: errorMsg, blocked: attempt.isLocked };
  }

  const rawPass = String(password);
  const trimmedPass = rawPass.trim();
  const valid =
    verifyPassword(rawPass, user.hash, user.salt) ||
    (trimmedPass.length > 0 && trimmedPass !== rawPass && verifyPassword(trimmedPass, user.hash, user.salt));
  if (!valid) {
    const attempt = recordFailedAttempt(identifier);
    const errorMsg = attempt.isLocked
      ? "Acceso bloqueado: Demasiados intentos fallidos consecutivos (5). Espere 60 segundos."
      : `Credenciales inválidas. Intentos restantes antes del bloqueo: ${attempt.attemptsRemaining}`;
    return { ok: false, status: attempt.isLocked ? 429 : 401, error: errorMsg, blocked: attempt.isLocked };
  }

  if (user.estado === "Suspendido") {
    clearFailedAttempts(identifier);
    return {
      ok: false,
      suspended: true,
      status: 403,
      error: "Cuenta suspendida: Tu acceso como Fiscalizador ha sido suspendido por el Administrador."
    };
  }

  // Éxito: limpiar intentos fallidos
  clearFailedAttempts(identifier);
  const permisos = PERMISOS_POR_ROL[user.rol] || [];
  const safeUser = {
    id: user.id,
    email: user.email,
    nombre: user.nombre,
    especialidad: user.especialidad || null,
    cargo: user.cargo,
    rol: user.rol,
    zonaAsignada: user.zonaAsignada || null,
    permisos
  };

  // El rol ADMIN requiere verificación obligatoria 2FA mediante código OTP
  if (user.rol === ROLES.ADMIN) {
    return {
      ok: true,
      requiresOtp: true,
      token: null,
      user: safeUser
    };
  }

  const token = createSessionToken(user);

  return {
    ok: true,
    requiresOtp: false,
    token,
    user: safeUser
  };
}

// =========================================================================
// MOTOR DE CÓDIGOS OTP (6 DÍGITOS, EXPIRACIÓN 5 MIN, MÁXIMO 5 INTENTOS)
// =========================================================================
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const otpChallenges = new Map();

function hashOtpCode(otp, challengeId) {
  return crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${challengeId}:${String(otp).trim()}`)
    .digest("hex");
}

function purgeExpiredOtps() {
  const now = Date.now();
  for (const [id, ch] of otpChallenges.entries()) {
    if (ch.expiresAt <= now) {
      otpChallenges.delete(id);
    }
  }
}

/**
 * Genera un desafío OTP de 6 dígitos con expiración de 5 minutos
 */
export function createOtpChallenge({ purpose, email, payload = {} }) {
  purgeExpiredOtps();
  const challengeId = crypto.randomUUID();
  const otp = String(crypto.randomInt(100000, 1000000));
  const expiresAt = Date.now() + OTP_TTL_MS;

  otpChallenges.set(challengeId, {
    challengeId,
    purpose,
    email: String(email || "").trim().toLowerCase(),
    payload,
    otpHash: hashOtpCode(otp, challengeId),
    expiresAt,
    attempts: 0
  });

  return {
    challengeId,
    otp,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000)
  };
}

/**
 * Valida un código OTP de 6 dígitos en tiempo constante
 */
export function verifyOtpChallenge(challengeId, otpInput, expectedPurpose = null) {
  purgeExpiredOtps();
  const challenge = otpChallenges.get(challengeId);
  if (!challenge) {
    return {
      ok: false,
      status: 400,
      expired: true,
      error: "La sesión de verificación OTP ha expirado o no existe. Solicita un nuevo código."
    };
  }

  if (expectedPurpose && challenge.purpose !== expectedPurpose) {
    return {
      ok: false,
      status: 403,
      error: "Desafío OTP no válido para esta operación."
    };
  }

  if (Date.now() > challenge.expiresAt) {
    otpChallenges.delete(challengeId);
    return {
      ok: false,
      status: 400,
      expired: true,
      error: "El código OTP ha expirado (vigencia de 5 minutos). Solicita uno nuevo."
    };
  }

  const normalizedOtp = String(otpInput || "").trim();
  if (!/^\d{6}$/.test(normalizedOtp)) {
    return {
      ok: false,
      status: 400,
      error: "Ingresa un código OTP válido de 6 dígitos numéricos."
    };
  }

  const providedHash = hashOtpCode(normalizedOtp, challengeId);
  const valid = crypto.timingSafeEqual(
    Buffer.from(providedHash, "hex"),
    Buffer.from(challenge.otpHash, "hex")
  );

  if (!valid) {
    challenge.attempts += 1;
    const remaining = Math.max(0, OTP_MAX_ATTEMPTS - challenge.attempts);
    if (remaining === 0) {
      otpChallenges.delete(challengeId);
      return {
        ok: false,
        status: 429,
        locked: true,
        error: "Demasiados intentos incorrectos con el código OTP. Solicita uno nuevo."
      };
    }
    return {
      ok: false,
      status: 401,
      attemptsRemaining: remaining,
      error: `Código OTP incorrecto. Intentos restantes: ${remaining}`
    };
  }

  // Éxito: código de un solo uso -> eliminar inmediatamente
  otpChallenges.delete(challengeId);
  return {
    ok: true,
    challenge
  };
}

/**
 * Regenera y extiende un desafío OTP existente
 */
export function regenerateOtpChallenge(challengeId) {
  purgeExpiredOtps();
  const challenge = otpChallenges.get(challengeId);
  if (!challenge) return null;

  const otp = String(crypto.randomInt(100000, 1000000));
  challenge.otpHash = hashOtpCode(otp, challengeId);
  challenge.expiresAt = Date.now() + OTP_TTL_MS;
  challenge.attempts = 0;

  return {
    challengeId,
    purpose: challenge.purpose,
    email: challenge.email,
    payload: challenge.payload,
    otp,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000)
  };
}

/**
 * Elimina un desafío OTP (por ejemplo, si falló el envío del correo)
 */
export function deleteOtpChallenge(challengeId) {
  if (challengeId) {
    otpChallenges.delete(challengeId);
  }
}

/**
 * Construye la cabecera Set-Cookie para la sesión
 */
export function buildAuthCookie(token, maxAge = TOKEN_EXPIRATION_SECONDS) {
  return `ecopiura_token=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

/**
 * Construye la cabecera Set-Cookie para destruir la sesión (logout)
 */
export function buildLogoutCookie() {
  return `ecopiura_token=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}
