/**
 * ECOPIURA - Módulo de Cliente API y Conexión Segura con el Servidor Backend
 * Maneja llamadas REST seguras con credenciales (cookies HttpOnly y Authorization Header)
 * y soporta degradación elegante si el servidor está en mantenimiento o modo offline.
 */

class ApiClient {
  constructor() {
    this.baseUrl = "";
    this.token = localStorage.getItem("ECOPIURA_AUTH_TOKEN") || null;
    this.currentUser = null;
    this.listeners = [];
  }

  onAuthChange(callback) {
    this.listeners.push(callback);
  }

  notifyAuthChange() {
    this.listeners.forEach(cb => {
      try { cb(this.currentUser); } catch (e) { console.error(e); }
    });
  }

  getHeaders(extra = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...extra
    };
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }
    return headers;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const opts = {
      ...options,
      credentials: "include", // Incluye cookies HttpOnly
      headers: this.getHeaders(options.headers || {})
    };

    const res = await fetch(url, opts);
    const isJson = (res.headers.get("content-type") || "").includes("application/json");
    const data = isJson ? await res.json() : await res.text();

    if (!res.ok) {
      const err = new Error(data?.error || `Error ${res.status}: ${res.statusText}`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  /**
   * Verifica la sesión activa en el servidor (/api/auth/me)
   */
  async checkSession() {
    try {
      const res = await this.request("/api/auth/me", { method: "GET" });
      if (res.authenticated && res.user) {
        this.currentUser = res.user;
      } else {
        this.currentUser = null;
        this.token = null;
        localStorage.removeItem("ECOPIURA_AUTH_TOKEN");
      }
    } catch {
      this.currentUser = null;
    }
    this.notifyAuthChange();
    return this.currentUser;
  }

  /**
   * Inicia sesión en el servidor con email y password (soporta 2FA OTP para ADMIN)
   */
  async login(email, password) {
    const res = await this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    if (res.ok && res.requiresOtp) {
      return res;
    }

    if (res.ok && res.user) {
      this.currentUser = res.user;
      this.token = res.token;
      if (res.token) {
        localStorage.setItem("ECOPIURA_AUTH_TOKEN", res.token);
      }
      this.notifyAuthChange();
      return res;
    }
    throw new Error(res.error || "No se pudo iniciar sesión");
  }

  /**
   * Verifica código OTP 2FA para completar el login de Administrador
   */
  async verifyLoginOtp(challengeId, otp) {
    const res = await this.request("/api/auth/verify-login-otp", {
      method: "POST",
      body: JSON.stringify({ challengeId, otp })
    });

    if (res.ok && res.user) {
      this.currentUser = res.user;
      this.token = res.token;
      if (res.token) {
        localStorage.setItem("ECOPIURA_AUTH_TOKEN", res.token);
      }
      this.notifyAuthChange();
      return res;
    }
    throw new Error(res.error || "Código OTP inválido");
  }

  /**
   * Reenvía un código OTP de verificación por correo
   */
  async resendOtp(challengeId) {
    return this.request("/api/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify({ challengeId })
    });
  }

  /**
   * Registra una nueva cuenta de Ciudadano e inicia sesión automáticamente
   */
  async registerCiudadano(data) {
    const res = await this.request("/api/auth/register-ciudadano", {
      method: "POST",
      body: JSON.stringify(data)
    });

    if (res.ok && res.user) {
      this.currentUser = res.user;
      this.token = res.token;
      if (res.token) {
        localStorage.setItem("ECOPIURA_AUTH_TOKEN", res.token);
      }
      this.notifyAuthChange();
      return res;
    }
    throw new Error(res.error || "No se pudo crear la cuenta");
  }

  /**
   * Cierra sesión en el servidor y limpia tokens
   */
  async logout() {
    try {
      await this.request("/api/auth/logout", { method: "POST" });
    } catch {}
    this.currentUser = null;
    this.token = null;
    localStorage.removeItem("ECOPIURA_AUTH_TOKEN");
    this.notifyAuthChange();
  }

  /**
   * Obtiene la lista de cuentas de demostración para pruebas
   */
  async getDemoAccounts() {
    return this.request("/api/auth/demo-accounts", { method: "GET" });
  }

  /**
   * Obtiene todas las áreas degradadas desde el servidor
   */
  async getAreas() {
    return this.request("/api/areas", { method: "GET" });
  }

  /**
   * Registra una nueva área degradada (requiere FISCALIZADOR o ADMIN)
   */
  async addArea(areaData) {
    return this.request("/api/areas", {
      method: "POST",
      body: JSON.stringify(areaData)
    });
  }

  /**
   * Elimina un área degradada / botadero del sistema (requiere rol ADMIN)
   */
  async deleteArea(id) {
    return this.request(`/api/areas/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
  }

  /**
   * Obtiene todos los reportes ciudadanos desde el servidor
   */
  async getReportes() {
    return this.request("/api/reportes", { method: "GET" });
  }

  /**
   * Registra un reporte ciudadano en el servidor
   */
  async addReporte(reporteData) {
    return this.request("/api/reportes", {
      method: "POST",
      body: JSON.stringify(reporteData)
    });
  }

  /**
   * Modera o cambia el estado de un reporte (requiere FISCALIZADOR o ADMIN)
   */
  async updateReporteEstado(id, nuevoEstado) {
    return this.request(`/api/reportes/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ estado: nuevoEstado })
    });
  }

  /**
   * Aprueba un reporte y lo convierte en un botadero oficial en el mapa (requiere FISCALIZADOR o ADMIN)
   */
  async aprobarReporte(id) {
    return this.request(`/api/reportes/${encodeURIComponent(id)}/aprobar`, {
      method: "POST"
    });
  }

  /**
   * Elimina un reporte del sistema (requiere rol ADMIN)
   */
  async deleteReporte(id) {
    return this.request(`/api/reportes/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
  }

  /**
   * Lista los fiscalizadores registrados y su actividad (requiere rol ADMIN)
   */
  async getFiscalizadores() {
    return this.request("/api/fiscalizadores", { method: "GET" });
  }

  /**
   * Inicia el registro de un nuevo fiscalizador y envía código OTP al correo (requiere rol ADMIN)
   */
  async createFiscalizador(data) {
    return this.request("/api/fiscalizadores", {
      method: "POST",
      body: JSON.stringify(data)
    });
  }

  /**
   * Confirma el código OTP de 6 dígitos para activar y guardar el fiscalizador (requiere rol ADMIN)
   */
  async confirmFiscalizadorOtp(challengeId, otp) {
    return this.request("/api/fiscalizadores/confirmar-otp", {
      method: "POST",
      body: JSON.stringify({ challengeId, otp })
    });
  }

  /**
   * Cambia el estado de un fiscalizador entre Activo y Suspendido (requiere rol ADMIN)
   */
  async updateFiscalizadorEstado(id, estado) {
    return this.request(`/api/fiscalizadores/${encodeURIComponent(id)}/estado`, {
      method: "PATCH",
      body: JSON.stringify({ estado })
    });
  }

  /**
   * Elimina un fiscalizador registrado (requiere rol ADMIN)
   */
  async deleteFiscalizador(id) {
    return this.request(`/api/admin/fiscalizadores/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
  }

  /**
   * Obtiene notificaciones filtradas por rol del usuario autenticado
   */
  async getNotifications() {
    return this.request("/api/notifications", { method: "GET" });
  }

  /**
   * Marca una notificación específica como leída
   */
  async markNotificationRead(id) {
    return this.request(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: "PATCH"
    });
  }

  /**
   * Marca todas las notificaciones visibles del usuario como leídas
   */
  async markAllNotificationsRead() {
    return this.request("/api/notifications/read-all", {
      method: "POST"
    });
  }
}

export const api = new ApiClient();
