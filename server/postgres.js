/**
 * ECOPIURA - Adaptador PostgreSQL (pg) con consultas parametrizadas anti-SQLi
 * Se activa automáticamente cuando DATABASE_URL está definido en el entorno.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCHEMA_FILE = path.join(__dirname, "schema.sql");

let pool = null;
let pgConnected = false;
let writeQueue = Promise.resolve();

export function isPostgresConfigured() {
  return Boolean(String(process.env.DATABASE_URL || "").trim());
}

export function getDbStatus() {
  return {
    engine: pgConnected ? "postgresql" : "json",
    configured: isPostgresConfigured(),
    connected: pgConnected
  };
}

function createPool() {
  const connectionString = String(process.env.DATABASE_URL || "").trim();
  if (!connectionString) return null;

  const isLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  return new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
  });
}

/**
 * Inicializa PostgreSQL, crea tablas si no existen y carga/siembra datos iniciales.
 * Devuelve { ok, data } si PostgreSQL está activo, o { ok: false } si se usa fallback JSON.
 */
export async function initPostgres(baseUsers = [], initialSeed = {}) {
  if (!isPostgresConfigured()) {
    return { ok: false, reason: "DATABASE_URL no configurado" };
  }

  try {
    pool = createPool();
    await pool.query("SELECT 1");

    const schemaSql = fs.readFileSync(SCHEMA_FILE, "utf8");
    await pool.query(schemaSql);

    // Asegurar usuarios base (ADMINs, Fiscalizador inicial, Ciudadano demo)
    for (const u of baseUsers) {
      await pool.query(
        `INSERT INTO usuarios (id, email, nombre, especialidad, cargo, rol, zona_asignada, estado, password_hash, password_salt)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (email) DO NOTHING`,
        [
          u.id,
          String(u.email).toLowerCase(),
          u.nombre,
          u.especialidad || null,
          u.cargo || null,
          u.rol,
          u.zonaAsignada || null,
          u.estado || "Activo",
          u.hash,
          u.salt
        ]
      );
    }

    // Si areas_degradadas está vacía, sembrar datos iniciales
    const areaCountRes = await pool.query("SELECT COUNT(*)::int AS total FROM areas_degradadas");
    if (areaCountRes.rows[0].total === 0 && Array.isArray(initialSeed.areas)) {
      for (const a of initialSeed.areas) {
        await pool.query(
          `INSERT INTO areas_degradadas (id, nombre, distrito, lat, lng, estado, data)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
           ON CONFLICT (id) DO NOTHING`,
          [
            String(a.id),
            String(a.nombre || "Área Degradada"),
            String(a.distrito || "Piura"),
            Number(a.lat || -5.1945),
            Number(a.lng || -80.6328),
            String(a.estado || "Crítico"),
            JSON.stringify(a)
          ]
        );
      }
    }

    // Si incidencias está vacía, sembrar reportes iniciales
    const incCountRes = await pool.query("SELECT COUNT(*)::int AS total FROM incidencias");
    if (incCountRes.rows[0].total === 0 && Array.isArray(initialSeed.incidencias)) {
      for (const inc of initialSeed.incidencias) {
        await pool.query(
          `INSERT INTO incidencias (id, titulo, distrito, estado, severidad, ciudadano_id, data)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
           ON CONFLICT (id) DO NOTHING`,
          [
            String(inc.id),
            String(inc.titulo || "Reporte"),
            String(inc.distrito || "Piura"),
            String(inc.estado || "Pendiente"),
            inc.severidad || null,
            inc.ciudadanoId || null,
            JSON.stringify(inc)
          ]
        );
      }
    }

    // Si audit_logs está vacía, registrar inicialización
    const logCountRes = await pool.query("SELECT COUNT(*)::int AS total FROM audit_logs");
    if (logCountRes.rows[0].total === 0 && Array.isArray(initialSeed.auditLogs)) {
      for (const l of initialSeed.auditLogs) {
        await pool.query(
          `INSERT INTO audit_logs (id, fecha, accion, usuario, detalles, ip)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id) DO NOTHING`,
          [
            String(l.id),
            l.fecha || new Date().toISOString(),
            String(l.accion || "SISTEMA_INICIALIZADO"),
            String(l.usuario || "system"),
            String(l.detalles || ""),
            String(l.ip || "127.0.0.1")
          ]
        );
      }
    }

    // Cargar estado completo desde PostgreSQL
    const [areasRes, incRes, fiscRes, ciudRes, notifRes, logsRes] = await Promise.all([
      pool.query("SELECT data FROM areas_degradadas ORDER BY created_at DESC"),
      pool.query("SELECT data FROM incidencias ORDER BY created_at DESC"),
      pool.query("SELECT * FROM usuarios WHERE rol = 'FISCALIZADOR' ORDER BY fecha_registro DESC"),
      pool.query("SELECT * FROM usuarios WHERE rol = 'CIUDADANO' ORDER BY fecha_registro DESC"),
      pool.query("SELECT data FROM notificaciones ORDER BY created_at DESC LIMIT 200"),
      pool.query("SELECT id, fecha, accion, usuario, detalles, ip FROM audit_logs ORDER BY fecha DESC LIMIT 250")
    ]);

    const mapUsuario = (r) => ({
      id: r.id,
      email: r.email,
      nombre: r.nombre,
      especialidad: r.especialidad || undefined,
      cargo: r.cargo,
      rol: r.rol,
      zonaAsignada: r.zona_asignada || undefined,
      estado: r.estado,
      hash: r.password_hash,
      salt: r.password_salt,
      fechaRegistro: r.fecha_registro ? new Date(r.fecha_registro).toISOString() : new Date().toISOString()
    });

    pgConnected = true;
    console.log("[DB] Conectado a PostgreSQL exitosamente.");

    return {
      ok: true,
      data: {
        areas: areasRes.rows.map(r => r.data),
        incidencias: incRes.rows.map(r => r.data),
        fiscalizadores: fiscRes.rows.map(mapUsuario),
        ciudadanos: ciudRes.rows.map(mapUsuario),
        notifications: notifRes.rows.map(r => r.data),
        auditLogs: logsRes.rows.map(r => ({
          id: r.id,
          fecha: r.fecha ? new Date(r.fecha).toISOString() : new Date().toISOString(),
          accion: r.accion,
          usuario: r.usuario,
          detalles: r.detalles,
          ip: r.ip
        }))
      }
    };
  } catch (err) {
    pgConnected = false;
    console.error("[DB] Error conectando a PostgreSQL (usando store.json como respaldo):", err.message);
    return { ok: false, reason: err.message };
  }
}

/**
 * Sincroniza el estado en memoria hacia PostgreSQL de forma transaccional y secuencial.
 */
export function queuePostgresSync(snapshot) {
  if (!pgConnected || !pool) return;

  const data = JSON.parse(JSON.stringify(snapshot));
  writeQueue = writeQueue
    .then(async () => {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");

        // 1. Áreas degradadas
        await client.query("DELETE FROM areas_degradadas");
        for (const a of data.areas || []) {
          await client.query(
            `INSERT INTO areas_degradadas (id, nombre, distrito, lat, lng, estado, data)
             VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
            [
              String(a.id),
              String(a.nombre || "Área Degradada"),
              String(a.distrito || "Piura"),
              Number(a.lat || -5.1945),
              Number(a.lng || -80.6328),
              String(a.estado || "Crítico"),
              JSON.stringify(a)
            ]
          );
        }

        // 2. Incidencias
        await client.query("DELETE FROM incidencias");
        for (const inc of data.incidencias || []) {
          await client.query(
            `INSERT INTO incidencias (id, titulo, distrito, estado, severidad, ciudadano_id, data)
             VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
            [
              String(inc.id),
              String(inc.titulo || "Reporte"),
              String(inc.distrito || "Piura"),
              String(inc.estado || "Pendiente"),
              inc.severidad || null,
              inc.ciudadanoId || null,
              JSON.stringify(inc)
            ]
          );
        }

        // 3. Usuarios dinámicos (FISCALIZADOR y CIUDADANO)
        await client.query("DELETE FROM usuarios WHERE rol IN ('FISCALIZADOR', 'CIUDADANO')");
        for (const u of [...(data.fiscalizadores || []), ...(data.ciudadanos || [])]) {
          await client.query(
            `INSERT INTO usuarios (id, email, nombre, especialidad, cargo, rol, zona_asignada, estado, password_hash, password_salt, fecha_registro)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
             ON CONFLICT (email) DO UPDATE SET
               nombre = EXCLUDED.nombre,
               especialidad = EXCLUDED.especialidad,
               cargo = EXCLUDED.cargo,
               zona_asignada = EXCLUDED.zona_asignada,
               estado = EXCLUDED.estado`,
            [
              String(u.id),
              String(u.email).toLowerCase(),
              String(u.nombre),
              u.especialidad || null,
              u.cargo || null,
              String(u.rol),
              u.zonaAsignada || null,
              String(u.estado || "Activo"),
              String(u.hash),
              String(u.salt),
              u.fechaRegistro || new Date().toISOString()
            ]
          );
        }

        // 4. Notificaciones
        await client.query("DELETE FROM notificaciones");
        for (const n of data.notifications || []) {
          await client.query(
            `INSERT INTO notificaciones (id, tipo, target_role, target_user_id, data, created_at)
             VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
            [
              String(n.id),
              String(n.tipo || "NOTIFICACION"),
              n.targetRole || null,
              n.targetUserId || null,
              JSON.stringify(n),
              n.fecha || new Date().toISOString()
            ]
          );
        }

        // 5. Audit logs
        await client.query("DELETE FROM audit_logs");
        for (const l of data.auditLogs || []) {
          await client.query(
            `INSERT INTO audit_logs (id, fecha, accion, usuario, detalles, ip)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [
              String(l.id),
              l.fecha || new Date().toISOString(),
              String(l.accion || "EVENTO"),
              String(l.usuario || "system"),
              String(l.detalles || ""),
              String(l.ip || "127.0.0.1")
            ]
          );
        }

        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK");
        console.error("[DB] Error sincronizando con PostgreSQL:", err.message);
      } finally {
        client.release();
      }
    })
    .catch((err) => {
      console.error("[DB] Error en cola de PostgreSQL:", err.message);
    });
}
