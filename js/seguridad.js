/**
 * ECOPIURA - Módulo de seguridad y validación de entradas
 * Cubre las pruebas de la S14: vulnerabilidades (XSS, validación de formularios),
 * protección de datos (localStorage) y exportación segura (CSV).
 */

// Límites de entrada (se repiten como atributos maxlength/min/max en index.html)
export const LIMITES = {
  tituloMax: 100,
  descripcionMax: 500,
  nombreAreaMax: 80,
  hectareas: { min: 0.1, max: 1000 },
  toneladas: { min: 0.1, max: 2000 },
  distanciaEcosistemaKm: { min: 0, max: 100 },
  // Caja geográfica del departamento de Piura (la misma de la ingesta auditada)
  lat: { min: -6.5, max: -4.0 },
  lng: { min: -81.5, max: -79.0 }
};

/** Escapa HTML para poder usar texto del usuario dentro de innerHTML / popups. */
export function esc(valor) {
  const mapa = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" };
  return String(valor ?? "").replace(/[&<>"'`]/g, c => mapa[c]);
}

/** Quita caracteres de control, recorta espacios y limita la longitud. */
export function limpiarTexto(valor, max) {
  return String(valor ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

/** Celda CSV segura: escapa comillas y neutraliza fórmulas de Excel (=, +, -, @). */
export function csvSeguro(valor) {
  let t = String(valor ?? "");
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
  return `"${t.replace(/"/g, '""')}"`;
}

export function enRango(n, { min, max }) {
  return typeof n === "number" && Number.isFinite(n) && n >= min && n <= max;
}

export function coordenadasEnPiura(lat, lng) {
  return enRango(lat, LIMITES.lat) && enRango(lng, LIMITES.lng);
}

/** Valida los datos numéricos de la ingesta. Devuelve un mensaje de error o null. */
export function validarDatosIngesta({ nombre, ext, ton, distRio }) {
  if (!nombre || nombre.length < 3) return "El nombre debe tener entre 3 y 80 caracteres";
  if (!enRango(ext, LIMITES.hectareas)) return `La extensión debe estar entre ${LIMITES.hectareas.min} y ${LIMITES.hectareas.max} ha`;
  if (!enRango(ton, LIMITES.toneladas)) return `Las toneladas diarias deben estar entre ${LIMITES.toneladas.min} y ${LIMITES.toneladas.max} t/d`;
  if (!enRango(distRio, LIMITES.distanciaEcosistemaKm)) return `La distancia a ríos debe estar entre 0 y ${LIMITES.distanciaEcosistemaKm.max} km`;
  return null;
}

/** Valida un área guardada en localStorage (puede haber sido manipulada desde DevTools). */
export function validarAreaGuardada(a) {
  if (!a || typeof a !== "object") return false;
  const c = a.coordenadas;
  return Number.isInteger(a.id) && a.id > 0
    && typeof a.nombre === "string" && a.nombre.length > 0 && a.nombre.length <= LIMITES.nombreAreaMax
    && typeof a.distrito === "string" && typeof a.provincia === "string" && typeof a.categoria === "string"
    && typeof a.codigoOefa === "string" && /^\d{6}$/.test(String(a.ubigeo))
    && enRango(a.extensionHa, LIMITES.hectareas)
    && enRango(a.toneladasDiarias, LIMITES.toneladas)
    && enRango(a.distanciaEcosistemaKm, LIMITES.distanciaEcosistemaKm)
    && !!c && coordenadasEnPiura(c.lat, c.lng)
    && typeof a.presenciaQuema === "boolean" && typeof a.crianzaAnimales === "boolean";
}
