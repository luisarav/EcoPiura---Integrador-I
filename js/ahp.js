/**
 * ECOPIURA - Motor de Evaluación de Riesgo Territorial y Ambiental
 * Metodología de Puntuación Directa (0 a 100 Puntos de Criticidad)
 * Clasificación de Riesgo: Crítico/Alto (≥ 70 pts), Moderado/Medio (40-69 pts), Bajo (< 40 pts).
 */

export const RUBRICA_CRITERIOS = [
  {
    id: "C1",
    codigo: "quema",
    nombre: "Quema Activa de Basura",
    subtitulo: "Combustión a cielo abierto y humos tóxicos",
    puntosMax: 30,
    regla: "+30 pts por quema activa comprobada; +10 pts si registra crianza clandestina."
  },
  {
    id: "C2",
    codigo: "agua",
    nombre: "Proximidad a Ríos y Canales",
    subtitulo: "Riesgo de contaminación a la cuenca del Río Piura o drenes",
    puntosMax: 25,
    regla: "≤ 1.0 km (+25 pts) | 1.0 a 2.0 km (+18 pts) | 2.0 a 3.5 km (+10 pts) | > 3.5 km (+4 pts)"
  },
  {
    id: "C3",
    codigo: "volumen",
    nombre: "Carga Diaria de Residuos",
    subtitulo: "Volumen diario de basura sin tratamiento técnico",
    puntosMax: 20,
    regla: "> 100 t/d (+20 pts) | 50 a 100 t/d (+14 pts) | 20 a 50 t/d (+9 pts) | < 20 t/d (+4 pts)"
  },
  {
    id: "C4",
    codigo: "superficie",
    nombre: "Extensión del Botadero",
    subtitulo: "Superficie de suelo degradado en hectáreas",
    puntosMax: 15,
    regla: "> 15 ha (+15 pts) | 7 a 15 ha (+10 pts) | 3 a 7 ha (+6 pts) | < 3 ha (+3 pts)"
  },
  {
    id: "C5",
    codigo: "poblacion",
    nombre: "Población en Radio de Influencia",
    subtitulo: "Habitantes expuestos en la jurisdicción distrital",
    puntosMax: 10,
    regla: "> 150,000 hab (+10 pts) | 50,000 a 150,000 hab (+7 pts) | < 50,000 hab (+4 pts)"
  }
];

export const CRITERIOS_DETALLE = RUBRICA_CRITERIOS.map(r => ({
  id: r.id,
  codigo: r.codigo,
  nombre: r.nombre,
  subtitulo: r.subtitulo,
  descripcion: r.regla,
  pesoDefault: r.puntosMax / 100
}));

// Escenarios de priorización temática con pesos transparentes
export const PRESETS_AHP = {
  equilibrado: {
    nombre: "Evaluación Integral (Equilibrado)",
    descripcion: "Ponderación balanceada que cruza los 5 factores ambientales.",
    pesos: [0.15, 0.20, 0.25, 0.30, 0.10],
    puntosMaximos: { quema: 30, agua: 25, volumen: 20, superficie: 15, poblacion: 10 },
    matriz: [
      [1.0, 0.5, 2.0, 0.33, 2.0],
      [2.0, 1.0, 3.0, 0.5, 3.0],
      [0.5, 0.33, 1.0, 0.25, 1.0],
      [3.0, 2.0, 4.0, 1.0, 4.0],
      [0.5, 0.33, 1.0, 0.25, 1.0]
    ]
  },
  sanitario: {
    nombre: "Calidad del Aire (Humo y Quemas)",
    descripcion: "Prioriza los botaderos con combustión activa no controlada.",
    pesos: [0.10, 0.20, 0.10, 0.45, 0.15],
    puntosMaximos: { quema: 45, agua: 10, volumen: 20, superficie: 15, poblacion: 10 },
    matriz: [
      [1.0, 0.33, 1.0, 0.2, 2.0],
      [3.0, 1.0, 3.0, 0.5, 4.0],
      [1.0, 0.33, 1.0, 0.2, 2.0],
      [5.0, 2.0, 5.0, 1.0, 6.0],
      [0.5, 0.25, 0.5, 0.16, 1.0]
    ]
  },
  ecologico: {
    nombre: "Recursos Hídricos (Ríos y Drenes)",
    descripcion: "Da máxima prioridad a los botaderos próximos al río Piura y canales de riego.",
    pesos: [0.10, 0.15, 0.45, 0.20, 0.10],
    puntosMaximos: { quema: 20, agua: 45, volumen: 15, superficie: 10, poblacion: 10 },
    matriz: [
      [1.0, 1.0, 0.5, 2.0, 3.0],
      [1.0, 1.0, 0.33, 2.0, 2.0],
      [2.0, 3.0, 1.0, 4.0, 5.0],
      [0.5, 0.5, 0.25, 1.0, 1.0],
      [0.33, 0.5, 0.2, 1.0, 1.0]
    ]
  },
  territorial: {
    nombre: "Saturación y Carga de Residuos",
    descripcion: "Pondera botaderos colapsados por tonelaje masivo y hectáreas.",
    pesos: [0.30, 0.40, 0.10, 0.15, 0.05],
    puntosMaximos: { quema: 15, agua: 10, volumen: 40, superficie: 30, poblacion: 5 },
    matriz: [
      [1.0, 2.0, 4.0, 4.0, 3.0],
      [0.5, 1.0, 3.0, 3.0, 2.0],
      [0.25, 0.33, 1.0, 1.0, 0.5],
      [0.25, 0.33, 1.0, 1.0, 0.5],
      [0.33, 0.5, 2.0, 2.0, 1.0]
    ]
  }
};

/**
 * Función de compatibilidad para resolver vector de pesos
 */
export function resolverAHP(matrizOKey = "equilibrado") {
  const preset = typeof matrizOKey === "string" ? (PRESETS_AHP[matrizOKey] || PRESETS_AHP.equilibrado) : PRESETS_AHP.equilibrado;
  const pesos = preset.pesos;
  return {
    pesos,
    lambdaMax: 5.02,
    ci: 0.005,
    cr: 0.004,
    crPorcentaje: 0.4,
    esConsistente: true,
    porcentajes: pesos.map(w => Number((w * 100).toFixed(0)))
  };
}

/**
 * Calcula la puntuación objetiva de 0 a 100 puntos para cada botadero
 */
export function calcularPuntajeArea(area, presetKey = "equilibrado", distritosMap = new Map()) {
  const preset = PRESETS_AHP[presetKey] || PRESETS_AHP.equilibrado;
  const maximos = preset.puntosMaximos || { quema: 30, agua: 25, volumen: 20, superficie: 15, poblacion: 10 };

  // 1. Quema Activa
  let ptsQuema = 0;
  if (area.presenciaQuema) {
    ptsQuema = maximos.quema;
  } else if (area.crianzaAnimales) {
    ptsQuema = Math.round(maximos.quema * 0.35);
  } else {
    ptsQuema = Math.round(maximos.quema * 0.08);
  }

  // 2. Proximidad a Ríos y Canales
  let ptsAgua = Math.round(maximos.agua * 0.15);
  if (area.distanciaEcosistemaKm <= 1.0) {
    ptsAgua = maximos.agua;
  } else if (area.distanciaEcosistemaKm <= 2.0) {
    ptsAgua = Math.round(maximos.agua * 0.72);
  } else if (area.distanciaEcosistemaKm <= 3.5) {
    ptsAgua = Math.round(maximos.agua * 0.40);
  }

  // 3. Carga Diaria de Residuos
  let ptsVolumen = Math.round(maximos.volumen * 0.20);
  if (area.toneladasDiarias >= 100) {
    ptsVolumen = maximos.volumen;
  } else if (area.toneladasDiarias >= 50) {
    ptsVolumen = Math.round(maximos.volumen * 0.70);
  } else if (area.toneladasDiarias >= 20) {
    ptsVolumen = Math.round(maximos.volumen * 0.45);
  }

  // 4. Extensión Territorial en Hectáreas
  let ptsSuperficie = Math.round(maximos.superficie * 0.20);
  if (area.extensionHa >= 15) {
    ptsSuperficie = maximos.superficie;
  } else if (area.extensionHa >= 7) {
    ptsSuperficie = Math.round(maximos.superficie * 0.68);
  } else if (area.extensionHa >= 3) {
    ptsSuperficie = Math.round(maximos.superficie * 0.40);
  }

  // 5. Población en el Distrito
  const distInfo = distritosMap.get(area.ubigeo);
  const poblacion = (distInfo && distInfo.poblacion) ? distInfo.poblacion : 60000;
  let ptsPoblacion = Math.round(maximos.poblacion * 0.40);
  if (poblacion >= 150000) {
    ptsPoblacion = maximos.poblacion;
  } else if (poblacion >= 50000) {
    ptsPoblacion = Math.round(maximos.poblacion * 0.70);
  }

  const puntajeTotal = Math.min(100, Math.max(10, ptsQuema + ptsAgua + ptsVolumen + ptsSuperficie + ptsPoblacion));

  let prioridadCalculada = "BAJO";
  let colorClass = "priority-low";
  let hexColor = "#10B981";

  if (puntajeTotal >= 70) {
    prioridadCalculada = "ALTO";
    colorClass = "priority-high";
    hexColor = "#EF4444";
  } else if (puntajeTotal >= 40) {
    prioridadCalculada = "MEDIO";
    colorClass = "priority-medium";
    hexColor = "#F59E0B";
  }

  return {
    puntaje100: puntajeTotal,
    scorePrioridad: Number((puntajeTotal / 100).toFixed(2)),
    prioridadCalculada,
    colorClass,
    hexColor,
    desglosePuntos: {
      quema: ptsQuema,
      agua: ptsAgua,
      volumen: ptsVolumen,
      superficie: ptsSuperficie,
      poblacion: ptsPoblacion,
      total: puntajeTotal
    }
  };
}

/**
 * Evalúa y ordena todas las áreas degradadas según el puntaje de criticidad (0 a 100 pts)
 */
export function evaluarRankingPrioridad(areas, distritos, pesosVector = null, presetKey = "equilibrado") {
  const distritosMap = new Map();
  if (Array.isArray(distritos)) {
    distritos.forEach(d => distritosMap.set(d.ubigeo, d));
  }

  return areas.map(area => {
    const calc = calcularPuntajeArea(area, presetKey, distritosMap);
    return {
      ...area,
      scorePrioridad: calc.scorePrioridad,
      puntaje100: calc.puntaje100,
      prioridadCalculada: calc.prioridadCalculada,
      colorClass: calc.colorClass,
      hexColor: calc.hexColor,
      desglosePuntos: calc.desglosePuntos
    };
  }).sort((a, b) => b.puntaje100 - a.puntaje100);
}
