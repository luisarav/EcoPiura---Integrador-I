/**
 * ECOPIURA - Motor de Simulación y Optimización de Rutas (RF-12, RF-13)
 * Algoritmo Heurístico de Vecino Más Cercano (Nearest Neighbor TSP)
 * e integración directa con OSRM API (Open Source Routing Machine)
 * para trazar rutas exactas que siguen las carreteras y vías de Piura.
 */

// Fórmula de Haversine para distancias de ordenamiento inicial
export function distanciaHaversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Optimiza la secuencia de visitas (TSP Nearest Neighbor) y consulta OSRM
 * para obtener la geometría real que sigue las carreteras de Piura.
 */
export async function optimizarRutaIntervencion(origen, destinos) {
  if (!destinos || destinos.length === 0) {
    return null;
  }

  // 1. Algoritmo Nearest Neighbor para determinar la secuencia óptima de visita
  const noVisitados = [...destinos];
  const paradasOrdenadas = [];
  let puntoActual = {
    id: origen.id,
    nombre: origen.nombre,
    lat: origen.lat,
    lng: origen.lng
  };

  let ordenVisita = 1;

  while (noVisitados.length > 0) {
    let indiceMasCercano = -1;
    let distanciaMinima = Infinity;

    for (let i = 0; i < noVisitados.length; i++) {
      const dest = noVisitados[i];
      const dist = distanciaHaversineKm(
        puntoActual.lat,
        puntoActual.lng,
        dest.coordenadas.lat,
        dest.coordenadas.lng
      );
      if (dist < distanciaMinima) {
        distanciaMinima = dist;
        indiceMasCercano = i;
      }
    }

    const elegido = noVisitados.splice(indiceMasCercano, 1)[0];
    paradasOrdenadas.push({
      orden: ordenVisita++,
      idArea: elegido.id,
      nombre: elegido.nombre,
      distrito: elegido.distrito,
      categoria: elegido.categoria,
      prioridad: elegido.prioridadCalculada,
      toneladasDiarias: elegido.toneladasDiarias,
      coordenadas: elegido.coordenadas
    });

    puntoActual = {
      id: elegido.id,
      nombre: elegido.nombre,
      lat: elegido.coordenadas.lat,
      lng: elegido.coordenadas.lng
    };
  }

  // 2. Construir lista de puntos de paso: Origen -> Parada 1 -> Parada 2 -> ... -> Origen
  const puntosRuta = [
    { lat: origen.lat, lng: origen.lng },
    ...paradasOrdenadas.map(p => ({ lat: p.coordenadas.lat, lng: p.coordenadas.lng })),
    { lat: origen.lat, lng: origen.lng }
  ];

  // Coordenadas en formato OSRM: "lon,lat;lon,lat;..."
  const osrmCoordsParam = puntosRuta.map(p => `${p.lng.toFixed(6)},${p.lat.toFixed(6)}`).join(";");
  const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${osrmCoordsParam}?overview=full&geometries=geojson&steps=false`;

  let coordenadasCarretera = [];
  let distanciaTotalKm = 0;
  let tiempoTotalMinutos = 0;

  try {
    // Timeout de 6 segundos para garantizar respuesta
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(osrmUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data.code === "Ok" && data.routes && data.routes.length > 0) {
        const rutaOsrm = data.routes[0];
        
        // Convertir [longitud, latitud] de GeoJSON a [latitud, longitud] de Leaflet
        coordenadasCarretera = rutaOsrm.geometry.coordinates.map(coord => [coord[1], coord[0]]);
        distanciaTotalKm = Number((rutaOsrm.distance / 1000).toFixed(1));
        
        // Tiempo de conducción real + 20 min de parada técnica de inspección en cada botadero
        const tiempoManejoMin = Math.round(rutaOsrm.duration / 60);
        tiempoTotalMinutos = tiempoManejoMin + (paradasOrdenadas.length * 20);

        // Desglose por tramos (legs) de la carretera
        if (rutaOsrm.legs && rutaOsrm.legs.length > 0) {
          let distAcum = 0;
          paradasOrdenadas.forEach((parada, idx) => {
            const leg = rutaOsrm.legs[idx] || { distance: 0, duration: 0 };
            const distLeg = Number((leg.distance / 1000).toFixed(1));
            const tiempoLeg = Math.round(leg.duration / 60) + 20;
            distAcum += distLeg;

            parada.distanciaTramoKm = distLeg;
            parada.tiempoTramoMin = tiempoLeg;
            parada.distanciaAcumuladaKm = Number(distAcum.toFixed(1));
          });
        }
      }
    }
  } catch (error) {
    console.warn("OSRM no disponible o timeout, aplicando trazado de respaldo:", error);
  }

  // Fallback seguro en caso de que OSRM tarde o esté fuera de línea
  if (coordenadasCarretera.length === 0) {
    coordenadasCarretera = puntosRuta.map(p => [p.lat, p.lng]);
    let distAcum = 0;
    let tiempoAcum = 0;
    let prev = puntosRuta[0];

    paradasOrdenadas.forEach(p => {
      const d = Number((distanciaHaversineKm(prev.lat, prev.lng, p.coordenadas.lat, p.coordenadas.lng) * 1.32).toFixed(1));
      const t = Math.round((d / 45) * 60) + 20;
      distAcum += d;
      tiempoAcum += t;
      p.distanciaTramoKm = d;
      p.tiempoTramoMin = t;
      p.distanciaAcumuladaKm = Number(distAcum.toFixed(1));
      prev = p.coordenadas;
    });

    const dRetorno = Number((distanciaHaversineKm(prev.lat, prev.lng, origen.lat, origen.lng) * 1.32).toFixed(1));
    distAcum += dRetorno;
    tiempoAcum += Math.round((dRetorno / 50) * 60);

    distanciaTotalKm = Number(distAcum.toFixed(1));
    tiempoTotalMinutos = tiempoAcum;
  }

  // Métricas de desplazamiento logístico para salidas de campo
  return {
    origen,
    paradas: paradasOrdenadas,
    distanciaTotalKm,
    tiempoTotalMinutos,
    tiempoFormateado: `${Math.floor(tiempoTotalMinutos / 60)}h ${tiempoTotalMinutos % 60}m`,
    coordenadasRuta: coordenadasCarretera,
    totalPuntosAtendidos: paradasOrdenadas.length,
    sigueCarreteras: coordenadasCarretera.length > puntosRuta.length
  };
}

/**
 * Calcula la ruta directa punto a punto entre un origen personalizado y un botadero destino
 * mediante OSRM API (red vial real de carreteras y autopistas de Piura).
 */
export async function calcularRutaDirecta(origen, destino) {
  if (!origen || !destino) return null;

  const origenCoords = `${origen.lng.toFixed(6)},${origen.lat.toFixed(6)}`;
  const destinoCoords = `${destino.lng.toFixed(6)},${destino.lat.toFixed(6)}`;
  const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${origenCoords};${destinoCoords}?overview=full&geometries=geojson&steps=true`;

  let coordenadasRuta = [];
  let distanciaKm = 0;
  let tiempoMinutos = 0;
  let pasos = [];

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const response = await fetch(osrmUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data.code === "Ok" && data.routes && data.routes.length > 0) {
        const ruta = data.routes[0];
        coordenadasRuta = ruta.geometry.coordinates.map(coord => [coord[1], coord[0]]);
        distanciaKm = Number((ruta.distance / 1000).toFixed(1));
        tiempoMinutos = Math.max(1, Math.round(ruta.duration / 60));

        if (ruta.legs && ruta.legs[0] && ruta.legs[0].steps) {
          pasos = ruta.legs[0].steps
            .filter(s => s.name && s.name.trim().length > 0)
            .slice(0, 4)
            .map(s => `Vía ${s.name} (${(s.distance / 1000).toFixed(1)} km)`);
        }
      }
    }
  } catch (e) {
    console.warn("OSRM directo no disponible, usando cálculo vial referencial:", e);
  }

  // Fallback seguro si OSRM no responde
  if (coordenadasRuta.length === 0) {
    const dDirecta = distanciaHaversineKm(origen.lat, origen.lng, destino.lat, destino.lng);
    distanciaKm = Number((dDirecta * 1.32).toFixed(1));
    tiempoMinutos = Math.max(1, Math.round((distanciaKm / 45) * 60));
    coordenadasRuta = [
      [origen.lat, origen.lng],
      [(origen.lat + destino.lat) / 2 + 0.004, (origen.lng + destino.lng) / 2 - 0.004],
      [destino.lat, destino.lng]
    ];
  }

  const horas = Math.floor(tiempoMinutos / 60);
  const mins = tiempoMinutos % 60;
  const tiempoFormateado = horas > 0 ? `${horas}h ${mins}m` : `${mins} min`;

  return {
    origen,
    destino,
    distanciaKm,
    tiempoMinutos,
    tiempoFormateado,
    coordenadasRuta,
    pasos,
    googleMapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${origen.lat},${origen.lng}&destination=${destino.lat},${destino.lng}&travelmode=driving`
  };
}
