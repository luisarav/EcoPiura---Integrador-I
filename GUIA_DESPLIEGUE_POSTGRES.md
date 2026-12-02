# Guía Rápida: Base de Datos PostgreSQL y Despliegue en la Nube (EcoPiura)

## 1. Crear Base de Datos PostgreSQL Gratis (Neon)
1. Ingresa a [https://neon.tech](https://neon.tech) y regístrate gratis (puedes usar tu cuenta de GitHub o Google).
2. Crea un nuevo proyecto llamado `ecopiura`.
3. Copia la cadena de conexión **Connection String** (`postgresql://...`).
4. Si quieres probarlo en tu PC: pega esa URL en tu archivo `.env` en la línea `DATABASE_URL=...`.
   - Al iniciar el servidor (`npm start`), EcoPiura ejecutará automáticamente `server/schema.sql`, creará las 5 tablas (`usuarios`, `areas_degradadas`, `incidencias`, `notificaciones`, `audit_logs`) y sembrará los datos iniciales.

## 2. Desplegar la Web en Internet Gratis (Render)
1. Sube este proyecto a tu repositorio de GitHub (`EcoPiura---Integrador-I`).
2. Entra a [https://render.com](https://render.com) e inicia sesión con GitHub.
3. Haz clic en **New + → Web Service** y selecciona tu repositorio `EcoPiura---Integrador-I`.
4. Render detectará automáticamente `render.yaml` (`npm install && npm run build` y `npm start`).
5. En **Environment Variables**, agrega:
   - `DATABASE_URL`: la URL de Neon que copiaste en el paso 1.
   - `SMTP_USER`: `maxlegojaja@gmail.com`
   - `SMTP_PASS`: tu contraseña de aplicación de 16 letras.
   - `ADMIN_EMAIL`: `maxlegojaja@gmail.com`
   - `REQUIRE_REAL_EMAIL`: `true`
6. Haz clic en **Deploy Web Service**. En ~2 minutos tendrás tu enlace público (ej. `https://ecopiura-plataforma.onrender.com`) listo para mostrar al profesor.

## 3. Verificación Rápida
- Abre `https://tu-url.onrender.com/api/health` → debe responder `"status": "ok"` y `"database": "postgresql"`.
