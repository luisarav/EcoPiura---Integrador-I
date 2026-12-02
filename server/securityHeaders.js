/**
 * ECOPIURA - Módulo de Cabeceras de Seguridad y Política de Seguridad de Contenido (CSP)
 * Proporciona protección robusta contra XSS, Clickjacking, MIME-Sniffing y fugas de datos.
 */

// CSP Estricta adaptada a la arquitectura de EcoPiura:
// - script-src 'self' (sin 'unsafe-inline' ni 'unsafe-eval' para máxima protección contra XSS)
// - style-src 'self' https://fonts.googleapis.com 'unsafe-inline' (requerido por Leaflet y estilos dinámicos de interfaz)
// - font-src 'self' https://fonts.gstatic.com data: (fuentes Inter de Google y datos base64)
// - img-src 'self' data: blob: https://*.tile.openstreetmap.org https://server.arcgisonline.com (capas de mapa y vectores SVG)
// - connect-src 'self' https://*.tile.openstreetmap.org https://server.arcgisonline.com https://router.project-osrm.org (APIs y routing vial)
// - frame-ancestors 'none' (evita Clickjacking en iframes)
// - object-src 'none' (bloquea plugins Flash/Java heredados)
// - base-uri 'self'; form-action 'self'
export const CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com 'unsafe-inline'",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://server.arcgisonline.com",
  "connect-src 'self' https://*.tile.openstreetmap.org https://server.arcgisonline.com https://router.project-osrm.org",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join("; ");

/**
 * Aplica todas las cabeceras de seguridad recomendadas por OWASP.
 * @param {import('node:http').ServerResponse} res 
 * @param {boolean} isApi - true si el recurso corresponde a una llamada /api/
 */
export function applySecurityHeaders(res, isApi = false) {
  // 1. Content Security Policy estricta
  res.setHeader("Content-Security-Policy", CSP_DIRECTIVES);

  // 2. Prevenir que el navegador interprete archivos con un MIME-type diferente (MIME-confusion XSS)
  res.setHeader("X-Content-Type-Options", "nosniff");

  // 3. Bloquear embebido en iframes de terceros (Anti-Clickjacking)
  res.setHeader("X-Frame-Options", "DENY");

  // 4. Política de Referrer estricta (no filtra URLs completas ni tokens)
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  // 5. Restricción de permisos del navegador (Feature / Permissions Policy)
  res.setHeader("Permissions-Policy", "geolocation=(self), camera=(), microphone=(), payment=()");

  // 6. Aislamiento de origen (Cross-Origin Protection)
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");

  // 7. Desactivar XSS Auditor antiguo ya que CSP lo reemplaza con mayor seguridad
  res.setHeader("X-XSS-Protection", "0");

  // 8. HSTS (HTTP Strict Transport Security)
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");

  // 9. Si es un endpoint de API o autenticación, evitar almacenamiento en caché
  if (isApi) {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
  }
}
