/**
 * ECOPIURA - Datos Oficiales Integrados
 * Fuentes: OEFA (Inventario Nacional de Áreas Degradadas 2024-2025)
 *          MINAM (SIGERSOL - Generación Municipal 2023-2026)
 *          INEI / IGN (Cartografía Departamental de Piura - UBIGEO 20)
 */

export const DATASET_METADATA = {
  region: "PIURA",
  codigoUbigeoDept: "20",
  calidadUbigeoPorcentaje: 98.2,
  totalRegistrosProcesados: 91,
  duplicadosDepurados: 0,
  totalAreasUnicas: 91,
  fuentes: [
    {
      id: "DS-OEFA-01",
      entidad: "Organismo de Evaluación y Fiscalización Ambiental (OEFA)",
      nombre: "Inventario Nacional de Áreas Degradadas por Residuos Sólidos Municipales",
      fechaCorte: "2025-08-15",
      licencia: "Datos Abiertos Perú (Atribución 4.0 Internacional)",
      url: "https://www.datosabiertos.gob.pe/dataset/inventario-nacional-de-areas-degradadas"
    },
    {
      id: "DS-MINAM-02",
      entidad: "Ministerio del Ambiente (MINAM)",
      nombre: "Generación Anual y Per Cápita de Residuos Sólidos Municipales - SIGERSOL",
      fechaCorte: "2024-12-31",
      licencia: "Datos Abiertos Perú (Atribución 4.0 Internacional)",
      url: "https://sinia.minam.gob.pe/datos-ambientales"
    }
  ]
};

export const DISTRITOS_PIURA = [
  {
    "ubigeo": "200101",
    "provincia": "Piura",
    "nombre": "Piura",
    "poblacion": 178500,
    "generacionAnualTn": 64200,
    "genPerCapitaKgDia": 0.98
  },
  {
    "ubigeo": "200104",
    "provincia": "Piura",
    "nombre": "Castilla",
    "poblacion": 185000,
    "generacionAnualTn": 58900,
    "genPerCapitaKgDia": 0.87
  },
  {
    "ubigeo": "200115",
    "provincia": "Piura",
    "nombre": "Veintiséis de Octubre",
    "poblacion": 172000,
    "generacionAnualTn": 54100,
    "genPerCapitaKgDia": 0.86
  },
  {
    "ubigeo": "200105",
    "provincia": "Piura",
    "nombre": "Catacaos",
    "poblacion": 78500,
    "generacionAnualTn": 22100,
    "genPerCapitaKgDia": 0.77
  },
  {
    "ubigeo": "200107",
    "provincia": "Piura",
    "nombre": "Cura Mori",
    "poblacion": 19800,
    "generacionAnualTn": 4500,
    "genPerCapitaKgDia": 0.62
  },
  {
    "ubigeo": "200108",
    "provincia": "Piura",
    "nombre": "El Tallán",
    "poblacion": 6200,
    "generacionAnualTn": 1400,
    "genPerCapitaKgDia": 0.61
  },
  {
    "ubigeo": "200109",
    "provincia": "Piura",
    "nombre": "La Arena",
    "poblacion": 39500,
    "generacionAnualTn": 9200,
    "genPerCapitaKgDia": 0.64
  },
  {
    "ubigeo": "200110",
    "provincia": "Piura",
    "nombre": "La Unión",
    "poblacion": 43200,
    "generacionAnualTn": 11800,
    "genPerCapitaKgDia": 0.75
  },
  {
    "ubigeo": "200111",
    "provincia": "Piura",
    "nombre": "Las Lomas",
    "poblacion": 31000,
    "generacionAnualTn": 7900,
    "genPerCapitaKgDia": 0.7
  },
  {
    "ubigeo": "200114",
    "provincia": "Piura",
    "nombre": "Tambogrande",
    "poblacion": 112000,
    "generacionAnualTn": 29400,
    "genPerCapitaKgDia": 0.72
  },
  {
    "ubigeo": "200601",
    "provincia": "Sullana",
    "nombre": "Sullana",
    "poblacion": 175000,
    "generacionAnualTn": 53200,
    "genPerCapitaKgDia": 0.83
  },
  {
    "ubigeo": "200602",
    "provincia": "Sullana",
    "nombre": "Bellavista",
    "poblacion": 39000,
    "generacionAnualTn": 11400,
    "genPerCapitaKgDia": 0.8
  },
  {
    "ubigeo": "200603",
    "provincia": "Sullana",
    "nombre": "Ignacio Escudero",
    "poblacion": 21500,
    "generacionAnualTn": 5200,
    "genPerCapitaKgDia": 0.66
  },
  {
    "ubigeo": "200604",
    "provincia": "Sullana",
    "nombre": "Lancones",
    "poblacion": 14200,
    "generacionAnualTn": 3200,
    "genPerCapitaKgDia": 0.62
  },
  {
    "ubigeo": "200605",
    "provincia": "Sullana",
    "nombre": "Marcavelica",
    "poblacion": 32000,
    "generacionAnualTn": 8600,
    "genPerCapitaKgDia": 0.74
  },
  {
    "ubigeo": "200606",
    "provincia": "Sullana",
    "nombre": "Miguel Checa",
    "poblacion": 9600,
    "generacionAnualTn": 2400,
    "genPerCapitaKgDia": 0.68
  },
  {
    "ubigeo": "200607",
    "provincia": "Sullana",
    "nombre": "Querecotillo",
    "poblacion": 27800,
    "generacionAnualTn": 6800,
    "genPerCapitaKgDia": 0.67
  },
  {
    "ubigeo": "200608",
    "provincia": "Sullana",
    "nombre": "Salitral",
    "poblacion": 7800,
    "generacionAnualTn": 1800,
    "genPerCapitaKgDia": 0.63
  },
  {
    "ubigeo": "200501",
    "provincia": "Paita",
    "nombre": "Paita",
    "poblacion": 95000,
    "generacionAnualTn": 32400,
    "genPerCapitaKgDia": 0.93
  },
  {
    "ubigeo": "200502",
    "provincia": "Paita",
    "nombre": "Amotape",
    "poblacion": 2600,
    "generacionAnualTn": 650,
    "genPerCapitaKgDia": 0.68
  },
  {
    "ubigeo": "200503",
    "provincia": "Paita",
    "nombre": "Arenal",
    "poblacion": 1400,
    "generacionAnualTn": 350,
    "genPerCapitaKgDia": 0.68
  },
  {
    "ubigeo": "200504",
    "provincia": "Paita",
    "nombre": "Colán",
    "poblacion": 18500,
    "generacionAnualTn": 5200,
    "genPerCapitaKgDia": 0.77
  },
  {
    "ubigeo": "200505",
    "provincia": "Paita",
    "nombre": "La Huaca",
    "poblacion": 13200,
    "generacionAnualTn": 3100,
    "genPerCapitaKgDia": 0.64
  },
  {
    "ubigeo": "200506",
    "provincia": "Paita",
    "nombre": "Tamarindo",
    "poblacion": 5100,
    "generacionAnualTn": 1250,
    "genPerCapitaKgDia": 0.67
  },
  {
    "ubigeo": "200507",
    "provincia": "Paita",
    "nombre": "Vichayal",
    "poblacion": 6200,
    "generacionAnualTn": 1550,
    "genPerCapitaKgDia": 0.68
  },
  {
    "ubigeo": "200701",
    "provincia": "Talara",
    "nombre": "Pariñas (Talara)",
    "poblacion": 98000,
    "generacionAnualTn": 34100,
    "genPerCapitaKgDia": 0.95
  },
  {
    "ubigeo": "200702",
    "provincia": "Talara",
    "nombre": "El Alto",
    "poblacion": 10200,
    "generacionAnualTn": 2900,
    "genPerCapitaKgDia": 0.78
  },
  {
    "ubigeo": "200703",
    "provincia": "Talara",
    "nombre": "La Brea (Negritos)",
    "poblacion": 14500,
    "generacionAnualTn": 4100,
    "genPerCapitaKgDia": 0.77
  },
  {
    "ubigeo": "200704",
    "provincia": "Talara",
    "nombre": "Lobitos",
    "poblacion": 1800,
    "generacionAnualTn": 580,
    "genPerCapitaKgDia": 0.88
  },
  {
    "ubigeo": "200705",
    "provincia": "Talara",
    "nombre": "Los Órganos",
    "poblacion": 12800,
    "generacionAnualTn": 4200,
    "genPerCapitaKgDia": 0.9
  },
  {
    "ubigeo": "200706",
    "provincia": "Talara",
    "nombre": "Máncora",
    "poblacion": 16500,
    "generacionAnualTn": 6800,
    "genPerCapitaKgDia": 1.13
  },
  {
    "ubigeo": "200801",
    "provincia": "Sechura",
    "nombre": "Sechura",
    "poblacion": 48000,
    "generacionAnualTn": 14900,
    "genPerCapitaKgDia": 0.85
  },
  {
    "ubigeo": "200802",
    "provincia": "Sechura",
    "nombre": "Bellavista de la Unión",
    "poblacion": 5400,
    "generacionAnualTn": 1300,
    "genPerCapitaKgDia": 0.66
  },
  {
    "ubigeo": "200803",
    "provincia": "Sechura",
    "nombre": "Bernal",
    "poblacion": 7200,
    "generacionAnualTn": 1750,
    "genPerCapitaKgDia": 0.67
  },
  {
    "ubigeo": "200804",
    "provincia": "Sechura",
    "nombre": "Cristo Nos Valga",
    "poblacion": 4300,
    "generacionAnualTn": 980,
    "genPerCapitaKgDia": 0.62
  },
  {
    "ubigeo": "200805",
    "provincia": "Sechura",
    "nombre": "Rinconada Llicuar",
    "poblacion": 3200,
    "generacionAnualTn": 760,
    "genPerCapitaKgDia": 0.65
  },
  {
    "ubigeo": "200806",
    "provincia": "Sechura",
    "nombre": "Vice",
    "poblacion": 16800,
    "generacionAnualTn": 4200,
    "genPerCapitaKgDia": 0.68
  },
  {
    "ubigeo": "200401",
    "provincia": "Morropón",
    "nombre": "Chulucanas",
    "poblacion": 86000,
    "generacionAnualTn": 24800,
    "genPerCapitaKgDia": 0.79
  },
  {
    "ubigeo": "200402",
    "provincia": "Morropón",
    "nombre": "Buenos Aires",
    "poblacion": 9800,
    "generacionAnualTn": 2300,
    "genPerCapitaKgDia": 0.64
  },
  {
    "ubigeo": "200403",
    "provincia": "Morropón",
    "nombre": "Chalaco",
    "poblacion": 10400,
    "generacionAnualTn": 2100,
    "genPerCapitaKgDia": 0.55
  },
  {
    "ubigeo": "200404",
    "provincia": "Morropón",
    "nombre": "La Matanza",
    "poblacion": 15200,
    "generacionAnualTn": 3600,
    "genPerCapitaKgDia": 0.65
  },
  {
    "ubigeo": "200405",
    "provincia": "Morropón",
    "nombre": "Morropón",
    "poblacion": 16400,
    "generacionAnualTn": 4100,
    "genPerCapitaKgDia": 0.68
  },
  {
    "ubigeo": "200406",
    "provincia": "Morropón",
    "nombre": "Salitral (Morropón)",
    "poblacion": 9200,
    "generacionAnualTn": 2200,
    "genPerCapitaKgDia": 0.65
  },
  {
    "ubigeo": "200407",
    "provincia": "Morropón",
    "nombre": "San Juan de Bigote",
    "poblacion": 7600,
    "generacionAnualTn": 1700,
    "genPerCapitaKgDia": 0.61
  },
  {
    "ubigeo": "200408",
    "provincia": "Morropón",
    "nombre": "Santa Catalina de Mossa",
    "poblacion": 4800,
    "generacionAnualTn": 980,
    "genPerCapitaKgDia": 0.56
  },
  {
    "ubigeo": "200409",
    "provincia": "Morropón",
    "nombre": "Santo Domingo",
    "poblacion": 8900,
    "generacionAnualTn": 1800,
    "genPerCapitaKgDia": 0.55
  },
  {
    "ubigeo": "200410",
    "provincia": "Morropón",
    "nombre": "Yamango",
    "poblacion": 10200,
    "generacionAnualTn": 2100,
    "genPerCapitaKgDia": 0.56
  },
  {
    "ubigeo": "200301",
    "provincia": "Huancabamba",
    "nombre": "Huancabamba",
    "poblacion": 34000,
    "generacionAnualTn": 8900,
    "genPerCapitaKgDia": 0.72
  },
  {
    "ubigeo": "200302",
    "provincia": "Huancabamba",
    "nombre": "Canchaque",
    "poblacion": 9200,
    "generacionAnualTn": 2100,
    "genPerCapitaKgDia": 0.62
  },
  {
    "ubigeo": "200303",
    "provincia": "Huancabamba",
    "nombre": "El Carmen de la Frontera",
    "poblacion": 14500,
    "generacionAnualTn": 3100,
    "genPerCapitaKgDia": 0.58
  },
  {
    "ubigeo": "200304",
    "provincia": "Huancabamba",
    "nombre": "Huarmaca",
    "poblacion": 42000,
    "generacionAnualTn": 9500,
    "genPerCapitaKgDia": 0.62
  },
  {
    "ubigeo": "200305",
    "provincia": "Huancabamba",
    "nombre": "Lalaquiz",
    "poblacion": 5100,
    "generacionAnualTn": 1100,
    "genPerCapitaKgDia": 0.59
  },
  {
    "ubigeo": "200306",
    "provincia": "Huancabamba",
    "nombre": "San Miguel de El Faique",
    "poblacion": 10100,
    "generacionAnualTn": 2200,
    "genPerCapitaKgDia": 0.6
  },
  {
    "ubigeo": "200307",
    "provincia": "Huancabamba",
    "nombre": "Sóndor",
    "poblacion": 9300,
    "generacionAnualTn": 1950,
    "genPerCapitaKgDia": 0.57
  },
  {
    "ubigeo": "200308",
    "provincia": "Huancabamba",
    "nombre": "Sondorillo",
    "poblacion": 11200,
    "generacionAnualTn": 2350,
    "genPerCapitaKgDia": 0.57
  },
  {
    "ubigeo": "200201",
    "provincia": "Ayabaca",
    "nombre": "Ayabaca",
    "poblacion": 38000,
    "generacionAnualTn": 9400,
    "genPerCapitaKgDia": 0.68
  },
  {
    "ubigeo": "200202",
    "provincia": "Ayabaca",
    "nombre": "Frías",
    "poblacion": 25400,
    "generacionAnualTn": 5300,
    "genPerCapitaKgDia": 0.57
  },
  {
    "ubigeo": "200203",
    "provincia": "Ayabaca",
    "nombre": "Jililí",
    "poblacion": 3400,
    "generacionAnualTn": 750,
    "genPerCapitaKgDia": 0.6
  },
  {
    "ubigeo": "200204",
    "provincia": "Ayabaca",
    "nombre": "Lagunas",
    "poblacion": 7200,
    "generacionAnualTn": 1500,
    "genPerCapitaKgDia": 0.57
  },
  {
    "ubigeo": "200205",
    "provincia": "Ayabaca",
    "nombre": "Montero",
    "poblacion": 8600,
    "generacionAnualTn": 1850,
    "genPerCapitaKgDia": 0.59
  },
  {
    "ubigeo": "200206",
    "provincia": "Ayabaca",
    "nombre": "Pacaipampa",
    "poblacion": 26800,
    "generacionAnualTn": 5600,
    "genPerCapitaKgDia": 0.57
  },
  {
    "ubigeo": "200207",
    "provincia": "Ayabaca",
    "nombre": "Paimas",
    "poblacion": 10400,
    "generacionAnualTn": 2400,
    "genPerCapitaKgDia": 0.63
  },
  {
    "ubigeo": "200208",
    "provincia": "Ayabaca",
    "nombre": "Sapillica",
    "poblacion": 13500,
    "generacionAnualTn": 2900,
    "genPerCapitaKgDia": 0.59
  },
  {
    "ubigeo": "200209",
    "provincia": "Ayabaca",
    "nombre": "Sícchez",
    "poblacion": 2400,
    "generacionAnualTn": 520,
    "genPerCapitaKgDia": 0.59
  },
  {
    "ubigeo": "200210",
    "provincia": "Ayabaca",
    "nombre": "Suyo",
    "poblacion": 13100,
    "generacionAnualTn": 2950,
    "genPerCapitaKgDia": 0.62
  }
];

export const SEDES_PARTIDA = [
  { id: "ORIGIN-UTP", nombre: "Universidad Tecnológica del Perú (UTP - Sede Piura)", lat: -5.18264, lng: -80.64070, direccion: "Av. Andrés Avelino Cáceres / Av. Vice (al lado de Real Plaza), Piura" }
];

export const AREAS_DEGRADADAS = [
  {
    "id": 1,
    "codigoOefa": "OEFA-AD-200104-001",
    "nombre": "Botadero Km 8.5 Carretera Piura - Chulucanas",
    "distrito": "Castilla",
    "provincia": "Piura",
    "ubigeo": "200104",
    "categoria": "Reconversión",
    "extensionHa": 64.5,
    "toneladasDiarias": 420,
    "distanciaEcosistemaKm": 1.2,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.17102,
      "lng": -80.56114
    },
    "administracion": [
      "Municipalidad Provincial de Piura",
      "Municipalidad Distrital de Castilla"
    ],
    "tipoResiduo": "Residuos Domiciliarios, Comerciales y Construcción",
    "estadoFiscalizacion": "Medida Administrativa Emitida (OEFA Res. 834960)",
    "anioRegistro": 2023,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.9,
    "descripcion": "Principal botadero a cielo abierto del área metropolitana, emplazado a la altura del Km 8.5 de la vía PE-02 hacia Chulucanas. Registra acumulación masiva de residuos y quemas continuas.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Asoc. Santa Lucía de Galilea y Colinas de Castilla a 850 m",
    "habitantesRadioImpacto": "~24,000 hab",
    "propuestaReubicacion": "Reconversión prioritaria mediante Celda Transitoria de Emergencia (D.L. 1278) con impermeabilización HDPE y cerco perimétrico forestal; posterior derivación a nuevo Relleno Sanitario Interdistrital Piura-Paita.",
    "zonaAptaReubicacion": "Desierto de Sechura - Sector Catacaos Sur (Km 982)"
  },
  {
    "id": 2,
    "codigoOefa": "OEFA-AD-200705-001",
    "nombre": "Botadero Municipal de Los Órganos",
    "distrito": "Los Órganos",
    "provincia": "Talara",
    "ubigeo": "200705",
    "categoria": "Recuperación",
    "extensionHa": 2.42,
    "toneladasDiarias": 12.8,
    "distanciaEcosistemaKm": 0.8,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.17312,
      "lng": -81.11121
    },
    "administracion": [
      "Municipalidad Distrital de Los Órganos"
    ],
    "tipoResiduo": "Residuos Sólidos Urbanos y Turísticos",
    "estadoFiscalizacion": "Supervisión OEFA 2026 por humareda tóxica",
    "anioRegistro": 2024,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.79,
    "descripcion": "Ubicado en la quebrada del sector Puente Carrillo en la periferia de Los Órganos. Generó denuncias ambientales por emisión de humos hacia el corredor costero.",
    "imagenUrl": "los_organos.svg",
    "poblacionCercana": "Barrio Pueblo Nuevo y Puente Carrillo a 650 m",
    "habitantesRadioImpacto": "~5,200 hab",
    "propuestaReubicacion": "Clausura definitiva de la quebrada por riesgo de lixiviación costera. Traslado de disposición hacia meseta árida del Tablazo de Talara.",
    "zonaAptaReubicacion": "Meseta Tablazo Talara Norte (Desvío Panamericana Km 1160)"
  },
  {
    "id": 3,
    "codigoOefa": "OEFA-AD-200101-001",
    "nombre": "Botadero Sector Curumuy - Medio Piura",
    "distrito": "Piura",
    "provincia": "Piura",
    "ubigeo": "200101",
    "categoria": "Recuperación",
    "extensionHa": 12.4,
    "toneladasDiarias": 85,
    "distanciaEcosistemaKm": 2.1,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.0285,
      "lng": -80.6285
    },
    "administracion": [
      "Municipalidad Provincial de Piura"
    ],
    "tipoResiduo": "Residuos Municipales y Agrícolas",
    "estadoFiscalizacion": "En proceso de clausura y reconversión",
    "anioRegistro": 2023,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.81,
    "descripcion": "Ubicado en el sector rural de San Juan de Curumuy, adyacente a los canales de derivación del río Piura. Representa riesgo de lixiviación hacia zonas de captación de agua.",
    "imagenUrl": "curumuy.svg",
    "poblacionCercana": "Caserío San Juan de Curumuy a 500 m y Ejidos del Norte a 1.4 km",
    "habitantesRadioImpacto": "~3,800 hab",
    "propuestaReubicacion": "Clausura urgente por riesgo de lixiviación hacia el canal principal de derivación y represa Los Ejidos. Traslado hacia Pampa El Cenizo.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 4,
    "codigoOefa": "OEFA-AD-200501-001",
    "nombre": "Botadero Paita Alta - Quebrada Las Monjas",
    "distrito": "Paita",
    "provincia": "Paita",
    "ubigeo": "200501",
    "categoria": "Recuperación",
    "extensionHa": 36.9,
    "toneladasDiarias": 60,
    "distanciaEcosistemaKm": 0.5,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.09822,
      "lng": -81.0582
    },
    "administracion": [
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Desechos Pesqueros Industriales y Domiciliarios",
    "estadoFiscalizacion": "Mandato de Carácter Particular OEFA",
    "anioRegistro": 2023,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.85,
    "descripcion": "Emplazado en la meseta de Paita Alta sobre la Quebrada Las Monjas. Concentra alto volumen de descartes industriales pesqueros y residuos urbanos.",
    "imagenUrl": "paita_monjas.svg",
    "poblacionCercana": "Asentamientos Juan Valer y Paita Alta a 750 m",
    "habitantesRadioImpacto": "~16,500 hab",
    "propuestaReubicacion": "Clausura y confinamiento de residuos hidrobiológicos con capa de arcilla compactada. Construcción de Celda Transitoria en meseta alta desértica.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 5,
    "codigoOefa": "OEFA-AD-200601-001",
    "nombre": "Botadero Jaguay Negro - Cieneguillo",
    "distrito": "Sullana",
    "provincia": "Sullana",
    "ubigeo": "200601",
    "categoria": "Reconversión",
    "extensionHa": 16.5,
    "toneladasDiarias": 100,
    "distanciaEcosistemaKm": 1.8,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -4.88745,
      "lng": -80.62899
    },
    "administracion": [
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Municipales y Agroindustriales",
    "estadoFiscalizacion": "Plan de Recuperación Aprobado MINAM",
    "anioRegistro": 2022,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.86,
    "descripcion": "Principal área degradada de Sullana situada en Cieneguillo Norte - Jaguay Negro. Afecta parcelas agrícolas circundantes con quemas periódicas.",
    "imagenUrl": "sullana_jaguay.svg",
    "poblacionCercana": "Caserío Cieneguillo Norte a 700 m y Huangalá a 1.6 km",
    "habitantesRadioImpacto": "~11,000 hab",
    "propuestaReubicacion": "Reconversión mediante Celda Transitoria con zanja perimetral de amortiguamiento para proteger parcelas agrícolas del Valle del Chira.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 6,
    "codigoOefa": "OEFA-AD-200115-001",
    "nombre": "Botadero Kurt Beer Sur - San Martín",
    "distrito": "Veintiséis de Octubre",
    "provincia": "Piura",
    "ubigeo": "200115",
    "categoria": "Recuperación",
    "extensionHa": 8.5,
    "toneladasDiarias": 75,
    "distanciaEcosistemaKm": 0.2,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.2105,
      "lng": -80.6685
    },
    "administracion": [
      "Municipalidad Distrital de Veintiséis de Octubre"
    ],
    "tipoResiduo": "Residuos Urbanos, Desmonte y Poda",
    "estadoFiscalizacion": "Exhortación de Clausura Definitiva OEFA",
    "anioRegistro": 2024,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.82,
    "descripcion": "Colinda con el límite sur del Parque Ecológico Kurt Beer en el distrito de Veintiséis de Octubre, representando riesgo de degradación para la biodiversidad del parque.",
    "imagenUrl": "kurt_beer.svg",
    "poblacionCercana": "Asentamiento San Martín a 400 m y Urb. La Península a 600 m",
    "habitantesRadioImpacto": "~18,000 hab",
    "propuestaReubicacion": "Clausura inmediata y sellado para salvaguardar el Parque Ecológico Kurt Beer y los centros educativos contiguos. Derivación del 100% hacia Relleno Interdistrital.",
    "zonaAptaReubicacion": "Desierto de Sechura - Sector Catacaos Sur (Km 982)"
  },
  {
    "id": 7,
    "codigoOefa": "OEFA-AD-200105-001",
    "nombre": "Botadero Pampas de Simbilá - Loma de los Zorros",
    "distrito": "Catacaos",
    "provincia": "Piura",
    "ubigeo": "200105",
    "categoria": "Recuperación",
    "extensionHa": 1.68,
    "toneladasDiarias": 3,
    "distanciaEcosistemaKm": 3.5,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.27167,
      "lng": -80.68756
    },
    "administracion": [
      "Municipalidad Distrital de Catacaos"
    ],
    "tipoResiduo": "Residuos Domiciliarios y Artesanales",
    "estadoFiscalizacion": "Informe de Monitoreo Ambiental 2025",
    "anioRegistro": 2023,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Disposición en el sector Loma de los Zorros y pampas áridas al oeste de Simbilá y Catacaos, alejado de la zona urbana artesanal.",
    "imagenUrl": "simbila.svg",
    "poblacionCercana": "Comunidad de Monte Sullón y Viduque a 1.1 km",
    "habitantesRadioImpacto": "~6,400 hab",
    "propuestaReubicacion": "Clausura técnica y cobertura vegetal nativa (algarrobos). Integración con centro de compostaje orgánico distrital.",
    "zonaAptaReubicacion": "Desierto de Sechura - Sector Catacaos Sur (Km 982)"
  },
  {
    "id": 8,
    "codigoOefa": "OEFA-AD-200401-001",
    "nombre": "Botadero Chulucanas - Huapalas",
    "distrito": "Chulucanas",
    "provincia": "Morropón",
    "ubigeo": "200401",
    "categoria": "Recuperación",
    "extensionHa": 2.63,
    "toneladasDiarias": 50,
    "distanciaEcosistemaKm": 2.8,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.08196,
      "lng": -80.18092
    },
    "administracion": [
      "Municipalidad Provincial de Morropón - Chulucanas"
    ],
    "tipoResiduo": "Residuos Urbanos y Cerámicos",
    "estadoFiscalizacion": "En evaluación para proyecto de relleno sanitario",
    "anioRegistro": 2023,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.67,
    "descripcion": "Ubicado en el sector Huapalas / salida hacia La Encantada, en el corredor rural de Chulucanas con combustión de residuos secos.",
    "imagenUrl": "chulucanas.svg",
    "poblacionCercana": "Caserío Huapalas a 800 m y La Encantada a 1.8 km",
    "habitantesRadioImpacto": "~8,200 hab",
    "propuestaReubicacion": "Clausura y habilitación de nueva planta de valorización y relleno sanitario provincial proyectado por MINAM.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 9,
    "codigoOefa": "OEFA-AD-200801-001",
    "nombre": "Botadero Sechura - Parachique / Médanos del Sur",
    "distrito": "Sechura",
    "provincia": "Sechura",
    "ubigeo": "200801",
    "categoria": "Recuperación",
    "extensionHa": 25,
    "toneladasDiarias": 10,
    "distanciaEcosistemaKm": 1.5,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.74617,
      "lng": -80.84338
    },
    "administracion": [
      "Municipalidad Provincial de Sechura"
    ],
    "tipoResiduo": "Residuos Municipales y Plásticos Pesqueros",
    "estadoFiscalizacion": "Supervisión Regular OEFA",
    "anioRegistro": 2023,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.65,
    "descripcion": "Área degradada a cielo abierto en médanos costeros al sur de Sechura (sector Parachique), sujeta a vientos alisios y dispersión eólica marina.",
    "imagenUrl": "sechura_medanos.svg",
    "poblacionCercana": "Caleta Parachique a 1.2 km y Puerto Nuevo a 950 m",
    "habitantesRadioImpacto": "~4,500 hab",
    "propuestaReubicacion": "Retiro de plásticos y confinamiento en fosa controlada alejada de la franja marina para evitar contaminación del estuario de Virrilá.",
    "zonaAptaReubicacion": "Desierto de Congorá - Pampas Sechura Este (Km 28)"
  },
  {
    "id": 10,
    "codigoOefa": "OEFA-AD-200706-001",
    "nombre": "Botadero Quebrada Máncora",
    "distrito": "Máncora",
    "provincia": "Talara",
    "ubigeo": "200706",
    "categoria": "Recuperación",
    "extensionHa": 2.81,
    "toneladasDiarias": 8,
    "distanciaEcosistemaKm": 1.1,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.13286,
      "lng": -81.06642
    },
    "administracion": [
      "Municipalidad Distrital de Máncora"
    ],
    "tipoResiduo": "Residuos Hoteleros y Comerciales",
    "estadoFiscalizacion": "Sanción Administrativa en Trámite",
    "anioRegistro": 2024,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.76,
    "descripcion": "Ubicado en la parte alta de la quebrada seca a 3.5 km al este del balneario turístico de Máncora, con afectación por quemas periódicas.",
    "imagenUrl": "mancora_quebrada.svg",
    "poblacionCercana": "Sector Máncora Chico y caseríos de quebrada a 900 m",
    "habitantesRadioImpacto": "~4,200 hab",
    "propuestaReubicacion": "Clausura técnica para eliminar quemas que perjudican el eje turístico. Alianza interdistrital con relleno sanitario de El Alto / Talara.",
    "zonaAptaReubicacion": "Meseta Tablazo Talara Norte (Desvío Panamericana Km 1160)"
  },
  {
    "id": 11,
    "codigoOefa": "OEFA-AD-200114-001",
    "nombre": "Botadero Tambogrande - Periferia Locuto",
    "distrito": "Tambogrande",
    "provincia": "Piura",
    "ubigeo": "200114",
    "categoria": "Recuperación",
    "extensionHa": 1.62,
    "toneladasDiarias": 29,
    "distanciaEcosistemaKm": 1.9,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -4.92127,
      "lng": -80.3522
    },
    "administracion": [
      "Municipalidad Distrital de Tambogrande"
    ],
    "tipoResiduo": "Residuos de Mercados y Agroindustria Frutícola",
    "estadoFiscalizacion": "Requerimiento de Mitigación Inmediata",
    "anioRegistro": 2023,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.68,
    "descripcion": "Emplazado al norte del río Piura en el sector rural hacia Locuto, receptor de residuos agrícolas y orgánicos del Valle de San Lorenzo.",
    "imagenUrl": "tambogrande.svg",
    "poblacionCercana": "Caserío El Frutal a 600 m y Comunidad de Locuto a 1.3 km",
    "habitantesRadioImpacto": "~7,800 hab",
    "propuestaReubicacion": "Clausura por cercanía al río Piura en crecidas de El Niño. Implementación de planta de compostaje para descartes frutícolas de mango y limón.",
    "zonaAptaReubicacion": "Pampas de Cruce Las Lomas - Margen Árida Alta"
  },
  {
    "id": 12,
    "codigoOefa": "OEFA-AD-200110-001",
    "nombre": "Botadero La Unión - El Tablazo",
    "distrito": "La Unión",
    "provincia": "Piura",
    "ubigeo": "200110",
    "categoria": "Recuperación",
    "extensionHa": 13.74,
    "toneladasDiarias": 22.5,
    "distanciaEcosistemaKm": 4.2,
    "presenciaQuema": false,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.39867,
      "lng": -80.81881
    },
    "administracion": [
      "Municipalidad Distrital de La Unión"
    ],
    "tipoResiduo": "Residuos Domiciliarios",
    "estadoFiscalizacion": "En proceso de adecuación ambiental",
    "anioRegistro": 2023,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.44,
    "descripcion": "Ubicado en la meseta árida de El Tablazo a lo largo de la vía carrozable La Tortuga - La Unión, en proceso de delimitación técnica.",
    "imagenUrl": "la_union.svg",
    "poblacionCercana": "Sector El Tablazo y Caserío Yapato a 1.4 km",
    "habitantesRadioImpacto": "~5,600 hab",
    "propuestaReubicacion": "Reconversión a Celda Transitoria mecanizada para el Bajo Piura.",
    "zonaAptaReubicacion": "Pampa Árida El Tablazo Oeste (Vía La Tortuga Km 8)"
  },
  {
    "id": 13,
    "codigoOefa": "OEFA-AD-200301-001",
    "nombre": "Botadero San Antonio - Cascapampa",
    "distrito": "Huancabamba",
    "provincia": "Huancabamba",
    "ubigeo": "200301",
    "categoria": "Recuperación",
    "extensionHa": 2.88,
    "toneladasDiarias": 10,
    "distanciaEcosistemaKm": 0.6,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.28381,
      "lng": -79.46582
    },
    "administracion": [
      "Municipalidad Provincial de Huancabamba"
    ],
    "tipoResiduo": "Residuos Urbanos de Zona Andina",
    "estadoFiscalizacion": "Alerta por riesgo geodinámico en lluvias",
    "anioRegistro": 2022,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.64,
    "descripcion": "Localizado en ladera de montaña a lo largo de la ruta PE-02A en el sector Cascapampa. Vulnerable a escorrentía superficial en época de lluvias.",
    "imagenUrl": "huancabamba.svg",
    "poblacionCercana": "Caserío Cascapampa a 500 m",
    "habitantesRadioImpacto": "~2,100 hab",
    "propuestaReubicacion": "Clausura urgente por riesgo de deslizamiento geodinámico sobre quebradas andinas en lluvias intensas. Reubicación en tramo llano intercuenca.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 14,
    "codigoOefa": "OEFA-AD-200201-001",
    "nombre": "Botadero Yanchalá - Chanuran",
    "distrito": "Ayabaca",
    "provincia": "Ayabaca",
    "ubigeo": "200201",
    "categoria": "Recuperación",
    "extensionHa": 0.8,
    "toneladasDiarias": 4,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.64658,
      "lng": -79.734
    },
    "administracion": [
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Orgánicos y Domiciliarios",
    "estadoFiscalizacion": "Ficha Técnica de Cierre Presentada",
    "anioRegistro": 2023,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.38,
    "descripcion": "Emplazado en fosa rural del sector Chanuran hacia Yanchalá, de baja tasa diaria de generación y sin quemas activas.",
    "imagenUrl": "ayabaca.svg",
    "poblacionCercana": "Sector Chanuran y Yanchalá a 800 m",
    "habitantesRadioImpacto": "~1,900 hab",
    "propuestaReubicacion": "Clausura y fosa de compostaje rural para el 80% de materia orgánica.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 15,
    "codigoOefa": "OEFA-AD-200111-001",
    "nombre": "Botadero Las Lomas - Vía Chipillico",
    "distrito": "Las Lomas",
    "provincia": "Piura",
    "ubigeo": "200111",
    "categoria": "Recuperación",
    "extensionHa": 3.3,
    "toneladasDiarias": 12,
    "distanciaEcosistemaKm": 2.5,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -4.64094,
      "lng": -80.23678
    },
    "administracion": [
      "Municipalidad Distrital de Las Lomas"
    ],
    "tipoResiduo": "Residuos Urbanos y Agrícolas",
    "estadoFiscalizacion": "Supervisión Programada OEFA 2026",
    "anioRegistro": 2023,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.61,
    "descripcion": "Ubicado al norte de Las Lomas en la trocha carrozable hacia el Valle del Chipillico, con presencia de quemas de residuos secos.",
    "imagenUrl": "las_lomas.svg",
    "poblacionCercana": "Caseríos periféricos de Las Lomas a 900 m",
    "habitantesRadioImpacto": "~3,400 hab",
    "propuestaReubicacion": "Clausura y traslado fuera del valle irrigado del Chipillico.",
    "zonaAptaReubicacion": "Pampas de Cruce Las Lomas - Margen Árida Alta"
  },
  {
    "id": 16,
    "codigoOefa": "OEFA-AD-200602-001",
    "nombre": "Botadero Sullana Sur - Zona Industrial I",
    "distrito": "Bellavista",
    "provincia": "Sullana",
    "ubigeo": "200602",
    "categoria": "Recuperación",
    "extensionHa": 2,
    "toneladasDiarias": 12,
    "distanciaEcosistemaKm": 3,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -4.91636,
      "lng": -80.67244
    },
    "administracion": [
      "Municipalidad Provincial de Sullana",
      "Municipalidad Distrital de Bellavista"
    ],
    "tipoResiduo": "Residuos Comerciales y Desmonte",
    "estadoFiscalizacion": "Fiscalización por quema de plásticos",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.62,
    "descripcion": "Área degradada en la Zona Industrial I en el límite de los distritos de Sullana y Bellavista, utilizada para disposición de residuos comerciales.",
    "imagenUrl": "bellavista.svg",
    "poblacionCercana": "Asentamiento Jesús María y Villa El Salvador a 500 m",
    "habitantesRadioImpacto": "~15,000 hab",
    "propuestaReubicacion": "Clausura total de vertido informal en zona industrial contigua a viviendas. Centralización en el relleno sanitario provincial.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 17,
    "codigoOefa": "OEFA-AD-200505-001",
    "nombre": "Botadero Colán - Las Arenas Altas",
    "distrito": "Colán",
    "provincia": "Paita",
    "ubigeo": "200505",
    "categoria": "Recuperación",
    "extensionHa": 5.42,
    "toneladasDiarias": 1.2,
    "distanciaEcosistemaKm": 3.8,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.91327,
      "lng": -81.04535
    },
    "administracion": [
      "Municipalidad Distrital de Colán"
    ],
    "tipoResiduo": "Residuos Domiciliarios y Turísticos",
    "estadoFiscalizacion": "Exhortación OEFA por cercanía a vía interoceánica",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.58,
    "descripcion": "Localizado en la meseta desértica de Las Arenas Altas en Pueblo Nuevo de Colán, a 8 km tierra adentro de la bahía y zona balnearia.",
    "imagenUrl": "colan.svg",
    "poblacionCercana": "Pueblo Nuevo de Colán a 1.2 km",
    "habitantesRadioImpacto": "~3,100 hab",
    "propuestaReubicacion": "Mantenimiento de celda seca alejada del balneario con cobertura diaria de arena para mitigar dispersión por vientos.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 18,
    "codigoOefa": "OEFA-AD-200605-001",
    "nombre": "Botadero Marcavelica - La Bobeda / Samán",
    "distrito": "Marcavelica",
    "provincia": "Sullana",
    "ubigeo": "200605",
    "categoria": "Recuperación",
    "extensionHa": 1.59,
    "toneladasDiarias": 4.5,
    "distanciaEcosistemaKm": 2.2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.86692,
      "lng": -80.7082
    },
    "administracion": [
      "Municipalidad Distrital de Marcavelica"
    ],
    "tipoResiduo": "Residuos Rurales y Agrícolas",
    "estadoFiscalizacion": "Registro de control local 2025",
    "anioRegistro": 2023,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.42,
    "descripcion": "Punto de acumulación y descarga en el sector rural La Bobeda hacia Samán y Mallaritos, colindante con vías de penetración agrícola.",
    "imagenUrl": "marcavelica.svg",
    "poblacionCercana": "Caserío La Bobeda y Mallaritos a 750 m",
    "habitantesRadioImpacto": "~4,100 hab",
    "propuestaReubicacion": "Erradicación de puntos críticos y entrega directa a compactadores hacia relleno provincial.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 19,
    "codigoOefa": "OEFA-AD-200703-001",
    "nombre": "Botadero Negritos - Planicie Sección 23",
    "distrito": "La Brea (Negritos)",
    "provincia": "Talara",
    "ubigeo": "200703",
    "categoria": "Recuperación",
    "extensionHa": 1.37,
    "toneladasDiarias": 4,
    "distanciaEcosistemaKm": 2.4,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.63498,
      "lng": -81.29427
    },
    "administracion": [
      "Municipalidad Distrital de La Brea"
    ],
    "tipoResiduo": "Residuos Urbanos e Industriales Ligeros",
    "estadoFiscalizacion": "Monitoreo Ambiental OEFA",
    "anioRegistro": 2023,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.41,
    "descripcion": "Emplazado en la planicie desértica de la Sección 23, al noreste de Negritos y alejado de las zonas urbanas de Punta Pariñas.",
    "imagenUrl": "negritos.svg",
    "poblacionCercana": "Asentamiento 1 de Junio a 1.3 km",
    "habitantesRadioImpacto": "~3,900 hab",
    "propuestaReubicacion": "Clausura y derivación hacia celda mancomunada de la provincia de Talara.",
    "zonaAptaReubicacion": "Meseta Tablazo de Talara Este (PE-1N Km 1145)"
  },
  {
    "id": 20,
    "codigoOefa": "OEFA-AD-200702-001",
    "nombre": "Botadero El Alto - Meseta Cabo Blanco",
    "distrito": "El Alto",
    "provincia": "Talara",
    "ubigeo": "200702",
    "categoria": "Recuperación",
    "extensionHa": 13.5,
    "toneladasDiarias": 4,
    "distanciaEcosistemaKm": 1,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.24495,
      "lng": -81.20077
    },
    "administracion": [
      "Municipalidad Distrital de El Alto"
    ],
    "tipoResiduo": "Residuos Urbanos",
    "estadoFiscalizacion": "En plan de intervención 2026",
    "anioRegistro": 2023,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.39,
    "descripcion": "Ubicado en fosa seca en la meseta quebradiza al norte de El Alto hacia la bajada de Cabo Blanco, con bajo flujo diario.",
    "imagenUrl": "el_alto.svg",
    "poblacionCercana": "Sector norte de El Alto a 1.1 km",
    "habitantesRadioImpacto": "~2,800 hab",
    "propuestaReubicacion": "Tratamiento en fosa seca y derivación hacia celda provincial de Talara.",
    "zonaAptaReubicacion": "Meseta Tablazo Talara Norte (Desvío Panamericana Km 1160)"
  },
  {
    "id": 21,
    "codigoOefa": "OEFA-AD-200107-2240",
    "nombre": "Botadero S/N - Cura Mori",
    "distrito": "Cura Mori",
    "provincia": "Piura",
    "ubigeo": "200107",
    "categoria": "Recuperación",
    "extensionHa": 0.26,
    "toneladasDiarias": 10.8,
    "distanciaEcosistemaKm": 1.2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.32279,
      "lng": -80.648691
    },
    "administracion": [
      "Municipalidad Distrital de Cura Mori",
      "Municipalidad Provincial de Piura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Cura Mori, provincia de Piura. Registra una extensión de 0.26 ha con disposición estimada de 10.8 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Cura Mori a < 1 km",
    "habitantesRadioImpacto": "~4536 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Desierto de Sechura - Sector Catacaos Sur (Km 982) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Desierto de Sechura - Sector Catacaos Sur (Km 982)"
  },
  {
    "id": 22,
    "codigoOefa": "OEFA-AD-200209-9689",
    "nombre": "Botadero Municipal - Sicchez",
    "distrito": "Sícchez",
    "provincia": "Ayabaca",
    "ubigeo": "200209",
    "categoria": "Recuperación",
    "extensionHa": 0.22,
    "toneladasDiarias": 5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.573925,
      "lng": -79.757045
    },
    "administracion": [
      "Municipalidad Distrital de Sícchez",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Sícchez, provincia de Ayabaca. Registra una extensión de 0.22 ha con disposición estimada de 5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Sícchez a < 1 km",
    "habitantesRadioImpacto": "~2100 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 23,
    "codigoOefa": "OEFA-AD-200307-2241",
    "nombre": "Botadero Municipal - Sondor",
    "distrito": "Sóndor",
    "provincia": "Huancabamba",
    "ubigeo": "200307",
    "categoria": "Recuperación",
    "extensionHa": 0.26,
    "toneladasDiarias": 1,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.332805,
      "lng": -79.416828
    },
    "administracion": [
      "Municipalidad Distrital de Sóndor",
      "Municipalidad Provincial de Huancabamba"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Sóndor, provincia de Huancabamba. Registra una extensión de 0.26 ha con disposición estimada de 1 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Sóndor a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 24,
    "codigoOefa": "OEFA-AD-200308-0386",
    "nombre": "Botadero Municipal - Sondorillo",
    "distrito": "Sondorillo",
    "provincia": "Huancabamba",
    "ubigeo": "200308",
    "categoria": "Recuperación",
    "extensionHa": 0.14,
    "toneladasDiarias": 0.4,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.345788,
      "lng": -79.420353
    },
    "administracion": [
      "Municipalidad Distrital de Sondorillo",
      "Municipalidad Provincial de Huancabamba"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Sondorillo, provincia de Huancabamba. Registra una extensión de 0.14 ha con disposición estimada de 0.4 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Sondorillo a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 25,
    "codigoOefa": "OEFA-AD-200210-9721",
    "nombre": "Botadero Municipal - Suyo",
    "distrito": "Suyo",
    "provincia": "Ayabaca",
    "ubigeo": "200210",
    "categoria": "Recuperación",
    "extensionHa": 0.74,
    "toneladasDiarias": 5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.499005,
      "lng": -79.996819
    },
    "administracion": [
      "Municipalidad Distrital de Suyo",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Suyo, provincia de Ayabaca. Registra una extensión de 0.74 ha con disposición estimada de 5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Suyo a < 1 km",
    "habitantesRadioImpacto": "~2100 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 26,
    "codigoOefa": "OEFA-AD-200506-1200",
    "nombre": "Botadero Municipal - Tamarindo",
    "distrito": "Tamarindo",
    "provincia": "Paita",
    "ubigeo": "200506",
    "categoria": "Recuperación",
    "extensionHa": 1.73,
    "toneladasDiarias": 2,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.864469,
      "lng": -80.985439
    },
    "administracion": [
      "Municipalidad Distrital de Tamarindo",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Tamarindo, provincia de Paita. Registra una extensión de 1.73 ha con disposición estimada de 2 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Tamarindo a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 27,
    "codigoOefa": "OEFA-AD-200507-0301",
    "nombre": "Botadero Municipal - Vichayal",
    "distrito": "Vichayal",
    "provincia": "Paita",
    "ubigeo": "200507",
    "categoria": "Recuperación",
    "extensionHa": 0.35,
    "toneladasDiarias": 4,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.857539,
      "lng": -81.055381
    },
    "administracion": [
      "Municipalidad Distrital de Vichayal",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Vichayal, provincia de Paita. Registra una extensión de 0.35 ha con disposición estimada de 4 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Vichayal a < 1 km",
    "habitantesRadioImpacto": "~1680 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 28,
    "codigoOefa": "OEFA-AD-200410-9726",
    "nombre": "Botadero Municipal - Yamango",
    "distrito": "Yamango",
    "provincia": "Morropón",
    "ubigeo": "200410",
    "categoria": "Recuperación",
    "extensionHa": 0.05,
    "toneladasDiarias": 2,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.204036,
      "lng": -79.77676
    },
    "administracion": [
      "Municipalidad Distrital de Yamango",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Yamango, provincia de Morropón. Registra una extensión de 0.05 ha con disposición estimada de 2 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Yamango a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 29,
    "codigoOefa": "OEFA-AD-200108-0338",
    "nombre": "Botadero Sector Panamericana - El Tallan",
    "distrito": "El Tallán",
    "provincia": "Piura",
    "ubigeo": "200108",
    "categoria": "Recuperación",
    "extensionHa": 2.19,
    "toneladasDiarias": 2,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.429363,
      "lng": -80.590115
    },
    "administracion": [
      "Municipalidad Distrital de El Tallán",
      "Municipalidad Provincial de Piura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de El Tallán, provincia de Piura. Registra una extensión de 2.19 ha con disposición estimada de 2 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de El Tallán a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Desierto de Sechura - Sector Catacaos Sur (Km 982) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Desierto de Sechura - Sector Catacaos Sur (Km 982)"
  },
  {
    "id": 30,
    "codigoOefa": "OEFA-AD-200701-9780",
    "nombre": "Botadero Municipal - Pariñas",
    "distrito": "Pariñas (Talara)",
    "provincia": "Talara",
    "ubigeo": "200701",
    "categoria": "Recuperación",
    "extensionHa": 1.65,
    "toneladasDiarias": 30,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.549547,
      "lng": -81.261746
    },
    "administracion": [
      "Municipalidad Distrital de Pariñas (Talara)",
      "Municipalidad Provincial de Talara"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.71,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Pariñas (Talara), provincia de Talara. Registra una extensión de 1.65 ha con disposición estimada de 30 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Pariñas (Talara) a < 1 km",
    "habitantesRadioImpacto": "~12600 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Meseta Tablazo de Talara Este (PE-1N Km 1145) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Meseta Tablazo de Talara Este (PE-1N Km 1145)"
  },
  {
    "id": 31,
    "codigoOefa": "OEFA-AD-200806-0336",
    "nombre": "Botadero Municipal Sector La Antena - Vice",
    "distrito": "Vice",
    "provincia": "Sechura",
    "ubigeo": "200806",
    "categoria": "Recuperación",
    "extensionHa": 55.34,
    "toneladasDiarias": 25,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.494619,
      "lng": -80.827982
    },
    "administracion": [
      "Municipalidad Distrital de Vice",
      "Municipalidad Provincial de Sechura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.8,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Vice, provincia de Sechura. Registra una extensión de 55.34 ha con disposición estimada de 25 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Vice a < 1 km",
    "habitantesRadioImpacto": "~10500 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Desierto de Congorá - Pampas Sechura Este (Km 28) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Desierto de Congorá - Pampas Sechura Este (Km 28)"
  },
  {
    "id": 32,
    "codigoOefa": "OEFA-AD-200507-1222",
    "nombre": "Botadero La Chivera - Vichayal",
    "distrito": "Vichayal",
    "provincia": "Paita",
    "ubigeo": "200507",
    "categoria": "Recuperación",
    "extensionHa": 1.35,
    "toneladasDiarias": 1.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -4.850284,
      "lng": -81.09444
    },
    "administracion": [
      "Municipalidad Distrital de Vichayal",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Vichayal, provincia de Paita. Registra una extensión de 1.35 ha con disposición estimada de 1.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Vichayal a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 33,
    "codigoOefa": "OEFA-AD-200209-2390",
    "nombre": "Botadero El Noque - Sicchez",
    "distrito": "Sícchez",
    "provincia": "Ayabaca",
    "ubigeo": "200209",
    "categoria": "Recuperación",
    "extensionHa": 0.27,
    "toneladasDiarias": 0.2,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.559383,
      "lng": -79.786368
    },
    "administracion": [
      "Municipalidad Distrital de Sícchez",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Sícchez, provincia de Ayabaca. Registra una extensión de 0.27 ha con disposición estimada de 0.2 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Sícchez a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 34,
    "codigoOefa": "OEFA-AD-200110-0201",
    "nombre": "Botadero S/N - La Unión",
    "distrito": "La Unión",
    "provincia": "Piura",
    "ubigeo": "200110",
    "categoria": "Recuperación",
    "extensionHa": 1.62,
    "toneladasDiarias": 15,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.375227,
      "lng": -80.792136
    },
    "administracion": [
      "Municipalidad Distrital de La Unión",
      "Municipalidad Provincial de Piura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de La Unión, provincia de Piura. Registra una extensión de 1.62 ha con disposición estimada de 15 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de La Unión a < 1 km",
    "habitantesRadioImpacto": "~6300 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Árida El Tablazo Oeste (Vía La Tortuga Km 8) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Árida El Tablazo Oeste (Vía La Tortuga Km 8)"
  },
  {
    "id": 35,
    "codigoOefa": "OEFA-AD-200206-1143",
    "nombre": "Botadero Parque de Tratamiento Las Juntas - Pacaipampa",
    "distrito": "Pacaipampa",
    "provincia": "Ayabaca",
    "ubigeo": "200206",
    "categoria": "Recuperación",
    "extensionHa": 0.26,
    "toneladasDiarias": 0.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.998406,
      "lng": -79.699503
    },
    "administracion": [
      "Municipalidad Distrital de Pacaipampa",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Pacaipampa, provincia de Ayabaca. Registra una extensión de 0.26 ha con disposición estimada de 0.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Pacaipampa a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 36,
    "codigoOefa": "OEFA-AD-200207-9709",
    "nombre": "Botadero Sector Hogueron - Paimas",
    "distrito": "Paimas",
    "provincia": "Ayabaca",
    "ubigeo": "200207",
    "categoria": "Recuperación",
    "extensionHa": 0.52,
    "toneladasDiarias": 2.1,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.632668,
      "lng": -80.060489
    },
    "administracion": [
      "Municipalidad Distrital de Paimas",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Paimas, provincia de Ayabaca. Registra una extensión de 0.52 ha con disposición estimada de 2.1 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Paimas a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Cruce Las Lomas - Margen Árida Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Cruce Las Lomas - Margen Árida Alta"
  },
  {
    "id": 37,
    "codigoOefa": "OEFA-AD-200408-9703",
    "nombre": "Botadero S/N - Santa Catalina de Mossa",
    "distrito": "Santa Catalina de Mossa",
    "provincia": "Morropón",
    "ubigeo": "200408",
    "categoria": "Recuperación",
    "extensionHa": 0.07,
    "toneladasDiarias": 5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.111,
      "lng": -79.893086
    },
    "administracion": [
      "Municipalidad Distrital de Santa Catalina de Mossa",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Santa Catalina de Mossa, provincia de Morropón. Registra una extensión de 0.07 ha con disposición estimada de 5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Santa Catalina de Mossa a < 1 km",
    "habitantesRadioImpacto": "~2100 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 38,
    "codigoOefa": "OEFA-AD-200502-9690",
    "nombre": "Botadero Municipal - Amotape",
    "distrito": "Amotape",
    "provincia": "Paita",
    "ubigeo": "200502",
    "categoria": "Recuperación",
    "extensionHa": 0.57,
    "toneladasDiarias": 1,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.83078,
      "lng": -81.020913
    },
    "administracion": [
      "Municipalidad Distrital de Amotape",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Amotape, provincia de Paita. Registra una extensión de 0.57 ha con disposición estimada de 1 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Amotape a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 39,
    "codigoOefa": "OEFA-AD-200803-0737",
    "nombre": "Botadero Municipal - Bernal",
    "distrito": "Bernal",
    "provincia": "Sechura",
    "ubigeo": "200803",
    "categoria": "Recuperación",
    "extensionHa": 4.5,
    "toneladasDiarias": 7,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.479464,
      "lng": -80.71135
    },
    "administracion": [
      "Municipalidad Distrital de Bernal",
      "Municipalidad Provincial de Sechura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Bernal, provincia de Sechura. Registra una extensión de 4.5 ha con disposición estimada de 7 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Bernal a < 1 km",
    "habitantesRadioImpacto": "~2940 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Desierto de Sechura - Sector Catacaos Sur (Km 982) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Desierto de Sechura - Sector Catacaos Sur (Km 982)"
  },
  {
    "id": 40,
    "codigoOefa": "OEFA-AD-200402-9636",
    "nombre": "Botadero Municipal - Buenos Aires",
    "distrito": "Buenos Aires",
    "provincia": "Morropón",
    "ubigeo": "200402",
    "categoria": "Recuperación",
    "extensionHa": 1.7,
    "toneladasDiarias": 4,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.288741,
      "lng": -79.953825
    },
    "administracion": [
      "Municipalidad Distrital de Buenos Aires",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Buenos Aires, provincia de Morropón. Registra una extensión de 1.7 ha con disposición estimada de 4 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Buenos Aires a < 1 km",
    "habitantesRadioImpacto": "~1680 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 41,
    "codigoOefa": "OEFA-AD-200403-9657",
    "nombre": "Botadero Municipal - Chalaco",
    "distrito": "Chalaco",
    "provincia": "Morropón",
    "ubigeo": "200403",
    "categoria": "Recuperación",
    "extensionHa": 0.14,
    "toneladasDiarias": 0.6,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.04534,
      "lng": -79.794909
    },
    "administracion": [
      "Municipalidad Distrital de Chalaco",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Chalaco, provincia de Morropón. Registra una extensión de 0.14 ha con disposición estimada de 0.6 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Chalaco a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 42,
    "codigoOefa": "OEFA-AD-200503-2402",
    "nombre": "Botadero Municipal - Arenal",
    "distrito": "Arenal",
    "provincia": "Paita",
    "ubigeo": "200503",
    "categoria": "Recuperación",
    "extensionHa": 8.16,
    "toneladasDiarias": 0.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.890224,
      "lng": -81.041031
    },
    "administracion": [
      "Municipalidad Distrital de Arenal",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.7,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Arenal, provincia de Paita. Registra una extensión de 8.16 ha con disposición estimada de 0.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Arenal a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 43,
    "codigoOefa": "OEFA-AD-200804-0366",
    "nombre": "Botadero Municipal - Cristo Nos Valga",
    "distrito": "Cristo Nos Valga",
    "provincia": "Sechura",
    "ubigeo": "200804",
    "categoria": "Recuperación",
    "extensionHa": 0.15,
    "toneladasDiarias": 3,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.481044,
      "lng": -80.710105
    },
    "administracion": [
      "Municipalidad Distrital de Cristo Nos Valga",
      "Municipalidad Provincial de Sechura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Cristo Nos Valga, provincia de Sechura. Registra una extensión de 0.15 ha con disposición estimada de 3 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Cristo Nos Valga a < 1 km",
    "habitantesRadioImpacto": "~1260 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Desierto de Sechura - Sector Catacaos Sur (Km 982) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Desierto de Sechura - Sector Catacaos Sur (Km 982)"
  },
  {
    "id": 44,
    "codigoOefa": "OEFA-AD-200201-1074",
    "nombre": "Municipalidad Provincial de Ayabaca - Ayabaca",
    "distrito": "Ayabaca",
    "provincia": "Ayabaca",
    "ubigeo": "200201",
    "categoria": "Recuperación",
    "extensionHa": 0.42,
    "toneladasDiarias": 5.6,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.667276,
      "lng": -79.748961
    },
    "administracion": [
      "Municipalidad Distrital de Ayabaca",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Ayabaca, provincia de Ayabaca. Registra una extensión de 0.42 ha con disposición estimada de 5.6 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Ayabaca a < 1 km",
    "habitantesRadioImpacto": "~2352 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 45,
    "codigoOefa": "OEFA-AD-200110-9691",
    "nombre": "Botadero S/N - La Unión",
    "distrito": "La Unión",
    "provincia": "Piura",
    "ubigeo": "200110",
    "categoria": "Recuperación",
    "extensionHa": 20.9,
    "toneladasDiarias": 37.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.395415,
      "lng": -80.786381
    },
    "administracion": [
      "Municipalidad Distrital de La Unión",
      "Municipalidad Provincial de Piura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.8,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de La Unión, provincia de Piura. Registra una extensión de 20.9 ha con disposición estimada de 37.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de La Unión a < 1 km",
    "habitantesRadioImpacto": "~15750 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Árida El Tablazo Oeste (Vía La Tortuga Km 8) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Árida El Tablazo Oeste (Vía La Tortuga Km 8)"
  },
  {
    "id": 46,
    "codigoOefa": "OEFA-AD-200704-9708",
    "nombre": "Botadero Municipal - Lobitos",
    "distrito": "Lobitos",
    "provincia": "Talara",
    "ubigeo": "200704",
    "categoria": "Recuperación",
    "extensionHa": 0.54,
    "toneladasDiarias": 0.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.440486,
      "lng": -81.266566
    },
    "administracion": [
      "Municipalidad Distrital de Lobitos",
      "Municipalidad Provincial de Talara"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Lobitos, provincia de Talara. Registra una extensión de 0.54 ha con disposición estimada de 0.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Lobitos a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Meseta Tablazo de Talara Este (PE-1N Km 1145) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Meseta Tablazo de Talara Este (PE-1N Km 1145)"
  },
  {
    "id": 47,
    "codigoOefa": "OEFA-AD-200606-9847",
    "nombre": "Botadero Municipal - Miguel Checa",
    "distrito": "Miguel Checa",
    "provincia": "Sullana",
    "ubigeo": "200606",
    "categoria": "Recuperación",
    "extensionHa": 3.11,
    "toneladasDiarias": 4,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.91379,
      "lng": -80.821053
    },
    "administracion": [
      "Municipalidad Distrital de Miguel Checa",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Miguel Checa, provincia de Sullana. Registra una extensión de 3.11 ha con disposición estimada de 4 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Miguel Checa a < 1 km",
    "habitantesRadioImpacto": "~1680 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas Áridas de Somate Alto - Valle del Chira conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 48,
    "codigoOefa": "OEFA-AD-200205-9725",
    "nombre": "Botadero Municipal - Montero",
    "distrito": "Montero",
    "provincia": "Ayabaca",
    "ubigeo": "200205",
    "categoria": "Recuperación",
    "extensionHa": 0.16,
    "toneladasDiarias": 0.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.650048,
      "lng": -79.888981
    },
    "administracion": [
      "Municipalidad Distrital de Montero",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Montero, provincia de Ayabaca. Registra una extensión de 0.16 ha con disposición estimada de 0.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Montero a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 49,
    "codigoOefa": "OEFA-AD-200605-9895",
    "nombre": "Botadero Salitral - Marcavelica",
    "distrito": "Marcavelica",
    "provincia": "Sullana",
    "ubigeo": "200605",
    "categoria": "Recuperación",
    "extensionHa": 0.87,
    "toneladasDiarias": 3,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.825945,
      "lng": -80.701582
    },
    "administracion": [
      "Municipalidad Distrital de Marcavelica",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Marcavelica, provincia de Sullana. Registra una extensión de 0.87 ha con disposición estimada de 3 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Marcavelica a < 1 km",
    "habitantesRadioImpacto": "~1260 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas Áridas de Somate Alto - Valle del Chira conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 50,
    "codigoOefa": "OEFA-AD-200114-0391",
    "nombre": "Botadero del Centro Poblado de Malingas - Tambo Grande",
    "distrito": "Tambogrande",
    "provincia": "Piura",
    "ubigeo": "200114",
    "categoria": "Recuperación",
    "extensionHa": 0.62,
    "toneladasDiarias": 5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -4.949221,
      "lng": -80.256342
    },
    "administracion": [
      "Municipalidad Distrital de Tambogrande",
      "Municipalidad Provincial de Piura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Tambogrande, provincia de Piura. Registra una extensión de 0.62 ha con disposición estimada de 5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Tambogrande a < 1 km",
    "habitantesRadioImpacto": "~2100 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 51,
    "codigoOefa": "OEFA-AD-200409-0390",
    "nombre": "Botadero del Caserío Ñoma - Santo Domingo",
    "distrito": "Santo Domingo",
    "provincia": "Morropón",
    "ubigeo": "200409",
    "categoria": "Recuperación",
    "extensionHa": 0.06,
    "toneladasDiarias": 0.1,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.027218,
      "lng": -79.831546
    },
    "administracion": [
      "Municipalidad Distrital de Santo Domingo",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Santo Domingo, provincia de Morropón. Registra una extensión de 0.06 ha con disposición estimada de 0.1 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Santo Domingo a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 52,
    "codigoOefa": "OEFA-AD-200302-9933",
    "nombre": "Botadero Municipal del Sector Hualtacal - Canchaque",
    "distrito": "Canchaque",
    "provincia": "Huancabamba",
    "ubigeo": "200302",
    "categoria": "Recuperación",
    "extensionHa": 0.65,
    "toneladasDiarias": 12,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.414887,
      "lng": -79.70777
    },
    "administracion": [
      "Municipalidad Distrital de Canchaque",
      "Municipalidad Provincial de Huancabamba"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Canchaque, provincia de Huancabamba. Registra una extensión de 0.65 ha con disposición estimada de 12 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Canchaque a < 1 km",
    "habitantesRadioImpacto": "~5040 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 53,
    "codigoOefa": "OEFA-AD-200405-9986",
    "nombre": "Botadero Municipal - Morropón",
    "distrito": "Morropón",
    "provincia": "Morropón",
    "ubigeo": "200405",
    "categoria": "Recuperación",
    "extensionHa": 3.81,
    "toneladasDiarias": 8.3,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.168722,
      "lng": -80.008773
    },
    "administracion": [
      "Municipalidad Distrital de Morropón",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Morropón, provincia de Morropón. Registra una extensión de 3.81 ha con disposición estimada de 8.3 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Morropón a < 1 km",
    "habitantesRadioImpacto": "~3486 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 54,
    "codigoOefa": "OEFA-AD-200607-1009",
    "nombre": "Botadero Municipal - Querecotillo",
    "distrito": "Querecotillo",
    "provincia": "Sullana",
    "ubigeo": "200607",
    "categoria": "Recuperación",
    "extensionHa": 8,
    "toneladasDiarias": 10,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.782846,
      "lng": -80.635148
    },
    "administracion": [
      "Municipalidad Distrital de Querecotillo",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "ALTO",
    "scorePrioridad": 0.7,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Querecotillo, provincia de Sullana. Registra una extensión de 8 ha con disposición estimada de 10 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Querecotillo a < 1 km",
    "habitantesRadioImpacto": "~4200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas Áridas de Somate Alto - Valle del Chira conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 55,
    "codigoOefa": "OEFA-AD-200608-9673",
    "nombre": "Botadero Municipal - Salitral",
    "distrito": "Salitral",
    "provincia": "Morropón",
    "ubigeo": "200608",
    "categoria": "Recuperación",
    "extensionHa": 0.03,
    "toneladasDiarias": 4.4,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.339459,
      "lng": -79.826937
    },
    "administracion": [
      "Municipalidad Distrital de Salitral",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Salitral, provincia de Morropón. Registra una extensión de 0.03 ha con disposición estimada de 4.4 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Salitral a < 1 km",
    "habitantesRadioImpacto": "~1848 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 56,
    "codigoOefa": "OEFA-AD-200407-0738",
    "nombre": "Botadero Municipal - San Juan de Bigote",
    "distrito": "San Juan de Bigote",
    "provincia": "Morropón",
    "ubigeo": "200407",
    "categoria": "Recuperación",
    "extensionHa": 0.88,
    "toneladasDiarias": 6,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.32366,
      "lng": -79.812477
    },
    "administracion": [
      "Municipalidad Distrital de San Juan de Bigote",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de San Juan de Bigote, provincia de Morropón. Registra una extensión de 0.88 ha con disposición estimada de 6 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de San Juan de Bigote a < 1 km",
    "habitantesRadioImpacto": "~2520 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 57,
    "codigoOefa": "OEFA-AD-200608-9758",
    "nombre": "Botadero Municipal - Salitral",
    "distrito": "Salitral",
    "provincia": "Morropón",
    "ubigeo": "200608",
    "categoria": "Recuperación",
    "extensionHa": 0.39,
    "toneladasDiarias": 0.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.450583,
      "lng": -79.749308
    },
    "administracion": [
      "Municipalidad Distrital de Salitral",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Salitral, provincia de Morropón. Registra una extensión de 0.39 ha con disposición estimada de 0.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Salitral a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 58,
    "codigoOefa": "OEFA-AD-200409-9685",
    "nombre": "Botadero Municipal - Santo Domingo",
    "distrito": "Santo Domingo",
    "provincia": "Morropón",
    "ubigeo": "200409",
    "categoria": "Recuperación",
    "extensionHa": 0.38,
    "toneladasDiarias": 0.8,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.036076,
      "lng": -79.875354
    },
    "administracion": [
      "Municipalidad Distrital de Santo Domingo",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Santo Domingo, provincia de Morropón. Registra una extensión de 0.38 ha con disposición estimada de 0.8 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Santo Domingo a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 59,
    "codigoOefa": "OEFA-AD-200208-9674",
    "nombre": "Botadero Municipal - Sapillica",
    "distrito": "Sapillica",
    "provincia": "Ayabaca",
    "ubigeo": "200208",
    "categoria": "Recuperación",
    "extensionHa": 0.19,
    "toneladasDiarias": 2,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -4.777679,
      "lng": -80.018684
    },
    "administracion": [
      "Municipalidad Distrital de Sapillica",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Sapillica, provincia de Ayabaca. Registra una extensión de 0.19 ha con disposición estimada de 2 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Sapillica a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 60,
    "codigoOefa": "OEFA-AD-200109-0067",
    "nombre": "Botadero Sinchao Grande - La Arena",
    "distrito": "La Arena",
    "provincia": "Piura",
    "ubigeo": "200109",
    "categoria": "Recuperación",
    "extensionHa": 0.28,
    "toneladasDiarias": 0.2,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.403631,
      "lng": -80.681346
    },
    "administracion": [
      "Municipalidad Distrital de La Arena",
      "Municipalidad Provincial de Piura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de La Arena, provincia de Piura. Registra una extensión de 0.28 ha con disposición estimada de 0.2 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de La Arena a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Desierto de Sechura - Sector Catacaos Sur (Km 982) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Desierto de Sechura - Sector Catacaos Sur (Km 982)"
  },
  {
    "id": 61,
    "codigoOefa": "OEFA-AD-200304-9713",
    "nombre": "Botadero Municipal - Huarmaca",
    "distrito": "Huarmaca",
    "provincia": "Huancabamba",
    "ubigeo": "200304",
    "categoria": "Recuperación",
    "extensionHa": 0.08,
    "toneladasDiarias": 21,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.580662,
      "lng": -79.524199
    },
    "administracion": [
      "Municipalidad Distrital de Huarmaca",
      "Municipalidad Provincial de Huancabamba"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.68,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Huarmaca, provincia de Huancabamba. Registra una extensión de 0.08 ha con disposición estimada de 21 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Huarmaca a < 1 km",
    "habitantesRadioImpacto": "~8820 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 62,
    "codigoOefa": "OEFA-AD-200603-0359",
    "nombre": "Botadero Municipal - Ignacio Escudero",
    "distrito": "Ignacio Escudero",
    "provincia": "Sullana",
    "ubigeo": "200603",
    "categoria": "Recuperación",
    "extensionHa": 1.92,
    "toneladasDiarias": 35,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.829466,
      "lng": -80.881139
    },
    "administracion": [
      "Municipalidad Distrital de Ignacio Escudero",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.68,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Ignacio Escudero, provincia de Sullana. Registra una extensión de 1.92 ha con disposición estimada de 35 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Ignacio Escudero a < 1 km",
    "habitantesRadioImpacto": "~14700 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas Áridas de Somate Alto - Valle del Chira conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 63,
    "codigoOefa": "OEFA-AD-200203-9830",
    "nombre": "Botadero Municipal - Jilili",
    "distrito": "Jililí",
    "provincia": "Ayabaca",
    "ubigeo": "200203",
    "categoria": "Recuperación",
    "extensionHa": 0.05,
    "toneladasDiarias": 2,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.57669,
      "lng": -79.813767
    },
    "administracion": [
      "Municipalidad Distrital de Jililí",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Jililí, provincia de Ayabaca. Registra una extensión de 0.05 ha con disposición estimada de 2 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Jililí a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 64,
    "codigoOefa": "OEFA-AD-200109-9658",
    "nombre": "Botadero Municipal - La Arena",
    "distrito": "La Arena",
    "provincia": "Piura",
    "ubigeo": "200109",
    "categoria": "Recuperación",
    "extensionHa": 0.9,
    "toneladasDiarias": 28,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.353473,
      "lng": -80.690735
    },
    "administracion": [
      "Municipalidad Distrital de La Arena",
      "Municipalidad Provincial de Piura"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.68,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de La Arena, provincia de Piura. Registra una extensión de 0.9 ha con disposición estimada de 28 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de La Arena a < 1 km",
    "habitantesRadioImpacto": "~11760 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Desierto de Sechura - Sector Catacaos Sur (Km 982) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Desierto de Sechura - Sector Catacaos Sur (Km 982)"
  },
  {
    "id": 65,
    "codigoOefa": "OEFA-AD-200505-9643",
    "nombre": "Botadero Municipal - La Huaca",
    "distrito": "La Huaca",
    "provincia": "Paita",
    "ubigeo": "200505",
    "categoria": "Recuperación",
    "extensionHa": 0.53,
    "toneladasDiarias": 3,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.928595,
      "lng": -80.93489
    },
    "administracion": [
      "Municipalidad Distrital de La Huaca",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de La Huaca, provincia de Paita. Registra una extensión de 0.53 ha con disposición estimada de 3 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de La Huaca a < 1 km",
    "habitantesRadioImpacto": "~1260 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 66,
    "codigoOefa": "OEFA-AD-200404-9964",
    "nombre": "Botadero Municipal - La Matanza",
    "distrito": "La Matanza",
    "provincia": "Morropón",
    "ubigeo": "200404",
    "categoria": "Recuperación",
    "extensionHa": 1.27,
    "toneladasDiarias": 12,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.221726,
      "lng": -80.097911
    },
    "administracion": [
      "Municipalidad Distrital de La Matanza",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de La Matanza, provincia de Morropón. Registra una extensión de 1.27 ha con disposición estimada de 12 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de La Matanza a < 1 km",
    "habitantesRadioImpacto": "~5040 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 67,
    "codigoOefa": "OEFA-AD-200201-9736",
    "nombre": "Botadero Municipal - Ayabaca",
    "distrito": "Ayabaca",
    "provincia": "Ayabaca",
    "ubigeo": "200201",
    "categoria": "Recuperación",
    "extensionHa": 0.46,
    "toneladasDiarias": 0.1,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.699761,
      "lng": -79.548984
    },
    "administracion": [
      "Municipalidad Distrital de Ayabaca",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Ayabaca, provincia de Ayabaca. Registra una extensión de 0.46 ha con disposición estimada de 0.1 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Ayabaca a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 68,
    "codigoOefa": "OEFA-AD-200305-9711",
    "nombre": "Botadero Municipal - Lalaquiz",
    "distrito": "Lalaquiz",
    "provincia": "Huancabamba",
    "ubigeo": "200305",
    "categoria": "Recuperación",
    "extensionHa": 0.48,
    "toneladasDiarias": 0.1,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.234656,
      "lng": -79.677298
    },
    "administracion": [
      "Municipalidad Distrital de Lalaquiz",
      "Municipalidad Provincial de Huancabamba"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Lalaquiz, provincia de Huancabamba. Registra una extensión de 0.48 ha con disposición estimada de 0.1 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Lalaquiz a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 69,
    "codigoOefa": "OEFA-AD-200607-9712",
    "nombre": "Botadero Municipal - Querecotillo",
    "distrito": "Querecotillo",
    "provincia": "Sullana",
    "ubigeo": "200607",
    "categoria": "Recuperación",
    "extensionHa": 0.89,
    "toneladasDiarias": 11,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.635802,
      "lng": -80.558308
    },
    "administracion": [
      "Municipalidad Distrital de Querecotillo",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Querecotillo, provincia de Sullana. Registra una extensión de 0.89 ha con disposición estimada de 11 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Querecotillo a < 1 km",
    "habitantesRadioImpacto": "~4620 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas Áridas de Somate Alto - Valle del Chira conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 70,
    "codigoOefa": "OEFA-AD-200304-9865",
    "nombre": "Botadero Municipal de Huarmaca - Huarmaca",
    "distrito": "Huarmaca",
    "provincia": "Huancabamba",
    "ubigeo": "200304",
    "categoria": "Recuperación",
    "extensionHa": 0.21,
    "toneladasDiarias": 7.7,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.567658,
      "lng": -79.51643
    },
    "administracion": [
      "Municipalidad Distrital de Huarmaca",
      "Municipalidad Provincial de Huancabamba"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Huarmaca, provincia de Huancabamba. Registra una extensión de 0.21 ha con disposición estimada de 7.7 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Huarmaca a < 1 km",
    "habitantesRadioImpacto": "~3234 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 71,
    "codigoOefa": "OEFA-AD-200306-9866",
    "nombre": "Botadero Municipal de Los Corrales - San Miguel de El Faique",
    "distrito": "San Miguel de El Faique",
    "provincia": "Huancabamba",
    "ubigeo": "200306",
    "categoria": "Recuperación",
    "extensionHa": 3,
    "toneladasDiarias": 0.7,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.434414,
      "lng": -79.639568
    },
    "administracion": [
      "Municipalidad Distrital de San Miguel de El Faique",
      "Municipalidad Provincial de Huancabamba"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.25,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de San Miguel de El Faique, provincia de Huancabamba. Registra una extensión de 3 ha con disposición estimada de 0.7 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de San Miguel de El Faique a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 72,
    "codigoOefa": "OEFA-AD-200608-9867",
    "nombre": "Botadero Municipal de El Faique - Salitral",
    "distrito": "Salitral",
    "provincia": "Morropón",
    "ubigeo": "200608",
    "categoria": "Recuperación",
    "extensionHa": 0.12,
    "toneladasDiarias": 5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -5.457692,
      "lng": -79.744117
    },
    "administracion": [
      "Municipalidad Distrital de Salitral",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.34,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Salitral, provincia de Morropón. Registra una extensión de 0.12 ha con disposición estimada de 5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Salitral a < 1 km",
    "habitantesRadioImpacto": "~2100 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 73,
    "codigoOefa": "OEFA-AD-200204-1067",
    "nombre": "Botadero Municipal de Lagunas - Lagunas",
    "distrito": "Lagunas",
    "provincia": "Ayabaca",
    "ubigeo": "200204",
    "categoria": "Recuperación",
    "extensionHa": 0.17,
    "toneladasDiarias": 0.8,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.795813,
      "lng": -79.846404
    },
    "administracion": [
      "Municipalidad Distrital de Lagunas",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Lagunas, provincia de Ayabaca. Registra una extensión de 0.17 ha con disposición estimada de 0.8 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Lagunas a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 74,
    "codigoOefa": "OEFA-AD-200501-9976",
    "nombre": "Botadero del Centro Poblado de La Islilla - Paita",
    "distrito": "Paita",
    "provincia": "Paita",
    "ubigeo": "200501",
    "categoria": "Recuperación",
    "extensionHa": 0.42,
    "toneladasDiarias": 1,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.201522,
      "lng": -81.184126
    },
    "administracion": [
      "Municipalidad Distrital de Paita",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Paita, provincia de Paita. Registra una extensión de 0.42 ha con disposición estimada de 1 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Paita a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 75,
    "codigoOefa": "OEFA-AD-200501-9977",
    "nombre": "Botadero del Centro Poblado de La Tortuga - Paita",
    "distrito": "Paita",
    "provincia": "Paita",
    "ubigeo": "200501",
    "categoria": "Recuperación",
    "extensionHa": 0.21,
    "toneladasDiarias": 1,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.255135,
      "lng": -81.142577
    },
    "administracion": [
      "Municipalidad Distrital de Paita",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Paita, provincia de Paita. Registra una extensión de 0.21 ha con disposición estimada de 1 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Paita a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 76,
    "codigoOefa": "OEFA-AD-200605-9979",
    "nombre": "Botadero Monterón - Marcavelica",
    "distrito": "Marcavelica",
    "provincia": "Sullana",
    "ubigeo": "200605",
    "categoria": "Recuperación",
    "extensionHa": 3.33,
    "toneladasDiarias": 0.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.865383,
      "lng": -80.79299
    },
    "administracion": [
      "Municipalidad Distrital de Marcavelica",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Marcavelica, provincia de Sullana. Registra una extensión de 3.33 ha con disposición estimada de 0.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Marcavelica a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas Áridas de Somate Alto - Valle del Chira conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 77,
    "codigoOefa": "OEFA-AD-200703-0001",
    "nombre": "Botadero El Acholado - La Brea",
    "distrito": "La Brea (Negritos)",
    "provincia": "Talara",
    "ubigeo": "200703",
    "categoria": "Recuperación",
    "extensionHa": 1.16,
    "toneladasDiarias": 4.9,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.636165,
      "lng": -81.25449
    },
    "administracion": [
      "Municipalidad Distrital de La Brea (Negritos)",
      "Municipalidad Provincial de Talara"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de La Brea (Negritos), provincia de Talara. Registra una extensión de 1.16 ha con disposición estimada de 4.9 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de La Brea (Negritos) a < 1 km",
    "habitantesRadioImpacto": "~2058 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Meseta Tablazo de Talara Este (PE-1N Km 1145) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Meseta Tablazo de Talara Este (PE-1N Km 1145)"
  },
  {
    "id": 78,
    "codigoOefa": "OEFA-AD-200701-0002",
    "nombre": "Botadero El Patero - Pariñas",
    "distrito": "Pariñas (Talara)",
    "provincia": "Talara",
    "ubigeo": "200701",
    "categoria": "Recuperación",
    "extensionHa": 0.4,
    "toneladasDiarias": 7,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.583466,
      "lng": -81.266576
    },
    "administracion": [
      "Municipalidad Distrital de Pariñas (Talara)",
      "Municipalidad Provincial de Talara"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.25,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Pariñas (Talara), provincia de Talara. Registra una extensión de 0.4 ha con disposición estimada de 7 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Pariñas (Talara) a < 1 km",
    "habitantesRadioImpacto": "~2940 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Meseta Tablazo de Talara Este (PE-1N Km 1145) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Meseta Tablazo de Talara Este (PE-1N Km 1145)"
  },
  {
    "id": 79,
    "codigoOefa": "OEFA-AD-200210-9930",
    "nombre": "Botadero de Suyo - Suyo",
    "distrito": "Suyo",
    "provincia": "Ayabaca",
    "ubigeo": "200210",
    "categoria": "Recuperación",
    "extensionHa": 0.52,
    "toneladasDiarias": 7,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.469897,
      "lng": -79.979525
    },
    "administracion": [
      "Municipalidad Distrital de Suyo",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Suyo, provincia de Ayabaca. Registra una extensión de 0.52 ha con disposición estimada de 7 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Suyo a < 1 km",
    "habitantesRadioImpacto": "~2940 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  },
  {
    "id": 80,
    "codigoOefa": "OEFA-AD-200608-0771",
    "nombre": "Botadero de Malacasí - Salitral",
    "distrito": "Salitral",
    "provincia": "Morropón",
    "ubigeo": "200608",
    "categoria": "Recuperación",
    "extensionHa": 0.67,
    "toneladasDiarias": 3,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.348007,
      "lng": -79.853667
    },
    "administracion": [
      "Municipalidad Distrital de Salitral",
      "Municipalidad Provincial de Morropón"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Salitral, provincia de Morropón. Registra una extensión de 0.67 ha con disposición estimada de 3 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Salitral a < 1 km",
    "habitantesRadioImpacto": "~1260 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 81,
    "codigoOefa": "OEFA-AD-200505-9932",
    "nombre": "Botadero Municipal La Huaca - La Huaca",
    "distrito": "La Huaca",
    "provincia": "Paita",
    "ubigeo": "200505",
    "categoria": "Recuperación",
    "extensionHa": 0.86,
    "toneladasDiarias": 6,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.926549,
      "lng": -80.932775
    },
    "administracion": [
      "Municipalidad Distrital de La Huaca",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de La Huaca, provincia de Paita. Registra una extensión de 0.86 ha con disposición estimada de 6 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de La Huaca a < 1 km",
    "habitantesRadioImpacto": "~2520 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 82,
    "codigoOefa": "OEFA-AD-200603-0236",
    "nombre": "Botadero Temporal de Ignacio Escudero - Ignacio Escudero",
    "distrito": "Ignacio Escudero",
    "provincia": "Sullana",
    "ubigeo": "200603",
    "categoria": "Recuperación",
    "extensionHa": 0.25,
    "toneladasDiarias": 5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -4.839273,
      "lng": -80.89138
    },
    "administracion": [
      "Municipalidad Distrital de Ignacio Escudero",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.34,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Ignacio Escudero, provincia de Sullana. Registra una extensión de 0.25 ha con disposición estimada de 5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Ignacio Escudero a < 1 km",
    "habitantesRadioImpacto": "~2100 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas Áridas de Somate Alto - Valle del Chira conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 83,
    "codigoOefa": "OEFA-AD-200603-0237",
    "nombre": "Botadero Ignacio Escudero - Ignacio Escudero",
    "distrito": "Ignacio Escudero",
    "provincia": "Sullana",
    "ubigeo": "200603",
    "categoria": "Recuperación",
    "extensionHa": 2.11,
    "toneladasDiarias": 2,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.820809,
      "lng": -80.885694
    },
    "administracion": [
      "Municipalidad Distrital de Ignacio Escudero",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.22,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Ignacio Escudero, provincia de Sullana. Registra una extensión de 2.11 ha con disposición estimada de 2 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Ignacio Escudero a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas Áridas de Somate Alto - Valle del Chira conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 84,
    "codigoOefa": "OEFA-AD-200604-0238",
    "nombre": "Botadero Alamor - Lancones - Lancones",
    "distrito": "Lancones",
    "provincia": "Sullana",
    "ubigeo": "200604",
    "categoria": "Recuperación",
    "extensionHa": 0.13,
    "toneladasDiarias": 3.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": true,
    "coordenadas": {
      "lat": -4.484947,
      "lng": -80.410839
    },
    "administracion": [
      "Municipalidad Distrital de Lancones",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.34,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Lancones, provincia de Sullana. Registra una extensión de 0.13 ha con disposición estimada de 3.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Lancones a < 1 km",
    "habitantesRadioImpacto": "~1470 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Cruce Las Lomas - Margen Árida Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Cruce Las Lomas - Margen Árida Alta"
  },
  {
    "id": 85,
    "codigoOefa": "OEFA-AD-200202-0271",
    "nombre": "Botadero Municipal de Mastrante - Frías",
    "distrito": "Frías",
    "provincia": "Ayabaca",
    "ubigeo": "200202",
    "categoria": "Recuperación",
    "extensionHa": 0.42,
    "toneladasDiarias": 3,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.925707,
      "lng": -79.960835
    },
    "administracion": [
      "Municipalidad Distrital de Frías",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Frías, provincia de Ayabaca. Registra una extensión de 0.42 ha con disposición estimada de 3 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Frías a < 1 km",
    "habitantesRadioImpacto": "~1260 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas de Chulucanas Este (Carretera PE-02 Km 14) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)"
  },
  {
    "id": 86,
    "codigoOefa": "OEFA-AD-200608-0029",
    "nombre": "Botadero Salitral 2 - Salitral",
    "distrito": "Salitral",
    "provincia": "Sullana",
    "ubigeo": "200608",
    "categoria": "Recuperación",
    "extensionHa": 1.4,
    "toneladasDiarias": 5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.82957,
      "lng": -80.695986
    },
    "administracion": [
      "Municipalidad Distrital de Salitral",
      "Municipalidad Provincial de Sullana"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Salitral, provincia de Sullana. Registra una extensión de 1.4 ha con disposición estimada de 5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Salitral a < 1 km",
    "habitantesRadioImpacto": "~2100 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampas Áridas de Somate Alto - Valle del Chira conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampas Áridas de Somate Alto - Valle del Chira"
  },
  {
    "id": 87,
    "codigoOefa": "OEFA-AD-200301-0096",
    "nombre": "Botadero Municipal Caserío El Tambo - Huancabamba",
    "distrito": "Huancabamba",
    "provincia": "Huancabamba",
    "ubigeo": "200301",
    "categoria": "Recuperación",
    "extensionHa": 10.56,
    "toneladasDiarias": 13,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": false,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.209453,
      "lng": -79.474578
    },
    "administracion": [
      "Municipalidad Distrital de Huancabamba",
      "Municipalidad Provincial de Huancabamba"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "BAJO",
    "scorePrioridad": 0.29,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Huancabamba, provincia de Huancabamba. Registra una extensión de 10.56 ha con disposición estimada de 13 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Huancabamba a < 1 km",
    "habitantesRadioImpacto": "~5460 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Plataforma Llana de Quispampa Alta conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Plataforma Llana de Quispampa Alta"
  },
  {
    "id": 88,
    "codigoOefa": "OEFA-AD-200501-0992",
    "nombre": "Botadero 2 La Islilla - Paita",
    "distrito": "Paita",
    "provincia": "Paita",
    "ubigeo": "200501",
    "categoria": "Recuperación",
    "extensionHa": 0.27,
    "toneladasDiarias": 1.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.202959,
      "lng": -81.158345
    },
    "administracion": [
      "Municipalidad Distrital de Paita",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Paita, provincia de Paita. Registra una extensión de 0.27 ha con disposición estimada de 1.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Paita a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 89,
    "codigoOefa": "OEFA-AD-200501-1013",
    "nombre": "Botadero 3 La Islilla - Paita",
    "distrito": "Paita",
    "provincia": "Paita",
    "ubigeo": "200501",
    "categoria": "Recuperación",
    "extensionHa": 0.25,
    "toneladasDiarias": 1.5,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.200287,
      "lng": -81.153968
    },
    "administracion": [
      "Municipalidad Distrital de Paita",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Paita, provincia de Paita. Registra una extensión de 0.25 ha con disposición estimada de 1.5 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Paita a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 90,
    "codigoOefa": "OEFA-AD-200501-1014",
    "nombre": "Botadero 2 La Tortuga - Paita",
    "distrito": "Paita",
    "provincia": "Paita",
    "ubigeo": "200501",
    "categoria": "Recuperación",
    "extensionHa": 0.15,
    "toneladasDiarias": 0.7,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -5.273731,
      "lng": -81.126962
    },
    "administracion": [
      "Municipalidad Distrital de Paita",
      "Municipalidad Provincial de Paita"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.66,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Paita, provincia de Paita. Registra una extensión de 0.15 ha con disposición estimada de 0.7 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Paita a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Tablazo de Paita Norte (Vía Sullana-Paita Km 12) conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)"
  },
  {
    "id": 91,
    "codigoOefa": "OEFA-AD-200207-0033",
    "nombre": "Botadero Tomapampa de Jambur - Paimas",
    "distrito": "Paimas",
    "provincia": "Ayabaca",
    "ubigeo": "200207",
    "categoria": "Recuperación",
    "extensionHa": 0.01,
    "toneladasDiarias": 2,
    "distanciaEcosistemaKm": 2,
    "presenciaQuema": true,
    "crianzaAnimales": false,
    "coordenadas": {
      "lat": -4.606723,
      "lng": -80.016776
    },
    "administracion": [
      "Municipalidad Distrital de Paimas",
      "Municipalidad Provincial de Ayabaca"
    ],
    "tipoResiduo": "Residuos Sólidos Domiciliarios y Comerciales",
    "estadoFiscalizacion": "Inventariado Oficial OEFA (2024-2025)",
    "anioRegistro": 2024,
    "prioridadCalculada": "MEDIO",
    "scorePrioridad": 0.63,
    "descripcion": "Botadero a cielo abierto inventariado por OEFA en el distrito de Paimas, provincia de Ayabaca. Registra una extensión de 0.01 ha con disposición estimada de 2 t/d.",
    "imagenUrl": "castilla_km8.svg",
    "poblacionCercana": "Caseríos y zonas rurales de Paimas a < 1 km",
    "habitantesRadioImpacto": "~1200 hab",
    "propuestaReubicacion": "Clausura técnica sanitaria y derivación de residuos sólidos hacia Pampa Baja de Lagunas - Corredor Interandino conforme al D.L. 1278.",
    "zonaAptaReubicacion": "Pampa Baja de Lagunas - Corredor Interandino"
  }
];

export const ZONAS_REUBICACION_SUGERIDAS = [
  {
    "id": "ZONA-REUB-01",
    "nombre": "Pampa El Cenizo - Corredor Piura-Paita (Km 24)",
    "provincia": "Piura / Paita",
    "lat": -5.165,
    "lng": -80.825,
    "areaDisponibleHa": 120,
    "criteriosCumplidos": [
      "Distancia a zonas urbanas: > 6.5 km (Cumple MINAM > 1 km)",
      "Distancia a fuentes de agua: > 4.2 km (Cumple MINAM > 1 km)",
      "Suelo: Planicie árida arcillosa de muy baja permeabilidad",
      "Accesibilidad: Vía Interoceánica IIRSA Norte PE-02"
    ],
    "capacidadProyectada": "Relleno Sanitario Interdistrital Metropolitano (Piura, Castilla, Veintiséis de Octubre)",
    "vidaUtilEstimadaAnios": 25
  },
  {
    "id": "ZONA-REUB-02",
    "nombre": "Meseta Tablazo de Talara Este (PE-1N Km 1145)",
    "provincia": "Talara",
    "lat": -4.485,
    "lng": -81.215,
    "areaDisponibleHa": 65,
    "criteriosCumplidos": [
      "Distancia a balnearios y hoteles: > 5.8 km (Cumple MINAM > 1 km)",
      "Distancia a quebradas activas: > 2.8 km",
      "Suelo: Meseta calcárea desértica",
      "Accesibilidad: Panamericana Norte PE-1N"
    ],
    "capacidadProyectada": "Relleno Sanitario Mancomunado de Talara (Pariñas, Lobitos, El Alto)",
    "vidaUtilEstimadaAnios": 20
  },
  {
    "id": "ZONA-REUB-03",
    "nombre": "Pampas de Chulucanas Este (Carretera PE-02 Km 14)",
    "provincia": "Morropón",
    "lat": -5.065,
    "lng": -80.115,
    "areaDisponibleHa": 55,
    "criteriosCumplidos": [
      "Distancia a caseríos: > 4.0 km (Cumple MINAM > 1 km)",
      "Distancia al río Piura: > 3.5 km",
      "Suelo: Planicie árida no cultivable",
      "Accesibilidad: Carretera asfaltada PE-02"
    ],
    "capacidadProyectada": "Relleno Sanitario Provincial Morropón-Chulucanas",
    "vidaUtilEstimadaAnios": 20
  },
  {
    "id": "ZONA-REUB-04",
    "nombre": "Desierto de Congorá - Pampas Sechura Este (Km 28)",
    "provincia": "Sechura",
    "lat": -5.625,
    "lng": -80.715,
    "areaDisponibleHa": 85,
    "criteriosCumplidos": [
      "Distancia a la bahía y estuario: > 9.0 km",
      "Distancia a poblaciones: > 5.5 km (Cumple MINAM > 1 km)",
      "Suelo: Arenoso-arcilloso con impermeabilización artificial HDPE",
      "Accesibilidad: Trocha carrozable consolidada"
    ],
    "capacidadProyectada": "Complejo Provincial de Tratamiento de Residuos de Sechura",
    "vidaUtilEstimadaAnios": 25
  },
  {
    "id": "ZONA-REUB-05",
    "nombre": "Tablazo de Paita Norte (Vía Sullana-Paita Km 12)",
    "provincia": "Paita",
    "lat": -5.105,
    "lng": -81.045,
    "areaDisponibleHa": 70,
    "criteriosCumplidos": [
      "Distancia a la bahía de Paita: > 4.5 km",
      "Distancia a caseríos: > 3.2 km (Cumple MINAM > 1 km)",
      "Suelo: Terraza marina árida de grava y arcilla",
      "Accesibilidad: Carretera PE-02A"
    ],
    "capacidadProyectada": "Relleno Sanitario Provincial de Paita y caletas pesqueras",
    "vidaUtilEstimadaAnios": 20
  },
  {
    "id": "ZONA-REUB-06",
    "nombre": "Pampas Áridas de Somate Alto - Valle del Chira",
    "provincia": "Sullana",
    "lat": -4.835,
    "lng": -80.595,
    "areaDisponibleHa": 90,
    "criteriosCumplidos": [
      "Distancia a zonas pobladas: > 4.2 km (Cumple MINAM > 1 km)",
      "Distancia al río Chira: > 3.8 km",
      "Suelo: Planicie desértica con barrera natural de dunas",
      "Accesibilidad: Vía Sullana - Tambogrande"
    ],
    "capacidadProyectada": "Relleno Sanitario Mancomunado del Valle del Chira (Sullana, Bellavista, Marcavelica, Salitral)",
    "vidaUtilEstimadaAnios": 25
  },
  {
    "id": "ZONA-REUB-07",
    "nombre": "Desierto de Sechura - Sector Catacaos Sur (Km 982)",
    "provincia": "Piura (Bajo Piura)",
    "lat": -5.365,
    "lng": -80.625,
    "areaDisponibleHa": 60,
    "criteriosCumplidos": [
      "Distancia a centros urbanos: > 3.8 km (Cumple MINAM > 1 km)",
      "Distancia a canales de regadío: > 2.5 km",
      "Suelo: Suelo árido no apto para agricultura",
      "Accesibilidad: Panamericana Norte PE-1N"
    ],
    "capacidadProyectada": "Celda Transitoria y Planta de Valorización para Catacaos, Cura Mori y El Tallán",
    "vidaUtilEstimadaAnios": 18
  },
  {
    "id": "ZONA-REUB-08",
    "nombre": "Meseta Tablazo Talara Norte (Desvío Panamericana Km 1160)",
    "provincia": "Talara Norte",
    "lat": -4.185,
    "lng": -81.085,
    "areaDisponibleHa": 50,
    "criteriosCumplidos": [
      "Distancia a zonas hoteleras y playas: > 6.0 km (Cumple MINAM > 1 km)",
      "Distancia a quebradas secas: > 3.0 km",
      "Suelo: Meseta rocosa desértica",
      "Accesibilidad: Acceso afirmado directo a Panamericana"
    ],
    "capacidadProyectada": "Relleno Sanitario Turístico-Ecológico (Máncora y Los Órganos)",
    "vidaUtilEstimadaAnios": 20
  },
  {
    "id": "ZONA-REUB-09",
    "nombre": "Pampas de Cruce Las Lomas - Margen Árida Alta",
    "provincia": "Piura Norte",
    "lat": -4.715,
    "lng": -80.295,
    "areaDisponibleHa": 40,
    "criteriosCumplidos": [
      "Distancia a parcelas agrícolas: > 3.5 km",
      "Distancia a ríos y reservorio: > 4.0 km (Cumple MINAM > 1 km)",
      "Suelo: Colinas bajas pedregosas secas",
      "Accesibilidad: Carretera Sullana-Puente Internacional"
    ],
    "capacidadProyectada": "Celda Transitoria Mancomunada Las Lomas - Tambogrande Norte",
    "vidaUtilEstimadaAnios": 15
  },
  {
    "id": "ZONA-REUB-10",
    "nombre": "Pampa Árida El Tablazo Oeste (Vía La Tortuga Km 8)",
    "provincia": "Sechura / Paita",
    "lat": -5.285,
    "lng": -80.885,
    "areaDisponibleHa": 45,
    "criteriosCumplidos": [
      "Distancia a caletas y puertos: > 5.0 km (Cumple MINAM > 1 km)",
      "Distancia a áreas naturales: > 7.0 km",
      "Suelo: Tablazo árido arcilloso impermeable",
      "Accesibilidad: Carretera asfaltada costera"
    ],
    "capacidadProyectada": "Relleno Sanitario para el eje pesquero La Unión - Vice - La Tortuga",
    "vidaUtilEstimadaAnios": 20
  },
  {
    "id": "ZONA-REUB-11",
    "nombre": "Plataforma Llana de Quispampa Alta",
    "provincia": "Huancabamba",
    "lat": -5.265,
    "lng": -79.445,
    "areaDisponibleHa": 30,
    "criteriosCumplidos": [
      "Distancia a núcleos urbanos andinos: > 2.5 km (Cumple MINAM > 1 km)",
      "Distancia a fuentes de agua superficial: > 2.0 km",
      "Suelo: Meseta de baja pendiente con geomembrana HDPE",
      "Accesibilidad: Trocha afirmada Huancabamba - Sondor"
    ],
    "capacidadProyectada": "Planta de Tratamiento y Relleno Sanitario Sierra Alta (Huancabamba, Sóndor, Sondorillo)",
    "vidaUtilEstimadaAnios": 18
  },
  {
    "id": "ZONA-REUB-12",
    "nombre": "Pampa Baja de Lagunas - Corredor Interandino",
    "provincia": "Ayabaca",
    "lat": -4.685,
    "lng": -79.795,
    "areaDisponibleHa": 35,
    "criteriosCumplidos": [
      "Distancia a comunidades campesinas: > 2.8 km (Cumple MINAM > 1 km)",
      "Distancia a quebradas tributarias: > 2.2 km",
      "Suelo: Ladera suave con confinamiento mecánico",
      "Accesibilidad: Eje vial Ayabaca - Suyo"
    ],
    "capacidadProyectada": "Planta de Valorización y Confinamiento Controlado para Ayabaca, Paimas y Montero",
    "vidaUtilEstimadaAnios": 18
  }
];

export const INCIDENCIAS_CIUDADANAS_INICIALES = [
  {
    id: "REP-2026-001",
    codigo: "ECO-REP-001",
    fecha: "2026-10-12 09:30",
    distrito: "Castilla",
    titulo: "Acumulación clandestina de desmonte y bolsas",
    descripcion: "Descarga de residuos en vía auxiliar cerca al puente Bolognesi.",
    lat: -5.1950,
    lng: -80.6120,
    volumenEstimado: "Medio (~5 toneladas)",
    quemaActiva: false,
    reportante: "Monitoreo Académico Castilla",
    nivelEvidencia: "Verificado en Campo",
    evidencia: "img_reporte_1.jpg"
  },
  {
    id: "REP-2026-002",
    codigo: "ECO-REP-002",
    fecha: "2026-10-14 17:15",
    distrito: "Veintiséis de Octubre",
    titulo: "Humo denso por quema no inventariada de cables y basura",
    descripcion: "Emisión continua de gases tóxicos a espaldas de la Av. Chulucanas en terreno abierto.",
    lat: -5.1850,
    lng: -80.6720,
    volumenEstimado: "Alto (~15 toneladas)",
    quemaActiva: true,
    reportante: "Brigada Ambiental UTP",
    nivelEvidencia: "Insumo para Denuncia SINADA",
    evidencia: "img_reporte_2.jpg"
  }
];
