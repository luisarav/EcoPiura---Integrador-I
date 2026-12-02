# ECOPIURA - Plataforma Inteligente para la Gestión de Residuos Sólidos y Áreas Degradadas en Piura

Plataforma web geoespacial desarrollada con diseño profesional minimalista estilo Apple (tema claro, bordes redondeados modernos, 100% iconografía vectorial, sin emojis y animaciones fluidas).

Cuenta con **servidor backend propio**, arquitectura de **seguridad OWASP**, **Content Security Policy (CSP) Estricta**, y **Control de Acceso basado en Roles (RBAC)**.

---

## Seguridad y Arquitectura del Servidor Propio

El proyecto cuenta con un servidor Node.js autónomo (`server/index.js`) que opera sin dependencias externas inseguras, implementando:

1. **Cabeceras de Seguridad OWASP y CSP Estricta**:
   - `Content-Security-Policy`:
     - `default-src 'self'`
     - `script-src 'self'` *(Bloqueo total de scripts inline y eval para mitigar XSS)*
     - `style-src 'self' https://fonts.googleapis.com 'unsafe-inline'`
     - `font-src 'self' https://fonts.gstatic.com data:`
     - `img-src 'self' data: blob: https://*.tile.openstreetmap.org https://server.arcgisonline.com`
     - `connect-src 'self' https://*.tile.openstreetmap.org https://server.arcgisonline.com https://router.project-osrm.org`
     - `frame-ancestors 'none'` *(Anti-Clickjacking)*
     - `object-src 'none'` *(Bloqueo de plugins)*
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
   - `Permissions-Policy: geolocation=(self), camera=(), microphone=()`

2. **Control de Acceso Basado en Roles (RBAC)**:
   - **ADMIN** (`admin@ecopiura.gob.pe` / `Admin#2026!`): Acceso total. Ingesta de botaderos, moderación de reportes, eliminación de registros y consulta de bitácora de auditoría.
   - **FISCALIZADOR** (`fiscalizador@ecopiura.gob.pe` / `Fiscal#2026!`): Ingesta de áreas degradadas, auditoría técnica, moderación de estados (Pendiente / En Inspección / Atendido).
   - **CIUDADANO** (`ciudadano@ecopiura.gob.pe` / `Ciudadano#2026!`): Visualización cartográfica de 91 botaderos, estadísticas, simulación de rutas y registro de evidencias ciudadanas.

3. **Autenticación Robusta**:
   - Hash de contraseñas mediante **PBKDF2** (100,000 iteraciones con SHA-512 y salt criptográfico único).
   - Tokens de sesión firmados criptográficamente con HMAC-SHA256 emitidos en cookies **HttpOnly**, **SameSite=Strict** y encabezados `Authorization: Bearer`.
   - Comparación en tiempo constante (`timingSafeEqual`) contra ataques de temporización.

4. **Defensa en Profundidad (Módulo de Seguridad `seguridad.js`)**:
   - Sanitización de entradas y escape HTML contextual (`esc`) para prevenir inyecciones XSS.
   - Validación perimetral geográfica (Bounding Box territorial del departamento de Piura: Lat `[-6.5 a -4.0]`, Lng `[-81.5 a -79.0]`).
   - Límites estrictos de extensión, tonelaje y distancias a ríos según D.L. 1278.
   - Sanitización de fórmulas en exportaciones CSV para neutralizar inyecciones DDE/fórmulas de hojas de cálculo.

---

## Cómo Ejecutar el Proyecto

### Opción 1: Servidor Seguro en Producción (Recomendado)
Haz doble clic en:
```bat
iniciar_servidor.bat
```
O desde la terminal:
```bash
npm start
```
Abre automáticamente en tu navegador: `http://localhost:3000`

### Opción 2: Ejecutar la Suite de Pruebas de Seguridad Automatizadas
El sistema incluye 46 pruebas automatizadas de extremo a extremo que validan CSP, RBAC, autenticación, sanitización y persistencia:
```bash
npm test
```

### Opción 3: Servidor de Desarrollo Rápido con Vite
```bash
npm run dev
```
Abre en tu navegador: `http://localhost:5173`

---

## Cuentas de Demostración para Evaluación

| Rol | Correo Electrónico | Contraseña | Capacidades |
|---|---|---|---|
| **Administrador** | `admin@ecopiura.gob.pe` | `Admin#2026!` | Todo + Borrado + Auditoría |
| **Fiscalizador OEFA** | `fiscalizador@ecopiura.gob.pe` | `Fiscal#2026!` | Ingesta + Moderación de Reportes |
| **Ciudadano** | `ciudadano@ecopiura.gob.pe` | `Ciudadano#2026!` | Exploración + Reportes Ciudadanos |

*(En la web puedes pulsar directamente el botón "Acceso / Roles" en la cabecera superior y seleccionar cualquiera de los perfiles con 1 solo clic).*
