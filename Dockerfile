# ============================================================================
# ECOPIURA - Contenedor de Producción (Node.js 20 Alpine)
# ============================================================================
FROM node:20-alpine

WORKDIR /app

# Instalar dependencias (incluye vite para compilar el frontend en dist/)
COPY package*.json ./
RUN npm ci --include=dev

# Copiar código fuente y compilar bundle de producción
COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "start"]
