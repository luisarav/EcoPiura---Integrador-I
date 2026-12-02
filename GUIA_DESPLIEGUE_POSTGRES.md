# Guía Completa: Base de Datos PostgreSQL (Neon) y Despliegue en Render (EcoPiura)

---

## PARTE 1: Crear la Base de Datos PostgreSQL Gratis en Neon

1. Abre **[https://neon.tech](https://neon.tech)** e inicia sesión (puedes entrar con tu cuenta de GitHub o Google).
2. Haz clic en **"Create a project"** (o **"New Project"**):
   - **Project name:** `ecopiura`
   - **Postgres version:** deja la que viene por defecto (ej. `16` o `17`).
   - **Region:** elige la más cercana (ej. `US East (N. Virginia)` o `Sao Paulo` si está disponible).
   - Haz clic en **"Create project"**.
3. Apenas se cree el proyecto, en el panel principal verás un cuadro llamado **"Connect to your database"** (o botón **"Connect"**):
   - En el selector **Connection string** (asegúrate de que diga **Pooled connection** o **Direct connection** — cualquiera funciona, viene con `?sslmode=require` al final).
   - Verás una URL larga parecida a esta (la tuya tendrá tu usuario, clave y host reales):
     `postgresql://neondb_owner:npg_XXXXXXXXXXXX@ep-algo-123456.us-east-2.aws.neon.tech/neondb?sslmode=require`
   - Haz clic en el botón **"Copy"** para copiar **toda esa URL completa**. *(Nota: si el texto muestra `psql 'postgresql://...'`, copia solo la parte que empieza con `postgresql://` hasta `sslmode=require`, sin las comillas ni la palabra `psql`)*.

### (Opcional) Probar PostgreSQL en tu PC antes de desplegar
1. Abre tu archivo `.env` local.
2. Agrega al final:
   ```env
   DATABASE_URL=PEGA_AQUI_TU_URL_COMPLETA_DE_NEON
   ```
3. Reinicia el servidor (`npm start`). En la consola debe salir:
   `[DB] Conectado a PostgreSQL exitosamente.`
   `[DB] Base de datos activa: POSTGRESQL`

---

## PARTE 2: Desplegar la Web en Internet Gratis (Render)

1. Entra a **[https://render.com](https://render.com)** e inicia sesión con **GitHub**.
2. En el panel superior haz clic en **"New +"** → **"Web Service"**.
3. Conecta y selecciona el repositorio **`EcoPiura---Integrador-I`** (rama `master`).
4. Verifica que los campos queden exactamente así *(copia y pega si alguno está vacío)*:
   - **Name:** `ecopiura-plataforma`
   - **Language / Runtime:** `Node`
   - **Branch:** `master`
   - **Build Command:**
     ```text
     npm install && npm run build
     ```
   - **Start Command:**
     ```text
     npm start
     ```
   - **Instance Type:** `Free`

5. Baja hasta la sección **"Environment Variables"** y haz clic en **"Add Environment Variable"** por cada una de estas variables (copia y pega **Key** y **Value**):

| Key (Nombre) | Value (Valor exacto a pegar) |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | *(Pega aquí la URL completa `postgresql://...` que copiaste de Neon en la Parte 1)* |
| `JWT_SECRET` | `ecopiura_utp_2026_clave_secreta_segura_987654321` |
| `SMTP_USER` | `maxlegojaja@gmail.com` |
| `SMTP_PASS` | *(Copia el valor de `SMTP_PASS` que está en tu archivo `.env` local)* |
| `ADMIN_EMAIL` | `maxlegojaja@gmail.com` |
| `EMAIL_FROM` | `onboarding@resend.dev` |
| `REQUIRE_REAL_EMAIL` | `true` |

6. Haz clic en el botón **"Deploy Web Service"**.
7. Espera 2 a 3 minutos mientras Render instala dependencias, compila el proyecto y levanta el servidor. Cuando diga **"Live"** en verde, arriba te aparecerá tu enlace público (ej. `https://ecopiura-plataforma.onrender.com`).

---

## PARTE 3: Cómo verificar que todo funciona (para mostrar al profesor)

1. **Verificar BD y servidor:** abre en tu navegador:
   `https://TU-LINK-DE-RENDER.onrender.com/api/health`
   Debe mostrar `"status": "ok"` y `"database": "postgresql"`.
2. **Probar la web:** abre `https://TU-LINK-DE-RENDER.onrender.com`:
   - Inicia sesión con `maxlegojaja@gmail.com` y `Max123!`.
   - Revisa tu Gmail para copiar el código de 6 dígitos (2FA).
   - Entra al panel de Administrador y verifica los mapas, reportes y fiscalizadores.

> **Tip para la exposición:** En el plan gratuito de Render, si nadie entra a la página durante 15 minutos, el servidor se "duerme" y la primera carga tarda ~30 segundos en despertar. Ábrela 1 minuto antes de exponer para que cargue al instante.
