-- ============================================================================
-- ECOPIURA - Esquema de Base de Datos Relacional (PostgreSQL)
-- ============================================================================

CREATE TABLE IF NOT EXISTS usuarios (
  id VARCHAR(80) PRIMARY KEY,
  email VARCHAR(160) UNIQUE NOT NULL,
  nombre VARCHAR(160) NOT NULL,
  especialidad VARCHAR(30),
  cargo VARCHAR(160),
  rol VARCHAR(30) NOT NULL CHECK (rol IN ('ADMIN', 'FISCALIZADOR', 'CIUDADANO')),
  zona_asignada VARCHAR(120),
  estado VARCHAR(30) NOT NULL DEFAULT 'Activo',
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  fecha_registro TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS areas_degradadas (
  id VARCHAR(80) PRIMARY KEY,
  nombre VARCHAR(160) NOT NULL,
  distrito VARCHAR(120) NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  estado VARCHAR(60) NOT NULL DEFAULT 'Crítico',
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS incidencias (
  id VARCHAR(80) PRIMARY KEY,
  titulo VARCHAR(160) NOT NULL,
  distrito VARCHAR(120) NOT NULL,
  estado VARCHAR(60) NOT NULL DEFAULT 'Pendiente',
  severidad VARCHAR(40),
  ciudadano_id VARCHAR(80),
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notificaciones (
  id VARCHAR(80) PRIMARY KEY,
  tipo VARCHAR(80) NOT NULL,
  target_role VARCHAR(30),
  target_user_id VARCHAR(80),
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(80) PRIMARY KEY,
  fecha TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accion VARCHAR(120) NOT NULL,
  usuario VARCHAR(160) NOT NULL,
  detalles TEXT NOT NULL,
  ip VARCHAR(80) NOT NULL DEFAULT '127.0.0.1'
);

CREATE INDEX IF NOT EXISTS idx_usuarios_rol ON usuarios(rol);
CREATE INDEX IF NOT EXISTS idx_areas_distrito ON areas_degradadas(distrito);
CREATE INDEX IF NOT EXISTS idx_incidencias_estado ON incidencias(estado);
CREATE INDEX IF NOT EXISTS idx_audit_fecha ON audit_logs(fecha DESC);
