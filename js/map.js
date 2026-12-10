/**
 * ECOPIURA - Visor Cartográfico Geoespacial (Leaflet.js)
 * Importación local de Leaflet, capas de mapa robustas (Normal + Satélite),
 * marcadores vectoriales SVG de alta definición y trazado de rutas.
 */

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ICONS } from "../assets/vectors.js";
import { esc } from "./seguridad.js";

let mapInstance = null;
let capaNormal = null;
let capaSatelite = null;
let capaMarcadoresAreas = null;
let capaMarcadoresRuta = null;
let capaRutaPolilinea = null;
let mapaRutasInstance = null;
let capaRutaPolilineaRutas = null;
let capaMarcadoresRutaRutas = null;
let mapaPickerInstance = null;
let marcadorReporteArrastrable = null;
let marcadorOrigenExplorador = null;
let marcadorDestinoExplorador = null;
let listenerClicMapaExplorador = null;

// Centro de la Región Piura, Perú
const CENTRO_PIURA = [-5.1945, -80.6328];
const ZOOM_DEFECTO = 10;

/**
 * Proveedores de Mapas Ultra Confiables
 */
function crearCapasBase() {
  // 1. Capa Normal: OpenStreetMap estándar con subdominios a, b, c (100% disponible)
  capaNormal = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  });

  // 2. Capa Satélite: Esri World Imagery (imágenes satelitales globales de alta resolución)
  capaSatelite = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 18,
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP'
  });
}

/**
 * Inicializa el mapa principal del explorador
 */
export function inicializarMapa(contenedorId = "mapa-contenedor", onAreaSeleccionada) {
  const container = document.getElementById(contenedorId);
  if (!container) return null;

  if (mapInstance) {
    try {
      mapInstance.remove();
    } catch (e) {
      console.warn("Limpiando mapa previo:", e);
    }
    mapInstance = null;
  }

  crearCapasBase();

  mapInstance = L.map(contenedorId, {
    center: CENTRO_PIURA,
    zoom: ZOOM_DEFECTO,
    layers: [capaNormal],
    zoomControl: false
  });

  L.control.zoom({ position: "bottomright" }).addTo(mapInstance);

  capaMarcadoresAreas = L.featureGroup().addTo(mapInstance);
  capaMarcadoresRuta = L.featureGroup().addTo(mapInstance);
  capaRutaPolilinea = L.featureGroup().addTo(mapInstance);

  // InvalidateSize múltiple para garantizar renderizado inmediato del lienzo
  refrescarTamanoMapa(mapInstance);

  window.addEventListener("resize", () => {
    if (mapInstance) mapInstance.invalidateSize();
  });

  return mapInstance;
}

/**
 * Fuerza a Leaflet a recalcular sus dimensiones después de cambios de DOM/CSS
 */
export function refrescarTamanoMapa(instancia = mapInstance) {
  if (!instancia) return;
  instancia.invalidateSize();
  setTimeout(() => instancia.invalidateSize(), 100);
  setTimeout(() => instancia.invalidateSize(), 300);
  setTimeout(() => instancia.invalidateSize(), 600);
}

/**
 * Conmutador entre Vista Normal y Vista Satélite
 */
export function cambiarCapaBase(tipo) {
  if (!mapInstance) return;

  if (tipo === "satelite") {
    if (mapInstance.hasLayer(capaNormal)) mapInstance.removeLayer(capaNormal);
    if (!mapInstance.hasLayer(capaSatelite)) mapInstance.addLayer(capaSatelite);
  } else {
    if (mapInstance.hasLayer(capaSatelite)) mapInstance.removeLayer(capaSatelite);
    if (!mapInstance.hasLayer(capaNormal)) mapInstance.addLayer(capaNormal);
  }
}

/**
 * Genera el icono vectorial SVG para los marcadores
 */
function crearIconoVectorial(color, etiqueta, esActivo = false) {
  const tamaño = esActivo ? 42 : 34;
  const svgHtml = `
    <div class="vector-marker ${esActivo ? 'is-active' : ''}" style="width: ${tamaño}px; height: ${tamaño}px;">
      <svg viewBox="0 0 36 36" width="${tamaño}" height="${tamaño}" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="18" cy="18" r="16" fill="${color}" fill-opacity="0.25"/>
        <circle cx="18" cy="18" r="11" fill="${color}" stroke="#FFFFFF" stroke-width="2.5"/>
        <circle cx="18" cy="18" r="4.5" fill="#FFFFFF"/>
      </svg>
      ${esActivo ? `<span class="marker-pulse" style="border-color: ${color};"></span>` : ''}
    </div>
  `;

  return L.divIcon({
    html: svgHtml,
    className: "custom-div-icon",
    iconSize: [tamaño, tamaño],
    iconAnchor: [tamaño / 2, tamaño / 2],
    popupAnchor: [0, -tamaño / 2]
  });
}

/**
 * Carga los marcadores interactivos en el mapa
 */
export function renderizarMarcadoresAreas(areas, onSeleccionarArea) {
  if (!capaMarcadoresAreas) return;
  capaMarcadoresAreas.clearLayers();

  areas.forEach(area => {
    const color = area.hexColor || "#EF4444";
    const icono = crearIconoVectorial(color, area.prioridadCalculada);
    
    const marker = L.marker([area.coordenadas.lat, area.coordenadas.lng], {
      icon: icono,
      title: area.nombre
    });

    const esAlta = area.prioridadCalculada === 'ALTO';
    const esMedia = area.prioridadCalculada === 'MEDIO';
    const badgeBg = esAlta ? '#FEE2E2' : (esMedia ? '#FEF3C7' : '#DCFCE7');
    const badgeColor = esAlta ? '#991B1B' : (esMedia ? '#92400E' : '#166534');
    const badgeBorder = esAlta ? '#FCA5A5' : (esMedia ? '#FCD34D' : '#86EFAC');
    const dotColor = esAlta ? '#EF4444' : (esMedia ? '#F59E0B' : '#10B981');
    const nivelLabel = esAlta ? 'Alta' : (esMedia ? 'Media' : 'Baja');

    const popupHtml = `
      <div class="map-popup-card" style="padding: 14px 16px; font-family: inherit;">
        <div style="display: inline-flex; align-items: center; gap: 6px; background: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; padding: 3px 10px; border-radius: 20px; font-size: 0.76rem; font-weight: 800; width: fit-content;">
          <span style="width: 7px; height: 7px; border-radius: 50%; background: ${dotColor}; display: inline-block;"></span>
          <span>Criticidad ${nivelLabel}</span>
        </div>
        <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-primary); line-height: 1.3; margin: 4px 0 2px 0;">${esc(area.nombre)}</h4>
        <div style="font-size: 0.80rem; color: var(--text-tertiary); margin-bottom: 4px;">
          <span>${esc(area.distrito)}, ${esc(area.provincia)}</span> &middot; 
          <span style="font-weight: 600; color: var(--text-secondary);">${esc(area.categoria)}</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); background: var(--bg-subtle); border: 1px solid var(--border-medium); border-radius: 8px; padding: 8px 6px; text-align: center; gap: 4px; margin: 4px 0 8px 0;">
          <div><strong style="font-size: 0.92rem; font-weight: 800; color: var(--text-primary); display: block;">${area.extensionHa} ha</strong><small style="font-size: 0.65rem; color: var(--text-tertiary); font-weight: 700; text-transform: uppercase;">Extensión</small></div>
          <div><strong style="font-size: 0.92rem; font-weight: 800; color: var(--text-primary); display: block;">${area.toneladasDiarias} t/d</strong><small style="font-size: 0.65rem; color: var(--text-tertiary); font-weight: 700; text-transform: uppercase;">Residuos</small></div>
          <div><strong style="font-size: 0.92rem; font-weight: 800; color: var(--text-primary); display: block;">${area.distanciaEcosistemaKm} km</strong><small style="font-size: 0.65rem; color: var(--text-tertiary); font-weight: 700; text-transform: uppercase;">Ecosistema</small></div>
        </div>
        <div style="display: flex; gap: 8px; margin-top: 4px;">
          <button type="button" class="popup-btn-action" data-popup-id="${area.id}" onclick="event.stopPropagation(); window.abrirFichaAreaGlobal(${area.id})" style="flex: 1.2; background: #2563EB; color: #FFFFFF; border: none; border-radius: 8px; font-size: 0.82rem; font-weight: 800; cursor: pointer; padding: 9px 12px; display: flex; align-items: center; justify-content: center; gap: 5px; box-shadow: 0 2px 4px rgba(37, 99, 235, 0.25);">
            <span>Ver Ficha</span>
          </button>
          <button type="button" class="popup-btn-route" data-route-id="${area.id}" style="flex: 1; background: #059669; color: #FFFFFF; border: none; border-radius: 8px; font-size: 0.82rem; font-weight: 800; cursor: pointer; padding: 9px 12px; display: flex; align-items: center; justify-content: center; gap: 5px; box-shadow: 0 2px 4px rgba(5, 150, 105, 0.25);">
            <span>${ICONS.car} Ruta</span>
          </button>
        </div>
      </div>
    `;

    marker.bindPopup(popupHtml, {
      className: "custom-leaflet-popup",
      maxWidth: 290,
      closeButton: false
    });

    marker.on("click", () => {
      if (onSeleccionarArea) {
        onSeleccionarArea(area);
      }
    });

    capaMarcadoresAreas.addLayer(marker);
  });
}

/**
 * Centra el mapa suavemente en un punto geográfico
 */
export function enfocarPunto(lat, lng, zoom = 14) {
  if (!mapInstance) return;
  mapInstance.flyTo([lat, lng], zoom, {
    duration: 1.1,
    easeLinearity: 0.25
  });
}

/**
 * Trazar ruta directa en el mapa principal del explorador
 */
export function trazarRutaEnMapaPrincipal(resultadoRuta, onOrigenMovido = null) {
  if (!mapInstance || !capaRutaPolilinea || !capaMarcadoresRuta) return;

  capaRutaPolilinea.clearLayers();
  capaMarcadoresRuta.clearLayers();

  if (!resultadoRuta || !resultadoRuta.coordenadasRuta || resultadoRuta.coordenadasRuta.length === 0) return;

  // 1. Línea vial de carretera con casing suave
  const casing = L.polyline(resultadoRuta.coordenadasRuta, {
    color: "#064E3B",
    weight: 7,
    opacity: 0.35,
    lineJoin: "round",
    lineCap: "round"
  });
  capaRutaPolilinea.addLayer(casing);

  const linea = L.polyline(resultadoRuta.coordenadasRuta, {
    color: "#059669",
    weight: 4.5,
    opacity: 0.95,
    lineJoin: "round",
    lineCap: "round"
  });
  capaRutaPolilinea.addLayer(linea);

  // 2. Marcador de Origen (Arrastrable para que el usuario mueva el punto si quiere)
  const iconoOrigen = L.divIcon({
    html: `
      <div style="width: 36px; height: 36px; border-radius: 50%; background: #059669; border: 2.5px solid #FFFFFF; box-shadow: 0 4px 12px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center; cursor: grab;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
      </div>
    `,
    className: "custom-origin-icon",
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });

  marcadorOrigenExplorador = L.marker([resultadoRuta.origen.lat, resultadoRuta.origen.lng], {
    icon: iconoOrigen,
    draggable: true,
    title: "Punto de Partida (Arrastra para mover)"
  }).bindPopup(`<strong>Partida:</strong><br>${esc(resultadoRuta.origen.nombre || 'Punto personalizado')}`);

  marcadorOrigenExplorador.on("dragend", (e) => {
    const latlng = e.target.getLatLng();
    if (onOrigenMovido) onOrigenMovido(latlng.lat, latlng.lng);
  });

  capaMarcadoresRuta.addLayer(marcadorOrigenExplorador);

  // 3. Ajustar vista para encuadrar toda la ruta
  try {
    const bounds = linea.getBounds();
    if (bounds && bounds.isValid()) {
      mapInstance.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
    }
  } catch (err) {
    console.warn("No se pudo ajustar bounds de la ruta:", err);
  }
}

/**
 * Limpia cualquier trazado de ruta en el mapa principal
 */
export function limpiarRutaEnMapaPrincipal() {
  if (capaRutaPolilinea) capaRutaPolilinea.clearLayers();
  if (capaMarcadoresRuta) capaMarcadoresRuta.clearLayers();
  marcadorOrigenExplorador = null;
  desactivarSeleccionPuntoMapa();
}

/**
 * Activa el modo de clic en el mapa para colocar el punto de partida
 */
export function activarSeleccionPuntoMapa(onPuntoSeleccionado) {
  if (!mapInstance) return;
  desactivarSeleccionPuntoMapa();

  mapInstance.getContainer().style.cursor = "crosshair";

  listenerClicMapaExplorador = function (e) {
    if (onPuntoSeleccionado) {
      onPuntoSeleccionado(e.latlng.lat, e.latlng.lng);
    }
  };

  mapInstance.on("click", listenerClicMapaExplorador);
}

/**
 * Desactiva el modo de clic en el mapa
 */
export function desactivarSeleccionPuntoMapa() {
  if (mapInstance) {
    mapInstance.getContainer().style.cursor = "";
    if (listenerClicMapaExplorador) {
      mapInstance.off("click", listenerClicMapaExplorador);
      listenerClicMapaExplorador = null;
    }
  }
}

/**
 * Inicializa el mapa para el módulo de Rutas de Intervención
 */
export function inicializarMapaRutas(contenedorId = "mapa-rutas-contenedor") {
  const container = document.getElementById(contenedorId);
  if (!container) return null;

  if (mapaRutasInstance) {
    try {
      mapaRutasInstance.remove();
    } catch (e) {
      console.warn("Limpiando mapa de rutas:", e);
    }
    mapaRutasInstance = null;
  }

  const capaRutasNormal = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap'
  });

  mapaRutasInstance = L.map(contenedorId, {
    center: CENTRO_PIURA,
    zoom: 10,
    layers: [capaRutasNormal],
    zoomControl: true
  });

  capaMarcadoresRutaRutas = L.featureGroup().addTo(mapaRutasInstance);
  capaRutaPolilineaRutas = L.featureGroup().addTo(mapaRutasInstance);

  refrescarTamanoMapa(mapaRutasInstance);
  return mapaRutasInstance;
}

/**
 * Dibuja la ruta óptima simulada en el mapa de rutas
 */
export function dibujarRutaOptima(resultadoRuta, mapTarget = mapaRutasInstance) {
  if (!mapTarget || !capaRutaPolilineaRutas || !capaMarcadoresRutaRutas) return;

  capaRutaPolilineaRutas.clearLayers();
  capaMarcadoresRutaRutas.clearLayers();

  if (!resultadoRuta) return;

  // 1. Trazado vial que sigue exactamente las carreteras y curvas de Piura (OSRM)
  const casingPolilinea = L.polyline(resultadoRuta.coordenadasRuta, {
    color: "#1E40AF",
    weight: 7,
    opacity: 0.35,
    lineJoin: "round",
    lineCap: "round"
  });
  capaRutaPolilineaRutas.addLayer(casingPolilinea);

  const polilinea = L.polyline(resultadoRuta.coordenadasRuta, {
    color: "#2563EB",
    weight: 4.5,
    opacity: 0.95,
    lineJoin: "round",
    lineCap: "round"
  });
  capaRutaPolilineaRutas.addLayer(polilinea);

  // 2. Marcador del origen
  const iconoOrigen = L.divIcon({
    html: `
      <div class="route-origin-pin">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
      </div>
    `,
    className: "custom-route-icon",
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });

  const markerOrigen = L.marker([resultadoRuta.origen.lat, resultadoRuta.origen.lng], {
    icon: iconoOrigen,
    title: `Partida: ${resultadoRuta.origen.nombre}`
  }).bindPopup(`<strong>Base de Operaciones:</strong><br>${esc(resultadoRuta.origen.nombre)}`);
  capaMarcadoresRutaRutas.addLayer(markerOrigen);

  // 3. Marcadores de paradas ordenadas
  resultadoRuta.paradas.forEach(p => {
    const iconoParada = L.divIcon({
      html: `
        <div class="route-stop-pin">
          <span>${p.orden}</span>
        </div>
      `,
      className: "custom-stop-icon",
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    const markerParada = L.marker([p.coordenadas.lat, p.coordenadas.lng], {
      icon: iconoParada,
      title: `Parada ${p.orden}: ${p.nombre}`
    }).bindPopup(`
      <strong>Parada #${p.orden}:</strong> ${esc(p.nombre)}<br>
      <em>Distrito: ${esc(p.distrito)} | Tramo: +${p.distanciaTramoKm} km</em>
    `);

    capaMarcadoresRutaRutas.addLayer(markerParada);
  });

  mapTarget.fitBounds(polilinea.getBounds(), { padding: [50, 50] });
}

/**
 * Inicializa el selector de mapa para capturar coordenadas del reporte ciudadano
 */
export function inicializarSelectorCoordenadas(mapaReporteId, onCoordenadaCambiada) {
  const container = document.getElementById(mapaReporteId);
  if (!container) return null;

  if (mapaPickerInstance) {
    try {
      mapaPickerInstance.remove();
    } catch (e) {
      console.warn("Limpiando picker:", e);
    }
    mapaPickerInstance = null;
  }

  mapaPickerInstance = L.map(mapaReporteId, {
    center: CENTRO_PIURA,
    zoom: 12,
    zoomControl: true
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18
  }).addTo(mapaPickerInstance);

  const iconoPicker = L.divIcon({
    html: `
      <div class="pin-draggable-pulse">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="#EF4444" stroke="#FFFFFF" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="#FFFFFF"/></svg>
      </div>
    `,
    className: "custom-picker-icon",
    iconSize: [34, 34],
    iconAnchor: [17, 34]
  });

  marcadorReporteArrastrable = L.marker(CENTRO_PIURA, {
    draggable: true,
    icon: iconoPicker
  }).addTo(mapaPickerInstance);

  marcadorReporteArrastrable.on("dragend", function (e) {
    const latlng = e.target.getLatLng();
    if (onCoordenadaCambiada) onCoordenadaCambiada(latlng.lat, latlng.lng);
  });

  mapaPickerInstance.on("click", function (e) {
    marcadorReporteArrastrable.setLatLng(e.latlng);
    if (onCoordenadaCambiada) onCoordenadaCambiada(e.latlng.lat, e.latlng.lng);
  });

  refrescarTamanoMapa(mapaPickerInstance);
  return mapaPickerInstance;
}

/**
 * Fuerza el refresco completo de teselas y tamaño del selector de reporte
 */
export function refrescarMapaSelector() {
  if (mapaPickerInstance) {
    refrescarTamanoMapa(mapaPickerInstance);
    if (marcadorReporteArrastrable) {
      const pos = marcadorReporteArrastrable.getLatLng();
      mapaPickerInstance.setView(pos, 13);
    }
  }
}

let mapaDashboardInstance = null;
let capaSateliteDashboard = null;
let capaNormalDashboard = null;
let capaMarcadoresDashboard = null;
let capaLimitesDashboard = null;

/**
 * Inicializa el mapa satelital del nuevo Dashboard Resumen
 */
export function inicializarMapaDashboard(contenedorId = "mapa-dashboard-resumen", areas = []) {
  const container = document.getElementById(contenedorId);
  if (!container) return null;

  if (mapaDashboardInstance) {
    try {
      mapaDashboardInstance.remove();
    } catch (e) {
      console.warn("Limpiando mapa dashboard:", e);
    }
    mapaDashboardInstance = null;
  }

  // Capas de satélite y calles
  capaSateliteDashboard = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 18,
    attribution: 'Tiles &copy; Esri'
  });

  capaNormalDashboard = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap'
  });

  mapaDashboardInstance = L.map(contenedorId, {
    center: [-5.08, -80.60],
    zoom: 8.5,
    layers: [capaSateliteDashboard],
    zoomControl: false
  });

  L.control.zoom({ position: "topleft" }).addTo(mapaDashboardInstance);

  capaMarcadoresDashboard = L.featureGroup().addTo(mapaDashboardInstance);

  renderizarMarcadoresDashboard(areas);

  refrescarTamanoMapa(mapaDashboardInstance);
  return mapaDashboardInstance;
}

/**
 * Renderiza o actualiza los marcadores con halos en el mini-mapa del Dashboard
 */
export function renderizarMarcadoresDashboard(areas = []) {
  if (!mapaDashboardInstance || !capaMarcadoresDashboard) return;
  capaMarcadoresDashboard.clearLayers();

  areas.forEach(area => {
    let color = "#EF4444"; // Prioridad Alta
    if (area.prioridadCalculada === "MEDIO") color = "#F59E0B";
    if (area.prioridadCalculada === "BAJO") color = "#10B981";

    const haloIcon = L.divIcon({
      html: `
        <div style="position: relative; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 26px; height: 26px; border-radius: 50%; background: ${color}; opacity: 0.35; filter: blur(2px);"></div>
          <div style="position: absolute; width: 14px; height: 14px; border-radius: 50%; background: ${color}; border: 2px solid #FFFFFF; box-shadow: 0 2px 6px rgba(0,0,0,0.5);"></div>
        </div>
      `,
      className: "custom-dash-marker",
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    const marker = L.marker([area.coordenadas.lat, area.coordenadas.lng], {
      icon: haloIcon,
      title: area.nombre
    }).bindPopup(`
      <strong>${esc(area.nombre)}</strong><br>
      <small>${esc(area.distrito)} · ${area.extensionHa} ha · Prioridad ${area.prioridadCalculada}</small>
    `);

    capaMarcadoresDashboard.addLayer(marker);
  });

  if (areas.length > 0 && areas.length < 20) {
    const bounds = capaMarcadoresDashboard.getBounds();
    if (bounds.isValid()) {
      mapaDashboardInstance.fitBounds(bounds, { padding: [25, 25], maxZoom: 12 });
    }
  } else if (areas.length >= 20) {
    mapaDashboardInstance.setView([-5.08, -80.60], 8.5);
  }
}

export function refrescarMapaDashboard() {
  if (mapaDashboardInstance) {
    refrescarTamanoMapa(mapaDashboardInstance);
  }
}

export function alternarCapaDashboard(tipo, activo) {
  if (!mapaDashboardInstance) return;

  if (tipo === "areas") {
    if (activo) mapaDashboardInstance.addLayer(capaMarcadoresDashboard);
    else mapaDashboardInstance.removeLayer(capaMarcadoresDashboard);
  } else if (tipo === "satelite") {
    if (activo) {
      if (mapaDashboardInstance.hasLayer(capaNormalDashboard)) mapaDashboardInstance.removeLayer(capaNormalDashboard);
      if (!mapaDashboardInstance.hasLayer(capaSateliteDashboard)) mapaDashboardInstance.addLayer(capaSateliteDashboard);
    } else {
      if (mapaDashboardInstance.hasLayer(capaSateliteDashboard)) mapaDashboardInstance.removeLayer(capaSateliteDashboard);
      if (!mapaDashboardInstance.hasLayer(capaNormalDashboard)) mapaDashboardInstance.addLayer(capaNormalDashboard);
    }
  }
}

let mapaAhpInstance = null;
let capaMarcadoresAhp = null;

/**
 * Inicializa el Radar Satelital Táctico para la vista de priorización AHP
 */
export function inicializarMapaAhpTactico(contenedorId = "mapa-ahp-tactico", areas = [], onMarkerClick = null) {
  const container = document.getElementById(contenedorId);
  if (!container) return null;

  if (mapaAhpInstance) {
    try {
      mapaAhpInstance.remove();
    } catch (e) {
      console.warn("Limpiando mapa AHP táctico:", e);
    }
    mapaAhpInstance = null;
  }

  const capaSatelite = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 18,
    attribution: 'Tiles &copy; Esri'
  });

  mapaAhpInstance = L.map(contenedorId, {
    center: [-5.08, -80.60],
    zoom: 8.5,
    layers: [capaSatelite],
    zoomControl: false
  });

  L.control.zoom({ position: "topleft" }).addTo(mapaAhpInstance);

  capaMarcadoresAhp = L.featureGroup().addTo(mapaAhpInstance);
  renderizarMarcadoresAhpTactico(areas, onMarkerClick);

  refrescarTamanoMapa(mapaAhpInstance);
  return mapaAhpInstance;
}

/**
 * Dibuja o actualiza los marcadores con halo pulsante en el radar táctico AHP
 */
export function renderizarMarcadoresAhpTactico(areas = [], onMarkerClick = null) {
  if (!mapaAhpInstance || !capaMarcadoresAhp) return;
  capaMarcadoresAhp.clearLayers();

  areas.forEach(area => {
    let color = "#10B981";
    let isHigh = area.prioridadCalculada === "ALTO";
    let pulseHtml = "";

    if (isHigh) {
      color = "#EF4444";
      pulseHtml = `<div class="pulse-ring-high"></div>`;
    } else if (area.prioridadCalculada === "MEDIO") {
      color = "#F59E0B";
    }

    const haloIcon = L.divIcon({
      html: `
        <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
          ${pulseHtml}
          <div style="position: absolute; width: 30px; height: 30px; border-radius: 50%; background: ${color}; opacity: 0.35; filter: blur(2px);"></div>
          <div style="position: absolute; width: 16px; height: 16px; border-radius: 50%; background: ${color}; border: 2.5px solid #FFFFFF; box-shadow: 0 2px 8px rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center;"></div>
        </div>
      `,
      className: "tactical-ahp-marker",
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    const marker = L.marker([area.coordenadas.lat, area.coordenadas.lng], {
      icon: haloIcon,
      title: area.nombre
    }).bindPopup(`
      <div style="font-family: inherit; font-size: 12px; line-height: 1.4; padding: 2px;">
        <strong style="color: #0F172A; font-size: 13px; display: block; margin-bottom: 2px;">${esc(area.nombre)}</strong>
        <div style="color: ${color}; font-weight: 700; margin-bottom: 4px;">
          Criticidad: ${area.prioridadCalculada === 'ALTO' ? 'Alta' : area.prioridadCalculada === 'MEDIO' ? 'Media' : 'Baja'}
        </div>
        <div style="font-size: 11px; color: #64748B;">
          ${esc(area.distrito)} · ${area.extensionHa} ha · ${area.toneladasDiarias} t/d
        </div>
      </div>
    `);

    marker.on("click", () => {
      if (onMarkerClick) onMarkerClick(area);
    });

    capaMarcadoresAhp.addLayer(marker);
  });
}

export function refrescarMapaAhpTactico() {
  if (mapaAhpInstance) {
    refrescarTamanoMapa(mapaAhpInstance);
  }
}

export function enfocarPuntoMapaAhp(lat, lng, zoom = 14) {
  if (mapaAhpInstance) {
    mapaAhpInstance.setView([lat, lng], zoom, { animate: true });
  }
}

let capaAfectacionReubicacion = null;
let capaAfectacionReubicacionActiva = false;

/**
 * Conmuta la capa de radios de impacto sanitario (1 km / 3 km) y zonas candidatas para reubicación según MINAM
 */
export function conmutarCapaAfectacionYReubicacion(mapa = mapInstance, areas = [], zonasReubicacion = []) {
  const map = mapa || mapInstance;
  if (!map) return false;

  if (!capaAfectacionReubicacion) {
    capaAfectacionReubicacion = L.featureGroup();
  }

  if (capaAfectacionReubicacionActiva) {
    if (map.hasLayer(capaAfectacionReubicacion)) {
      map.removeLayer(capaAfectacionReubicacion);
    }
    capaAfectacionReubicacionActiva = false;
    return false;
  } else {
    capaAfectacionReubicacion.clearLayers();

    // 1. Radios sanitarios de cada botadero
    areas.forEach(area => {
      if (!area.coordenadas || typeof area.coordenadas.lat !== "number" || typeof area.coordenadas.lng !== "number") return;

      // Radio de 500 m: Perímetro de Afectación Crítica Directa a Población
      const circulo500m = L.circle([area.coordenadas.lat, area.coordenadas.lng], {
        radius: 500,
        color: "#EF4444",
        weight: 1.5,
        fillColor: "#EF4444",
        fillOpacity: 0.14,
        dashArray: "4, 4"
      });
      circulo500m.bindTooltip(`
        <strong>${esc(area.nombre)}</strong><br>
        <span style="color: #DC2626; font-weight: 700;">Radio Crítico Inmediato (500 m):</span> Foco directo de afectación a viviendas y caseríos.<br>
        <small style="color: #475569;">Población: ${esc(area.poblacionCercana || 'Caseríos adyacentes')} (${esc(area.habitantesRadioImpacto || '')})</small>
      `, { sticky: true });
      capaAfectacionReubicacion.addLayer(circulo500m);

      // Radio de 1,000 m (1 km): Franja Sanitaria de Exclusión y Amortiguamiento MINAM (D.L. 1278)
      const circulo1km = L.circle([area.coordenadas.lat, area.coordenadas.lng], {
        radius: 1000,
        color: "#F59E0B",
        weight: 1.2,
        fillColor: "#F59E0B",
        fillOpacity: 0.05,
        dashArray: "6, 6"
      });
      circulo1km.bindTooltip(`
        <strong>${esc(area.nombre)}</strong><br>
        <span style="color: #D97706; font-weight: 700;">Radio de Zona Sanitaria MINAM (1 km):</span> Franja mínima sanitaria de amortiguamiento y exclusión legal.
      `, { sticky: true });
      capaAfectacionReubicacion.addLayer(circulo1km);
    });

    // 2. Marcadores y Polígonos de Zonas Aptas para Reubicación (D.L. 1278)
    if (Array.isArray(zonasReubicacion)) {
      zonasReubicacion.forEach(zona => {
        // Buffer perimetral de reserva técnica (1 km)
        const circuloZonaReub = L.circle([zona.lat, zona.lng], {
          radius: 1000,
          color: "#10B981",
          weight: 1.5,
          fillColor: "#10B981",
          fillOpacity: 0.12,
          dashArray: "4, 4"
        });
        circuloZonaReub.bindTooltip(`
          <strong>${esc(zona.nombre)}</strong><br>
          <span style="color: #047857; font-weight: 700;">Perímetro Sanitario Seguro (1 km):</span> Franja de protección aislada de centros urbanos.
        `, { sticky: true });
        capaAfectacionReubicacion.addLayer(circuloZonaReub);

        const iconHtml = `
          <div style="background: #10B981; border: 2.5px solid #FFFFFF; border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(16, 185, 129, 0.45); color: #FFFFFF;">
            ${ICONS.shield}
          </div>
        `;

        const markerIcon = L.divIcon({
          html: iconHtml,
          className: "relocation-zone-marker",
          iconSize: [34, 34],
          iconAnchor: [17, 17],
          popupAnchor: [0, -18]
        });

        const marker = L.marker([zona.lat, zona.lng], { icon: markerIcon });

        const popupContent = `
          <div style="font-family: inherit; font-size: 0.80rem; line-height: 1.45; padding: 2px;">
            <div style="display: inline-block; background: #DCFCE7; color: #166534; font-weight: 800; font-size: 0.68rem; padding: 2px 7px; border-radius: 4px; margin-bottom: 4px; text-transform: uppercase;">
              Propuesta de Reubicación (MINAM D.L. 1278)
            </div>
            <h3 style="font-size: 0.95rem; font-weight: 800; color: #0F172A; margin: 2px 0 6px 0;">${esc(zona.nombre)}</h3>
            <div style="color: #475569; font-size: 0.76rem; margin-bottom: 6px;">
              <strong>Provincia:</strong> ${esc(zona.provincia)} &middot; <strong>Área Apta:</strong> ${zona.areaDisponibleHa} ha
            </div>
            <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 6px 8px; margin-bottom: 6px;">
              <strong style="color: #0F172A; display: block; font-size: 0.74rem; margin-bottom: 3px;">Cumplimiento Criterios Sanitarios:</strong>
              <ul style="margin: 0; padding-left: 14px; color: #334155; font-size: 0.72rem;">
                ${(zona.criteriosCumplidos || []).map(c => `<li>${c}</li>`).join("")}
              </ul>
            </div>
            <div style="font-size: 0.72rem; color: #64748B;">
              <strong>Destino Proyectado:</strong> ${zona.capacidadProyectada} (${zona.vidaUtilEstimadaAnios} años de vida útil).
            </div>
          </div>
        `;

        marker.bindPopup(popupContent, { maxWidth: 320 });
        capaAfectacionReubicacion.addLayer(marker);
      });
    }

    map.addLayer(capaAfectacionReubicacion);
    capaAfectacionReubicacionActiva = true;
    return true;
  }
}
