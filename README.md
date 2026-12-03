# ECOPIURA - Plataforma Inteligente para la Gestión de Residuos Sólidos y Áreas Degradadas en Piura

Plataforma web geoespacial para el monitoreo territorial, priorización multicriterio (AHP) y gestión participativa de áreas degradadas por residuos sólidos en el departamento de Piura.

---

## Arquitectura y Características Principales

1. **Base de Datos Relacional en PostgreSQL (Neon):**
   - Esquema definido en `server/schema.sql` con 5 tablas: `usuarios`, `areas_degradadas`, `incidencias`, `notificaciones` y `audit_logs`.
   - Adaptador `server/postgres.js` con consultas SQL parametrizadas (`$1, $2...`) para mitigar inyecciones SQL y respaldo automático local en `store.json` si no hay `DATABASE_URL`.

2. **Seguridad OWASP y Control de Acceso (RBAC):**
   - **CSP Estricta** (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `HSTS` y `Referrer-Policy`.
   - **Autenticación unificada:** Detección automática de rol (`ADMIN`, `FISCALIZADOR`, `CIUDADANO`), contraseñas con **PBKDF2 (SHA-512 + salt)**, cookies `HttpOnly` + `SameSite=Strict`, bloqueo contra fuerza bruta y **verificación en 2 pasos (2FA OTP por correo)** para Administradores.
   - **Validación geográfica y sanitaria:** Geofencing territorial de Piura (Lat `[-6.5 a -4.0]`, Lng `[-81.5 a -79.0]`), sanitización XSS y exportación CSV segura contra inyección de fórmulas.

3. **Ciencia Ciudadana y Verificación de Reportes:**
   - Los ciudadanos pueden registrar puntos críticos con ubicación en mapa y **fotografía de evidencia**.
   - Cada ciudadano visualiza únicamente sus propios reportes; los Fiscalizadores y Administradores revisan las evidencias y aprueban o rechazan los hallazgos antes de incorporarlos al mapa oficial.

---

## Cómo Ejecutar el Proyecto

### 1. Instalar dependencias y compilar
```bash
npm install
npm run build
```

### 2. Iniciar el servidor
```bash
npm start
```
*(O haciendo doble clic en `iniciar_servidor.bat` en Windows)*. La aplicación queda disponible en `http://localhost:3000`.

### 3. Ejecutar las pruebas automatizadas (Software y Seguridad)
```bash
npm test
```
Ejecuta `server/test_suite.js` (90 pruebas automatizadas: vulnerabilidades/CSP, autenticación/2FA, autorización RBAC, penetración SQLi/JWT, cifrado PBKDF2 y pruebas funcionales de reportes con fotografía y privacidad).

---

## Despliegue en la Nube
Configurado para **Render** (`render.yaml`) conectado a **PostgreSQL (Neon)**, con endpoint de verificación en `/api/health`.
