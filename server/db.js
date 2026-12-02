/**
 * ECOPIURA - Módulo de Almacenamiento Persistente, Validación Estricta y Bitácora de Auditoría
 * Aplica todas las reglas de validación y límites definidos en seguridad.js del lado del servidor.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ROLES, USUARIOS, hashPassword, validatePasswordPolicy } from "./auth.js";
import { initPostgres, queuePostgresSync, getDbStatus } from "./postgres.js";

export { getDbStatus };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, "data");
const STORE_FILE = path.join(DATA_DIR, "store.json");
const INITIAL_AREAS_FILE = path.join(DATA_DIR, "initial_areas.json");
const INITIAL_INCIDENCIAS_FILE = path.join(DATA_DIR, "initial_incidencias.json");

// Límites de entrada (idénticos a seguridad.js y frontend)
export const LIMITES = {
  tituloMax: 100,
  descripcionMax: 500,
  nombreAreaMax: 80,
  hectareas: { min: 0.1, max: 1000 },
  toneladas: { min: 0.1, max: 2000 },
  distanciaEcosistemaKm: { min: 0, max: 100 },
  lat: { min: -6.5, max: -4.0 },
  lng: { min: -81.5, max: -79.0 }
};

export function esc(valor) {
  const mapa = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" };
  return String(valor ?? "").replace(/[&<>"'`]/g, c => mapa[c]);
}

export function limpiarTexto(valor, max) {
  return String(valor ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

export function enRango(n, { min, max }) {
  return typeof n === "number" && Number.isFinite(n) && n >= min && n <= max;
}

export function coordenadasEnPiura(lat, lng) {
  return enRango(lat, LIMITES.lat) && enRango(lng, LIMITES.lng);
}

// Estructura en memoria
let store = {
  areas: [],
  incidencias: [],
  auditLogs: [],
  fiscalizadores: [],
  ciudadanos: [],
  notifications: []
};

let notificationSubscriber = null;

/**
 * Registra un listener en tiempo real para emitir notificaciones (ej. SSE)
 */
export function setNotificationListener(fn) {
  notificationSubscriber = typeof fn === "function" ? fn : null;
}

function createDefaultFiscalizadorSeed() {
  const baseFiscal = USUARIOS.find(u => u.rol === ROLES.FISCALIZADOR);
  if (!baseFiscal) return [];
  return [
    {
      id: baseFiscal.id,
      email: baseFiscal.email,
      nombre: baseFiscal.nombre,
      especialidad: baseFiscal.especialidad || "Lic.",
      cargo: baseFiscal.cargo,
      rol: ROLES.FISCALIZADOR,
      zonaAsignada: baseFiscal.zonaAsignada || "Piura - Piura",
      estado: "Activo",
      hash: baseFiscal.hash,
      salt: baseFiscal.salt,
      fechaRegistro: "2026-01-15T08:00:00.000Z"
    }
  ];
}

/**
 * Carga o inicializa el almacén de datos (PostgreSQL si DATABASE_URL está configurado, o store.json)
 */
export async function initStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  let loadedFromFile = false;
  if (fs.existsSync(STORE_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(STORE_FILE, "utf8"));
      const fiscalizadores = Array.isArray(data.fiscalizadores)
        ? data.fiscalizadores
        : createDefaultFiscalizadorSeed();
      store = {
        areas: Array.isArray(data.areas) ? data.areas : [],
        incidencias: Array.isArray(data.incidencias) ? data.incidencias : [],
        auditLogs: Array.isArray(data.auditLogs) ? data.auditLogs : [],
        fiscalizadores,
        ciudadanos: Array.isArray(data.ciudadanos) ? data.ciudadanos : [],
        notifications: Array.isArray(data.notifications) ? data.notifications : []
      };
      loadedFromFile = true;
    } catch (e) {
      console.warn("[DB] Error al leer store.json, re-sembrando datos iniciales:", e.message);
    }
  }

  if (!loadedFromFile) {
    // Cargar semillas iniciales
    let initialAreas = [];
    let initialIncidencias = [];

    if (fs.existsSync(INITIAL_AREAS_FILE)) {
      try {
        initialAreas = JSON.parse(fs.readFileSync(INITIAL_AREAS_FILE, "utf8"));
      } catch {}
    }

    if (fs.existsSync(INITIAL_INCIDENCIAS_FILE)) {
      try {
        initialIncidencias = JSON.parse(fs.readFileSync(INITIAL_INCIDENCIAS_FILE, "utf8"));
      } catch {}
    }

    store = {
      areas: initialAreas,
      incidencias: initialIncidencias,
      fiscalizadores: createDefaultFiscalizadorSeed(),
      ciudadanos: [],
      notifications: [],
      auditLogs: [
        {
          id: "log_init",
          fecha: new Date().toISOString(),
          accion: "SISTEMA_INICIALIZADO",
          usuario: "system",
          detalles: "Base de datos inicializada con áreas degradadas OEFA y reportes iniciales.",
          ip: "127.0.0.1"
        }
      ]
    };
  }

  // Si hay DATABASE_URL configurado, inicializar PostgreSQL y usar sus datos persistentes
  const pgResult = await initPostgres(USUARIOS, store);
  if (pgResult.ok && pgResult.data) {
    store = pgResult.data;
    return;
  }

  if (!loadedFromFile) {
    saveStore();
  }
}

/**
 * Persiste el almacén en PostgreSQL (si está activo) y en disco local de forma atómica
 */
export function saveStore() {
  queuePostgresSync(store);
  try {
    const tmpFile = `${STORE_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), "utf8");
    fs.renameSync(tmpFile, STORE_FILE);
  } catch (e) {
    console.error("[DB] Error guardando store.json:", e);
  }
}

/**
 * Registra una acción en la bitácora de auditoría
 */
export function logAudit(accion, usuario, detalles, ip = "127.0.0.1") {
  const log = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    fecha: new Date().toISOString(),
    accion,
    usuario: usuario ? `${usuario.nombre} (${usuario.rol})` : "Anónimo",
    usuarioId: usuario?.id || null,
    detalles,
    ip
  };
  store.auditLogs.unshift(log);
  if (store.auditLogs.length > 500) store.auditLogs.pop(); // Mantener últimas 500 entradas
  saveStore();
  return log;
}

/**
 * Obtiene todas las áreas degradadas
 */
export function getAreas() {
  return store.areas;
}

/**
 * Valida y añade una nueva área degradada (requiere rol FISCALIZADOR o ADMIN)
 */
export function addArea(rawArea, usuario, ip, options = {}) {
  if (!rawArea || typeof rawArea !== "object") {
    throw new Error("Datos de área inválidos");
  }

  const nombre = limpiarTexto(rawArea.nombre, LIMITES.nombreAreaMax);
  const distrito = limpiarTexto(rawArea.distrito, 50);
  const provincia = limpiarTexto(rawArea.provincia, 50) || "Piura";
  const categoria = rawArea.categoria === "Recuperación" ? "Recuperación" : "Reconversión";
  const ubigeo = /^\d{6}$/.test(String(rawArea.ubigeo)) ? String(rawArea.ubigeo) : "200101";

  const ext = parseFloat(rawArea.extensionHa);
  const ton = parseFloat(rawArea.toneladasDiarias);
  const distRio = parseFloat(rawArea.distanciaEcosistemaKm);

  if (!nombre || nombre.length < 3) {
    throw new Error("El nombre del botadero debe tener entre 3 y 80 caracteres");
  }
  if (!enRango(ext, LIMITES.hectareas)) {
    throw new Error(`La extensión debe estar entre ${LIMITES.hectareas.min} y ${LIMITES.hectareas.max} ha`);
  }
  if (!enRango(ton, LIMITES.toneladas)) {
    throw new Error(`Las toneladas diarias deben estar entre ${LIMITES.toneladas.min} y ${LIMITES.toneladas.max} t/d`);
  }
  if (!enRango(distRio, LIMITES.distanciaEcosistemaKm)) {
    throw new Error(`La distancia a ríos debe estar entre 0 y ${LIMITES.distanciaEcosistemaKm.max} km`);
  }

  const lat = parseFloat(rawArea.coordenadas?.lat ?? rawArea.lat);
  const lng = parseFloat(rawArea.coordenadas?.lng ?? rawArea.lng);

  if (!coordenadasEnPiura(lat, lng)) {
    throw new Error("Las coordenadas deben situarse dentro del departamento de Piura (Lat [-6.5 a -4.0], Lng [-81.5 a -79.0])");
  }

  const maxId = store.areas.reduce((max, a) => Math.max(max, a.id || 0), 91);
  const nextId = maxId + 1;
  const codigoOefa = rawArea.codigoOefa ? limpiarTexto(rawArea.codigoOefa, 20) : `OEFA-PIU-${String(nextId).padStart(3, "0")}`;

  const nuevaArea = {
    id: nextId,
    codigoOefa,
    nombre,
    distrito,
    provincia,
    ubigeo,
    categoria,
    coordenadas: { lat, lng },
    extensionHa: ext,
    toneladasDiarias: ton,
    distanciaEcosistemaKm: distRio,
    presenciaQuema: Boolean(rawArea.presenciaQuema),
    crianzaAnimales: Boolean(rawArea.crianzaAnimales),
    prioridadCalculada: rawArea.prioridadCalculada || "MEDIO",
    scorePrioridad: typeof rawArea.scorePrioridad === "number" ? rawArea.scorePrioridad : 0.5,
    descripcion: limpiarTexto(rawArea.descripcion || "Área degradada registrada a través de la plataforma EcoPiura", 500),
    poblacionCercana: limpiarTexto(rawArea.poblacionCercana || "Población y caseríos en radio de influencia", 100),
    habitantesRadioImpacto: limpiarTexto(rawArea.habitantesRadioImpacto || "~5,000 hab", 50),
    propuestaReubicacion: limpiarTexto(rawArea.propuestaReubicacion || "", 300),
    zonaAptaReubicacion: limpiarTexto(rawArea.zonaAptaReubicacion || "Pampa El Cenizo - Km 24 Vía Piura-Paita", 100),
    creadoPor: usuario?.email || "sistema",
    fechaCreacion: new Date().toISOString()
  };

  store.areas.push(nuevaArea);
  logAudit("CREAR_AREA_DEGRADADA", usuario, `Nuevo botadero registrado: ${nombre} (${codigoOefa})`, ip);
  if (!options.skipNotification && usuario) {
    createNotification({
      tipo: "NUEVO_BOTADERO",
      titulo: "Nuevo botadero oficial registrado",
      mensaje: `${usuario.nombre} (${usuario.rol}) agregó "${nombre}" en ${distrito}.`,
      targetRole: ROLES.ADMIN,
      distrito,
      actorNombre: usuario.nombre,
      actorRol: usuario.rol
    });
  }
  saveStore();

  return nuevaArea;
}

/**
 * Obtiene todos los reportes ciudadanos
 */
export function getReportes() {
  return store.incidencias;
}

/**
 * Registra un nuevo reporte ciudadano
 */
export function addReporte(rawReporte, usuario, ip) {
  if (!rawReporte || typeof rawReporte !== "object") {
    throw new Error("Datos de reporte inválidos");
  }

  const titulo = limpiarTexto(rawReporte.titulo, LIMITES.tituloMax) || "Hallazgo en Campo";
  const distrito = limpiarTexto(rawReporte.distrito, 50) || "Piura";
  const descripcion = limpiarTexto(rawReporte.descripcion, LIMITES.descripcionMax);

  const nivelesValidos = ["Reporte Comunitario", "Verificado en Campo", "Insumo para Denuncia SINADA"];
  const nivelEvidencia = nivelesValidos.includes(rawReporte.nivelEvidencia)
    ? rawReporte.nivelEvidencia
    : "Reporte Comunitario";

  const lat = parseFloat(rawReporte.lat);
  const lng = parseFloat(rawReporte.lng);

  if (!coordenadasEnPiura(lat, lng)) {
    throw new Error("La ubicación del reporte debe estar dentro del departamento de Piura");
  }

  let evidenciaFoto = null;
  if (typeof rawReporte.evidenciaFoto === "string" && rawReporte.evidenciaFoto.trim()) {
    const rawFoto = rawReporte.evidenciaFoto.trim();
    const isValidImageDataUrl = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(rawFoto);
    if (!isValidImageDataUrl) {
      throw new Error("Formato de fotografía inválido. Usa JPG, PNG o WEBP.");
    }
    if (rawFoto.length > 2.5 * 1024 * 1024) {
      throw new Error("La fotografía es demasiado pesada. Máximo 2 MB.");
    }
    evidenciaFoto = rawFoto;
  }

  const maxCorrelativo = store.incidencias.reduce((max, item) => {
    const match = String(item.codigo || item.id || "").match(/(\d+)$/);
    return Math.max(max, match ? parseInt(match[1], 10) : 0);
  }, 0);
  const correlativo = String(maxCorrelativo + 1).padStart(3, "0");
  const nuevo = {
    id: `REP-2026-${correlativo}`,
    codigo: `ECO-REP-${correlativo}`,
    fecha: new Date().toISOString().replace("T", " ").substring(0, 16),
    distrito,
    titulo,
    descripcion,
    lat,
    lng,
    quemaActiva: Boolean(rawReporte.quemaActiva),
    nivelEvidencia,
    evidenciaFoto,
    estado: "Pendiente",
    reportanteId: usuario?.id || null,
    reportanteEmail: usuario?.email || null,
    reportante: usuario ? `${usuario.nombre} (${usuario.rol})` : "Ciudadano Anónimo",
    ipReportante: ip
  };

  store.incidencias.unshift(nuevo);
  logAudit("CREAR_REPORTE", usuario, `Reporte registrado: ${nuevo.codigo} - ${titulo} en ${distrito}`, ip);

  // Disparadores de notificaciones por rol al ingresar un nuevo reporte
  // 1. Ciudadano dueño del reporte: confirmación de entrega
  if (usuario && usuario.rol === ROLES.CIUDADANO) {
    createNotification({
      tipo: "REPORTE_ENTREGADO",
      titulo: "Tu reporte ha sido entregado",
      mensaje: `Tu reporte ${nuevo.codigo} ("${titulo}") fue entregado y está pendiente de revisión.`,
      targetRole: ROLES.CIUDADANO,
      targetUserId: usuario.id,
      targetEmail: usuario.email,
      distrito,
      reporteId: nuevo.id
    });
  }

  // 2. Fiscalizadores: nuevo reporte disponible o asignado para revisión
  createNotification({
    tipo: "NUEVO_REPORTE",
    titulo: "Nuevo reporte ciudadano recibido",
    mensaje: `${nuevo.codigo} en ${distrito}: "${titulo}" (${nuevo.quemaActiva ? "Quema activa" : "Disponible para revisión"}).`,
    targetRole: ROLES.FISCALIZADOR,
    distrito,
    reporteId: nuevo.id,
    actorNombre: usuario?.nombre || "Ciudadano",
    actorRol: usuario?.rol || ROLES.CIUDADANO
  });

  // 3. Administrador: notificación global de nuevo reporte ingresado
  createNotification({
    tipo: "NUEVO_REPORTE",
    titulo: "Nuevo reporte ingresado al sistema",
    mensaje: `${nuevo.reportante} registró ${nuevo.codigo} en ${distrito}: "${titulo}".`,
    targetRole: ROLES.ADMIN,
    distrito,
    reporteId: nuevo.id,
    actorNombre: usuario?.nombre || "Ciudadano",
    actorRol: usuario?.rol || ROLES.CIUDADANO
  });

  saveStore();

  return nuevo;
}

/**
 * Modera o actualiza el estado de un reporte (requiere FISCALIZADOR o ADMIN)
 */
export function updateReporteEstado(id, nuevoEstado, usuario, ip) {
  const estadosValidos = ["Pendiente", "En Inspección", "Atendido", "Aprobado", "Rechazado"];
  if (!estadosValidos.includes(nuevoEstado)) {
    throw new Error(`Estado no válido. Opciones: ${estadosValidos.join(", ")}`);
  }

  const reporte = store.incidencias.find(i => i.id === id || i.codigo === id);
  if (!reporte) {
    throw new Error("Reporte no encontrado");
  }

  const estadoAnterior = reporte.estado;
  reporte.estado = nuevoEstado;
  reporte.actualizadoPor = usuario?.email || "sistema";
  if (["Aprobado", "En Inspección", "Atendido"].includes(nuevoEstado)) {
    reporte.validadoPor = usuario?.email || "sistema";
  }
  reporte.fechaActualizacion = new Date().toISOString();

  logAudit(
    "MODERAR_REPORTE",
    usuario,
    `Estado de reporte ${reporte.codigo} cambiado de "${estadoAnterior}" a "${nuevoEstado}"`,
    ip
  );

  // Notificación al Ciudadano dueño del reporte
  if (reporte.reportanteId || reporte.reportanteEmail) {
    const mapCiudadano = {
      "En Inspección": {
        titulo: "Tu reporte ha sido visto/revisado",
        mensaje: `El reporte ${reporte.codigo} está siendo inspeccionado por ${usuario?.nombre || "un fiscalizador"}.`
      },
      "Aprobado": {
        titulo: "Tu reporte ha sido aprobado",
        mensaje: `Tu reporte ${reporte.codigo} fue visto, validado y aprobado por ${usuario?.nombre || "fiscalización"}.`
      },
      "Atendido": {
        titulo: "Tu reporte ha sido atendido",
        mensaje: `Tu reporte ${reporte.codigo} en ${reporte.distrito} fue marcado como atendido.`
      },
      "Rechazado": {
        titulo: "Tu reporte ha sido revisado",
        mensaje: `Tu reporte ${reporte.codigo} fue revisado y marcado como rechazado.`
      }
    };
    const info = mapCiudadano[nuevoEstado];
    if (info) {
      createNotification({
        tipo: "REPORTE_ESTADO",
        titulo: info.titulo,
        mensaje: info.mensaje,
        targetRole: ROLES.CIUDADANO,
        targetUserId: reporte.reportanteId || null,
        targetEmail: reporte.reportanteEmail || null,
        distrito: reporte.distrito,
        reporteId: reporte.id
      });
    }
  }

  // Notificación global para ADMIN sobre actividad de fiscalizadores
  if (usuario) {
    const accionVerbo = nuevoEstado === "Rechazado"
      ? "rechazó"
      : nuevoEstado === "En Inspección"
        ? "revisó (En Inspección)"
        : nuevoEstado === "Atendido"
          ? "marcó como atendido"
          : `actualizó a ${nuevoEstado}`;
    createNotification({
      tipo: "ACTIVIDAD_FISCALIZADOR",
      titulo: "Actividad de fiscalización",
      mensaje: `${usuario.nombre} (${usuario.rol}) ${accionVerbo} el reporte ${reporte.codigo} en ${reporte.distrito}.`,
      targetRole: ROLES.ADMIN,
      distrito: reporte.distrito,
      reporteId: reporte.id,
      actorNombre: usuario.nombre,
      actorRol: usuario.rol
    });
  }

  saveStore();

  return reporte;
}

/**
 * Aprueba un reporte ciudadano y lo convierte en un botadero oficial en el mapa
 * (requiere FISCALIZADOR o ADMIN)
 */
export function aprobarReporteYCrearBotadero(id, usuario, ip) {
  const reporte = store.incidencias.find(i => i.id === id || i.codigo === id);
  if (!reporte) {
    throw new Error("Reporte no encontrado");
  }

  reporte.estado = "Aprobado";
  reporte.actualizadoPor = usuario?.email || "sistema";
  reporte.validadoPor = usuario?.email || "sistema";
  reporte.fechaActualizacion = new Date().toISOString();

  let nuevaArea = null;
  if (reporte.areaGeneradaId) {
    nuevaArea = store.areas.find(a => a.id === reporte.areaGeneradaId) || null;
  }

  if (!nuevaArea) {
    const nombreBase = limpiarTexto(reporte.titulo, LIMITES.nombreAreaMax);
    const nombre = nombreBase.length >= 3 ? nombreBase : `Botadero ${reporte.distrito} (${reporte.codigo})`;
    nuevaArea = addArea({
      nombre,
      distrito: reporte.distrito || "Piura",
      provincia: "Piura",
      ubigeo: "200101",
      categoria: "Recuperación",
      extensionHa: 2.5,
      toneladasDiarias: 15,
      distanciaEcosistemaKm: 1.5,
      presenciaQuema: Boolean(reporte.quemaActiva),
      crianzaAnimales: false,
      prioridadCalculada: reporte.quemaActiva ? "ALTO" : "MEDIO",
      scorePrioridad: reporte.quemaActiva ? 0.78 : 0.55,
      descripcion: reporte.descripcion || `Botadero validado oficialmente a partir del reporte ${reporte.codigo}.`,
      coordenadas: { lat: reporte.lat, lng: reporte.lng }
    }, usuario, ip, { skipNotification: true });
    nuevaArea.estadoFiscalizacion = "Aprobado desde Reporte Ciudadano";
    nuevaArea.origenReporteCodigo = reporte.codigo;
    reporte.areaGeneradaId = nuevaArea.id;
  }

  logAudit(
    "APROBAR_REPORTE_A_BOTADERO",
    usuario,
    `Reporte ${reporte.codigo} aprobado y convertido en botadero oficial (${nuevaArea.codigoOefa})`,
    ip
  );

  // Notificación al Ciudadano dueño del reporte
  if (reporte.reportanteId || reporte.reportanteEmail) {
    createNotification({
      tipo: "REPORTE_ESTADO",
      titulo: "Tu reporte ha sido visto y aprobado",
      mensaje: `Tu reporte ${reporte.codigo} fue aprobado por ${usuario?.nombre || "fiscalización"} y convertido en botadero oficial en el mapa.`,
      targetRole: ROLES.CIUDADANO,
      targetUserId: reporte.reportanteId || null,
      targetEmail: reporte.reportanteEmail || null,
      distrito: reporte.distrito,
      reporteId: reporte.id
    });
  }

  // Notificación al ADMIN sobre actividad del fiscalizador
  if (usuario) {
    createNotification({
      tipo: "ACTIVIDAD_FISCALIZADOR",
      titulo: "Reporte aprobado por fiscalización",
      mensaje: `${usuario.nombre} (${usuario.rol}) aprobó y validó el reporte ${reporte.codigo} en ${reporte.distrito} como botadero oficial.`,
      targetRole: ROLES.ADMIN,
      distrito: reporte.distrito,
      reporteId: reporte.id,
      actorNombre: usuario.nombre,
      actorRol: usuario.rol
    });
  }

  saveStore();

  return { reporte, area: nuevaArea };
}

/**
 * Elimina un botadero / área degradada del sistema (requiere rol ADMIN)
 */
export function deleteArea(id, usuario, ip) {
  const numId = Number(id);
  const index = store.areas.findIndex(a => a.id === numId || a.codigoOefa === id);
  if (index === -1) {
    throw new Error("Botadero o área degradada no encontrada");
  }

  const eliminado = store.areas.splice(index, 1)[0];
  logAudit("ELIMINAR_AREA_DEGRADADA", usuario, `Botadero eliminado: ${eliminado.nombre} (${eliminado.codigoOefa})`, ip);
  saveStore();

  return { ok: true, eliminado };
}

/**
 * Elimina un reporte del sistema (requiere rol ADMIN)
 */
export function deleteReporte(id, usuario, ip) {
  const index = store.incidencias.findIndex(i => i.id === id || i.codigo === id);
  if (index === -1) {
    throw new Error("Reporte no encontrado");
  }

  const eliminado = store.incidencias.splice(index, 1)[0];
  logAudit("ELIMINAR_REPORTE", usuario, `Reporte eliminado: ${eliminado.codigo} (${eliminado.titulo})`, ip);
  saveStore();

  return { ok: true, eliminado };
}

/**
 * Devuelve lista cruda de fiscalizadores y ciudadanos registrados (uso interno de autenticación)
 */
export function getFiscalizadoresRaw() {
  return [...store.fiscalizadores, ...store.ciudadanos];
}

function isEmailAlreadyRegistered(email) {
  const normal = String(email || "").trim().toLowerCase();
  return (
    USUARIOS.some(u => u.email.toLowerCase() === normal) ||
    store.fiscalizadores.some(f => f.email.toLowerCase() === normal) ||
    store.ciudadanos.some(c => c.email.toLowerCase() === normal)
  );
}

/**
 * Valida y prepara los datos de un nuevo Ciudadano previo a validar la existencia de su correo
 */
export function prepareCiudadanoRegistration(rawData) {
  if (!rawData || typeof rawData !== "object") {
    throw new Error("Datos de registro inválidos");
  }

  const nombre = limpiarTexto(rawData.nombre, 100);
  const email = limpiarTexto(rawData.email, 120).toLowerCase();
  const password = String(rawData.password || "");

  if (!nombre || nombre.length < 3) {
    throw new Error("El nombre completo debe tener al menos 3 caracteres.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new Error("Ingresa un correo electrónico válido.");
  }

  const policyError = validatePasswordPolicy(password);
  if (policyError) {
    throw new Error(policyError);
  }

  if (isEmailAlreadyRegistered(email)) {
    throw new Error("Ya existe una cuenta registrada con ese correo electrónico.");
  }

  const { hash, salt } = hashPassword(password);
  return { nombre, email, hash, salt };
}

/**
 * Guarda definitivamente la cuenta de un Ciudadano validado
 */
export function commitCiudadanoRegistration(preparedData, ip) {
  if (!preparedData || !preparedData.email) {
    throw new Error("Datos de ciudadano preparados inválidos");
  }
  if (isEmailAlreadyRegistered(preparedData.email)) {
    throw new Error("Ya existe una cuenta registrada con ese correo electrónico.");
  }

  const nuevo = {
    id: `usr_ciudad_${Date.now()}`,
    email: preparedData.email,
    nombre: preparedData.nombre,
    cargo: "Comunidad y Ciencia Ciudadana",
    rol: ROLES.CIUDADANO,
    estado: "Activo",
    hash: preparedData.hash,
    salt: preparedData.salt,
    fechaRegistro: new Date().toISOString()
  };

  store.ciudadanos.unshift(nuevo);
  logAudit("REGISTRO_CIUDADANO", nuevo, `Nuevo ciudadano registrado: ${nuevo.nombre} (${nuevo.email})`, ip);
  saveStore();

  return nuevo;
}

/**
 * Registra una nueva cuenta con rol CIUDADANO desde la pantalla de login
 */
export function addCiudadano(rawData, ip) {
  const prepared = prepareCiudadanoRegistration(rawData);
  return commitCiudadanoRegistration(prepared, ip);
}

function normalizarEspecialidad(valor) {
  const raw = limpiarTexto(valor, 30).toLowerCase().replace(/\.+$/, "");
  if (raw === "lic" || raw === "licenciatura") return "Lic.";
  if (raw === "ing" || raw === "ingeniería" || raw === "ingenieria") return "Ing.";
  return null;
}

function inferirEspecialidadDesdeNombre(nombre = "") {
  const lower = String(nombre).trim().toLowerCase();
  if (lower.startsWith("ing.")) return "Ing.";
  if (lower.startsWith("lic.")) return "Lic.";
  return "";
}

function formatFiscalizadorPublic(f) {
  const emailLower = String(f.email || "").toLowerCase();
  const reportesValidados = store.incidencias.filter(i => {
    const actor = String(i.validadoPor || i.actualizadoPor || "").toLowerCase();
    return actor === emailLower && ["Aprobado", "En Inspección", "Atendido"].includes(i.estado);
  }).length;
  const botaderosAgregados = store.areas.filter(
    a => String(a.creadoPor || "").toLowerCase() === emailLower
  ).length;

  return {
    id: f.id,
    nombre: f.nombre,
    especialidad: f.especialidad || inferirEspecialidadDesdeNombre(f.nombre),
    email: f.email,
    cargo: f.cargo,
    rol: f.rol,
    zonaAsignada: f.zonaAsignada,
    estado: f.estado || "Activo",
    fechaRegistro: f.fechaRegistro,
    reportesValidados,
    botaderosAgregados,
    totalActividad: reportesValidados + botaderosAgregados
  };
}

/**
 * Lista de fiscalizadores con métricas de actividad (solo ADMIN)
 */
export function getFiscalizadores() {
  return store.fiscalizadores.map(formatFiscalizadorPublic);
}

/**
 * Valida y prepara los datos de un nuevo fiscalizador antes de enviar OTP
 */
export function prepareFiscalizadorRegistration(rawData) {
  if (!rawData || typeof rawData !== "object") {
    throw new Error("Datos de fiscalizador inválidos");
  }

  const nombre = limpiarTexto(rawData.nombre, 100);
  const especialidad = normalizarEspecialidad(rawData.especialidad);
  const email = limpiarTexto(rawData.email, 120).toLowerCase();
  const zonaAsignada = limpiarTexto(rawData.zonaAsignada, 100);
  const password = String(rawData.password || "");

  if (!especialidad) {
    throw new Error("Debes seleccionar una especialidad / carrera válida (Lic. o Ing.).");
  }
  if (!nombre || nombre.length < 3) {
    throw new Error("El nombre completo debe tener al menos 3 caracteres.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Ingresa un correo institucional válido.");
  }
  if (!zonaAsignada || zonaAsignada.length < 2) {
    throw new Error("Debes asignar una Provincia/Distrito en Piura.");
  }

  const policyError = validatePasswordPolicy(password);
  if (policyError) {
    throw new Error(policyError);
  }

  if (isEmailAlreadyRegistered(email)) {
    throw new Error("Ya existe una cuenta registrada con ese correo institucional.");
  }

  const { hash, salt } = hashPassword(password);
  return {
    nombre,
    especialidad,
    email,
    zonaAsignada,
    hash,
    salt
  };
}

/**
 * Guarda definitivamente la cuenta del fiscalizador tras verificar OTP
 */
export function commitFiscalizadorRegistration(preparedData, adminUser, ip) {
  if (!preparedData || !preparedData.email) {
    throw new Error("Datos de fiscalizador preparados inválidos");
  }
  if (isEmailAlreadyRegistered(preparedData.email)) {
    throw new Error("Ya existe una cuenta registrada con ese correo institucional.");
  }

  const especialidad = normalizarEspecialidad(preparedData.especialidad) || "Lic.";
  const nuevo = {
    id: `usr_fiscal_${Date.now()}`,
    email: preparedData.email,
    nombre: preparedData.nombre,
    especialidad,
    cargo: "Fiscalizador Ambiental OEFA / MINAM",
    rol: ROLES.FISCALIZADOR,
    zonaAsignada: preparedData.zonaAsignada,
    estado: "Activo",
    hash: preparedData.hash,
    salt: preparedData.salt,
    fechaRegistro: new Date().toISOString()
  };

  store.fiscalizadores.unshift(nuevo);
  logAudit(
    "REGISTRAR_FISCALIZADOR_OTP",
    adminUser,
    `Nuevo fiscalizador activado tras verificación OTP: ${nuevo.especialidad} ${nuevo.nombre} (${nuevo.email}) - Zona: ${nuevo.zonaAsignada}`,
    ip
  );
  saveStore();

  return formatFiscalizadorPublic(nuevo);
}

/**
 * Registra una nueva cuenta institucional de Fiscalizador (directo)
 */
export function addFiscalizador(rawData, adminUser, ip) {
  const prepared = prepareFiscalizadorRegistration(rawData);
  return commitFiscalizadorRegistration(prepared, adminUser, ip);
}

/**
 * Cambia el estado de un fiscalizador entre Activo y Suspendido (solo ADMIN)
 */
export function updateFiscalizadorEstado(id, nuevoEstado, adminUser, ip) {
  const estadosValidos = ["Activo", "Suspendido"];
  if (!estadosValidos.includes(nuevoEstado)) {
    throw new Error("Estado no válido. Opciones: Activo, Suspendido");
  }

  const fiscal = store.fiscalizadores.find(f => f.id === id);
  if (!fiscal) {
    throw new Error("Fiscalizador no encontrado");
  }

  const estadoAnterior = fiscal.estado || "Activo";
  fiscal.estado = nuevoEstado;
  fiscal.fechaActualizacion = new Date().toISOString();

  logAudit(
    "CAMBIAR_ESTADO_FISCALIZADOR",
    adminUser,
    `Estado de fiscalizador ${fiscal.nombre} (${fiscal.email}) cambiado de "${estadoAnterior}" a "${nuevoEstado}"`,
    ip
  );
  saveStore();

  return formatFiscalizadorPublic(fiscal);
}

/**
 * Elimina un fiscalizador registrado por ID o correo (solo ADMIN, protegiendo cuentas ADMIN)
 */
export function deleteFiscalizador(idOrEmail, adminUser, ip) {
  const targetRaw = String(idOrEmail || "").trim();
  const targetLower = targetRaw.toLowerCase();
  const adminEmail = String(process.env.ADMIN_EMAIL || "luisaravenna06@gmail.com").trim().toLowerCase();

  const isProtectedAdmin =
    !targetRaw ||
    targetLower === adminEmail ||
    USUARIOS.some(
      u => u.rol === ROLES.ADMIN && (String(u.id).toLowerCase() === targetLower || String(u.email).toLowerCase() === targetLower)
    );

  if (isProtectedAdmin) {
    throw new Error("Acceso denegado: No se puede eliminar la cuenta del Administrador.");
  }

  const index = store.fiscalizadores.findIndex(
    f => String(f.id) === targetRaw || String(f.email || "").trim().toLowerCase() === targetLower
  );
  if (index === -1) {
    throw new Error("Fiscalizador no encontrado");
  }

  const eliminado = store.fiscalizadores.splice(index, 1)[0];
  logAudit(
    "ELIMINAR_FISCALIZADOR",
    adminUser,
    `Fiscalizador eliminado: ${eliminado.nombre} (${eliminado.email})`,
    ip
  );
  saveStore();

  return { ok: true, eliminado: formatFiscalizadorPublic(eliminado) };
}

// =========================================================================
// SISTEMA DE NOTIFICACIONES POR ROL (CON SOPORTE TIEMPO REAL)
// =========================================================================

export function createNotification(data) {
  const notif = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    fecha: new Date().toISOString(),
    tipo: data.tipo || "INFO",
    titulo: limpiarTexto(data.titulo, 120),
    mensaje: limpiarTexto(data.mensaje, 320),
    targetRole: data.targetRole,
    targetUserId: data.targetUserId || null,
    targetEmail: data.targetEmail ? String(data.targetEmail).toLowerCase() : null,
    distrito: data.distrito || null,
    reporteId: data.reporteId || null,
    actorNombre: data.actorNombre || null,
    actorRol: data.actorRol || null,
    leidaPor: []
  };

  store.notifications.unshift(notif);
  if (store.notifications.length > 300) {
    store.notifications.length = 300;
  }

  if (notificationSubscriber) {
    try {
      notificationSubscriber(notif);
    } catch {}
  }

  return notif;
}

export function isNotificationVisibleToUser(notif, user) {
  if (!notif || !user) return false;
  if (user.rol === ROLES.ADMIN) {
    return notif.targetRole === ROLES.ADMIN;
  }
  if (user.rol === ROLES.FISCALIZADOR) {
    return notif.targetRole === ROLES.FISCALIZADOR;
  }
  if (user.rol === ROLES.CIUDADANO) {
    if (notif.targetRole !== ROLES.CIUDADANO) return false;
    const matchId = notif.targetUserId && user.id && notif.targetUserId === user.id;
    const matchEmail = notif.targetEmail && user.email && notif.targetEmail.toLowerCase() === user.email.toLowerCase();
    return Boolean(matchId || matchEmail);
  }
  return false;
}

export function formatNotificationForUser(notif, user) {
  const userKey = user.id || user.email;
  const leida = Array.isArray(notif.leidaPor) && notif.leidaPor.includes(userKey);
  const enTuZona = user.rol === ROLES.FISCALIZADOR && Boolean(
    user.zonaAsignada &&
    notif.distrito &&
    user.zonaAsignada.toLowerCase().includes(notif.distrito.toLowerCase())
  );

  return {
    id: notif.id,
    fecha: notif.fecha,
    tipo: notif.tipo,
    titulo: notif.titulo,
    mensaje: notif.mensaje,
    distrito: notif.distrito,
    reporteId: notif.reporteId,
    actorNombre: notif.actorNombre,
    actorRol: notif.actorRol,
    enTuZona,
    leida
  };
}

export function getNotificationsForUser(user) {
  const visibles = store.notifications
    .filter(n => isNotificationVisibleToUser(n, user))
    .slice(0, 40)
    .map(n => formatNotificationForUser(n, user));

  const unreadCount = visibles.filter(n => !n.leida).length;
  return {
    notifications: visibles,
    unreadCount
  };
}

export function markNotificationRead(notifId, user) {
  const notif = store.notifications.find(n => n.id === notifId);
  if (!notif || !isNotificationVisibleToUser(notif, user)) {
    throw new Error("Notificación no encontrada");
  }
  const userKey = user.id || user.email;
  if (!Array.isArray(notif.leidaPor)) notif.leidaPor = [];
  if (!notif.leidaPor.includes(userKey)) {
    notif.leidaPor.push(userKey);
    saveStore();
  }
  return formatNotificationForUser(notif, user);
}

export function markAllNotificationsRead(user) {
  const userKey = user.id || user.email;
  let changed = false;
  store.notifications.forEach(n => {
    if (isNotificationVisibleToUser(n, user)) {
      if (!Array.isArray(n.leidaPor)) n.leidaPor = [];
      if (!n.leidaPor.includes(userKey)) {
        n.leidaPor.push(userKey);
        changed = true;
      }
    }
  });
  if (changed) saveStore();
  return getNotificationsForUser(user);
}

/**
 * Obtiene la bitácora de auditoría (requiere rol ADMIN)
 */
export function getAuditLogs() {
  return store.auditLogs;
}
