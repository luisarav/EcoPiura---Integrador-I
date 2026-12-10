/**
 * ECOPIURA - Controlador Principal de la Aplicación
 * Conecta el Visor Geoespacial (con Filtros Avanzados en modal/drawer y tarjetas sin imágenes),
 * Dashboard de Indicadores, Laboratorio AHP comprensible con presets,
 * Simulador de Rutas y Reporte Ciudadano.
 */

import {
  AREAS_DEGRADADAS,
  DISTRITOS_PIURA,
  SEDES_PARTIDA,
  DATASET_METADATA,
  INCIDENCIAS_CIUDADANAS_INICIALES,
  ZONAS_REUBICACION_SUGERIDAS
} from "./data.js";

import {
  resolverAHP,
  evaluarRankingPrioridad,
  calcularPuntajeArea,
  CRITERIOS_DETALLE,
  PRESETS_AHP
} from "./ahp.js";

import {
  inicializarMapa,
  cambiarCapaBase,
  renderizarMarcadoresAreas,
  enfocarPunto,
  trazarRutaEnMapaPrincipal,
  limpiarRutaEnMapaPrincipal,
  activarSeleccionPuntoMapa,
  desactivarSeleccionPuntoMapa,
  inicializarMapaRutas,
  dibujarRutaOptima,
  inicializarSelectorCoordenadas,
  refrescarTamanoMapa,
  refrescarMapaSelector,
  inicializarMapaDashboard,
  refrescarMapaDashboard,
  alternarCapaDashboard,
  renderizarMarcadoresDashboard,
  inicializarMapaAhpTactico,
  renderizarMarcadoresAhpTactico,
  refrescarMapaAhpTactico,
  enfocarPuntoMapaAhp,
  conmutarCapaAfectacionYReubicacion
} from "./map.js";

import {
  inicializarGraficosDashboard
} from "./charts.js";

import {
  optimizarRutaIntervencion,
  calcularRutaDirecta,
  distanciaHaversineKm
} from "./routes.js";

import {
  ICONS
} from "../assets/vectors.js";

import {
  esc, limpiarTexto, csvSeguro, validarDatosIngesta, validarAreaGuardada, coordenadasEnPiura, LIMITES
} from "./seguridad.js";

import { api } from "./api.js";

// Cargar áreas con persistencia local y versionado automático de datos oficiales OEFA
function obtenerAreasIniciales() {
  const DATA_VERSION = "2026-v4-todos-botaderos-91";
  try {
    const savedVersion = localStorage.getItem("ECOPIURA_DATA_VERSION");
    if (savedVersion !== DATA_VERSION) {
      // Si la versión cambió, actualizar con el inventario completo de botaderos de Piura
      const guardadas = localStorage.getItem("ECOPIURA_CUSTOM_AREAS");
      let customAdditions = [];
      if (guardadas) {
        try {
          const parsed = JSON.parse(guardadas);
          if (Array.isArray(parsed)) {
            // Preservar nuevos botaderos ingresados por el usuario
            customAdditions = parsed.filter(a => a && a.id > 91 && validarAreaGuardada(a));
          }
        } catch (_) {}
      }
      const actualizadas = [...AREAS_DEGRADADAS, ...customAdditions];
      localStorage.setItem("ECOPIURA_DATA_VERSION", DATA_VERSION);
      localStorage.setItem("ECOPIURA_CUSTOM_AREAS", JSON.stringify(actualizadas));
      return actualizadas;
    }
    const guardadas = localStorage.getItem("ECOPIURA_CUSTOM_AREAS");
    if (guardadas) {
      const parsed = JSON.parse(guardadas);
      if (Array.isArray(parsed)) {
        // Solo se aceptan áreas añadidas por el usuario que pasen la validación de esquema y rangos
        const propias = parsed.filter(a => a && a.id > 91 && validarAreaGuardada(a));
        return [...AREAS_DEGRADADAS, ...propias];
      }
    }
  } catch (e) {
    console.warn("No se pudieron cargar áreas guardadas de localStorage:", e);
  }
  return [...AREAS_DEGRADADAS];
}

const areasInicialesRaw = obtenerAreasIniciales();
const areasIniciales = evaluarRankingPrioridad(areasInicialesRaw, DISTRITOS_PIURA);

// Máximos reales del inventario (antes los filtros arrancaban en 25 ha / 150 t/d y ocultaban áreas grandes)
const LIMITE_HA = Math.max(25, Math.ceil(Math.max(...areasInicialesRaw.map(a => a.extensionHa || 0))));
const LIMITE_TON = Math.max(150, Math.ceil(Math.max(...areasInicialesRaw.map(a => a.toneladasDiarias || 0))));

// Estado Global de ECOPIURA
const state = {
  activeTab: "tab-explorer",
  user: null,
  areas: [...areasIniciales],
  areasFiltradas: [...areasIniciales],
  distritos: [...DISTRITOS_PIURA],
  incidencias: [...INCIDENCIAS_CIUDADANAS_INICIALES],
  fiscalizadores: [],
  notifications: [],
  unreadNotifications: 0,
  areaSeleccionada: null,
  ahp: {
    modoActivo: "sanitario",
    chipActivo: "solo-criticos",
    zonasSeleccionadasParaRuta: new Set([1, 2, 3]),
    matriz: (PRESETS_AHP.sanitario && PRESETS_AHP.sanitario.matriz) ? JSON.parse(JSON.stringify(PRESETS_AHP.sanitario.matriz)) : [],
    pesos: [...PRESETS_AHP.sanitario.pesos],
    cr: 0.050,
    esConsistente: true
  },
  filtros: {
    categoria: "TODOS",
    distrito: "TODOS",
    maxHectareas: LIMITE_HA,
    maxToneladas: LIMITE_TON,
    soloQuema: false,
    soloCrianza: false,
    prioridad: "TODOS",
    busquedaTexto: "",
    ordenamiento: "prioridad"
  },
  rutas: {
    origenSeleccionado: SEDES_PARTIDA[0],
    destinosIds: [1, 2, 3],
    resultadoActual: null
  },
  explorerRuta: {
    activa: false,
    origenTipo: "ORIGIN-UTP",
    origenCustom: null,
    destinoId: 1,
    resultado: null
  },
  nuevoReporte: {
    lat: -5.1945,
    lng: -80.6328
  }
};

let mapaPrincipal = null;
let mapaRutas = null;
let mapaSelectorReporte = null;
let mapaDashboard = null;
let mapaAhpTactico = null;

function esAdmin() {
  return state.user?.rol === "ADMIN";
}

function esFiscalizador() {
  return state.user?.rol === "FISCALIZADOR" || esAdmin();
}

function esCiudadano() {
  return state.user?.rol === "CIUDADANO";
}

function esReportePropio(inc) {
  if (!inc || !state.user) return false;
  if (inc.reportanteId && state.user.id && inc.reportanteId === state.user.id) return true;
  if (inc.reportanteEmail && state.user.email && inc.reportanteEmail.toLowerCase() === state.user.email.toLowerCase()) return true;
  return false;
}

function obtenerIncidenciasVisibles() {
  if (esFiscalizador()) {
    return state.incidencias;
  }
  return state.incidencias.filter(inc => esReportePropio(inc));
}

function aplicarPermisosRBAC() {
  const navData = document.getElementById("nav-tab-data");
  const navFiscalizadores = document.getElementById("nav-tab-fiscalizadores");

  if (navData) {
    navData.style.display = esFiscalizador() ? "flex" : "none";
  }
  if (navFiscalizadores) {
    navFiscalizadores.style.display = esAdmin() ? "flex" : "none";
  }

  // Enlace del Dashboard hacia Datos (oculto para Ciudadano)
  document.querySelectorAll('[data-dash-nav="tab-data"]').forEach(link => {
    link.style.display = esFiscalizador() ? "" : "none";
  });

  // Redirigir si la pestaña activa no está permitida para el rol actual
  if (state.activeTab === "tab-fiscalizadores" && !esAdmin()) {
    activarTab("tab-explorer");
  } else if (state.activeTab === "tab-data" && !esFiscalizador()) {
    activarTab("tab-explorer");
  }

  // Saludo personalizado en Dashboard
  const dashGreeting = document.querySelector(".dash-greeting-title");
  if (dashGreeting) {
    if (state.user?.nombre) {
      dashGreeting.textContent = `Hola, ${state.user.nombre.split(" ")[0]}`;
    } else {
      dashGreeting.textContent = "Hola, Usuario";
    }
  }

  // Título de tabla en Reportar Basura según rol
  const reportsTitle = document.getElementById("reports-table-title");
  if (reportsTitle) {
    reportsTitle.textContent = esFiscalizador()
      ? "Evidencias Georreferenciadas Registradas"
      : "Mis Reportes Ciudadanos Enviados";
  }

  renderizarListaTarjetas(state.areasFiltradas);
  renderizarTablaIncidencias();
  actualizarDashboardCompleto();

  if (esAdmin()) {
    cargarFiscalizadores();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Modo Oscuro / Claro persistente
  const MOON_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  const SUN_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
  const aplicarTema = (tema) => {
    const esOscuro = tema === "dark";
    document.documentElement.setAttribute("data-theme", esOscuro ? "dark" : "light");
    localStorage.setItem("ECOPIURA_THEME", esOscuro ? "dark" : "light");
    ["btn-theme-toggle", "btn-theme-toggle-gate"].forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.innerHTML = esOscuro ? SUN_SVG : MOON_SVG;
      btn.title = esOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
      btn.setAttribute("aria-label", btn.title);
    });
  };
  aplicarTema(localStorage.getItem("ECOPIURA_THEME") === "dark" ? "dark" : "light");
  ["btn-theme-toggle", "btn-theme-toggle-gate"].forEach(id => {
    document.getElementById(id)?.addEventListener("click", () => {
      const actual = document.documentElement.getAttribute("data-theme");
      aplicarTema(actual === "dark" ? "light" : "dark");
    });
  });

  // Aviso de uso de cookies esenciales de sesión
  const cookieBanner = document.getElementById("cookie-consent-banner");
  const btnAcceptCookies = document.getElementById("btn-accept-cookies");
  if (cookieBanner && localStorage.getItem("ECOPIURA_COOKIES_ACCEPTED") !== "1") {
    cookieBanner.style.display = "flex";
  }
  btnAcceptCookies?.addEventListener("click", () => {
    localStorage.setItem("ECOPIURA_COOKIES_ACCEPTED", "1");
    if (cookieBanner) cookieBanner.style.display = "none";
  });

  // Configurar Módulo de Autenticación, Roles y Seguridad
  configurarModuloAuth();

  // Configurar Campana de Notificaciones en Tiempo Real
  configurarNotificaciones();

  // Sincronizar datos y sesión con el Servidor Seguro
  sincronizarConServidor();
  // Inyectar iconos vectoriales en la interfaz
  inyectarIconosVectoriales();

  // Calcular ranking AHP inicial
  recalcularAHP();

  // Configurar navegación entre pestañas
  configurarNavegacion();

  // Configurar Dashboard interactivo
  configurarDashboard();

  // Inicializar mapa de Leaflet
  mapaPrincipal = inicializarMapa("mapa-contenedor", onAreaClick);
  state.mapa = mapaPrincipal;
  renderizarMarcadoresAreas(state.areasFiltradas, onAreaClick);

  // Configurar Filtros Avanzados (Modal/Drawer) y Píldoras Rápidas
  configurarFiltrosAvanzados();

  // Renderizar tarjetas minimalistas (sin imágenes)
  renderizarListaTarjetas(state.areasFiltradas);

  // Conmutador Vista Normal vs Vista Satélite
  configurarConmutadorCapas();

  // Rutas integradas directamente en el Explorador de Mapa
  configurarRutasExplorador();

  // Laboratorio AHP comprensible y didáctico
  configurarLaboratorioAHP();

  // Simulador de Rutas
  configurarModuloRutas();

  // Reporte Ciudadano
  configurarReportesCiudadanos();

  // Centro de Datos y Exportación CSV / PDF
  configurarCentroDatos();

  // Gestión de Fiscalizadores (Exclusivo Admin)
  configurarModuloFiscalizadores();

  // Asegurar que el mapa calcule su tamaño tras renderizado completo del DOM
  refrescarTamanoMapa(mapaPrincipal);

  // Actualizar contadores globales según las áreas activas
  actualizarContadoresGlobalesAreas();
});

function inyectarIconosVectoriales() {
  document.querySelectorAll("[data-icon]").forEach(el => {
    const iconName = el.getAttribute("data-icon");
    if (ICONS[iconName]) {
      el.innerHTML = ICONS[iconName];
    }
  });
}

function activarTab(targetViewId) {
  if (!targetViewId) return;
  if (targetViewId === "tab-fiscalizadores" && !esAdmin()) {
    mostrarToast("Acceso restringido: Solo el Administrador puede acceder a Fiscalizadores");
    return;
  }
  if (targetViewId === "tab-data" && !esFiscalizador()) {
    mostrarToast("Acceso restringido: La pestaña Datos es exclusiva para Fiscalizadores y Administradores");
    return;
  }

  const tabs = document.querySelectorAll(".nav-tab-btn");
  tabs.forEach(t => t.classList.toggle("active", t.getAttribute("data-target") === targetViewId));

  document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
  const targetSec = document.getElementById(targetViewId);
  if (targetSec) {
    targetSec.classList.add("active");
    state.activeTab = targetViewId;
  }

  // Acciones específicas por vista
  if (targetViewId === "tab-explorer") {
    refrescarTamanoMapa(mapaPrincipal);
  } else if (targetViewId === "tab-dashboard") {
    setTimeout(() => {
      if (!mapaDashboard) {
        mapaDashboard = inicializarMapaDashboard("mapa-dashboard-resumen", state.areas);
      }
      refrescarMapaDashboard();
      actualizarDashboardCompleto();
      inyectarIconosVectoriales();
    }, 80);
  } else if (targetViewId === "tab-reports") {
    setTimeout(() => {
      if (!mapaSelectorReporte) {
        mapaSelectorReporte = inicializarSelectorCoordenadas("mapa-picker-reporte", (lat, lng) => {
          state.nuevoReporte.lat = lat;
          state.nuevoReporte.lng = lng;
          const coordsDisplay = document.getElementById("display-coords-reporte");
          if (coordsDisplay) coordsDisplay.textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        });
      }
      refrescarMapaSelector();
    }, 120);
  } else if (targetViewId === "tab-fiscalizadores") {
    cargarFiscalizadores();
    inyectarIconosVectoriales();
  }
}

function configurarNavegacion() {
  const tabs = document.querySelectorAll(".nav-tab-btn");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const targetViewId = tab.getAttribute("data-target");
      activarTab(targetViewId);
    });
  });

  // Buscador superior
  const inputSearch = document.getElementById("header-search-input");
  if (inputSearch) {
    inputSearch.addEventListener("input", (e) => {
      state.filtros.busquedaTexto = e.target.value.toLowerCase().trim();
      aplicarFiltros();
    });
  }

  // Botón superior "Reportar Basura"
  document.getElementById("btn-abrir-modal-reporte")?.addEventListener("click", () => {
    activarTab("tab-reports");
  });
}

function configurarConmutadorCapas() {
  const btnNormal = document.getElementById("btn-capa-normal");
  const btnSatelite = document.getElementById("btn-capa-satelite");
  const btnAfectacion = document.getElementById("btn-capa-afectacion-reubicacion");

  if (btnNormal && btnSatelite) {
    btnNormal.addEventListener("click", () => {
      btnNormal.classList.add("active");
      btnSatelite.classList.remove("active");
      cambiarCapaBase("normal");
      mostrarToast("Vista Normal (Calles y Relieve) activada");
    });

    btnSatelite.addEventListener("click", () => {
      btnSatelite.classList.add("active");
      btnNormal.classList.remove("active");
      cambiarCapaBase("satelite");
      mostrarToast("Vista Satélite (Esri World Imagery) activada");
    });
  }

  if (btnAfectacion) {
    btnAfectacion.addEventListener("click", () => {
      const mapa = mapaPrincipal || state.mapa;
      const activo = conmutarCapaAfectacionYReubicacion(mapa, state.areas, ZONAS_REUBICACION_SUGERIDAS);
      if (activo) {
        btnAfectacion.classList.add("active");
        mostrarToast("Capa de Radios Sanitarios (1 km) y Zonas de Reubicación activada");
      } else {
        btnAfectacion.classList.remove("active");
        mostrarToast("Capa de Afectación y Reubicación oculta");
      }
    });
  }
}

/**
 * CONFIGURACIÓN DE FILTROS AVANZADOS (MENÚ / DRAWER - PUNTO 3 DEL USUARIO)
 */
function configurarFiltrosAvanzados() {
  const btnAbrir = document.getElementById("btn-abrir-filtros");
  const drawer = document.getElementById("drawer-filtros-avanzados");
  const btnCerrar = document.getElementById("btn-cerrar-filtros");
  const btnAplicar = document.getElementById("btn-aplicar-filtros-drawer");
  const btnReset = document.getElementById("btn-reset-filtros-drawer");

  if (btnAbrir && drawer) {
    btnAbrir.addEventListener("click", () => drawer.classList.add("active"));
  }
  if (btnCerrar && drawer) {
    btnCerrar.addEventListener("click", () => drawer.classList.remove("active"));
  }
  drawer?.addEventListener("click", (e) => {
    if (e.target === drawer) drawer.classList.remove("active");
  });

  // Selector de distritos en el drawer
  const selDist = document.getElementById("drawer-distrito-select");
  if (selDist) {
    DISTRITOS_PIURA.forEach(d => {
      const opt = document.createElement("option");
      opt.value = d.nombre;
      opt.textContent = `${d.nombre} (${d.provincia})`;
      selDist.appendChild(opt);
    });
  }

  // Sliders
  const sliderHa = document.getElementById("drawer-slider-ha");
  const dispHa = document.getElementById("drawer-ha-val");
  if (sliderHa) { sliderHa.max = LIMITE_HA; sliderHa.value = LIMITE_HA; }
  if (dispHa) dispHa.textContent = `${LIMITE_HA} ha`;
  sliderHa?.addEventListener("input", (e) => {
    if (dispHa) dispHa.textContent = `${e.target.value} ha`;
  });

  const sliderTon = document.getElementById("drawer-slider-ton");
  const dispTon = document.getElementById("drawer-ton-val");
  if (sliderTon) { sliderTon.max = LIMITE_TON; sliderTon.value = LIMITE_TON; }
  if (dispTon) dispTon.textContent = `${LIMITE_TON} t/d`;
  sliderTon?.addEventListener("input", (e) => {
    if (dispTon) dispTon.textContent = `${e.target.value} t/d`;
  });

  // Píldoras de prioridad dentro del drawer
  const drawerPills = document.querySelectorAll(".drawer-priority-pill");
  drawerPills.forEach(pill => {
    pill.addEventListener("click", () => {
      drawerPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
    });
  });

  // Botón Aplicar en el drawer
  btnAplicar?.addEventListener("click", () => {
    state.filtros.distrito = selDist?.value || "TODOS";
    state.filtros.maxHectareas = Number(sliderHa?.value || LIMITE_HA);
    state.filtros.maxToneladas = Number(sliderTon?.value || LIMITE_TON);
    state.filtros.soloQuema = document.getElementById("drawer-chk-quema")?.checked || false;
    state.filtros.soloCrianza = document.getElementById("drawer-chk-crianza")?.checked || false;
    
    const activePill = document.querySelector(".drawer-priority-pill.active");
    state.filtros.prioridad = activePill?.getAttribute("data-priority") || "TODOS";

    drawer.classList.remove("active");
    actualizarBotonFiltrosBadge();
    aplicarFiltros();
    mostrarToast("Filtros avanzados aplicados");
  });

  // Botón Restablecer en el drawer
  btnReset?.addEventListener("click", () => {
    if (selDist) selDist.value = "TODOS";
    if (sliderHa) { sliderHa.value = 25; if (dispHa) dispHa.textContent = "25 ha"; }
    if (sliderTon) { sliderTon.value = 150; if (dispTon) dispTon.textContent = "150 t/d"; }
    const chkQ = document.getElementById("drawer-chk-quema"); if (chkQ) chkQ.checked = false;
    const chkC = document.getElementById("drawer-chk-crianza"); if (chkC) chkC.checked = false;
    drawerPills.forEach(p => p.classList.toggle("active", p.getAttribute("data-priority") === "TODOS"));
    
    state.filtros.distrito = "TODOS";
    state.filtros.maxHectareas = LIMITE_HA;
    state.filtros.maxToneladas = LIMITE_TON;
    if (sliderHa) sliderHa.value = LIMITE_HA;
    if (sliderTon) sliderTon.value = LIMITE_TON;
    if (dispHa) dispHa.textContent = `${LIMITE_HA} ha`;
    if (dispTon) dispTon.textContent = `${LIMITE_TON} t/d`;
    state.filtros.soloQuema = false;
    state.filtros.soloCrianza = false;
    state.filtros.prioridad = "TODOS";

    drawer.classList.remove("active");
    actualizarBotonFiltrosBadge();
    aplicarFiltros();
    mostrarToast("Filtros restablecidos");
  });

  // Píldoras de filtro rápido por categoría debajo del título
  const quickPills = document.querySelectorAll(".quick-pill-btn");
  quickPills.forEach(pill => {
    pill.addEventListener("click", () => {
      quickPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      state.filtros.categoria = pill.getAttribute("data-category");
      aplicarFiltros();
    });
  });

  // Selector de ordenamiento
  const sortSelect = document.getElementById("sort-cards-select");
  sortSelect?.addEventListener("change", (e) => {
    state.filtros.ordenamiento = e.target.value;
    aplicarFiltros();
  });
}

function actualizarBotonFiltrosBadge() {
  const f = state.filtros;
  let count = 0;
  if (f.distrito !== "TODOS") count++;
  if (f.maxHectareas < LIMITE_HA) count++;
  if (f.maxToneladas < LIMITE_TON) count++;
  if (f.soloQuema) count++;
  if (f.soloCrianza) count++;
  if (f.prioridad !== "TODOS") count++;

  const btnAbrir = document.getElementById("btn-abrir-filtros");
  const badgeText = document.getElementById("badge-filtros-activos-count");
  if (btnAbrir && badgeText) {
    if (count > 0) {
      btnAbrir.classList.add("has-active-filters");
      badgeText.textContent = `(${count})`;
      badgeText.style.display = "inline";
    } else {
      btnAbrir.classList.remove("has-active-filters");
      badgeText.style.display = "none";
    }
  }
}

function aplicarFiltros() {
  const f = state.filtros;

  state.areasFiltradas = state.areas.filter(area => {
    // Categoría
    if (f.categoria === "CRITICO") {
      if (!area.presenciaQuema) return false;
    } else if (f.categoria !== "TODOS" && area.categoria !== f.categoria) {
      return false;
    }

    // Distrito
    if (f.distrito !== "TODOS" && area.distrito !== f.distrito) return false;

    // Sliders
    if (area.extensionHa > f.maxHectareas) return false;
    if (area.toneladasDiarias > f.maxToneladas) return false;

    // Checkboxes
    if (f.soloQuema && !area.presenciaQuema) return false;
    if (f.soloCrianza && !area.crianzaAnimales) return false;

    // Prioridad
    if (f.prioridad !== "TODOS" && area.prioridadCalculada !== f.prioridad) return false;

    // Texto
    if (f.busquedaTexto) {
      const matchNom = area.nombre.toLowerCase().includes(f.busquedaTexto);
      const matchDist = area.distrito.toLowerCase().includes(f.busquedaTexto);
      const matchCod = area.codigoOefa.toLowerCase().includes(f.busquedaTexto);
      if (!matchNom && !matchDist && !matchCod) return false;
    }

    return true;
  });

  // Ordenamiento
  if (f.ordenamiento === "extension") {
    state.areasFiltradas.sort((a, b) => b.extensionHa - a.extensionHa);
  } else if (f.ordenamiento === "toneladas") {
    state.areasFiltradas.sort((a, b) => b.toneladasDiarias - a.toneladasDiarias);
  } else {
    state.areasFiltradas.sort((a, b) => b.scorePrioridad - a.scorePrioridad);
  }

  // Actualizar marcadores y lista
  renderizarMarcadoresAreas(state.areasFiltradas, onAreaClick);
  renderizarListaTarjetas(state.areasFiltradas);

  const counter = document.getElementById("search-results-counter");
  if (counter) {
    counter.textContent = `${state.areasFiltradas.length} áreas identificadas`;
  }
}

/**
 * RENDERIZA TARJETAS MINIMALISTAS MEJORADAS SIN IMAGEN (PUNTO 4 DEL USUARIO)
 */
function renderizarListaTarjetas(areas) {
  const container = document.getElementById("cards-scroll-container");
  if (!container) return;

  if (areas.length === 0) {
    container.innerHTML = `
      <div style="padding: 40px 16px; text-align: center; color: var(--text-tertiary);">
        <p style="font-weight: 700; margin-bottom: 4px; font-size: 0.95rem;">No se encontraron áreas</p>
        <small>Modifica los filtros en el botón "Filtros Avanzados".</small>
      </div>
    `;
    return;
  }

  container.innerHTML = areas.map(area => {
    const isSelected = state.areaSeleccionada?.id === area.id ? "is-selected" : "";

    return `
      <div class="area-card-item ${isSelected}" data-id="${area.id}">
        <!-- Fila Superior: Categoría y Badge de Prioridad -->
        <div class="card-top-header">
          <span class="card-category-tag">
            <span style="color: ${area.hexColor};">${ICONS.pin}</span>
            ${esc(area.categoria)}
          </span>
          <span class="card-priority-pill ${area.colorClass}">
            Criticidad ${area.prioridadCalculada === 'ALTO' ? 'Alta' : area.prioridadCalculada === 'MEDIO' ? 'Media' : 'Baja'}
          </span>
        </div>

        <!-- Título y Ubicación -->
        <div class="card-body-info">
          <h3 class="card-title">${esc(area.nombre)}</h3>
          <div class="card-location-meta">
            ${ICONS.pin}
            <span>${esc(area.distrito)}, Prov. ${esc(area.provincia)} (${area.ubigeo})</span>
          </div>
        </div>

        <!-- Métricas Clave -->
        <div class="card-stats-grid">
          <div class="card-stat-col">
            <span class="card-stat-number">${area.extensionHa} ha</span>
            <span class="card-stat-label">Extensión</span>
          </div>
          <div class="card-stat-col">
            <span class="card-stat-number">${area.toneladasDiarias} t/d</span>
            <span class="card-stat-label">Residuos</span>
          </div>
          <div class="card-stat-col">
            <span class="card-stat-number">${area.distanciaEcosistemaKm} km</span>
            <span class="card-stat-label">Ecosistema</span>
          </div>
        </div>

        <!-- Etiquetas de Riesgo -->
        <div class="card-risk-tags">
          ${area.presenciaQuema ? `
            <span class="risk-tag risk-tag-fire">
              ${ICONS.flame} Quema Activa
            </span>
          ` : ''}
          ${area.crianzaAnimales ? `
            <span class="risk-tag risk-tag-animals">
              ${ICONS.ahp} Crianza Informal
            </span>
          ` : ''}
        </div>

        <!-- Botones de Acción -->
        <div class="card-bottom-actions">
          <button class="btn-card-locate" data-locate-id="${area.id}">
            <span>Localizar</span>
          </button>
          <button class="btn-card-route" data-route-id="${area.id}" title="Trazar ruta por carretera hacia este botadero">
            <span>${ICONS.car} Ruta</span>
          </button>
          <button class="btn-secondary-action" style="padding: 4px 10px; font-size: 0.74rem;" onclick="event.stopPropagation(); window.abrirFichaAreaGlobal(${area.id})">
            Ficha
          </button>
          ${esAdmin() ? `
            <button type="button" class="btn-secondary-action btn-card-delete" data-delete-area-id="${area.id}" title="Eliminar botadero (Solo Admin)" style="padding: 4px 8px; font-size: 0.74rem;">
              ${ICONS.trash}
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join("");

  // Eventos de selección y eliminación (Admin)
  container.querySelectorAll(".area-card-item").forEach(card => {
    card.addEventListener("click", () => {
      const id = Number(card.getAttribute("data-id"));
      const area = state.areas.find(a => a.id === id);
      if (area) onAreaClick(area);
    });
  });

  container.querySelectorAll("[data-delete-area-id]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.getAttribute("data-delete-area-id"));
      eliminarBotadero(id);
    });
  });
}

/**
 * CONFIGURACIÓN DEL MÓDULO DE RUTAS EN EL EXPLORADOR DE MAPA
 */
function sincronizarChipsOrigen(valor) {
  const chips = document.querySelectorAll(".erp-origin-chip");
  chips.forEach(chip => {
    if (chip.getAttribute("data-value") === valor) {
      chip.classList.add("active");
    } else {
      chip.classList.remove("active");
    }
  });
}

function configurarRutasExplorador() {
  const panel = document.getElementById("explorer-route-panel");
  const btnToggleModoRuta = document.getElementById("btn-activar-modo-ruta");
  const btnCerrar = document.getElementById("btn-cerrar-ruta-explorador");
  const selectOrigen = document.getElementById("erp-select-origen");
  const selectDestino = document.getElementById("erp-select-destino");
  const tipCustomPoint = document.getElementById("erp-custom-point-tip");
  const btnLimpiar = document.getElementById("erp-btn-limpiar");

  // Chips con vectores para selección de punto de partida
  const chipsOrigen = document.querySelectorAll(".erp-origin-chip");
  chipsOrigen.forEach(chip => {
    chip.addEventListener("click", () => {
      const val = chip.getAttribute("data-value");
      if (selectOrigen) {
        selectOrigen.value = val;
        sincronizarChipsOrigen(val);
        selectOrigen.dispatchEvent(new Event("change"));
      }
    });
  });

  // Poblar select de destinos con los botaderos activos
  actualizarSelectorDestinoExplorador();
  if (selectDestino) {
    selectDestino.addEventListener("change", (e) => {
      state.explorerRuta.destinoId = Number(e.target.value);
      ejecutarRutaExplorador();
    });
  }

  // Toggle panel
  if (btnToggleModoRuta) {
    btnToggleModoRuta.addEventListener("click", () => {
      const isVisible = panel && panel.style.display !== "none";
      if (isVisible) {
        cerrarRutaExplorador();
      } else {
        abrirRutaExplorador();
      }
    });
  }

  if (btnCerrar) {
    btnCerrar.addEventListener("click", cerrarRutaExplorador);
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener("click", cerrarRutaExplorador);
  }

  // Evento cambio de origen
  if (selectOrigen) {
    selectOrigen.addEventListener("change", (e) => {
      const val = e.target.value;
      state.explorerRuta.origenTipo = val;
      sincronizarChipsOrigen(val);

      if (val === "CUSTOM-MAP") {
        if (tipCustomPoint) tipCustomPoint.style.display = "block";
        activarSeleccionPuntoMapa((lat, lng) => {
          state.explorerRuta.origenCustom = {
            lat,
            lng,
            nombre: `Punto en Mapa (${lat.toFixed(4)}, ${lng.toFixed(4)})`
          };
          mostrarToast("Punto de partida fijado. Calculando ruta...");
          ejecutarRutaExplorador();
        });
      } else if (val === "GPS-USER") {
        if (tipCustomPoint) tipCustomPoint.style.display = "none";
        desactivarSeleccionPuntoMapa();
        if (navigator.geolocation) {
          mostrarToast("Obteniendo tu ubicación GPS...");
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              state.explorerRuta.origenCustom = {
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                nombre: "Mi ubicación actual (GPS)"
              };
              ejecutarRutaExplorador();
            },
            (err) => {
              console.warn("GPS no disponible:", err);
              mostrarToast("No se pudo obtener el GPS, usando UTP Piura por defecto");
              selectOrigen.value = "ORIGIN-UTP";
              sincronizarChipsOrigen("ORIGIN-UTP");
              state.explorerRuta.origenTipo = "ORIGIN-UTP";
              ejecutarRutaExplorador();
            }
          );
        }
      } else {
        if (tipCustomPoint) tipCustomPoint.style.display = "none";
        desactivarSeleccionPuntoMapa();
        state.explorerRuta.origenCustom = null;
        ejecutarRutaExplorador();
      }
    });
  }

  // Escuchar clics en botones de ficha o ruta de tarjetas o popups
  document.addEventListener("click", (e) => {
    const btnFicha = e.target.closest(".popup-btn-action, [data-popup-id]");
    if (btnFicha) {
      e.stopPropagation();
      const id = Number(btnFicha.getAttribute("data-popup-id"));
      if (id && typeof window.abrirFichaAreaGlobal === "function") {
        window.abrirFichaAreaGlobal(id);
      }
    }

    const btnRoute = e.target.closest(".btn-card-route, .popup-btn-route");
    if (btnRoute) {
      e.stopPropagation();
      const id = Number(btnRoute.getAttribute("data-route-id"));
      if (id) {
        iniciarRutaHaciaBotadero(id);
      }
    }
  });
}

function actualizarSelectorDestinoExplorador() {
  const selectDestino = document.getElementById("erp-select-destino");
  if (!selectDestino) return;
  const valorPrevio = selectDestino.value;
  selectDestino.innerHTML = state.areas.map(a => `
    <option value="${a.id}">${esc(a.nombre)} (${esc(a.distrito)})</option>
  `).join("");
  if (valorPrevio && state.areas.some(a => String(a.id) === valorPrevio)) {
    selectDestino.value = valorPrevio;
  }
}

export function iniciarRutaHaciaBotadero(areaId) {
  state.explorerRuta.destinoId = areaId;
  const selectDestino = document.getElementById("erp-select-destino");
  if (selectDestino) selectDestino.value = String(areaId);

  abrirRutaExplorador();
}

function abrirRutaExplorador() {
  const panel = document.getElementById("explorer-route-panel");
  const btnToggle = document.getElementById("btn-activar-modo-ruta");
  if (panel) panel.style.display = "flex";
  if (btnToggle) btnToggle.classList.add("active");

  const area = state.areas.find(a => a.id === state.explorerRuta.destinoId) || state.areas[0];
  const nameEl = document.getElementById("erp-destination-name");
  if (nameEl && area) {
    nameEl.textContent = `${area.nombre} (${area.distrito})`;
  }

  ejecutarRutaExplorador();
}

function cerrarRutaExplorador() {
  const panel = document.getElementById("explorer-route-panel");
  const btnToggle = document.getElementById("btn-activar-modo-ruta");
  const tipCustom = document.getElementById("erp-custom-point-tip");

  if (panel) panel.style.display = "none";
  if (btnToggle) btnToggle.classList.remove("active");
  if (tipCustom) tipCustom.style.display = "none";

  limpiarRutaEnMapaPrincipal();
  desactivarSeleccionPuntoMapa();
}

async function ejecutarRutaExplorador() {
  const area = state.areas.find(a => a.id === state.explorerRuta.destinoId);
  if (!area) return;

  const resultsBox = document.getElementById("erp-results-box");
  const loadingEl = document.getElementById("erp-loading-state");

  if (loadingEl) loadingEl.style.display = "block";
  if (resultsBox) resultsBox.style.display = "none";

  // Determinar origen
  let origen = SEDES_PARTIDA[0]; // UTP Piura por defecto
  const tipo = state.explorerRuta.origenTipo;

  if (tipo === "CUSTOM-MAP" || tipo === "GPS-USER") {
    origen = state.explorerRuta.origenCustom || {
      lat: -5.18264,
      lng: -80.64070,
      nombre: "UTP Sede Piura (al lado de Real Plaza)"
    };
  } else {
    const sede = SEDES_PARTIDA.find(s => s.id === tipo);
    if (sede) origen = sede;
  }

  const destino = {
    lat: area.coordenadas.lat,
    lng: area.coordenadas.lng,
    nombre: area.nombre,
    distrito: area.distrito
  };

  const resultado = await calcularRutaDirecta(origen, destino);

  if (loadingEl) loadingEl.style.display = "none";

  if (resultado) {
    state.explorerRuta.resultado = resultado;

    // Actualizar ficha solo con distancia total por carretera
    const distEl = document.getElementById("erp-distancia-val");
    const gmapsBtn = document.getElementById("erp-btn-gmaps");

    if (distEl) distEl.textContent = `${resultado.distanciaKm} km`;

    if (gmapsBtn) {
      gmapsBtn.href = resultado.googleMapsUrl;
    }

    if (resultsBox) resultsBox.style.display = "flex";

    // Trazar en el mapa principal
    trazarRutaEnMapaPrincipal(resultado, (nuevoLat, nuevoLng) => {
      state.explorerRuta.origenCustom = {
        lat: nuevoLat,
        lng: nuevoLng,
        nombre: `Punto arrastrado (${nuevoLat.toFixed(4)}, ${nuevoLng.toFixed(4)})`
      };
      const selectOrigen = document.getElementById("erp-select-origen");
      if (selectOrigen) selectOrigen.value = "CUSTOM-MAP";
      sincronizarChipsOrigen("CUSTOM-MAP");
      state.explorerRuta.origenTipo = "CUSTOM-MAP";
      ejecutarRutaExplorador();
    });
  }
}

window.abrirRutaDirectaDesdeAhp = function(areaId) {
  const tabExplorador = document.querySelector('[data-target="tab-explorer"]');
  if (tabExplorador) tabExplorador.click();
  setTimeout(() => {
    iniciarRutaHaciaBotadero(areaId);
    const area = state.areas.find(a => a.id === areaId);
    if (area) {
      enfocarPunto(area.coordenadas.lat, area.coordenadas.lng, 13);
    }
  }, 150);
};

window.abrirFichaAreaGlobal = function(id) {
  const area = state.areas.find(a => a.id === id);
  if (area) abrirModalDetalle(area);
};

function onAreaClick(area) {
  state.areaSeleccionada = area;
  enfocarPunto(area.coordenadas.lat, area.coordenadas.lng, 14);

  document.querySelectorAll(".area-card-item").forEach(c => {
    const isThis = Number(c.getAttribute("data-id")) === area.id;
    c.classList.toggle("is-selected", isThis);
    if (isThis) c.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  mostrarPreviewFlotante(area);
}

function mostrarPreviewFlotante(area) {
  const preview = document.getElementById("map-floating-preview");
  if (!preview) return;

  preview.innerHTML = `
    <button class="floating-preview-close" id="btn-close-floating-preview">
      ${ICONS.close}
    </button>
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <span class="card-priority-pill ${area.colorClass}">
        Prioridad ${area.prioridadCalculada} &middot; IP ${(area.scorePrioridad * 100).toFixed(0)}%
      </span>
      <small style="color: var(--text-tertiary); font-weight: 600;">${esc(area.codigoOefa)}</small>
    </div>
    <h3 style="font-size: 1.05rem; font-weight: 800; color: var(--text-primary); line-height: 1.25;">
      ${esc(area.nombre)}
    </h3>
    <div style="font-size: 0.78rem; color: var(--text-tertiary); display: flex; align-items: center; gap: 4px;">
      ${ICONS.pin} ${esc(area.distrito)}, ${esc(area.provincia)}
    </div>
    <div class="card-stats-grid">
      <div class="card-stat-col"><span class="card-stat-number">${area.extensionHa} ha</span><span class="card-stat-label">Extensión</span></div>
      <div class="card-stat-col"><span class="card-stat-number">${area.toneladasDiarias} t/d</span><span class="card-stat-label">Residuos</span></div>
      <div class="card-stat-col"><span class="card-stat-number">${area.distanciaEcosistemaKm} km</span><span class="card-stat-label">A Río/Poblado</span></div>
    </div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
      <span style="font-size: 0.78rem; color: var(--text-secondary);">${esc(area.categoria)}</span>
      <button class="btn-secondary-action" id="btn-preview-ver-ficha" style="padding: 6px 14px; font-size: 0.8rem;">
        Abrir Ficha Técnica
      </button>
    </div>
  `;

  preview.classList.add("active");

  document.getElementById("btn-close-floating-preview")?.addEventListener("click", () => {
    preview.classList.remove("active");
  });

  document.getElementById("btn-preview-ver-ficha")?.addEventListener("click", () => {
    abrirModalDetalle(area);
  });
}

function abrirModalDetalle(area) {
  const modal = document.getElementById("modal-detalle-area");
  const body = document.getElementById("modal-detalle-body");
  if (!modal || !body) return;

  state.areaSeleccionada = area;

  const esAlta = area.prioridadCalculada === 'ALTO';
  const esMedia = area.prioridadCalculada === 'MEDIO';
  const badgeBg = esAlta ? '#FEE2E2' : (esMedia ? '#FEF3C7' : '#DCFCE7');
  const badgeColor = esAlta ? '#991B1B' : (esMedia ? '#92400E' : '#166534');
  const badgeBorder = esAlta ? '#FCA5A5' : (esMedia ? '#FCD34D' : '#86EFAC');
  const dotColor = esAlta ? '#EF4444' : (esMedia ? '#F59E0B' : '#10B981');
  const nivelTexto = esAlta ? 'Alta' : (esMedia ? 'Media' : 'Baja');

  body.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 16px; font-family: inherit;">
      
      <!-- Encabezado con Nivel de Criticidad y Botón de Ayuda -->
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 8px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="display: inline-flex; align-items: center; gap: 7px; background: ${badgeBg}; color: ${badgeColor}; border: 1.5px solid ${badgeBorder}; padding: 5px 14px; border-radius: 20px; font-size: 0.88rem; font-weight: 800;">
              <span style="width: 8px; height: 8px; border-radius: 50%; background: ${dotColor}; display: inline-block;"></span>
              <span>Criticidad ${nivelTexto}</span>
            </div>
            <button type="button" id="btn-toggle-info-criticidad" style="background: #EFF6FF; color: #1D4ED8; border: 1.5px solid #BFDBFE; font-size: 0.84rem; font-weight: 700; padding: 5px 14px; border-radius: 20px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s;" title="Ver cómo se determina el nivel de criticidad">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <span>¿Cómo se determina la criticidad?</span>
            </button>
          </div>

          <button type="button" id="btn-cerrar-modal-top" class="modal-close-btn" style="background: var(--bg-subtle); border: 1px solid var(--border-medium); color: var(--text-secondary); width: 34px; height: 34px; border-radius: 50%; font-size: 1.25rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; line-height: 1; transition: all 0.2s;" title="Cerrar Ficha">&times;</button>
        </div>

        <h2 style="font-size: 1.55rem; font-weight: 900; color: var(--text-primary); margin: 8px 0 6px 0; line-height: 1.25;">${esc(area.nombre)}</h2>
        
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 0.86rem; margin-top: 4px;">
          <span style="background: var(--bg-subtle); color: var(--text-secondary); padding: 4px 10px; border-radius: 6px; font-weight: 700;">Código OEFA: ${esc(area.codigoOefa)}</span>
          <span style="background: var(--bg-subtle); color: var(--text-secondary); padding: 4px 10px; border-radius: 6px; font-weight: 600;">Distrito: <strong>${esc(area.distrito)}</strong> (${esc(area.provincia)})</span>
          <span style="background: var(--bg-subtle); color: var(--text-tertiary); padding: 4px 10px; border-radius: 6px;">UBIGEO: <strong>${area.ubigeo}</strong></span>
        </div>
      </div>

      <!-- Cuadro Explicativo Desplegable: Sin puntos, 100% entendible -->
      <div id="caja-explicacion-criticidad" class="box-explicacion-criticidad" style="display: none; background: var(--bg-subtle); border: 1.5px solid var(--border-medium); border-radius: 12px; padding: 16px 18px; margin: 2px 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <h4 style="font-size: 0.95rem; font-weight: 800; color: var(--text-primary); margin: 0; display: flex; align-items: center; gap: 8px;">
            ${ICONS.info} ¿Cómo se clasifica el Nivel de Criticidad?
          </h4>
          <button type="button" id="btn-cerrar-info-criticidad" style="background: none; border: none; font-size: 1.3rem; color: var(--text-tertiary); cursor: pointer; padding: 2px 6px; line-height: 1;" title="Cerrar explicación">&times;</button>
        </div>
        <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0 0 10px 0; line-height: 1.5;">
          El nivel de criticidad (<strong>Alto</strong>, <strong>Medio</strong> o <strong>Bajo</strong>) determina la urgencia de intervención técnica evaluando 5 factores ambientales prioritarios según la normativa de OEFA y MINAM:
        </p>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 8px; font-size: 0.84rem;">
          <div class="factor-guide-item" style="background: var(--bg-card); border: 1px solid var(--border-medium); padding: 8px 10px; border-radius: 8px;">
            <strong style="color: #EF4444; display: flex; align-items: center; gap: 5px; margin-bottom: 3px;">${ICONS.flame} Humo y Quemas</strong>
            <span style="color: var(--text-secondary); line-height: 1.4;">La quema de basura a cielo abierto emite gases tóxicos y eleva el riesgo a nivel crítico.</span>
          </div>
          <div class="factor-guide-item" style="background: var(--bg-card); border: 1px solid var(--border-medium); padding: 8px 10px; border-radius: 8px;">
            <strong style="color: #3B82F6; display: flex; align-items: center; gap: 5px; margin-bottom: 3px;">${ICONS.droplet} Proximidad a Ríos</strong>
            <span style="color: var(--text-secondary); line-height: 1.4;">Estar a menos de 1 km de ríos o canales de regadío amenaza fuentes de agua y cultivos.</span>
          </div>
          <div class="factor-guide-item" style="background: var(--bg-card); border: 1px solid var(--border-medium); padding: 8px 10px; border-radius: 8px;">
            <strong style="color: #F59E0B; display: flex; align-items: center; gap: 5px; margin-bottom: 3px;">${ICONS.truck} Volumen de Basura</strong>
            <span style="color: var(--text-secondary); line-height: 1.4;">A mayor tonelaje diario recibido, mayor acumulación y producción de lixiviados.</span>
          </div>
          <div class="factor-guide-item" style="background: var(--bg-card); border: 1px solid var(--border-medium); padding: 8px 10px; border-radius: 8px;">
            <strong style="color: #10B981; display: flex; align-items: center; gap: 5px; margin-bottom: 3px;">${ICONS.compass} Extensión Territorial</strong>
            <span style="color: var(--text-secondary); line-height: 1.4;">Grandes áreas en hectáreas provocan mayor degradación de suelo y dispersión eólica.</span>
          </div>
          <div class="factor-guide-item" style="grid-column: 1 / -1; background: var(--bg-card); border: 1px solid var(--border-medium); padding: 8px 10px; border-radius: 8px;">
            <strong style="color: #A78BFA; display: flex; align-items: center; gap: 5px; margin-bottom: 3px;">${ICONS.users} Poblaciones en Riesgo</strong>
            <span style="color: var(--text-secondary); line-height: 1.4;">Cercanía a centros poblados y asentamientos humanos dentro de la franja sanitaria de amortiguamiento (1 km).</span>
          </div>
        </div>
        <div style="margin-top: 10px; background: var(--bg-card); border-radius: 8px; padding: 8px 12px; font-size: 0.84rem; border: 1px solid var(--border-medium); display: flex; gap: 14px; flex-wrap: wrap;">
          <span style="color: #EF4444; font-weight: 800;">● Alto: Quema activa de basura o pegado a fuentes de agua</span>
          <span style="color: #F59E0B; font-weight: 800;">● Medio: Sin fuego activo pero con impacto territorial moderado</span>
          <span style="color: #10B981; font-weight: 800;">● Bajo: Menor tamaño y alejado de aguas y viviendas</span>
        </div>
      </div>

      <!-- Variables Técnicas de Terreno (8 KPI Cards Espaciosas) -->
      <div style="background-color: var(--bg-subtle); border: 1px solid var(--border-light); border-radius: var(--radius-lg); padding: 16px 18px;">
        <h4 style="font-size: 0.95rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; margin: 0 0 12px 0; color: var(--text-primary); display: flex; align-items: center; gap: 8px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
          <span>Ficha Técnica y Operativa de Terreno</span>
        </h4>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px;">
          <div style="background: var(--bg-card); border: 1.5px solid var(--border-medium); border-radius: 10px; padding: 10px 14px;">
            <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-tertiary); display: block; margin-bottom: 2px;">Extensión</span>
            <strong style="font-size: 1.15rem; font-weight: 900; color: var(--text-primary);">${area.extensionHa} ha</strong>
            <small style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 1px;">Área degradada</small>
          </div>
          <div style="background: var(--bg-card); border: 1.5px solid var(--border-medium); border-radius: 10px; padding: 10px 14px;">
            <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-tertiary); display: block; margin-bottom: 2px;">Disposición Diaria</span>
            <strong style="font-size: 1.15rem; font-weight: 900; color: var(--text-primary);">${area.toneladasDiarias} t/d</strong>
            <small style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 1px;">Carga de basura</small>
          </div>
          <div style="background: var(--bg-card); border: 1.5px solid var(--border-medium); border-radius: 10px; padding: 10px 14px;">
            <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-tertiary); display: block; margin-bottom: 2px;">Distancia a Ríos</span>
            <strong style="font-size: 1.15rem; font-weight: 900; color: var(--text-primary);">${area.distanciaEcosistemaKm} km</strong>
            <small style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 1px;">Cuerpo de agua</small>
          </div>
          <div style="background: var(--bg-card); border: 1.5px solid var(--border-medium); border-radius: 10px; padding: 10px 14px;">
            <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-tertiary); display: block; margin-bottom: 2px;">Quema Clandestina</span>
            <strong style="font-size: 1.05rem; font-weight: 900; display: block;">
              ${area.presenciaQuema ? '<span style="color: #EF4444;">Sí (Alerta Activa)</span>' : '<span style="color: #10B981;">No Reportada</span>'}
            </strong>
            <small style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 1px;">Focos de incendio</small>
          </div>
          <div style="background: var(--bg-card); border: 1.5px solid var(--border-medium); border-radius: 10px; padding: 10px 14px;">
            <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-tertiary); display: block; margin-bottom: 2px;">Crianza de Porcinos</span>
            <strong style="font-size: 1.05rem; font-weight: 900; display: block;">
              ${area.crianzaAnimales ? '<span style="color: #F59E0B;">Sí (Presente)</span>' : '<span style="color: var(--text-secondary);">No Reportada</span>'}
            </strong>
            <small style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 1px;">Riesgo zoonótico</small>
          </div>
          <div style="background: var(--bg-card); border: 1.5px solid var(--border-medium); border-radius: 10px; padding: 10px 14px;">
            <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-tertiary); display: block; margin-bottom: 2px;">Categoría OEFA</span>
            <strong style="font-size: 1.05rem; font-weight: 900; color: var(--text-primary);">${esc(area.categoria)}</strong>
            <small style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 1px;">Destino técnico</small>
          </div>
          <div style="background: var(--bg-card); border: 1.5px solid var(--border-medium); border-radius: 10px; padding: 10px 14px;">
            <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-tertiary); display: block; margin-bottom: 2px;">Coordenadas WGS84</span>
            <strong style="font-size: 0.95rem; font-weight: 800; color: var(--text-primary); white-space: nowrap;">${area.coordenadas?.lat?.toFixed(4)}, ${area.coordenadas?.lng?.toFixed(4)}</strong>
            <small style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 1px;">Geolocalización</small>
          </div>
          <div style="background: var(--bg-card); border: 1.5px solid var(--border-medium); border-radius: 10px; padding: 10px 14px;">
            <span style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-tertiary); display: block; margin-bottom: 2px;">Año de Registro</span>
            <strong style="font-size: 1.15rem; font-weight: 900; color: var(--text-primary);">${area.anioRegistro || 2024}</strong>
            <small style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 1px;">Inventario oficial</small>
          </div>
        </div>
      </div>

      <!-- Población Cercana y Propuesta de Reubicación (Criterios MINAM) -->
      <div class="ficha-relocation-box" style="background-color: var(--emerald-light); border: 1.5px solid rgba(16, 185, 129, 0.38); border-radius: var(--radius-lg); padding: 18px 20px;">
        <h4 style="font-size: 1.0rem; font-weight: 800; text-transform: uppercase; color: #10B981; margin: 0 0 12px 0; display: flex; align-items: center; gap: 8px;">
          ${ICONS.users}
          <span>Poblaciones en Riesgo y Alternativa de Reubicación (D.L. 1278)</span>
        </h4>
        <div style="font-size: 0.90rem; color: var(--text-secondary); line-height: 1.6; display: flex; flex-direction: column; gap: 10px;">
          <div>
            <strong style="color: var(--text-primary);">Población Cercana Afectada:</strong> ${esc(area.poblacionCercana || 'Caseríos y asentamientos en radio < 1 km')}
            &middot; <strong style="color: var(--text-primary);">Habitantes expuestos:</strong> <span style="background: var(--coral-light); color: #EF4444; font-weight: 800; font-size: 0.95rem; padding: 2px 10px; border-radius: 6px; border: 1px solid rgba(239, 68, 68, 0.38);">${esc(area.habitantesRadioImpacto || '~5,000 hab')}</span>
          </div>
          <div>
            <strong style="color: var(--text-primary);">Infracción Sanitaria Legal:</strong> Conforme al D.L. 1278 y Guías MINAM, las áreas de disposición final deben situarse a una distancia mayor a 1,000 m (1 km) de centros poblados. Este botadero vulnera la franja sanitaria de amortiguamiento.
          </div>
          <div>
            <strong style="color: var(--text-primary);">Estrategia Técnica Recomendada:</strong> ${esc(area.propuestaReubicacion || (area.categoria === 'Recuperación' ? 'Clausura técnica definitiva con cobertura arcillosa, chimeneas de biogás y cerco perimétrico forestal; derivación de residuos sólidos hacia relleno provincial.' : 'Reconversión prioritaria mediante Celda Transitoria Mecanizada con geomembrana de alta densidad (HDPE) y sistema de lixiviados.'))}
          </div>
          
          <!-- Caja Destacada de Zona de Reubicación -->
          <div style="background: var(--bg-card); border: 1.5px solid #10B981; border-radius: 10px; padding: 12px 16px; margin-top: 4px; display: flex; align-items: center; gap: 12px; box-shadow: 0 2px 6px rgba(16, 185, 129, 0.12);">
            <div style="background: var(--emerald-light); color: #10B981; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              ${ICONS.shield}
            </div>
            <div>
              <span style="font-size: 0.76rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #10B981; display: block;">Zona Apta Sugerida para Reubicación (MINAM)</span>
              <strong style="font-size: 1.05rem; font-weight: 900; color: var(--text-primary);">${esc(area.zonaAptaReubicacion || 'Pampa El Cenizo - Km 24 Vía Piura-Paita')}</strong>
              <span style="font-size: 0.80rem; color: var(--text-tertiary); display: block; margin-top: 2px;">Cumple aislamiento sanitario &gt; 1 km a núcleos urbanos y suelo de baja permeabilidad según D.L. 1278.</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Diagnóstico Territorial y Estado de Fiscalización -->
      <div style="padding: 2px 4px;">
        <h4 style="font-size: 0.95rem; font-weight: 800; color: #0F172A; margin: 0 0 4px 0;">Diagnóstico Territorial:</h4>
        <p style="font-size: 0.92rem; color: #334155; line-height: 1.6; margin: 0;">${esc(area.descripcion)}</p>
        <div style="margin-top: 8px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <span style="font-size: 0.88rem; color: #64748B; font-weight: 700;">Estado de Fiscalización OEFA:</span>
          <span style="background: #EFF6FF; border: 1px solid #BFDBFE; color: #1E40AF; padding: 4px 12px; border-radius: 6px; font-weight: 800; font-size: 0.88rem;">${area.estadoFiscalizacion || 'Inventariado Oficial OEFA'}</span>
        </div>
      </div>

      <!-- Botones de Acción al Pie -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px; flex-wrap: wrap; gap: 10px; border-top: 1px solid #E2E8F0; padding-top: 14px;">
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button type="button" id="btn-modal-imprimir-ficha" class="btn-secondary-action" style="gap: 7px; padding: 10px 18px; font-size: 0.88rem; font-weight: 700;">
            ${ICONS.download}
            <span>Imprimir Ficha Oficial</span>
          </button>
          ${esAdmin() ? `
            <button type="button" id="btn-modal-eliminar-area" class="btn-table-action btn-table-action-delete" style="padding: 10px 16px; font-size: 0.86rem; display: inline-flex; align-items: center; gap: 6px; border-radius: var(--radius-sm);">
              ${ICONS.trash}
              <span>Eliminar Botadero</span>
            </button>
          ` : ''}
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button type="button" id="btn-modal-trazar-ruta" class="btn-card-route" style="padding: 10px 22px; font-size: 0.90rem; font-weight: 800; background: #059669; color: #FFFFFF; border: none; border-radius: var(--radius-sm); cursor: pointer; display: flex; align-items: center; gap: 7px; box-shadow: 0 2px 6px rgba(5, 150, 105, 0.3);">
            ${ICONS.car}
            <span>Trazar Ruta por Carretera</span>
          </button>
          <button type="button" id="btn-modal-cerrar-detalle" class="btn-secondary-action" style="padding: 10px 20px; font-size: 0.88rem; font-weight: 700;">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  `;

  // Botón superior e inferior de cierre
  body.querySelector("#btn-cerrar-modal-top")?.addEventListener("click", () => {
    modal.classList.remove("active");
  });
  body.querySelector("#btn-modal-cerrar-detalle")?.addEventListener("click", () => {
    modal.classList.remove("active");
  });

  // Botón imprimir ficha técnica
  body.querySelector("#btn-modal-imprimir-ficha")?.addEventListener("click", () => {
    window.imprimirFichaTecnicaActual(area.id);
  });

  // Botón trazar ruta por carretera
  body.querySelector("#btn-modal-trazar-ruta")?.addEventListener("click", () => {
    window.abrirRutaDirectaDesdeModal(area.id);
  });

  // Botón de eliminar botadero (Exclusivo Admin)
  body.querySelector("#btn-modal-eliminar-area")?.addEventListener("click", () => {
    eliminarBotadero(area.id);
  });

  // Pestañita / botón con signo de interrogación para desplegar explicación de criticidad
  const btnToggleInfo = body.querySelector("#btn-toggle-info-criticidad");
  const cajaInfo = body.querySelector("#caja-explicacion-criticidad");
  const btnCerrarInfo = body.querySelector("#btn-cerrar-info-criticidad");

  btnToggleInfo?.addEventListener("click", () => {
    if (cajaInfo) {
      const visible = cajaInfo.style.display !== "none";
      cajaInfo.style.display = visible ? "none" : "block";
    }
  });

  btnCerrarInfo?.addEventListener("click", () => {
    if (cajaInfo) cajaInfo.style.display = "none";
  });

  modal.classList.add("active");
}

window.imprimirFichaTecnicaActual = function(areaId) {
  const area = state.areas.find(a => a.id === areaId) || state.areaSeleccionada;
  if (!area) return;

  const body = document.getElementById("modal-detalle-body");
  if (!body) return;

  const originalHtml = body.innerHTML;

  body.innerHTML = `
    <div class="printable-academic-header" style="border-bottom: 2px solid #0F172A; padding-bottom: 12px; margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <div>
          <h1 style="font-size: 1.35rem; font-weight: 900; margin: 0; color: #047857;">ECOPIURA</h1>
          <p style="font-size: 0.78rem; color: #475569; margin: 2px 0 0 0;">
            Plataforma de Inteligencia Territorial y Gestión de Residuos Sólidos
          </p>
        </div>
        <div style="text-align: right; font-size: 0.75rem; color: #64748B;">
          <div>Proyecto Integrador I - UTP Piura</div>
          <div>Fecha de emisión: ${new Date().toLocaleDateString("es-PE")}</div>
        </div>
      </div>
      <h2 style="font-size: 1.15rem; font-weight: 800; border-top: 1px solid #CBD5E1; padding-top: 10px; margin: 0; color: #0F172A;">
        Ficha Técnica de Diagnóstico y Priorización Ambiental
      </h2>
    </div>

    ${originalHtml}

    <div style="margin-top: 24px; padding-top: 12px; border-top: 1px solid #CBD5E1; font-size: 0.75rem; color: #64748B; line-height: 1.5;">
      <div><strong>Metodología de Evaluación:</strong> Nivel de Criticidad Territorial (Clasificación cualitativa objetiva en niveles Alto, Medio y Bajo según 5 factores ambientales verificables: quema activa de basura, proximidad a fuentes hídricas, generación diaria de residuos, extensión territorial y poblaciones expuestas).</div>
      <div><strong>Fuentes Oficiales:</strong> OEFA (Inventario Nacional de Áreas Degradadas) &amp; MINAM (SIGERSOL).</div>
      <div><strong>Normativa de Reubicación y Distancias Sanitarias:</strong> Cumplimiento estricto de la franja sanitaria de amortiguamiento (&gt;1,000 m a núcleos urbanos y &gt;3,000 m para rellenos sanitarios mecanizados) conforme al D.L. 1278 y Guías Técnicas MINAM.</div>
      <div style="margin-top: 4px;"><em>Documento técnico emitido como sustento de diagnóstico y fiscalización territorial ante SINADA-OEFA. Proyecto Integrador I - UTP Piura.</em></div>
    </div>
  `;

  window.print();

  setTimeout(() => {
    body.innerHTML = originalHtml;
  }, 1000);
};

window.agregarAreaARuta = function(id) {
  if (!state.rutas.destinosIds.includes(id)) {
    state.rutas.destinosIds.push(id);
    mostrarToast("Punto añadido a la ruta de campo");
  } else {
    mostrarToast("El punto ya está incluido en la ruta de campo");
  }
  document.getElementById("modal-detalle-area")?.classList.remove("active");
};

window.abrirRutaDirectaDesdeModal = function(areaId) {
  document.getElementById("modal-detalle-area")?.classList.remove("active");
  const tabExplorador = document.querySelector('[data-target="tab-explorer"]');
  if (tabExplorador) tabExplorador.click();
  setTimeout(() => {
    iniciarRutaHaciaBotadero(areaId);
    const area = state.areas.find(a => a.id === areaId);
    if (area) {
      enfocarPunto(area.coordenadas.lat, area.coordenadas.lng, 13);
    }
  }, 150);
};

/**
 * DETECTOR TÁCTICO DE EMERGENCIAS Y PRIORIZACIÓN AHP
 * Conexión interactiva directa con el Simulador de Rutas
 */
function configurarLaboratorioAHP() {
  if (!document.getElementById("tab-ahp")) return;
  // 1. Selector de Modos de Emergencia (4 Enfoques Tácticos)
  const modeCards = document.querySelectorAll(".emergency-mode-card");
  modeCards.forEach(card => {
    card.addEventListener("click", () => {
      modeCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");

      const modo = card.getAttribute("data-mode");
      if (PRESETS_AHP[modo]) {
        state.ahp.modoActivo = modo;
        state.ahp.pesos = [...PRESETS_AHP[modo].pesos];
        state.ahp.matriz = (PRESETS_AHP[modo] && PRESETS_AHP[modo].matriz) ? JSON.parse(JSON.stringify(PRESETS_AHP[modo].matriz)) : [];
        
        // Actualizar etiqueta del modo activo
        const activeLabel = document.getElementById("ahp-active-mode-label");
        if (activeLabel) {
          const modeName = card.querySelector(".emergency-mode-name")?.textContent || modo;
          activeLabel.innerHTML = `Modo Activo: <strong>${modeName}</strong>`;
        }

        recalcularAHP();
        actualizarDetectorUrgenciasAhp();
        mostrarToast(`Priorizando según: ${PRESETS_AHP[modo].nombre}`);
      }
    });
  });

  // 2. Chips de filtro rápido e interactivo
  const chips = document.querySelectorAll(".ahp-chip-btn");
  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      chips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");

      state.ahp.chipActivo = chip.getAttribute("data-chip") || "solo-criticos";
      actualizarDetectorUrgenciasAhp();
    });
  });

  // 3. Botones "Seleccionar Todas" y "Limpiar"
  document.getElementById("btn-ahp-seleccionar-todas")?.addEventListener("click", () => {
    const visibleCards = document.querySelectorAll(".zone-emergency-card");
    visibleCards.forEach(c => {
      const id = Number(c.getAttribute("data-id"));
      if (id) state.ahp.zonasSeleccionadasParaRuta.add(id);
    });
    actualizarEstadosCheckboxesAhp();
    actualizarBarraDespachoAhp();
    mostrarToast("Todas las zonas visibles seleccionadas para la ruta");
  });

  document.getElementById("btn-ahp-deseleccionar")?.addEventListener("click", () => {
    state.ahp.zonasSeleccionadasParaRuta.clear();
    actualizarEstadosCheckboxesAhp();
    actualizarBarraDespachoAhp();
    mostrarToast("Selección de zonas restablecida");
  });

  // 4. Botón de Despacho Inmediato hacia el Simulador de Rutas
  document.getElementById("btn-ahp-despachar-ruta")?.addEventListener("click", () => {
    const selectedIds = Array.from(state.ahp.zonasSeleccionadasParaRuta);
    if (selectedIds.length === 0) {
      const top3 = state.areas.slice(0, 3).map(a => a.id);
      despacharZonasCriticasHaciaRutas(top3);
    } else {
      despacharZonasCriticasHaciaRutas(selectedIds);
    }
  });

  // Render inicial
  recalcularAHP();
  actualizarDetectorUrgenciasAhp();
}

/**
 * Redirige instantáneamente las zonas seleccionadas al módulo de rutas,
 * las marca en el selector y genera el trazado óptimo por carreteras reales.
 */
export function despacharZonasCriticasHaciaRutas(areaIds = []) {
  if (!areaIds || areaIds.length === 0) {
    mostrarToast("Por favor selecciona al menos una zona para trazar la ruta");
    return;
  }

  // 1. Asignar los IDs al estado de rutas
  state.rutas.destinosIds = [...areaIds];

  // 2. Redirigir a la pestaña de rutas
  const navTabRutas = document.querySelector('[data-target="tab-routes"]');
  if (navTabRutas) navTabRutas.click();

  // 3. Refrescar el selector visual de áreas en rutas para que aparezcan marcadas
  renderizarSelectorAreasRuta();

  // 4. Ejecutar el trazado óptimo por carreteras automáticamente
  setTimeout(async () => {
    await ejecutarOptimizacionRuta();
    mostrarToast(`¡Ruta de inspección generada por carreteras para ${areaIds.length} zonas prioritarias!`);
  }, 350);
}

function recalcularAHP() {
  const modo = state.ahp.modoActivo || "sanitario";
  state.areas = evaluarRankingPrioridad(state.areas, state.distritos, state.ahp.pesos, modo);
  state.areasFiltradas = [...state.areas];
}

/**
 * Renderiza las tarjetas tácticas de zonas críticas y actualiza el mapa satelital
 */
function actualizarDetectorUrgenciasAhp() {
  const container = document.getElementById("ahp-tactical-cards-container");
  if (!container) return;

  // Filtrado según el chip activo
  const chip = state.ahp.chipActivo;
  let zonasMostradas = [...state.areas];

  if (chip === "solo-criticos") {
    zonasMostradas = zonasMostradas.filter(a => a.prioridadCalculada === "ALTO");
  } else if (chip === "solo-quema") {
    zonasMostradas = zonasMostradas.filter(a => a.presenciaQuema);
  } else if (chip === "solo-rio") {
    zonasMostradas = zonasMostradas.filter(a => a.distanciaEcosistemaKm <= 2.0);
  }

  // Contador de zonas
  const countBadge = document.getElementById("ahp-zones-count-badge");
  if (countBadge) {
    countBadge.textContent = `${zonasMostradas.length} Zonas`;
  }

  // Si la selección está vacía, preseleccionar las 3 más urgentes
  if (state.ahp.zonasSeleccionadasParaRuta.size === 0 && zonasMostradas.length > 0) {
    zonasMostradas.slice(0, 3).forEach(a => state.ahp.zonasSeleccionadasParaRuta.add(a.id));
  }

  // Renderizar tarjetas interactivas
  container.innerHTML = zonasMostradas.map((area, idx) => {
    const isSelected = state.ahp.zonasSeleccionadasParaRuta.has(area.id);
    const scorePct = (area.scorePrioridad * 100).toFixed(0);

    let rankClass = "rank-low";
    let scoreColor = "#10B981";
    if (area.prioridadCalculada === "ALTO") {
      rankClass = "rank-high";
      scoreColor = "#EF4444";
    } else if (area.prioridadCalculada === "MEDIO") {
      rankClass = "rank-medium";
      scoreColor = "#F59E0B";
    }

    return `
      <div class="zone-emergency-card ${isSelected ? 'is-selected' : ''}" data-id="${area.id}">
        
        <div class="zone-card-top-row">
          <span class="zone-rank-badge ${rankClass}" style="display: flex; align-items: center; gap: 4px;">
            #${idx + 1} &middot; ${area.prioridadCalculada === 'ALTO' ? `${ICONS.alertTriangle} Peligro Alto` : area.prioridadCalculada === 'MEDIO' ? `${ICONS.alertTriangle} Peligro Medio` : `${ICONS.check} Peligro Bajo`}
          </span>
          <label class="zone-checkbox-control">
            <input type="checkbox" class="chk-ahp-zone" value="${area.id}" ${isSelected ? 'checked' : ''}>
            <span>Incluir en mi ruta</span>
          </label>
        </div>

        <div class="zone-card-title-row">
          <div>
            <div class="zone-card-name">${esc(area.nombre)}</div>
            <div class="zone-card-location">
              ${ICONS.pin} ${esc(area.distrito)}, ${esc(area.provincia)} &middot; <strong>${esc(area.categoria)}</strong>
            </div>
          </div>
          <div class="zone-urgency-score-box">
            <span class="zone-score-pct" style="color: ${scoreColor}; font-size: 0.95rem; font-weight: 800;">${area.prioridadCalculada === 'ALTO' ? 'Alto' : area.prioridadCalculada === 'MEDIO' ? 'Medio' : 'Bajo'}</span>
            <span class="zone-score-lbl">Criticidad</span>
          </div>
        </div>

        <div class="zone-tags-row">
          ${area.presenciaQuema ? `<span class="zone-mini-tag tag-fire" style="display: inline-flex; align-items: center; gap: 4px;">${ICONS.flame} Quema activa</span>` : ''}
          ${area.crianzaAnimales ? `<span class="zone-mini-tag tag-animals" style="display: inline-flex; align-items: center; gap: 4px;">${ICONS.users} Cerdos / Vectores</span>` : ''}
          <span class="zone-mini-tag tag-water" style="display: inline-flex; align-items: center; gap: 4px;">${ICONS.droplet} ${area.distanciaEcosistemaKm} km a río</span>
          <span class="zone-mini-tag" style="display: inline-flex; align-items: center; gap: 4px;">${ICONS.truck} ${area.toneladasDiarias} t/d</span>
          <span class="zone-mini-tag" style="display: inline-flex; align-items: center; gap: 4px;">${ICONS.compass} ${area.extensionHa} ha</span>
        </div>

        <div style="margin: 6px 0 8px 0; background: #F8FAFC; border: 1px solid var(--border-light); border-radius: var(--radius-sm); padding: 6px 10px; font-size: 0.72rem; display: flex; justify-content: space-between; align-items: center; color: var(--text-secondary);">
          <span>Población en riesgo: <strong style="color: #0F172A;">${esc(area.habitantesRadioImpacto || '~5,000 hab')}</strong></span>
          <span>Intervención: <strong style="color: ${scoreColor};">${area.prioridadCalculada === 'ALTO' ? 'Urgente' : area.prioridadCalculada === 'MEDIO' ? 'Seguimiento' : 'Controlado'}</strong></span>
        </div>

        <div class="zone-card-bottom-actions">
          <button class="btn-zone-locate" data-locate="${area.id}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m12 8 4 4-4 4M8 12h8"/></svg>
            <span>Ver radar</span>
          </button>
          <button class="btn-zone-ficha" onclick="window.abrirRutaDirectaDesdeAhp(${area.id})" style="color: #047857; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;">
            <span>${ICONS.car} Trazar Ruta</span>
          </button>
          <button class="btn-zone-ficha" onclick="window.abrirFichaAreaGlobal(${area.id})">
            Ficha &rarr;
          </button>
        </div>

      </div>
    `;
  }).join("");

  // Eventos de checkboxes en tarjetas
  container.querySelectorAll(".chk-ahp-zone").forEach(chk => {
    chk.addEventListener("change", (e) => {
      e.stopPropagation();
      const id = Number(e.target.value);
      if (e.target.checked) {
        state.ahp.zonasSeleccionadasParaRuta.add(id);
      } else {
        state.ahp.zonasSeleccionadasParaRuta.delete(id);
      }
      e.target.closest(".zone-emergency-card")?.classList.toggle("is-selected", e.target.checked);
      actualizarBarraDespachoAhp();
    });
  });

  // Evento de clic en tarjeta o en botón localizar
  container.querySelectorAll(".zone-emergency-card").forEach(card => {
    card.addEventListener("click", (e) => {
      if (e.target.tagName === "INPUT" || e.target.closest(".zone-checkbox-control") || e.target.closest(".btn-zone-ficha")) return;
      const id = Number(card.getAttribute("data-id"));
      const area = state.areas.find(a => a.id === id);
      if (area) {
        enfocarPuntoMapaAhp(area.coordenadas.lat, area.coordenadas.lng, 14);
      }
    });

    card.querySelector(".btn-zone-locate")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(card.getAttribute("data-id"));
      const area = state.areas.find(a => a.id === id);
      if (area) {
        enfocarPuntoMapaAhp(area.coordenadas.lat, area.coordenadas.lng, 15);
      }
    });
  });

  // Actualizar marcadores en el mapa satelital táctico
  renderizarMarcadoresAhpTactico(zonasMostradas, (area) => {
    resaltarYEnfocarTarjetaAhp(area.id);
  });

  // Actualizar la barra flotante de despacho
  actualizarBarraDespachoAhp();

  // Sincronizar automáticamente el Dashboard y Explorador
  actualizarDashboardCompleto();
  renderizarMarcadoresAreas(state.areasFiltradas, onAreaClick);
  renderizarListaTarjetas(state.areasFiltradas);
}

function actualizarEstadosCheckboxesAhp() {
  document.querySelectorAll(".chk-ahp-zone").forEach(chk => {
    const id = Number(chk.value);
    const isChecked = state.ahp.zonasSeleccionadasParaRuta.has(id);
    chk.checked = isChecked;
    chk.closest(".zone-emergency-card")?.classList.toggle("is-selected", isChecked);
  });
}

function actualizarBarraDespachoAhp() {
  const selectedIds = Array.from(state.ahp.zonasSeleccionadasParaRuta);
  const countEl = document.getElementById("ahp-dispatch-selected-count");
  const namesEl = document.getElementById("ahp-dispatch-summary-names");

  if (countEl) {
    countEl.textContent = `${selectedIds.length} ${selectedIds.length === 1 ? 'Botadero Seleccionado' : 'Botaderos Seleccionados'}`;
  }

  if (namesEl) {
    if (selectedIds.length === 0) {
      namesEl.textContent = "Ningún botadero marcado (se priorizarán los 3 más críticos por defecto)";
    } else {
      const selectedAreas = state.areas.filter(a => selectedIds.includes(a.id));
      const names = selectedAreas.map(a => a.nombre.split(" - ")[0].replace("Botadero ", "").replace("Municipal de ", ""));
      namesEl.textContent = names.slice(0, 4).join(", ") + (names.length > 4 ? ` y ${names.length - 4} más` : "");
    }
  }
}

function resaltarYEnfocarTarjetaAhp(areaId) {
  const card = document.querySelector(`.zone-emergency-card[data-id="${areaId}"]`);
  if (card) {
    document.querySelectorAll(".zone-emergency-card").forEach(c => c.classList.remove("is-focused-marker"));
    card.classList.add("is-focused-marker");
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    setTimeout(() => card.classList.remove("is-focused-marker"), 1800);
  }
}

/**
 * SIMULADOR DE RUTAS
 */
function configurarModuloRutas() {
  if (!document.getElementById("tab-routes")) return;
  const originSelect = document.getElementById("select-ruta-origen");
  if (originSelect) {
    SEDES_PARTIDA.forEach(s => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = `${s.nombre} (${s.direccion})`;
      originSelect.appendChild(opt);
    });

    originSelect.addEventListener("change", (e) => {
      state.rutas.origenSeleccionado = SEDES_PARTIDA.find(s => s.id === e.target.value) || SEDES_PARTIDA[0];
    });
  }

  renderizarSelectorAreasRuta();

  document.getElementById("btn-calcular-ruta-optima")?.addEventListener("click", () => {
    ejecutarOptimizacionRuta();
  });

  document.getElementById("btn-exportar-hoja-ruta")?.addEventListener("click", () => {
    window.print();
  });
}

function renderizarSelectorAreasRuta() {
  const container = document.getElementById("target-areas-picker-list");
  if (!container) return;

  container.innerHTML = state.areas.map(area => {
    const isChecked = state.rutas.destinosIds.includes(area.id) ? "checked" : "";
    return `
      <label class="target-area-row ${isChecked ? 'selected' : ''}">
        <div style="display: flex; align-items: center; gap: 8px;">
          <input type="checkbox" class="chk-ruta-area" value="${area.id}" ${isChecked}>
          <div>
            <strong style="font-size: 0.82rem; display: block;">${esc(area.nombre)}</strong>
            <small style="color: var(--text-tertiary);">${esc(area.distrito)} &middot; ${area.toneladasDiarias} t/d</small>
          </div>
        </div>
        <span class="card-priority-pill ${area.colorClass}">${area.prioridadCalculada}</span>
      </label>
    `;
  }).join("");

  container.querySelectorAll(".chk-ruta-area").forEach(chk => {
    chk.addEventListener("change", (e) => {
      const id = Number(e.target.value);
      if (e.target.checked) {
        if (!state.rutas.destinosIds.includes(id)) state.rutas.destinosIds.push(id);
      } else {
        state.rutas.destinosIds = state.rutas.destinosIds.filter(i => i !== id);
      }
      e.target.closest(".target-area-row")?.classList.toggle("selected", e.target.checked);
    });
  });
}

async function ejecutarOptimizacionRuta() {
  const destinos = state.areas.filter(a => state.rutas.destinosIds.includes(a.id));
  if (destinos.length === 0) {
    mostrarToast("Por favor selecciona al menos un área degradada para la ruta");
    return;
  }

  const btn = document.getElementById("btn-calcular-ruta-optima");
  const originalHtml = btn ? btn.innerHTML : "";
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span>Trazando ruta por carreteras...</span>`;
  }

  try {
    const resultado = await optimizarRutaIntervencion(state.rutas.origenSeleccionado, destinos);
    state.rutas.resultadoActual = resultado;

    const elDist = document.getElementById("ruta-distancia-total");
    const elTiempo = document.getElementById("ruta-tiempo-total");
    const elPuntos = document.getElementById("ruta-puntos-total");

    if (elDist) elDist.textContent = `${resultado.distanciaTotalKm} km`;
    if (elTiempo) elTiempo.textContent = resultado.tiempoFormateado;
    if (elPuntos) elPuntos.textContent = `${resultado.totalPuntosAtendidos}`;

    const containerSteps = document.getElementById("itinerary-steps-list");
    if (containerSteps) {
      containerSteps.innerHTML = resultado.paradas.map(p => `
        <div class="itinerary-step-item">
          <div class="step-num-badge">${p.orden}</div>
          <div style="display: flex; flex-direction: column;">
            <span style="font-size: 0.84rem; font-weight: 700; color: var(--text-primary);">${esc(p.nombre)}</span>
            <span style="font-size: 0.72rem; color: var(--text-tertiary);">
              Distrito: ${esc(p.distrito)} &middot; Tramo: +${p.distanciaTramoKm} km &middot; Total acumulado: ${p.distanciaAcumuladaKm} km
            </span>
          </div>
        </div>
      `).join("");
    }

    if (mapaRutas) {
      dibujarRutaOptima(resultado, mapaRutas);
    }

    mostrarToast(`Hoja de ruta vial optimizada por carreteras: ${resultado.paradas.length} paradas planificadas`);
  } catch (err) {
    console.error("Error optimizando ruta:", err);
    mostrarToast("Error calculando la ruta por carreteras");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
}

/**
 * REPORTES CIUDADANOS
 */
function configurarReportesCiudadanos() {
  renderizarTablaIncidencias();

  const initPickerMap = () => {
    if (!mapaSelectorReporte) {
      mapaSelectorReporte = inicializarSelectorCoordenadas("mapa-picker-reporte", (lat, lng) => {
        state.nuevoReporte.lat = lat;
        state.nuevoReporte.lng = lng;
        const coordsDisplay = document.getElementById("display-coords-reporte");
        if (coordsDisplay) coordsDisplay.textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      });
    }
    refrescarMapaSelector();
  };

  initPickerMap();

  // Auto-centrar el mini mapa según el distrito seleccionado en el formulario
  const selDistritoRep = document.getElementById("rep-input-distrito");
  if (selDistritoRep) {
    const coordsDistritos = {
      "Piura": [-5.1945, -80.6328],
      "Castilla": [-5.1989, -80.6180],
      "Veintiséis de Octubre": [-5.1764, -80.6558],
      "Catacaos": [-5.2650, -80.6720],
      "Sullana": [-4.9038, -80.6853],
      "Paita": [-5.0892, -81.1075],
      "Talara": [-4.5772, -81.2719]
    };

    selDistritoRep.addEventListener("change", (e) => {
      const coords = coordsDistritos[e.target.value];
      if (coords && mapaSelectorReporte) {
        state.nuevoReporte.lat = coords[0];
        state.nuevoReporte.lng = coords[1];
        mapaSelectorReporte.setView(coords, 13);
        refrescarMapaSelector();
        const coordsDisplay = document.getElementById("display-coords-reporte");
        if (coordsDisplay) coordsDisplay.textContent = `${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}`;
      }
    });
  }

  const form = document.getElementById("form-reporte-ciudadano");
  const fotoInput = document.getElementById("rep-input-foto");
  const fotoPreviewWrap = document.getElementById("rep-foto-preview-wrap");
  const fotoPreviewImg = document.getElementById("rep-foto-preview-img");
  const btnQuitarFoto = document.getElementById("btn-quitar-foto-reporte");
  let evidenciaFotoPendiente = null;

  const limpiarFotoPendiente = () => {
    evidenciaFotoPendiente = null;
    if (fotoInput) fotoInput.value = "";
    if (fotoPreviewImg) fotoPreviewImg.src = "";
    if (fotoPreviewWrap) fotoPreviewWrap.style.display = "none";
  };

  const comprimirImagenEvidencia = (file) => new Promise((resolve, reject) => {
    if (!file || !/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      reject(new Error("Selecciona una imagen válida (JPG, PNG o WEBP)."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen seleccionada."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Archivo de imagen dañado o no compatible."));
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  fotoInput?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      limpiarFotoPendiente();
      return;
    }
    try {
      const compressedDataUrl = await comprimirImagenEvidencia(file);
      evidenciaFotoPendiente = compressedDataUrl;
      if (fotoPreviewImg) fotoPreviewImg.src = compressedDataUrl;
      if (fotoPreviewWrap) fotoPreviewWrap.style.display = "flex";
    } catch (err) {
      limpiarFotoPendiente();
      mostrarToast(err.message || "Error al procesar la fotografía");
    }
  });

  btnQuitarFoto?.addEventListener("click", limpiarFotoPendiente);

  // Visor ampliado de fotografías de evidencia
  const modalFoto = document.getElementById("modal-foto-evidencia");
  document.getElementById("btn-cerrar-modal-foto")?.addEventListener("click", () => {
    modalFoto?.classList.remove("active");
  });
  modalFoto?.addEventListener("click", (e) => {
    if (e.target === modalFoto) modalFoto.classList.remove("active");
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const titulo = limpiarTexto(document.getElementById("rep-input-titulo")?.value, LIMITES.tituloMax) || "Hallazgo en Campo";
    const dist = document.getElementById("rep-input-distrito")?.value || "Piura";
    const desc = limpiarTexto(document.getElementById("rep-input-desc")?.value, LIMITES.descripcionMax);
    const nivelesValidos = ["Reporte Comunitario", "Verificado en Campo", "Insumo para Denuncia SINADA"];
    const nivelElegido = document.getElementById("rep-input-nivel")?.value;
    const nivel = nivelesValidos.includes(nivelElegido) ? nivelElegido : "Reporte Comunitario";
    const quema = document.getElementById("rep-input-quema")?.checked || false;

    if (!coordenadasEnPiura(state.nuevoReporte.lat, state.nuevoReporte.lng)) {
      mostrarToast("La ubicación del reporte debe estar dentro del departamento de Piura");
      return;
    }

    const maxCorrelativo = state.incidencias.reduce((max, item) => {
      const match = String(item.codigo || item.id || "").match(/(\d+)$/);
      return Math.max(max, match ? parseInt(match[1], 10) : 0);
    }, 0);
    const correlativo = String(maxCorrelativo + 1).padStart(3, "0");
    const nuevo = {
      id: `REP-2026-${correlativo}`,
      codigo: `ECO-REP-${correlativo}`,
      fecha: new Date().toISOString().replace("T", " ").substring(0, 16),
      distrito: dist,
      titulo,
      descripcion: desc,
      lat: state.nuevoReporte.lat,
      lng: state.nuevoReporte.lng,
      quemaActiva: quema,
      nivelEvidencia: nivel,
      evidenciaFoto: evidenciaFotoPendiente || null,
      estado: "Pendiente",
      reportanteId: state.user?.id || null,
      reportanteEmail: state.user?.email || null,
      reportante: state.user ? `${state.user.nombre} (${state.user.rol})` : "Ciudadano Anónimo"
    };

    state.incidencias.unshift(nuevo);
    renderizarTablaIncidencias();
    actualizarDashboardCompleto();
    form.reset();
    limpiarFotoPendiente();
    mostrarToast("Evidencia georreferenciada registrada exitosamente");

    // Sincronizar con el servidor seguro
    api.addReporte(nuevo).then(res => {
      if (res?.reporte) {
        const idx = state.incidencias.findIndex(i => i.id === nuevo.id);
        if (idx !== -1) state.incidencias[idx] = res.reporte;
        renderizarTablaIncidencias();
        actualizarDashboardCompleto();
      }
      if (state.user) {
        cargarNotificaciones();
      }
    }).catch(err => {
      console.warn("Reporte guardado localmente (servidor no disponible):", err.message);
    });
  });
}

async function aprobarReporte(id) {
  if (!esFiscalizador()) {
    mostrarToast("Acceso denegado: Se requiere rol de Fiscalizador o Administrador");
    return;
  }

  const inc = state.incidencias.find(i => i.id === id);
  if (!inc) return;

  try {
    const res = await api.aprobarReporte(id);
    if (res?.reporte) {
      const idx = state.incidencias.findIndex(i => i.id === id);
      if (idx !== -1) state.incidencias[idx] = res.reporte;
    } else {
      inc.estado = "Aprobado";
    }

    if (res?.area) {
      const yaExiste = state.areas.some(a => a.id === res.area.id);
      if (!yaExiste) {
        state.areas.push(res.area);
      }
    }

    recalcularAHP();
    aplicarFiltros();
    renderizarSelectorAreasRuta();
    actualizarSelectorDestinoExplorador();
    actualizarContadoresGlobalesAreas();
    renderizarTablaIncidencias();
    actualizarDashboardCompleto();
    if (esAdmin()) cargarFiscalizadores();

    mostrarToast(`¡Reporte ${inc.codigo} aprobado y convertido en botadero oficial en el mapa!`);
  } catch (err) {
    // Fallback local si el servidor no responde
    if (err.status === 401 || err.status === 403) {
      mostrarToast(err.message);
      return;
    }
    inc.estado = "Aprobado";
    const newId = Math.max(...state.areas.map(a => a.id), 91) + 1;
    const areaLocal = {
      id: newId,
      codigoOefa: `OEFA-PIU-${String(newId).padStart(3, "0")}`,
      nombre: limpiarTexto(inc.titulo, LIMITES.nombreAreaMax) || `Botadero ${inc.distrito}`,
      distrito: inc.distrito || "Piura",
      provincia: "Piura",
      ubigeo: "200101",
      categoria: "Recuperación",
      extensionHa: 2.5,
      toneladasDiarias: 15,
      distanciaEcosistemaKm: 1.5,
      presenciaQuema: Boolean(inc.quemaActiva),
      crianzaAnimales: false,
      coordenadas: { lat: inc.lat, lng: inc.lng },
      descripcion: inc.descripcion || "Botadero validado desde reporte ciudadano.",
      estadoFiscalizacion: "Aprobado desde Reporte Ciudadano"
    };
    state.areas.push(areaLocal);
    recalcularAHP();
    aplicarFiltros();
    renderizarSelectorAreasRuta();
    actualizarSelectorDestinoExplorador();
    actualizarContadoresGlobalesAreas();
    renderizarTablaIncidencias();
    actualizarDashboardCompleto();
    mostrarToast(`¡Reporte ${inc.codigo} aprobado y añadido al mapa!`);
  }
}

async function rechazarReporte(id) {
  if (!esFiscalizador()) {
    mostrarToast("Acceso denegado: Se requiere rol de Fiscalizador o Administrador");
    return;
  }

  const inc = state.incidencias.find(i => i.id === id);
  if (!inc) return;

  try {
    const res = await api.updateReporteEstado(id, "Rechazado");
    if (res?.reporte) {
      const idx = state.incidencias.findIndex(i => i.id === id);
      if (idx !== -1) state.incidencias[idx] = res.reporte;
    } else {
      inc.estado = "Rechazado";
    }
    renderizarTablaIncidencias();
    actualizarDashboardCompleto();
    mostrarToast(`Reporte ${inc.codigo} marcado como "Rechazado"`);
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      mostrarToast(err.message);
      return;
    }
    inc.estado = "Rechazado";
    renderizarTablaIncidencias();
    actualizarDashboardCompleto();
    mostrarToast(`Reporte ${inc.codigo} marcado como "Rechazado"`);
  }
}

async function eliminarReporte(id) {
  if (!esAdmin()) {
    mostrarToast("Acceso denegado: Solo el Administrador puede eliminar reportes");
    return;
  }
  const inc = state.incidencias.find(i => i.id === id);
  if (!confirm(`¿Eliminar reporte ${inc?.codigo || id}? Esta acción será registrada en la bitácora de auditoría.`)) {
    return;
  }
  try {
    await api.deleteReporte(id);
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      mostrarToast(err.message);
      return;
    }
    console.warn("Error eliminando reporte en servidor:", err.message);
  }
  state.incidencias = state.incidencias.filter(i => i.id !== id);
  renderizarTablaIncidencias();
  actualizarDashboardCompleto();
  mostrarToast(`Reporte ${inc?.codigo || id} eliminado satisfactoriamente`);
}

async function eliminarBotadero(id) {
  if (!esAdmin()) {
    mostrarToast("Acceso denegado: Solo el Administrador puede eliminar botaderos");
    return;
  }
  const area = state.areas.find(a => String(a.id) === String(id));
  if (!area) return;
  if (!confirm(`¿Eliminar el botadero "${area.nombre}" (${area.codigoOefa}) de la plataforma? Esta acción quedará auditada.`)) {
    return;
  }

  try {
    await api.deleteArea(area.id);
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      mostrarToast(err.message);
      return;
    }
    console.warn("Error eliminando área en servidor:", err.message);
  }

  state.areas = state.areas.filter(a => a.id !== area.id);
  localStorage.setItem("ECOPIURA_CUSTOM_AREAS", JSON.stringify(state.areas));
  recalcularAHP();
  aplicarFiltros();
  renderizarSelectorAreasRuta();
  actualizarSelectorDestinoExplorador();
  actualizarContadoresGlobalesAreas();
  actualizarDashboardCompleto();

  document.getElementById("modal-detalle-area")?.classList.remove("active");
  document.getElementById("map-floating-preview")?.classList.remove("active");
  mostrarToast(`Botadero "${area.nombre}" eliminado correctamente`);
}

function renderizarTablaIncidencias() {
  const container = document.getElementById("incidencias-cards-grid");
  if (!container) return;

  const listaVisible = obtenerIncidenciasVisibles();
  const countBadge = document.getElementById("reports-count-badge");
  if (countBadge) {
    countBadge.textContent = `${listaVisible.length} ${listaVisible.length === 1 ? "reporte" : "reportes"}`;
  }

  if (listaVisible.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 34px 16px; color: var(--text-tertiary); font-size: 0.86rem; background: var(--bg-subtle); border-radius: 12px; border: 1px dashed var(--border-medium);">
        ${esCiudadano()
          ? "Aún no has registrado reportes ciudadanos. Utiliza el formulario de la izquierda para enviar un hallazgo en campo con su fotografía."
          : "No hay reportes ciudadanos registrados en este momento."}
      </div>
    `;
    return;
  }

  container.innerHTML = listaVisible.map(inc => {
    const nivel = inc.nivelEvidencia || "Reporte Comunitario";
    let tagClass = "evidence-tag-community";
    if (nivel.includes("SINADA")) tagClass = "evidence-tag-sinada";
    else if (nivel.includes("Verificado")) tagClass = "evidence-tag-verified";

    const estado = inc.estado || "Pendiente";
    let estadoClass = "status-pendiente";
    if (estado === "En Inspección") estadoClass = "status-inspeccion";
    else if (estado === "Atendido") estadoClass = "status-atendido";
    else if (estado === "Aprobado") estadoClass = "status-aprobado";
    else if (estado === "Rechazado") estadoClass = "status-rechazado";

    let accionesHtml = "";
    if (esFiscalizador()) {
      if (estado === "Pendiente" || estado === "En Inspección") {
        accionesHtml += `<button type="button" class="btn-table-action btn-table-action-approve btn-aprobar-reporte" data-id="${inc.id}" title="Aprobar y convertir en botadero oficial en el mapa">Aprobar</button>`;
        accionesHtml += `<button type="button" class="btn-table-action btn-table-action-reject btn-rechazar-reporte" data-id="${inc.id}" title="Rechazar reporte">Rechazar</button>`;
      }
    }
    if (esAdmin()) {
      accionesHtml += `<button type="button" class="btn-table-action btn-table-action-delete btn-eliminar-reporte" data-id="${inc.id}" title="Eliminar registro">Eliminar</button>`;
    }
    if (!accionesHtml) {
      accionesHtml = `<span style="font-size: 0.74rem; color: var(--text-tertiary); font-weight: 600;">${esCiudadano() ? "Enviado para verificación" : "Solo lectura"}</span>`;
    }

    const tieneFoto = typeof inc.evidenciaFoto === "string" && inc.evidenciaFoto.startsWith("data:image/");
    const fotoHtml = tieneFoto
      ? `<button type="button" class="report-card-photo-btn btn-ver-foto-reporte" data-id="${esc(inc.id)}" title="Ampliar fotografía de evidencia">
           <img src="${esc(inc.evidenciaFoto)}" alt="Evidencia de ${esc(inc.codigo)}">
           <span class="report-card-photo-zoom">Ver foto</span>
         </button>`
      : "";

    const reportanteHtml = esFiscalizador() && inc.reportante
      ? `<div class="report-card-author-line">Reportado por: <strong>${esc(inc.reportante)}</strong></div>`
      : "";

    return `
      <article class="report-evidence-card">
        <div class="report-card-header">
          <div>
            <div class="report-card-code">${esc(inc.codigo)} · ${esc(inc.distrito)}</div>
            <div class="report-card-meta-line">${esc(inc.fecha)}</div>
          </div>
          <span class="report-status-badge ${estadoClass}">${esc(estado)}</span>
        </div>

        <div class="report-card-body">
          <div class="report-card-text">
            <h4 class="report-card-title">${esc(inc.titulo)}</h4>
            <p class="report-card-desc">${esc(inc.descripcion)}</p>
          </div>
          ${fotoHtml}
        </div>

        <div class="report-card-tags">
          <span class="evidence-tag ${tagClass}">${esc(nivel)}</span>
          ${inc.quemaActiva ? `<span class="risk-tag risk-tag-fire">${ICONS.flame} Quema activa</span>` : `<span class="report-card-coord-pill">Sin quema</span>`}
          <span class="report-card-coord-pill">${inc.lat ? Number(inc.lat).toFixed(4) : "-"}, ${inc.lng ? Number(inc.lng).toFixed(4) : "-"}</span>
        </div>

        ${reportanteHtml}

        <div class="report-card-footer">
          <span style="font-size: 0.72rem; color: var(--text-tertiary);">${tieneFoto ? "Con foto adjunta" : "Sin fotografía"}</span>
          <div class="report-card-actions">${accionesHtml}</div>
        </div>
      </article>
    `;
  }).join("");

  container.querySelectorAll(".btn-ver-foto-reporte").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const inc = state.incidencias.find(i => i.id === id);
      if (!inc?.evidenciaFoto) return;
      const modal = document.getElementById("modal-foto-evidencia");
      const img = document.getElementById("modal-foto-img");
      const tit = document.getElementById("modal-foto-titulo");
      const sub = document.getElementById("modal-foto-subtitulo");
      if (img) img.src = inc.evidenciaFoto;
      if (tit) tit.textContent = `${inc.codigo} — ${inc.titulo}`;
      if (sub) sub.textContent = `${inc.distrito} · ${inc.fecha} · Estado: ${inc.estado}`;
      modal?.classList.add("active");
    });
  });

  container.querySelectorAll(".btn-aprobar-reporte").forEach(btn => {
    btn.addEventListener("click", () => aprobarReporte(btn.getAttribute("data-id")));
  });

  container.querySelectorAll(".btn-rechazar-reporte").forEach(btn => {
    btn.addEventListener("click", () => rechazarReporte(btn.getAttribute("data-id")));
  });

  container.querySelectorAll(".btn-eliminar-reporte").forEach(btn => {
    btn.addEventListener("click", () => eliminarReporte(btn.getAttribute("data-id")));
  });
}

/**
 * CENTRO DE DATOS Y EXPORTACIÓN
 */
function configurarCentroDatos() {
  document.getElementById("btn-exportar-csv")?.addEventListener("click", exportarAreasCsv);
  document.getElementById("btn-exportar-pdf")?.addEventListener("click", () => window.print());

  // Modal de Metodología y Matriz AHP (Thomas L. Saaty)
  document.getElementById("btn-ver-metodologia-ahp")?.addEventListener("click", () => {
    document.getElementById("modal-metodologia-ahp")?.classList.add("active");
  });
  document.getElementById("btn-cerrar-modal-ahp")?.addEventListener("click", () => {
    document.getElementById("modal-metodologia-ahp")?.classList.remove("active");
  });

  // Módulo de Ingesta y Depuración Automatizada (ETL Geoespacial)
  configurarModuloIngestaRapida();
}

function actualizarContadoresGlobalesAreas() {
  const total = state.areas.length;
  const countSearchResults = document.getElementById("search-results-counter");
  if (countSearchResults) countSearchResults.textContent = `${state.areasFiltradas.length} áreas identificadas`;
  
  const badgeTotal = document.getElementById("badge-contador-total-areas");
  if (badgeTotal) badgeTotal.textContent = `${total} Botaderos`;

  const btnCsvCount = document.getElementById("btn-csv-count");
  if (btnCsvCount) btnCsvCount.textContent = total;

  const quickPillTodos = document.querySelector('.quick-pill-btn[data-category="TODOS"]');
  if (quickPillTodos) quickPillTodos.textContent = `Todas (${total})`;
}

/**
 * HERRAMIENTA DE INGESTA, FILTRADO Y DEPURACIÓN RÁPIDA DE BOTADEROS
 * Requerimiento docente: Permite agregar nuevos vertederos rápidamente
 * auditando en vivo: georreferenciación en Piura, antiduplicados (<500m),
 * normalización UBIGEO/SIGERSOL y cálculo AHP de Saaty.
 */
function configurarModuloIngestaRapida() {
  const form = document.getElementById("form-ingesta-rapida");
  const btnAuditar = document.getElementById("btn-auditar-ingesta");
  const btnGuardar = document.getElementById("btn-guardar-ingesta");
  const btnAutollenar = document.getElementById("btn-autollenar-ejemplo-oefa");
  const feedbackBox = document.getElementById("ing-audit-feedback");

  // Poblar dinámicamente todos los distritos de Piura en el formulario de ingreso
  const selIngDist = document.getElementById("ing-distrito");
  if (selIngDist) {
    const distritosList = state.distritos.length > 0 ? state.distritos : DISTRITOS_PIURA;
    selIngDist.innerHTML = distritosList.map(d => `<option value="${esc(d.nombre)}">${esc(d.nombre)} (${esc(d.provincia)} - UBIGEO ${d.ubigeo})</option>`).join("");
  }

  document.getElementById("btn-abrir-ingesta-modal")?.addEventListener("click", () => {
    activarTab("tab-data");
    document.getElementById("modulo-ingesta-rapida")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("btn-toggle-ingesta-modulo")?.addEventListener("click", () => {
    if (!esFiscalizador()) {
      mostrarToast("Acceso restringido: Se requiere rol de Fiscalizador OEFA o Administrador para registrar botaderos en la base oficial");
      abrirModalAuth();
      return;
    }
    document.getElementById("modulo-ingesta-rapida")?.scrollIntoView({ behavior: "smooth" });
  });

  // Autollenar con un caso real de verificación
  btnAutollenar?.addEventListener("click", () => {
    document.getElementById("ing-nombre").value = "Botadero Sector Pampa Las Salchichas - Km 12";
    document.getElementById("ing-distrito").value = "Castilla";
    document.getElementById("ing-lat").value = "-5.1620";
    document.getElementById("ing-lng").value = "-80.5950";
    document.getElementById("ing-extension").value = "9.4";
    document.getElementById("ing-toneladas").value = "48.0";
    document.getElementById("ing-distancia-rio").value = "2.3";
    document.getElementById("ing-categoria").value = "Reconversión";
    document.getElementById("ing-quema").checked = true;
    document.getElementById("ing-cerdos").checked = false;
    mostrarToast("Ejemplo de prueba cargado. Puedes pulsar 'Comprobar y Validar Datos' o guardar directamente.");
    if (feedbackBox) feedbackBox.style.display = "none";
    if (btnGuardar) btnGuardar.disabled = false;
  });

  // Ejecución de Auditoría y Validación Previa
  btnAuditar?.addEventListener("click", () => {
    const nombre = limpiarTexto(document.getElementById("ing-nombre")?.value, LIMITES.nombreAreaMax);
    const lat = parseFloat(document.getElementById("ing-lat")?.value);
    const lng = parseFloat(document.getElementById("ing-lng")?.value);
    const ext = parseFloat(document.getElementById("ing-extension")?.value);
    const ton = parseFloat(document.getElementById("ing-toneladas")?.value);
    const distRio = parseFloat(document.getElementById("ing-distancia-rio")?.value);
    const dist = document.getElementById("ing-distrito")?.value;

    if (!nombre || isNaN(lat) || isNaN(lng) || isNaN(ext) || isNaN(ton) || isNaN(distRio)) {
      mostrarToast("Por favor completa todos los campos numéricos y el nombre antes de auditar");
      return;
    }

    const errorDatos = validarDatosIngesta({ nombre, ext, ton, distRio });
    if (errorDatos) {
      mostrarToast(errorDatos);
      return;
    }

    // 1. Check Geográfico: Región Piura Bounding Box
    const esLatPiura = lat >= -6.5 && lat <= -4.0;
    const esLngPiura = lng >= -81.5 && lng <= -79.0;
    const checkCoordsValidas = esLatPiura && esLngPiura;

    // 2. Control Antiduplicados (Haversine < 500m)
    let duplicadoEncontrado = null;
    let distMinimaKm = Infinity;

    state.areas.forEach(a => {
      const d = distanciaHaversineKm(lat, lng, a.coordenadas.lat, a.coordenadas.lng);
      if (d < distMinimaKm) {
        distMinimaKm = d;
      }
      if (d < 0.5) {
        duplicadoEncontrado = { area: a, distanciaMetros: Math.round(d * 1000) };
      }
    });

    // 3. Normalización UBIGEO y SIGERSOL
    const infoDistrito = state.distritos.find(d => d.nombre.toLowerCase() === dist.toLowerCase()) || {
      ubigeo: "200101",
      provincia: "Piura",
      generacionAnualTn: 30000,
      poblacion: 40000
    };

    // 4. Estimación de Criticidad en vivo
    const quema = document.getElementById("ing-quema")?.checked || false;
    const cerdos = document.getElementById("ing-cerdos")?.checked || false;
    
    const distritosMap = new Map();
    state.distritos.forEach(d => distritosMap.set(d.ubigeo, d));
    const calc = calcularPuntajeArea({
      presenciaQuema: quema,
      crianzaAnimales: cerdos,
      distanciaEcosistemaKm: distRio,
      toneladasDiarias: ton,
      extensionHa: ext,
      ubigeo: infoDistrito.ubigeo
    }, state.ahp.modoActivo || "sanitario", distritosMap);

    // Renderizar caja de auditoría
    if (feedbackBox) {
      feedbackBox.style.display = "block";

      if (!checkCoordsValidas) {
        feedbackBox.className = "audit-alert-box audit-alert-danger";
        feedbackBox.innerHTML = `
          <div style="font-weight: 800; font-size: 0.88rem; display: flex; align-items: center; gap: 6px;">
            ${ICONS.close} Error de Validación Geográfica: Coordenadas fuera de Piura
          </div>
          <div style="margin-top: 4px;">Las coordenadas ingresadas (${lat}, ${lng}) no corresponden al ámbito territorial de Piura (Lat -4.0 a -6.5, Lng -79.0 a -81.5). Corrige la ubicación antes de continuar.</div>
        `;
        if (btnGuardar) btnGuardar.disabled = true;
        return;
      }

      if (duplicadoEncontrado) {
        feedbackBox.className = "audit-alert-box audit-alert-warning";
        feedbackBox.innerHTML = `
          <div style="font-weight: 800; font-size: 0.88rem; display: flex; align-items: center; gap: 6px;">
            ${ICONS.alertTriangle} Advertencia de Proximidad Geométrica Detectada:
          </div>
          <div style="margin-top: 4px;">Existe ya el registro <strong>${esc(duplicadoEncontrado.area.nombre)}</strong> (${esc(duplicadoEncontrado.area.codigoOefa)}) a solo <strong>${duplicadoEncontrado.distanciaMetros} metros</strong>.</div>
          <div style="margin-top: 6px;">
            <strong>Nivel de Criticidad Calculado:</strong> Prioridad ${calc.prioridadCalculada} &middot; <strong>Distrito:</strong> ${infoDistrito.nombre} (${infoDistrito.provincia}).
          </div>
        `;
        if (btnGuardar) btnGuardar.disabled = false;
      } else {
        feedbackBox.className = "audit-alert-box audit-alert-success";
        feedbackBox.innerHTML = `
          <div style="font-weight: 800; font-size: 0.88rem; display: flex; align-items: center; gap: 6px;">
            ${ICONS.check} Auditoría Superada: Datos Limpios y Depurados Listos para Ingesta
          </div>
          <div class="audit-check-item" style="display: flex; align-items: center; gap: 6px; margin-top: 4px;">
            <span>${ICONS.check}</span> <strong>Georreferenciación:</strong> Ubicación válida dentro del polígono territorial de Piura.
          </div>
          <div class="audit-check-item" style="display: flex; align-items: center; gap: 6px;">
            <span>${ICONS.check}</span> <strong>Control Antiduplicados:</strong> No colisiona con ningún botadero existente (distancia mínima: ${distMinimaKm.toFixed(1)} km).
          </div>
          <div class="audit-check-item" style="display: flex; align-items: center; gap: 6px;">
            <span>${ICONS.check}</span> <strong>Cruce Territorial:</strong> Distrito ${dist} vinculado a UBIGEO ${infoDistrito.ubigeo} (${infoDistrito.generacionAnualTn.toLocaleString()} t/año).
          </div>
          <div class="audit-check-item" style="display: flex; align-items: center; gap: 6px;">
            <span>${ICONS.check}</span> <strong>Nivel de Criticidad Calculado:</strong> <strong>Prioridad ${calc.prioridadCalculada}</strong>.
          </div>
        `;
        if (btnGuardar) btnGuardar.disabled = false;
      }
    }
  });

  // Envío del Formulario e Inserción en Vivo
  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!esFiscalizador()) {
      mostrarToast("Acceso restringido: Se requiere rol de Fiscalizador OEFA o Administrador para registrar botaderos en la base oficial");
      abrirModalAuth();
      return;
    }

    const nombre = limpiarTexto(document.getElementById("ing-nombre")?.value, LIMITES.nombreAreaMax);
    const dist = document.getElementById("ing-distrito")?.value;
    const lat = parseFloat(document.getElementById("ing-lat")?.value);
    const lng = parseFloat(document.getElementById("ing-lng")?.value);
    const ext = parseFloat(document.getElementById("ing-extension")?.value);
    const ton = parseFloat(document.getElementById("ing-toneladas")?.value);
    const distRio = parseFloat(document.getElementById("ing-distancia-rio")?.value);
    const cat = document.getElementById("ing-categoria")?.value || "Recuperación";
    const quema = document.getElementById("ing-quema")?.checked || false;
    const cerdos = document.getElementById("ing-cerdos")?.checked || false;

    if (!nombre || isNaN(lat) || isNaN(lng) || isNaN(ext) || isNaN(ton) || isNaN(distRio)) {
      mostrarToast("Por favor completa todos los campos numéricos y el nombre antes de guardar");
      return;
    }

    const errorDatos = validarDatosIngesta({ nombre, ext, ton, distRio });
    if (errorDatos) {
      mostrarToast(errorDatos);
      return;
    }

    if (lat < -6.5 || lat > -4.0 || lng < -81.5 || lng > -79.0) {
      mostrarToast("Las coordenadas ingresadas están fuera del ámbito territorial de Piura (Lat [-6.5 a -4.0], Lng [-81.5 a -79.0])");
      return;
    }

    const infoDistrito = state.distritos.find(d => d.nombre.toLowerCase() === dist.toLowerCase()) || {
      ubigeo: "200101",
      provincia: "Piura",
      generacionAnualTn: 30000,
      poblacion: 40000
    };

    // Calcular nivel de criticidad en tiempo real
    const distritosMap = new Map();
    state.distritos.forEach(d => distritosMap.set(d.ubigeo, d));
    const calc = calcularPuntajeArea({
      presenciaQuema: quema,
      crianzaAnimales: cerdos,
      distanciaEcosistemaKm: distRio,
      toneladasDiarias: ton,
      extensionHa: ext,
      ubigeo: infoDistrito.ubigeo
    }, state.ahp.modoActivo || "sanitario", distritosMap);

    // Encontrar la zona de reubicación sugerida más cercana
    let zonaCercana = ZONAS_REUBICACION_SUGERIDAS[0];
    let minD = Infinity;
    ZONAS_REUBICACION_SUGERIDAS.forEach(z => {
      const d = distanciaHaversineKm(lat, lng, z.lat, z.lng);
      if (d < minD) {
        minD = d;
        zonaCercana = z;
      }
    });

    const newId = Math.max(...state.areas.map(a => a.id), 0) + 1;
    const codOefa = `OEFA-AD-${infoDistrito.ubigeo}-${String(newId).padStart(3, "0")}`;

    const nuevaArea = {
      id: newId,
      codigoOefa: codOefa,
      nombre,
      distrito: dist,
      provincia: infoDistrito.provincia,
      ubigeo: infoDistrito.ubigeo,
      categoria: cat,
      extensionHa: ext,
      toneladasDiarias: ton,
      distanciaEcosistemaKm: distRio,
      presenciaQuema: quema,
      crianzaAnimales: cerdos,
      coordenadas: { lat, lng },
      administracion: [
        `Municipalidad Distrital de ${dist}`,
        `Municipalidad Provincial de ${infoDistrito.provincia}`
      ],
      tipoResiduo: "Residuos Sólidos Urbanos y Asimilables",
      estadoFiscalizacion: "Depurado e incorporado en ECOPIURA (2026)",
      anioRegistro: 2026,
      prioridadCalculada: calc.prioridadCalculada,
      scorePrioridad: calc.scorePrioridad,
      puntaje100: calc.puntaje100,
      descripcion: `Área degradada incorporada mediante el módulo de ingesta y auditoría en campo. Registra ${ext} ha y disposición de ${ton} t/d en ${dist}.`,
      imagenUrl: "castilla_km8.svg",
      poblacionCercana: `Comunidades y caseríos rurales de ${dist} dentro de franja de amortiguamiento`,
      habitantesRadioImpacto: `~${Math.max(1200, Math.round(ton * 420))} hab`,
      propuestaReubicacion: `Clausura técnica sanitaria y derivación de residuos sólidos hacia ${zonaCercana.nombre} conforme al D.L. 1278.`,
      zonaAptaReubicacion: zonaCercana.nombre
    };

    state.areas.push(nuevaArea);
    state.areasFiltradas = [...state.areas];

    // Persistir en LocalStorage
    localStorage.setItem("ECOPIURA_CUSTOM_AREAS", JSON.stringify(state.areas));

    // Sincronizar y auditar en el servidor seguro
    api.addArea(nuevaArea).then(res => {
      if (res?.area) {
        const idx = state.areas.findIndex(a => a.id === nuevaArea.id);
        if (idx !== -1) state.areas[idx] = { ...nuevaArea, ...res.area };
      }
      if (esAdmin()) cargarFiscalizadores();
    }).catch(err => {
      console.warn("Área guardada localmente (servidor no disponible):", err.message);
    });

    // Recalcular criticidad y AHP con la nueva área
    recalcularAHP();

    // Actualizar todas las vistas sincronizadas
    actualizarDashboardCompleto();
    renderizarMarcadoresAreas(state.areasFiltradas, onAreaClick);
    renderizarListaTarjetas(state.areasFiltradas);
    renderizarSelectorAreasRuta();
    actualizarSelectorDestinoExplorador();
    actualizarContadoresGlobalesAreas();

    // Enfocar punto en el mapa para verificación visual inmediata
    enfocarPunto(lat, lng, 13);

    form.reset();
    if (feedbackBox) feedbackBox.style.display = "none";

    mostrarToast(`¡Botadero "${nombre}" agregado con éxito con nivel de criticidad ${nuevaArea.prioridadCalculada}! Sincronizado en Mapa y Dashboard.`);
  });
}

function exportarAreasCsv() {
  const headers = [
    "ID", "Codigo_OEFA", "Nombre_Area", "Distrito", "Provincia", "UBIGEO",
    "Categoria", "Extension_ha", "Toneladas_dia", "Distancia_Ecosistema_km",
    "Quema_Activa", "Crianza_Animales", "Prioridad_AHP", "Score_AHP", "Latitud", "Longitud"
  ];

  const rows = state.areas.map(a => [
    a.id, csvSeguro(a.codigoOefa), csvSeguro(a.nombre), csvSeguro(a.distrito), csvSeguro(a.provincia), a.ubigeo,
    csvSeguro(a.categoria), a.extensionHa, a.toneladasDiarias, a.distanciaEcosistemaKm,
    a.presenciaQuema ? "SI" : "NO", a.crianzaAnimales ? "SI" : "NO",
    a.prioridadCalculada, a.scorePrioridad, a.coordenadas.lat, a.coordenadas.lng
  ]);

  const csv = "\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ECOPIURA_Inventario_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  mostrarToast("Archivo CSV exportado exitosamente");
}

function mostrarToast(mensaje) {
  let toast = document.getElementById("app-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "app-toast";
    toast.className = "toast-notification";
    document.body.appendChild(toast);
  }
  // textContent: el mensaje puede incluir texto escrito por el usuario (ej. nombre del botadero)
  toast.innerHTML = `${ICONS.check} <span></span>`;
  toast.querySelector("span").textContent = mensaje;
  toast.classList.add("active");
  setTimeout(() => toast.classList.remove("active"), 3200);
}

/**
 * CONFIGURACIÓN DEL DASHBOARD RESUMEN
 */
function configurarDashboard() {
  // Conmutadores de capas del mini-mapa
  document.getElementById("chk-dash-areas")?.addEventListener("change", (e) => {
    alternarCapaDashboard("areas", e.target.checked);
  });
  document.getElementById("chk-dash-satelite")?.addEventListener("change", (e) => {
    alternarCapaDashboard("satelite", e.target.checked);
  });

  // Botón para ver en pantalla completa (navega al visor interactivo de exploración)
  document.getElementById("btn-dash-ver-completo")?.addEventListener("click", () => {
    document.querySelector('[data-target="tab-explorer"]')?.click();
  });

  // Botón del banner promocional para explorar mapa
  document.getElementById("btn-promo-ver-mapa")?.addEventListener("click", () => {
    document.querySelector('[data-target="tab-explorer"]')?.click();
  });

  // Enlaces de detalle en las tarjetas KPI hacia las pestañas respectivas
  document.querySelectorAll("[data-dash-nav]").forEach(link => {
    link.addEventListener("click", (e) => {
      const target = e.currentTarget.getAttribute("data-dash-nav");
      if (target) {
        document.querySelector(`[data-target="${target}"]`)?.click();
      }
    });
  });

  // Filtros superiores del Dashboard: Distrito, Prioridad AHP, Categoría OEFA
  const selectDistrito = document.getElementById("dash-filtro-distrito");
  const selectPrioridad = document.getElementById("dash-filtro-prioridad");
  const selectCategoria = document.getElementById("dash-filtro-categoria");

  // Sincronizar dinámicamente el listado completo de distritos en el Dashboard
  if (selectDistrito) {
    const distritosDisponibles = [...new Set(state.areas.map(a => a.distrito).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
    const valPrev = selectDistrito.value || "TODOS";
    selectDistrito.innerHTML = '<option value="TODOS">Todos los distritos</option>' +
      distritosDisponibles.map(d => `<option value="${d}">${d}</option>`).join("");
    if (distritosDisponibles.includes(valPrev)) {
      selectDistrito.value = valPrev;
    }
  }

  selectDistrito?.addEventListener("change", () => actualizarDashboardCompleto());
  selectPrioridad?.addEventListener("change", () => actualizarDashboardCompleto());
  selectCategoria?.addEventListener("change", () => actualizarDashboardCompleto());

  // Render inicial sincronizado
  actualizarDashboardCompleto();
}

/**
 * Actualiza todos los componentes del Dashboard de manera 100% sincronizada
 * con state.areas, state.distritos y state.incidencias.
 */
export function actualizarDashboardCompleto() {
  const selectDistrito = document.getElementById("dash-filtro-distrito");
  const selectPrioridad = document.getElementById("dash-filtro-prioridad");
  const selectCategoria = document.getElementById("dash-filtro-categoria");

  const distrito = selectDistrito?.value || "TODOS";
  const prioridad = selectPrioridad?.value || "TODOS";
  const categoria = selectCategoria?.value || "TODOS";

  // Filtrado reactivo con los parámetros reales de la base de datos
  let filtradas = [...state.areas];

  if (distrito !== "TODOS") {
    filtradas = filtradas.filter(a => a.distrito && a.distrito.toLowerCase() === distrito.toLowerCase());
  }

  if (prioridad !== "TODOS") {
    filtradas = filtradas.filter(a => a.prioridadCalculada === prioridad);
  }

  if (categoria !== "TODOS") {
    filtradas = filtradas.filter(a => a.categoria && a.categoria.toLowerCase() === categoria.toLowerCase());
  }

  // 1. Actualizar Tarjetas KPI con datos reales
  const kpiAreas = document.getElementById("dash-kpi-areas");
  if (kpiAreas) kpiAreas.textContent = filtradas.length;

  const kpiPrioridad = document.getElementById("dash-kpi-prioridad");
  if (kpiPrioridad) {
    const altas = filtradas.filter(a => a.prioridadCalculada === "ALTO").length;
    kpiPrioridad.textContent = altas;
  }

  const kpiToneladas = document.getElementById("dash-kpi-toneladas");
  if (kpiToneladas) {
    if (distrito === "TODOS") {
      const totalTn = state.distritos.reduce((s, d) => s + (Number(d.generacionAnualTn) || 0), 0);
      kpiToneladas.textContent = totalTn.toLocaleString("es-PE");
    } else {
      const distObj = state.distritos.find(d => d.nombre.toLowerCase() === distrito.toLowerCase());
      kpiToneladas.textContent = distObj ? distObj.generacionAnualTn.toLocaleString("es-PE") : "0";
    }
  }

  const kpiRecuperadas = document.getElementById("dash-kpi-recuperadas");
  if (kpiRecuperadas) {
    const rec = filtradas.filter(a => a.categoria === "Recuperación").length;
    kpiRecuperadas.textContent = rec;
  }

  // 2. Actualizar Gráficos (Donut de Criticidad, Top 5 Distritos, Evolución Histórica)
  inicializarGraficosDashboard(filtradas, state.distritos);

  // 3. Actualizar Mini-mapa con marcadores de halo
  renderizarMarcadoresDashboard(filtradas);

  // 4. Actualizar Alertas e Incidencias Ciudadanas
  renderizarAlertasDashboard(state.incidencias, distrito);
}

/**
 * Renderiza la lista de últimas alertas a partir de state.incidencias (con control RBAC)
 */
export function renderizarAlertasDashboard(incidencias = [], distritoFiltro = "TODOS") {
  const container = document.getElementById("dash-alerts-list");
  if (!container) return;

  let filtradas = esFiscalizador()
    ? [...incidencias]
    : incidencias.filter(inc => esReportePropio(inc) || (inc.estado !== "Pendiente" && inc.estado !== "Rechazado"));

  if (distritoFiltro !== "TODOS") {
    filtradas = filtradas.filter(i => i.distrito.toLowerCase() === distritoFiltro.toLowerCase());
  }

  if (filtradas.length === 0) {
    container.innerHTML = `
      <div style="padding: 24px 12px; text-align: center; color: var(--text-tertiary); font-size: 0.78rem;">
        No hay alertas registradas para los filtros seleccionados
      </div>
    `;
    return;
  }

  container.innerHTML = filtradas.slice(0, 6).map(inc => {
    let icon = ICONS.alertTriangle;
    let bg = "#FEE2E2";
    let color = "#DC2626";

    if (inc.estado === "Aprobado" || inc.estado === "Atendido") {
      icon = ICONS.check;
      bg = "#DCFCE7";
      color = "#16A34A";
    } else if (inc.estado === "Rechazado") {
      icon = ICONS.close;
      bg = "#FEE2E2";
      color = "#DC2626";
    } else if (inc.quemaActiva) {
      icon = ICONS.flame;
      bg = "#FEF3C7";
      color = "#D97706";
    } else if (inc.estado === "En Inspección") {
      icon = ICONS.pin;
      bg = "#DBEAFE";
      color = "#2563EB";
    }

    const puedeModerar = esFiscalizador() && (inc.estado === "Pendiente" || inc.estado === "En Inspección");
    const puedeEliminar = esAdmin();

    return `
      <div class="alert-item" data-inc-id="${inc.id}">
        <div class="alert-left" style="width: 100%;">
          <div class="alert-icon-pill" style="background: ${bg}; color: ${color};">
            ${icon}
          </div>
          <div class="alert-info" style="flex: 1;">
            <span class="alert-title">${esc(inc.distrito)} &middot; ${esc(inc.codigo)}</span>
            <span class="alert-desc">${esc(inc.titulo)}</span>
            <span class="alert-date">${esc(inc.fecha)} &middot; <strong style="color: ${color};">${esc(inc.estado)}</strong></span>
            ${(puedeModerar || puedeEliminar) ? `
              <div class="dash-alert-actions">
                ${puedeModerar ? `
                  <button type="button" class="btn-table-action btn-table-action-approve btn-dash-aprobar" data-id="${inc.id}">Aprobar</button>
                  <button type="button" class="btn-table-action btn-table-action-reject btn-dash-rechazar" data-id="${inc.id}">Rechazar</button>
                ` : ''}
                ${puedeEliminar ? `
                  <button type="button" class="btn-table-action btn-table-action-delete btn-dash-eliminar" data-id="${inc.id}">Eliminar</button>
                ` : ''}
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join("");

  container.querySelectorAll(".btn-dash-aprobar").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      aprobarReporte(btn.getAttribute("data-id"));
    });
  });

  container.querySelectorAll(".btn-dash-rechazar").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      rechazarReporte(btn.getAttribute("data-id"));
    });
  });

  container.querySelectorAll(".btn-dash-eliminar").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      eliminarReporte(btn.getAttribute("data-id"));
    });
  });

  container.querySelectorAll(".alert-item").forEach(item => {
    item.addEventListener("click", () => {
      activarTab("tab-reports");
    });
  });
}

/**
 * =========================================================================
 * GESTIÓN DE AUTENTICACIÓN, CONTROL DE ROLES Y SINCRONIZACIÓN CON EL SERVIDOR
 * =========================================================================
 */

function actualizarIndicadoresPassword(password, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const val = String(password || "");
  const checks = {
    length: val.length >= 8,
    upper: /[A-Z]/.test(val),
    number: /[0-9]/.test(val),
    symbol: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val)
  };

  Object.entries(checks).forEach(([key, ok]) => {
    const chip = container.querySelector(`[data-policy="${key}"]`);
    if (chip) chip.classList.toggle("active", ok);
  });
}

function validarPoliticaPasswordCliente(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }
  if (!/[A-Z]/.test(password)) {
    return "La contraseña debe contener al menos una letra mayúscula.";
  }
  if (!/[a-z]/.test(password)) {
    return "La contraseña debe contener al menos una letra minúscula.";
  }
  if (!/[0-9]/.test(password)) {
    return "La contraseña debe contener al menos un número.";
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return "La contraseña debe contener al menos un carácter especial (!@#$%...).";
  }
  return null;
}

function mostrarPlataforma() {
  const gate = document.getElementById("app-auth-gate");
  const main = document.getElementById("app-main-layout");
  if (gate) gate.style.display = "none";
  if (main) main.style.display = "block";
  actualizarHeaderUsuario();
  aplicarPermisosRBAC();
  iniciarNotificacionesEnTiempoReal();
  setTimeout(() => {
    refrescarTamanoMapa(mapaPrincipal);
    inyectarIconosVectoriales();
  }, 120);
}

function mostrarLoginGate() {
  detenerNotificacionesEnTiempoReal();
  const gate = document.getElementById("app-auth-gate");
  const main = document.getElementById("app-main-layout");
  if (gate) gate.style.display = "flex";
  if (main) main.style.display = "none";
  actualizarHeaderUsuario();
  if (typeof window.__setAuthGateView === "function") {
    window.__setAuthGateView("login");
  }
}

async function recargarDatosDesdeServidor() {
  try {
    const dataAreas = await api.getAreas();
    if (dataAreas && Array.isArray(dataAreas.areas)) {
      state.areas = evaluarRankingPrioridad(dataAreas.areas, DISTRITOS_PIURA);
      state.areasFiltradas = [...state.areas];
      recalcularAHP();
      aplicarFiltros();
      renderizarMarcadoresAreas(state.areasFiltradas, onAreaClick);
      renderizarListaTarjetas(state.areasFiltradas);
      renderizarSelectorAreasRuta();
      actualizarSelectorDestinoExplorador();
      actualizarContadoresGlobalesAreas();
    }
  } catch (err) {
    console.warn("[ECOPIURA] Usando base de áreas local (servidor offline):", err.message);
  }

  try {
    const dataReportes = await api.getReportes();
    if (dataReportes && Array.isArray(dataReportes.reportes)) {
      state.incidencias = dataReportes.reportes;
      renderizarTablaIncidencias();
    }
  } catch (err) {
    console.warn("[ECOPIURA] Usando base de reportes local (servidor offline):", err.message);
  }

  if (esAdmin()) {
    await cargarFiscalizadores();
  }

  actualizarDashboardCompleto();
}

async function sincronizarConServidor() {
  // 1. Verificar sesión activa
  try {
    state.user = await api.checkSession();
    if (state.user) {
      localStorage.setItem("ECOPIURA_AUTH_USER", JSON.stringify(state.user));
      mostrarPlataforma();
    } else {
      localStorage.removeItem("ECOPIURA_AUTH_USER");
      mostrarLoginGate();
    }
  } catch (err) {
    console.warn("[ECOPIURA] Servidor de autenticación offline:", err.message);
    mostrarLoginGate();
  }

  // 2. Obtener áreas y reportes solo si existe sesión autenticada
  if (state.user) {
    await recargarDatosDesdeServidor();
  }
}

function abrirModalAuth() {
  if (!state.user) {
    mostrarLoginGate();
    return;
  }
  renderizarContenidoModalAuth();
  document.getElementById("modal-auth")?.classList.add("active");
}

function cerrarModalAuth() {
  document.getElementById("modal-auth")?.classList.remove("active");
}

function actualizarHeaderUsuario() {
  const label = document.getElementById("header-user-label");
  const btn = document.getElementById("btn-abrir-modal-auth");
  if (!label || !btn) return;

  if (state.user) {
    btn.classList.add("logged-in");
    const primerNombre = esc(state.user.nombre.split(" ")[0]);
    label.innerHTML = `
      <span>${primerNombre}</span>
      <span class="auth-role-tag auth-role-${esc(state.user.rol)}">${esc(state.user.rol)}</span>
    `;
  } else {
    btn.classList.remove("logged-in");
    label.innerHTML = `<span>Acceso / Roles</span>`;
  }
}

function renderizarContenidoModalAuth() {
  const body = document.getElementById("modal-auth-body");
  if (!body) return;

  if (state.user) {
    // Vista de usuario autenticado
    const u = state.user;
    body.innerHTML = `
      <div style="background: var(--bg-subtle); border: 1.5px solid var(--border-medium); border-radius: 12px; padding: 18px; margin-bottom: 16px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
          <div>
            <span class="auth-role-tag auth-role-${esc(u.rol)}" style="font-size: 0.76rem;">ROL: ${esc(u.rol)}</span>
          </div>
          <span style="font-size: 0.72rem; color: #10B981; font-weight: 700; display: flex; align-items: center; gap: 4px;">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: #10B981; display: inline-block;"></span> Sesión Activa
          </span>
        </div>
        <h4 style="font-size: 1.15rem; font-weight: 800; color: var(--text-primary); margin: 4px 0 2px 0;">${esc(u.nombre)}</h4>
        <div style="font-size: 0.82rem; color: var(--text-secondary);">${esc(u.cargo || 'Usuario')}${u.especialidad ? ` &middot; ${esc(u.especialidad)}` : ''}</div>
        <div style="font-size: 0.78rem; color: var(--text-tertiary); margin-top: 4px;">${esc(u.email)}</div>
        ${u.zonaAsignada ? `<div style="font-size: 0.76rem; color: #60A5FA; font-weight: 600; margin-top: 4px;">Zona asignada: ${esc(u.zonaAsignada)}</div>` : ''}
      </div>

      <div style="margin-bottom: 18px;">
        <span style="font-size: 0.78rem; font-weight: 700; color: var(--text-tertiary); text-transform: uppercase; letter-spacing: 0.04em; display: block; margin-bottom: 6px;">Privilegios y Permisos en el Sistema:</span>
        <div class="permissions-tag-list">
          <span class="permission-tag-item">Explorar Mapa</span>
          <span class="permission-tag-item">Estadísticas</span>
          <span class="permission-tag-item">Reportar Basura</span>
          ${esFiscalizador() ? '<span class="permission-tag-item permission-tag-fisc">Datos Oficiales e Ingesta</span>' : ''}
          ${esFiscalizador() ? '<span class="permission-tag-item permission-tag-fisc">Aprobar / Rechazar Reportes</span>' : ''}
          ${esAdmin() ? '<span class="permission-tag-item permission-tag-admin">Gestión de Fiscalizadores</span>' : ''}
          ${esAdmin() ? '<span class="permission-tag-item permission-tag-admin">Eliminación de Registros</span>' : ''}
        </div>
      </div>

      <div style="display: flex; gap: 8px; justify-content: flex-end;">
        <button type="button" id="btn-auth-switch-role" class="btn-secondary-action" style="padding: 8px 14px; font-size: 0.82rem;">Cambiar de Cuenta</button>
        <button type="button" id="btn-auth-logout" class="btn-reportar-top" style="background: #DC2626; padding: 8px 16px; font-size: 0.82rem;">Cerrar Sesión</button>
      </div>
    `;

    document.getElementById("btn-auth-logout")?.addEventListener("click", async () => {
      await api.logout();
      state.user = null;
      localStorage.removeItem("ECOPIURA_AUTH_USER");
      cerrarModalAuth();
      mostrarLoginGate();
      mostrarToast("Sesión cerrada.");
    });

    document.getElementById("btn-auth-switch-role")?.addEventListener("click", async () => {
      await api.logout();
      state.user = null;
      localStorage.removeItem("ECOPIURA_AUTH_USER");
      cerrarModalAuth();
      mostrarLoginGate();
    });
    return;
  }

  body.innerHTML = "";
}

function mostrarAlertaCaja(el, mensaje, tipo = "error") {
  if (!el) return;
  if (!mensaje) {
    el.style.display = "none";
    el.textContent = "";
    el.className = "gate-login-alert";
    return;
  }
  el.textContent = mensaje;
  el.className = `gate-login-alert ${tipo === "success" ? "is-success" : tipo === "info" ? "is-info" : "is-error"}`;
  el.style.display = "block";
}

function configurarInputsOtp(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return null;
  const inputs = Array.from(container.querySelectorAll(".otp-digit-input"));

  const syncFilled = () => {
    inputs.forEach(inp => {
      inp.classList.toggle("is-filled", Boolean(inp.value));
    });
  };

  inputs.forEach((input, idx) => {
    input.addEventListener("input", (e) => {
      const digits = String(e.target.value || "").replace(/\D/g, "");
      inputs.forEach(inp => inp.classList.remove("is-error", "is-valid"));

      if (!digits) {
        input.value = "";
        syncFilled();
        return;
      }

      if (digits.length > 1) {
        for (let offset = 0; offset < digits.length && (idx + offset) < inputs.length; offset++) {
          inputs[idx + offset].value = digits[offset];
        }
        const nextIdx = Math.min(inputs.length - 1, idx + digits.length);
        inputs[nextIdx].focus();
        syncFilled();
        return;
      }

      input.value = digits[0];
      syncFilled();
      if (idx < inputs.length - 1) {
        inputs[idx + 1].focus();
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace") {
        inputs.forEach(inp => inp.classList.remove("is-error", "is-valid"));
        if (!input.value && idx > 0) {
          inputs[idx - 1].value = "";
          inputs[idx - 1].focus();
          syncFilled();
          e.preventDefault();
        }
      } else if (e.key === "ArrowLeft" && idx > 0) {
        inputs[idx - 1].focus();
        e.preventDefault();
      } else if (e.key === "ArrowRight" && idx < inputs.length - 1) {
        inputs[idx + 1].focus();
        e.preventDefault();
      }
    });

    input.addEventListener("paste", (e) => {
      const pasted = (e.clipboardData || window.clipboardData)?.getData("text") || "";
      const digits = pasted.replace(/\D/g, "").slice(0, inputs.length);
      if (!digits) return;
      e.preventDefault();
      inputs.forEach(inp => inp.classList.remove("is-error", "is-valid"));
      inputs.forEach((inp, i) => {
        inp.value = digits[i] || "";
      });
      syncFilled();
      const focusIdx = Math.min(inputs.length - 1, Math.max(0, digits.length - 1));
      inputs[focusIdx].focus();
    });
  });

  return {
    getValue: () => inputs.map(i => i.value.trim()).join(""),
    clear: () => {
      inputs.forEach(i => {
        i.value = "";
        i.classList.remove("is-filled", "is-error", "is-valid");
      });
    },
    setValue: (code) => {
      const digits = String(code || "").replace(/\D/g, "").slice(0, inputs.length);
      inputs.forEach((inp, i) => {
        inp.value = digits[i] || "";
        inp.classList.remove("is-error", "is-valid");
      });
      syncFilled();
    },
    setState: (stateName) => {
      inputs.forEach(inp => {
        inp.classList.remove("is-error", "is-valid");
        if (stateName === "error") inp.classList.add("is-error");
        if (stateName === "valid") inp.classList.add("is-valid");
      });
    },
    focusFirst: () => inputs[0]?.focus()
  };
}

function crearTemporizadorOtp(timerElId) {
  let intervalId = null;

  const stop = () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  const start = (seconds = 300, onExpire = null) => {
    stop();
    let remaining = Math.max(0, Number(seconds) || 300);
    const el = document.getElementById(timerElId);

    const render = () => {
      if (!el) return;
      const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
      const secs = String(remaining % 60).padStart(2, "0");
      el.classList.remove("is-expiring", "is-expired");
      if (remaining <= 0) {
        el.textContent = "Código expirado";
        el.classList.add("is-expired");
      } else {
        el.textContent = `Expira en ${mins}:${secs}`;
        if (remaining <= 60) {
          el.classList.add("is-expiring");
        }
      }
    };

    render();
    intervalId = setInterval(() => {
      remaining -= 1;
      render();
      if (remaining <= 0) {
        stop();
        if (typeof onExpire === "function") onExpire();
      }
    }, 1000);
  };

  return { start, stop };
}

async function finalizarInicioSesion(user, mensajeToast = null) {
  state.user = user;
  localStorage.setItem("ECOPIURA_AUTH_USER", JSON.stringify(state.user));
  await recargarDatosDesdeServidor();
  mostrarPlataforma();
  mostrarToast(mensajeToast || `Bienvenido(a), ${state.user.nombre} (${state.user.rol})`);
}

function configurarModuloAuth() {
  document.getElementById("btn-abrir-modal-auth")?.addEventListener("click", abrirModalAuth);
  document.getElementById("btn-cerrar-modal-auth")?.addEventListener("click", cerrarModalAuth);
  document.getElementById("modal-auth")?.addEventListener("click", (e) => {
    if (e.target.id === "modal-auth") cerrarModalAuth();
  });

  const viewLogin = document.getElementById("gate-view-login");
  const viewRegister = document.getElementById("gate-view-register");
  const viewOtp = document.getElementById("gate-view-otp");
  const modeTabs = document.getElementById("auth-mode-tabs");
  const registerTab = modeTabs?.querySelector('[data-auth-mode="register"]');
  const registerSwitch = document.getElementById("gate-login-register-switch");
  const loginAlert = document.getElementById("gate-login-alert");
  const registerAlert = document.getElementById("gate-register-alert");
  const otpAlert = document.getElementById("gate-otp-alert");

  const gateOtpCtrl = configurarInputsOtp("gate-otp-digits");
  const gateOtpTimer = crearTemporizadorOtp("gate-otp-timer");
  let gateOtpState = null;
  let currentGateMode = "login";

  const syncRegisterVisibility = () => {
    if (registerTab) {
      registerTab.style.display = "";
    }
    if (registerSwitch) {
      registerSwitch.style.display = currentGateMode === "login" ? "flex" : "none";
    }
    if (modeTabs) {
      const showTabs = currentGateMode !== "otp";
      modeTabs.style.display = showTabs ? "grid" : "none";
      modeTabs.style.gridTemplateColumns = "1fr 1fr";
    }
  };

  const setGateView = (mode) => {
    currentGateMode = mode;

    if (viewLogin) viewLogin.style.display = mode === "login" ? "block" : "none";
    if (viewRegister) viewRegister.style.display = mode === "register" ? "block" : "none";
    if (viewOtp) viewOtp.style.display = mode === "otp" ? "block" : "none";

    document.querySelectorAll(".auth-mode-tab").forEach(tab => {
      tab.classList.toggle("active", tab.getAttribute("data-auth-mode") === mode);
    });

    syncRegisterVisibility();

    if (mode !== "otp") {
      gateOtpTimer.stop();
      gateOtpState = null;
      gateOtpCtrl?.clear();
      mostrarAlertaCaja(otpAlert, "");
    }
    mostrarAlertaCaja(loginAlert, "");
    mostrarAlertaCaja(registerAlert, "");
  };

  syncRegisterVisibility();
  window.__setAuthGateView = setGateView;

  document.querySelectorAll(".auth-mode-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      const mode = tab.getAttribute("data-auth-mode") || "login";
      setGateView(mode);
    });
  });

  document.getElementById("btn-go-register-ciudadano")?.addEventListener("click", () => {
    setGateView("register");
  });

  document.getElementById("btn-back-to-login")?.addEventListener("click", () => {
    setGateView("login");
  });

  // Indicadores de política de contraseña para Registro de Ciudadano
  const regPassInput = document.getElementById("reg-input-pass");
  regPassInput?.addEventListener("input", (e) => {
    actualizarIndicadoresPassword(e.target.value, "reg-pass-policy");
  });
  actualizarIndicadoresPassword(regPassInput?.value || "", "reg-pass-policy");

  // Mostrar / ocultar contraseña en Login
  const gatePassInput = document.getElementById("gate-input-pass");
  const btnToggleGatePass = document.getElementById("btn-toggle-gate-pass");
  btnToggleGatePass?.addEventListener("click", () => {
    if (!gatePassInput) return;
    const isHidden = gatePassInput.type === "password";
    gatePassInput.type = isHidden ? "text" : "password";
    btnToggleGatePass.title = isHidden ? "Ocultar contraseña" : "Mostrar contraseña";
  });

  // 1. Login Form (con salto a OTP 2FA para Admin)
  document.getElementById("form-gate-login")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("gate-input-email")?.value.trim();
    const pass = document.getElementById("gate-input-pass")?.value;
    const submitBtn = document.getElementById("btn-gate-submit");

    mostrarAlertaCaja(loginAlert, "");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Verificando...</span>`;
    }

    try {
      const res = await api.login(email, pass);
      if (res.requiresOtp && res.challengeId) {
        const otpSession = {
          challengeId: res.challengeId,
          maskedEmail: res.maskedEmail || "",
          expiresInSeconds: res.expiresInSeconds || 300,
          deliveryMode: res.deliveryMode
        };
        setGateView("otp");
        gateOtpState = otpSession;
        const subEl = document.getElementById("gate-otp-subtitle");
        if (subEl) {
          subEl.textContent = gateOtpState.maskedEmail
            ? `Ingresa el código de 6 dígitos enviado a ${gateOtpState.maskedEmail}.`
            : "Ingresa el código de 6 dígitos enviado a tu correo electrónico de administrador.";
        }
        const btnOtpSubmit = document.getElementById("btn-gate-otp-submit");
        if (btnOtpSubmit) btnOtpSubmit.disabled = false;
        gateOtpTimer.start(gateOtpState.expiresInSeconds, () => {
          mostrarAlertaCaja(otpAlert, "El código OTP expiró. Solicita uno nuevo.", "error");
        });
        setTimeout(() => gateOtpCtrl?.focusFirst(), 60);
        return;
      }

      await finalizarInicioSesion(res.user);
    } catch (err) {
      mostrarAlertaCaja(loginAlert, err.message || "Credenciales inválidas", "error");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Ingresar</span> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`;
      }
    }
  });

  // 2. Registro rápido de Ciudadano
  document.getElementById("form-gate-register")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre = limpiarTexto(document.getElementById("reg-input-nombre")?.value, 100);
    const email = limpiarTexto(document.getElementById("reg-input-email")?.value, 120).toLowerCase();
    const password = document.getElementById("reg-input-pass")?.value || "";
    const submitBtn = document.getElementById("btn-gate-register-submit");

    mostrarAlertaCaja(registerAlert, "");

    if (!nombre || nombre.length < 3) {
      mostrarAlertaCaja(registerAlert, "Ingresa tu nombre completo (mínimo 3 caracteres).", "error");
      return;
    }

    const policyErr = validarPoliticaPasswordCliente(password);
    if (policyErr) {
      mostrarAlertaCaja(registerAlert, policyErr, "error");
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Creando cuenta...</span>`;
    }

    try {
      const res = await api.registerCiudadano({ nombre, email, password });
      e.target.reset();
      actualizarIndicadoresPassword("", "reg-pass-policy");
      await finalizarInicioSesion(res.user, `Cuenta creada. Bienvenido(a), ${res.user.nombre}`);
    } catch (err) {
      mostrarAlertaCaja(registerAlert, err.message || "No se pudo crear la cuenta", "error");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Crear cuenta de Ciudadano</span>`;
      }
    }
  });

  // 3. Validación OTP 2FA para Admin
  document.getElementById("form-gate-otp")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!gateOtpState?.challengeId) {
      mostrarAlertaCaja(otpAlert, "La solicitud OTP expiró. Vuelve a iniciar sesión.", "error");
      return;
    }

    const otp = gateOtpCtrl?.getValue() || "";
    if (!/^\d{6}$/.test(otp)) {
      gateOtpCtrl?.setState("error");
      mostrarAlertaCaja(otpAlert, "Ingresa los 6 dígitos numéricos del código OTP.", "error");
      return;
    }

    const submitBtn = document.getElementById("btn-gate-otp-submit");
    mostrarAlertaCaja(otpAlert, "");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Verificando código...</span>`;
    }

    let otpSuccess = false;
    try {
      const res = await api.verifyLoginOtp(gateOtpState.challengeId, otp);
      otpSuccess = true;
      gateOtpTimer.stop();
      gateOtpCtrl?.setState("valid");
      mostrarAlertaCaja(otpAlert, "Código OTP correcto. Accediendo al sistema...", "success");
      setTimeout(async () => {
        gateOtpState = null;
        gateOtpCtrl?.clear();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>Verificar código e ingresar</span>`;
        }
        await finalizarInicioSesion(res.user, `Acceso verificado: ${res.user.nombre} (ADMIN)`);
      }, 420);
    } catch (err) {
      gateOtpCtrl?.setState("error");
      mostrarAlertaCaja(otpAlert, err.message || "Código OTP incorrecto", "error");
    } finally {
      if (!otpSuccess && submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Verificar código e ingresar</span>`;
      }
    }
  });

  document.getElementById("btn-gate-otp-back")?.addEventListener("click", () => {
    setGateView("login");
  });

  document.getElementById("btn-gate-otp-resend")?.addEventListener("click", async () => {
    if (!gateOtpState?.challengeId) {
      setGateView("login");
      return;
    }
    const btnResend = document.getElementById("btn-gate-otp-resend");
    if (btnResend) btnResend.disabled = true;
    try {
      const res = await api.resendOtp(gateOtpState.challengeId);
      gateOtpState = {
        ...gateOtpState,
        challengeId: res.challengeId,
        maskedEmail: res.maskedEmail || "",
        expiresInSeconds: res.expiresInSeconds || 300,
        deliveryMode: res.deliveryMode
      };
      gateOtpCtrl?.clear();
      gateOtpTimer.start(gateOtpState.expiresInSeconds);
      mostrarAlertaCaja(
        otpAlert,
        gateOtpState.maskedEmail
          ? `Nuevo código enviado a ${gateOtpState.maskedEmail}.`
          : "Nuevo código OTP enviado a tu correo de administrador.",
        "success"
      );
      gateOtpCtrl?.focusFirst();
    } catch (err) {
      mostrarAlertaCaja(otpAlert, err.message || "No se pudo reenviar el código", "error");
    } finally {
      if (btnResend) btnResend.disabled = false;
    }
  });

  actualizarHeaderUsuario();
}

/**
 * =========================================================================
 * GESTIÓN DE FISCALIZADORES CON VALIDACIÓN OTP (EXCLUSIVO PARA ROL ADMIN)
 * =========================================================================
 */

function configurarModuloFiscalizadores() {
  const modal = document.getElementById("modal-registrar-fiscalizador");
  const btnAbrir = document.getElementById("btn-abrir-modal-fiscalizador");
  const btnCerrar = document.getElementById("btn-cerrar-modal-fiscalizador");
  const btnCancelar = document.getElementById("btn-cancelar-fiscalizador");
  const form = document.getElementById("form-registrar-fiscalizador");
  const formOtp = document.getElementById("form-fisc-otp");
  const stepForm = document.getElementById("fisc-step-form");
  const stepOtp = document.getElementById("fisc-step-otp");
  const selectZona = document.getElementById("fisc-input-zona");
  const passInput = document.getElementById("fisc-input-pass");
  const errBox = document.getElementById("fisc-form-error");
  const otpErrBox = document.getElementById("fisc-otp-error");

  const fiscOtpCtrl = configurarInputsOtp("fisc-otp-digits");
  const fiscOtpTimer = crearTemporizadorOtp("fisc-otp-timer");
  let fiscOtpState = null;

  // Poblar provincias y distritos de Piura en el selector de zona asignada
  if (selectZona) {
    const zonas = DISTRITOS_PIURA.map(d => `${d.provincia} - ${d.nombre}`);
    selectZona.innerHTML = zonas.map(z => `<option value="${esc(z)}">${esc(z)}</option>`).join("");
  }

  const mostrarPasoFisc = (paso) => {
    if (stepForm) stepForm.style.display = paso === "form" ? "block" : "none";
    if (stepOtp) stepOtp.style.display = paso === "otp" ? "block" : "none";
  };

  const cerrarModalFisc = () => {
    fiscOtpTimer.stop();
    fiscOtpState = null;
    fiscOtpCtrl?.clear();
    mostrarPasoFisc("form");
    mostrarAlertaCaja(errBox, "");
    mostrarAlertaCaja(otpErrBox, "");
    modal?.classList.remove("active");
  };

  btnAbrir?.addEventListener("click", () => {
    if (!esAdmin()) return;
    form?.reset();
    fiscOtpTimer.stop();
    fiscOtpState = null;
    fiscOtpCtrl?.clear();
    mostrarPasoFisc("form");
    mostrarAlertaCaja(errBox, "");
    mostrarAlertaCaja(otpErrBox, "");
    actualizarIndicadoresPassword("", "fisc-pass-policy");
    modal?.classList.add("active");
    inyectarIconosVectoriales();
  });

  btnCerrar?.addEventListener("click", cerrarModalFisc);
  btnCancelar?.addEventListener("click", cerrarModalFisc);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) cerrarModalFisc();
  });

  passInput?.addEventListener("input", (e) => {
    actualizarIndicadoresPassword(e.target.value, "fisc-pass-policy");
  });

  // Paso 1: Enviar datos del fiscalizador y solicitar OTP al correo
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!esAdmin()) {
      mostrarToast("Acceso denegado: Solo el Administrador puede registrar fiscalizadores");
      return;
    }

    const especialidad = limpiarTexto(document.getElementById("fisc-input-especialidad")?.value, 20);
    const nombre = limpiarTexto(document.getElementById("fisc-input-nombre")?.value, 100);
    const email = limpiarTexto(document.getElementById("fisc-input-email")?.value, 120).toLowerCase();
    const zonaAsignada = selectZona?.value || "Piura - Piura";
    const password = passInput?.value || "";

    mostrarAlertaCaja(errBox, "");

    if (!["Lic.", "Ing."].includes(especialidad)) {
      mostrarAlertaCaja(errBox, "Debes seleccionar la especialidad / carrera (Lic. o Ing.).", "error");
      return;
    }

    const policyErr = validarPoliticaPasswordCliente(password);
    if (policyErr) {
      mostrarAlertaCaja(errBox, policyErr, "error");
      return;
    }

    const submitBtn = document.getElementById("btn-fisc-submit");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Registrando...</span>`;
    }

    try {
      const res = await api.createFiscalizador({ nombre, especialidad, email, zonaAsignada, password });
      if (res?.fiscalizador) {
        state.fiscalizadores.unshift(res.fiscalizador);
        renderizarTablaFiscalizadores();
        cerrarModalFisc();
        mostrarToast(`Fiscalizador "${res.fiscalizador.nombre}" registrado y activado`);
        return;
      }
      if (res?.requiresOtp && res.challengeId) {
        fiscOtpState = {
          challengeId: res.challengeId,
          nombre,
          email: res.email || email,
          maskedEmail: res.maskedEmail || email,
          expiresInSeconds: res.expiresInSeconds || 300,
          deliveryMode: res.deliveryMode
        };
        mostrarPasoFisc("otp");
        const subEl = document.getElementById("fisc-otp-subtitle");
        if (subEl) {
          subEl.textContent = `Ingresa el código de 6 dígitos enviado a ${fiscOtpState.maskedEmail} para activar a ${nombre}.`;
        }
        fiscOtpCtrl?.clear();
        mostrarAlertaCaja(otpErrBox, "");
        fiscOtpTimer.start(fiscOtpState.expiresInSeconds, () => {
          mostrarAlertaCaja(otpErrBox, "El código OTP expiró. Solicita un nuevo código.", "error");
        });
        inyectarIconosVectoriales();
        setTimeout(() => fiscOtpCtrl?.focusFirst(), 60);
        return;
      }

      if (res?.fiscalizador) {
        state.fiscalizadores.unshift(res.fiscalizador);
      } else {
        await cargarFiscalizadores();
      }
      renderizarTablaFiscalizadores();
      cerrarModalFisc();
      form.reset();
      mostrarToast(`Fiscalizador "${nombre}" registrado correctamente`);
    } catch (err) {
      mostrarAlertaCaja(errBox, err.message || "Error al iniciar registro de fiscalizador", "error");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `${ICONS.plus} <span>Registrar Fiscalizador</span>`;
      }
    }
  });

  // Paso 2: Verificar OTP y activar cuenta de fiscalizador
  formOtp?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!fiscOtpState?.challengeId) {
      mostrarAlertaCaja(otpErrBox, "La verificación OTP expiró. Regresa y vuelve a enviar.", "error");
      return;
    }

    const otp = fiscOtpCtrl?.getValue() || "";
    if (!/^\d{6}$/.test(otp)) {
      fiscOtpCtrl?.setState("error");
      mostrarAlertaCaja(otpErrBox, "Ingresa los 6 dígitos numéricos del código OTP.", "error");
      return;
    }

    const confirmBtn = document.getElementById("btn-fisc-otp-confirm");
    mostrarAlertaCaja(otpErrBox, "");
    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = `<span>Verificando OTP...</span>`;
    }

    let fiscOtpSuccess = false;
    try {
      const res = await api.confirmFiscalizadorOtp(fiscOtpState.challengeId, otp);
      fiscOtpSuccess = true;
      fiscOtpTimer.stop();
      fiscOtpCtrl?.setState("valid");
      mostrarAlertaCaja(otpErrBox, "Código OTP correcto. Fiscalizador activado.", "success");

      if (res?.fiscalizador) {
        state.fiscalizadores.unshift(res.fiscalizador);
      } else {
        await cargarFiscalizadores();
      }
      renderizarTablaFiscalizadores();
      const nombreCreado = res?.fiscalizador?.nombre || fiscOtpState.nombre;

      setTimeout(() => {
        form?.reset();
        cerrarModalFisc();
        if (confirmBtn) {
          confirmBtn.disabled = false;
          confirmBtn.innerHTML = `<span>Verificar y Activar Cuenta</span>`;
        }
        mostrarToast(`Fiscalizador "${nombreCreado}" verificado y activado`);
      }, 550);
    } catch (err) {
      fiscOtpCtrl?.setState("error");
      mostrarAlertaCaja(otpErrBox, err.message || "Código OTP incorrecto", "error");
    } finally {
      if (!fiscOtpSuccess && confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = `<span>Verificar y Activar Cuenta</span>`;
      }
    }
  });

  document.getElementById("btn-fisc-otp-back")?.addEventListener("click", () => {
    fiscOtpTimer.stop();
    fiscOtpCtrl?.clear();
    mostrarAlertaCaja(otpErrBox, "");
    mostrarPasoFisc("form");
  });

  document.getElementById("btn-fisc-otp-resend")?.addEventListener("click", async () => {
    if (!fiscOtpState?.challengeId) {
      mostrarPasoFisc("form");
      return;
    }
    const btnResend = document.getElementById("btn-fisc-otp-resend");
    if (btnResend) btnResend.disabled = true;
    try {
      const res = await api.resendOtp(fiscOtpState.challengeId);
      fiscOtpState = {
        ...fiscOtpState,
        challengeId: res.challengeId,
        maskedEmail: res.maskedEmail || fiscOtpState.maskedEmail,
        expiresInSeconds: res.expiresInSeconds || 300,
        deliveryMode: res.deliveryMode
      };
      fiscOtpCtrl?.clear();
      fiscOtpTimer.start(fiscOtpState.expiresInSeconds);
      mostrarAlertaCaja(otpErrBox, `Nuevo código enviado a ${fiscOtpState.maskedEmail}.`, "success");
      fiscOtpCtrl?.focusFirst();
    } catch (err) {
      mostrarAlertaCaja(otpErrBox, err.message || "No se pudo reenviar el código OTP", "error");
    } finally {
      if (btnResend) btnResend.disabled = false;
    }
  });
}

/**
 * =========================================================================
 * CENTRO DE NOTIFICACIONES POR ROL + STREAM SSE EN TIEMPO REAL
 * =========================================================================
 */

let notifEventSource = null;
let notifReconnectTimer = null;
let notifReconnectDelayMs = 4000;

function configurarNotificaciones() {
  const wrapper = document.getElementById("notif-wrapper");
  const btnBell = document.getElementById("btn-toggle-notifications");
  const dropdown = document.getElementById("notif-dropdown");
  const btnMarkAll = document.getElementById("btn-notif-mark-all");

  if (!wrapper || !btnBell || !dropdown) return;

  const toggleDropdown = (forceState = null) => {
    const isOpen = dropdown.style.display !== "none";
    const nextOpen = forceState !== null ? forceState : !isOpen;
    dropdown.style.display = nextOpen ? "block" : "none";
    btnBell.classList.toggle("is-open", nextOpen);
    if (nextOpen && state.user) {
      cargarNotificaciones();
    }
  };

  btnBell.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  document.addEventListener("click", (e) => {
    if (!wrapper.contains(e.target) && dropdown.style.display !== "none") {
      toggleDropdown(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && dropdown.style.display !== "none") {
      toggleDropdown(false);
    }
  });

  btnMarkAll?.addEventListener("click", async (e) => {
    e.stopPropagation();
    if (!state.user) return;
    try {
      const res = await api.markAllNotificationsRead();
      if (res && Array.isArray(res.notifications)) {
        state.notifications = res.notifications;
        state.unreadNotifications = Number(res.unreadCount || 0);
      } else {
        state.notifications = state.notifications.map(n => ({ ...n, leida: true }));
        state.unreadNotifications = 0;
      }
      renderizarNotificaciones();
    } catch (err) {
      console.warn("[ECOPIURA] Error marcando notificaciones leídas:", err.message);
      mostrarToast("No se pudieron actualizar las notificaciones");
    }
  });

  renderizarNotificaciones();
}

function iniciarNotificacionesEnTiempoReal() {
  if (!state.user) return;
  cargarNotificaciones();
  conectarStreamNotificaciones();
}

function detenerNotificacionesEnTiempoReal() {
  if (notifReconnectTimer) {
    clearTimeout(notifReconnectTimer);
    notifReconnectTimer = null;
  }
  if (notifEventSource) {
    try { notifEventSource.close(); } catch {}
    notifEventSource = null;
  }
  state.notifications = [];
  state.unreadNotifications = 0;
  const dropdown = document.getElementById("notif-dropdown");
  const btnBell = document.getElementById("btn-toggle-notifications");
  if (dropdown) dropdown.style.display = "none";
  if (btnBell) btnBell.classList.remove("is-open", "has-unread");
  renderizarNotificaciones();
}

async function cargarNotificaciones() {
  if (!state.user) return;
  try {
    const res = await api.getNotifications();
    if (res && Array.isArray(res.notifications)) {
      state.notifications = res.notifications;
      state.unreadNotifications = Number(res.unreadCount || 0);
      renderizarNotificaciones();
    }
  } catch (err) {
    console.warn("[ECOPIURA] Error cargando notificaciones:", err.message);
  }
}

async function recargarReportesSilencioso() {
  try {
    const dataReportes = await api.getReportes();
    if (dataReportes && Array.isArray(dataReportes.reportes)) {
      state.incidencias = dataReportes.reportes;
      renderizarTablaIncidencias();
      actualizarDashboardCompleto();
    }
  } catch {}
}

function conectarStreamNotificaciones() {
  if (!state.user || typeof EventSource === "undefined") return;

  if (notifReconnectTimer) {
    clearTimeout(notifReconnectTimer);
    notifReconnectTimer = null;
  }
  if (notifEventSource) {
    try { notifEventSource.close(); } catch {}
    notifEventSource = null;
  }

  const streamUrl = api.token
    ? `/api/notifications/stream?token=${encodeURIComponent(api.token)}`
    : "/api/notifications/stream";

  try {
    const es = new EventSource(streamUrl, { withCredentials: true });
    notifEventSource = es;

    es.onopen = () => {
      notifReconnectDelayMs = 4000;
    };

    es.addEventListener("notification", (event) => {
      try {
        const notif = JSON.parse(event.data);
        if (!notif || !notif.id) return;
        const yaExiste = state.notifications.some(n => n.id === notif.id);
        if (!yaExiste) {
          state.notifications.unshift(notif);
          if (state.notifications.length > 40) state.notifications.length = 40;
          if (!notif.leida) {
            state.unreadNotifications += 1;
          }
        }
        renderizarNotificaciones();

        const btnBell = document.getElementById("btn-toggle-notifications");
        if (btnBell) {
          btnBell.classList.remove("bell-pulse");
          void btnBell.offsetWidth;
          btnBell.classList.add("bell-pulse");
        }

        if (["NUEVO_REPORTE", "REPORTE_ESTADO", "ACTIVIDAD_FISCALIZADOR"].includes(notif.tipo)) {
          recargarReportesSilencioso();
        }
      } catch (parseErr) {
        console.warn("[ECOPIURA] Evento SSE inválido:", parseErr);
      }
    });

    es.onerror = () => {
      try { es.close(); } catch {}
      if (notifEventSource === es) {
        notifEventSource = null;
      }
      if (!state.user) return;
      const delay = notifReconnectDelayMs;
      notifReconnectDelayMs = Math.min(30000, notifReconnectDelayMs * 2);
      notifReconnectTimer = setTimeout(() => {
        if (state.user) conectarStreamNotificaciones();
      }, delay);
    };
  } catch (err) {
    console.warn("[ECOPIURA] No se pudo abrir stream SSE de notificaciones:", err.message);
  }
}

function formatearTiempoRelativo(isoFecha) {
  if (!isoFecha) return "Reciente";
  const ts = new Date(isoFecha).getTime();
  if (!Number.isFinite(ts)) return "Reciente";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Ahora";
  if (diffSec < 3600) return `Hace ${Math.floor(diffSec / 60)} min`;
  if (diffSec < 86400) return `Hace ${Math.floor(diffSec / 3600)} h`;
  return new Date(ts).toLocaleDateString("es-PE");
}

function obtenerDetalleVisualNotificacion(notif) {
  const tituloLower = String(notif.titulo || "").toLowerCase();
  const rol = state.user?.rol || "CIUDADANO";

  if (rol === "CIUDADANO") {
    if (notif.tipo === "REPORTE_ENTREGADO") {
      return { icon: ICONS.check, tone: "tone-green", badge: "Entregado", badgeClass: "tag-delivered" };
    }
    if (tituloLower.includes("aprobado")) {
      return { icon: ICONS.check, tone: "tone-green", badge: "Visto y aprobado", badgeClass: "tag-delivered" };
    }
    if (tituloLower.includes("atendido")) {
      return { icon: ICONS.check, tone: "tone-green", badge: "Atendido", badgeClass: "tag-delivered" };
    }
    if (tituloLower.includes("rechazado") || tituloLower.includes("revisado")) {
      return { icon: ICONS.info, tone: "tone-amber", badge: "Visto", badgeClass: "tag-seen" };
    }
    return { icon: ICONS.info, tone: "tone-blue", badge: "Visto", badgeClass: "tag-seen" };
  }

  if (rol === "FISCALIZADOR") {
    return {
      icon: ICONS.citizenReport,
      tone: notif.enTuZona ? "tone-amber" : "tone-blue",
      badge: "Nuevo reporte",
      badgeClass: "tag-seen"
    };
  }

  // ADMIN
  if (notif.tipo === "ACTIVIDAD_FISCALIZADOR") {
    return { icon: ICONS.shield, tone: "tone-green", badge: "Fiscalización", badgeClass: "tag-delivered" };
  }
  if (notif.tipo === "NUEVO_BOTADERO") {
    return { icon: ICONS.pin, tone: "tone-amber", badge: "Nuevo botadero", badgeClass: "tag-zone" };
  }
  return { icon: ICONS.bell, tone: "tone-red", badge: "Nuevo reporte", badgeClass: "tag-admin" };
}

function renderizarNotificaciones() {
  const badge = document.getElementById("notif-unread-badge");
  const btnBell = document.getElementById("btn-toggle-notifications");
  const scopePill = document.getElementById("notif-role-scope");
  const listEl = document.getElementById("notif-dropdown-list");
  const btnMarkAll = document.getElementById("btn-notif-mark-all");

  const unread = Math.max(0, Number(state.unreadNotifications || 0));
  if (badge) {
    badge.textContent = unread > 99 ? "99+" : String(unread);
    badge.style.display = unread > 0 ? "inline-flex" : "none";
  }
  if (btnBell) {
    btnBell.classList.toggle("has-unread", unread > 0);
  }
  if (btnMarkAll) {
    btnMarkAll.disabled = unread === 0;
  }

  const rol = state.user?.rol || "";
  if (scopePill) {
    scopePill.className = "notif-scope-pill";
    if (rol === "CIUDADANO") {
      scopePill.textContent = "Tus reportes";
      scopePill.classList.add("scope-CIUDADANO");
    } else if (rol === "FISCALIZADOR") {
      scopePill.textContent = "Nuevos reportes";
      scopePill.classList.add("scope-FISCALIZADOR");
    } else if (rol === "ADMIN") {
      scopePill.textContent = "Control global";
      scopePill.classList.add("scope-ADMIN");
    } else {
      scopePill.textContent = "";
    }
  }

  if (!listEl) return;

  if (!state.user || state.notifications.length === 0) {
    const emptyText = rol === "CIUDADANO"
      ? "Sin novedades aún. Aquí verás cuando tus reportes sean entregados o vistos."
      : rol === "FISCALIZADOR"
        ? "Sin reportes nuevos por ahora. Aquí llegarán los reportes ciudadanos."
        : "Sin notificaciones recientes de reportes o fiscalización.";
    listEl.innerHTML = `<div class="notif-empty-state">${emptyText}</div>`;
    return;
  }

  listEl.innerHTML = state.notifications.map(n => {
    const visual = obtenerDetalleVisualNotificacion(n);
    return `
      <div class="notif-item ${n.leida ? "" : "unread"}" data-notif-id="${esc(n.id)}" data-notif-tipo="${esc(n.tipo)}" data-notif-reporte="${esc(n.reporteId || "")}">
        <div class="notif-item-icon ${visual.tone}">${visual.icon}</div>
        <div class="notif-item-body">
          <div class="notif-item-top">
            <span class="notif-item-title">${esc(n.titulo)}</span>
            ${n.leida ? "" : '<span class="notif-unread-dot" title="No leída"></span>'}
          </div>
          <div class="notif-item-msg">${esc(n.mensaje)}</div>
          <div class="notif-item-meta">
            <span class="notif-item-tag ${visual.badgeClass}">${esc(visual.badge)}</span>
            ${n.distrito ? `<span class="notif-item-tag">${esc(n.distrito)}</span>` : ""}
            ${n.enTuZona ? `<span class="notif-item-tag tag-zone">En tu zona</span>` : ""}
            ${rol === "ADMIN" && n.actorNombre ? `<span class="notif-item-tag">${esc(n.actorNombre)}</span>` : ""}
            <span class="notif-item-time">${esc(formatearTiempoRelativo(n.fecha))}</span>
          </div>
        </div>
      </div>
    `;
  }).join("");

  listEl.querySelectorAll(".notif-item").forEach(item => {
    item.addEventListener("click", async () => {
      const id = item.getAttribute("data-notif-id");
      const tipo = item.getAttribute("data-notif-tipo");
      const reporteId = item.getAttribute("data-notif-reporte");

      const notifObj = state.notifications.find(n => n.id === id);
      if (notifObj && !notifObj.leida) {
        notifObj.leida = true;
        state.unreadNotifications = Math.max(0, state.unreadNotifications - 1);
        renderizarNotificaciones();
        try {
          await api.markNotificationRead(id);
        } catch (err) {
          console.warn("[ECOPIURA] Error al marcar notificación leída:", err.message);
        }
      }

      const dropdown = document.getElementById("notif-dropdown");
      const btnBellEl = document.getElementById("btn-toggle-notifications");
      if (dropdown) dropdown.style.display = "none";
      if (btnBellEl) btnBellEl.classList.remove("is-open");

      if (reporteId) {
        activarTab("tab-reports");
      } else if (tipo === "NUEVO_BOTADERO") {
        activarTab("tab-explorer");
      }
    });
  });
}

async function cargarFiscalizadores() {
  if (!esAdmin()) return;
  try {
    const res = await api.getFiscalizadores();
    if (res && Array.isArray(res.fiscalizadores)) {
      state.fiscalizadores = res.fiscalizadores;
      renderizarTablaFiscalizadores();
    }
  } catch (err) {
    console.warn("[ECOPIURA] Error cargando fiscalizadores:", err.message);
  }
}

function renderizarTablaFiscalizadores() {
  const tbody = document.getElementById("fiscalizadores-table-body");
  if (!tbody) return;

  const totalEl = document.getElementById("fiscal-kpi-total");
  const activosEl = document.getElementById("fiscal-kpi-activos");
  const suspendidosEl = document.getElementById("fiscal-kpi-suspendidos");

  const total = state.fiscalizadores.length;
  const activos = state.fiscalizadores.filter(f => f.estado !== "Suspendido").length;
  const suspendidos = total - activos;

  if (totalEl) totalEl.textContent = total;
  if (activosEl) activosEl.textContent = activos;
  if (suspendidosEl) suspendidosEl.textContent = suspendidos;

  if (total === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 28px 16px; color: var(--text-tertiary); font-size: 0.84rem;">
          No hay fiscalizadores registrados. Usa "+ Registrar Fiscalizador" para crear una cuenta institucional.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = state.fiscalizadores.map(f => {
    const estaActivo = f.estado !== "Suspendido";
    const badgeClass = estaActivo ? "status-activo" : "status-suspendido";
    const switchClass = estaActivo ? "is-active" : "is-suspended";
    const siguienteEstado = estaActivo ? "Suspendido" : "Activo";
    const reportesVal = Number(f.reportesValidados || 0);
    const botaderosAgr = Number(f.botaderosAgregados || 0);
    const esp = f.especialidad ? String(f.especialidad).trim() : "";
    const nombreConGrado = esp && !String(f.nombre || "").toLowerCase().startsWith(esp.toLowerCase())
      ? `${esp} ${f.nombre}`
      : f.nombre;
    const espBadge = esp
      ? `<span style="display: inline-block; margin-left: 6px; padding: 1px 7px; border-radius: 999px; font-size: 0.68rem; font-weight: 700; background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE;">${esc(esp)}</span>`
      : "";

    return `
      <tr>
        <td>
          <div style="font-weight: 800; color: var(--text-primary);">${esc(nombreConGrado)}${espBadge}</div>
          <div style="font-size: 0.76rem; color: var(--text-tertiary);">${esc(f.email)}</div>
        </td>
        <td>
          <span style="font-weight: 600; color: var(--text-secondary);">${esc(f.zonaAsignada || "Piura - Piura")}</span>
        </td>
        <td>
          <div style="font-size: 0.80rem; font-weight: 700; color: var(--text-primary);">
            ${reportesVal} ${reportesVal === 1 ? "reporte validado" : "reportes validados"} &middot; ${botaderosAgr} ${botaderosAgr === 1 ? "botadero agregado" : "botaderos agregados"}
          </div>
        </td>
        <td>
          <span class="report-status-badge ${badgeClass}">${esc(f.estado || "Activo")}</span>
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <button type="button" class="fiscal-switch-btn ${switchClass}" data-fiscal-id="${esc(f.id)}" data-next-estado="${siguienteEstado}" title="Cambiar estado entre Activo y Suspendido">
              <span class="fiscal-switch-track"><span class="fiscal-switch-thumb"></span></span>
              <span>${estaActivo ? "Activo" : "Suspendido"}</span>
            </button>
            <button type="button" class="btn-table-action btn-table-action-delete btn-delete-fiscalizador" data-fiscal-id="${esc(f.id)}" data-fiscal-email="${esc(f.email)}" data-fiscal-nombre="${esc(nombreConGrado)}" title="Eliminar fiscalizador">
              Eliminar
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll(".fiscal-switch-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-fiscal-id");
      const nuevoEstado = btn.getAttribute("data-next-estado");
      try {
        const res = await api.updateFiscalizadorEstado(id, nuevoEstado);
        if (res?.fiscalizador) {
          const idx = state.fiscalizadores.findIndex(f => f.id === id);
          if (idx !== -1) state.fiscalizadores[idx] = res.fiscalizador;
        }
        renderizarTablaFiscalizadores();
        mostrarToast(`Estado del fiscalizador actualizado a "${nuevoEstado}"`);
      } catch (err) {
        mostrarToast(err.message || "Error al cambiar estado del fiscalizador");
      }
    });
  });

  tbody.querySelectorAll(".btn-delete-fiscalizador").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-fiscal-id");
      const nombre = btn.getAttribute("data-fiscal-nombre") || "este fiscalizador";
      const email = btn.getAttribute("data-fiscal-email") || "";
      if (!confirm(`¿Eliminar al fiscalizador "${nombre}"${email ? ` (${email})` : ""}? Esta acción quedará registrada en la bitácora de auditoría.`)) {
        return;
      }
      btn.disabled = true;
      try {
        await api.deleteFiscalizador(id);
        state.fiscalizadores = state.fiscalizadores.filter(f => f.id !== id);
        renderizarTablaFiscalizadores();
        mostrarToast(`Fiscalizador "${nombre}" eliminado correctamente`);
      } catch (err) {
        btn.disabled = false;
        mostrarToast(err.message || "Error al eliminar fiscalizador");
      }
    });
  });
}
