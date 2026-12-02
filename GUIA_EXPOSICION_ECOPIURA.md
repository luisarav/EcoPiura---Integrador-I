# Guía Oficial de Exposición: Plataforma ECOPIURA
**Proyecto Integrador I — Ingeniería y Gestión Territorial**  
**Equipo de Exposición:** Max, Diana, Jhonatan, Maria y Kevin  

---

## 1. Resumen Ejecutivo del Proyecto

### ¿Qué es ECOPIURA?
**ECOPIURA** es una plataforma web interactiva de **inteligencia territorial, diagnóstico ambiental y planificación logística** enfocada en la gestión de residuos sólidos y la fiscalización de botaderos informales en el departamento de Piura, Perú.

### El Problema Territorial en Piura
En la región Piura existen más de 20 áreas degradadas por residuos sólidos identificadas por el OEFA. Estos vertederos a cielo abierto generan:
1. **Contaminación del aire** por quemas clandestinas continuas con emisión de dioxinas y furanos.
2. **Contaminación de fuentes de agua** (río Piura, río Chira y canales de regadío) por escorrentía de lixiviados.
3. **Riesgo epidemiológico** por proliferación de vectores (moscas, roedores) y crianza clandestina de porcinos.
4. **Vulneración de la distancia sanitaria mínima legal** exigida por el **D.L. 1278 (Ley de Gestión Integral de Residuos Sólidos)**, ubicándose a menos de 1,000 metros de poblaciones vulnerables.

### Propósito y Público Objetivo
La plataforma está diseñada con una interfaz moderna y accesible para:
- **Estudiantes y tesistas:** Para planificar trabajo de campo, identificar botaderos críticos para investigar y calcular rutas de muestreo.
- **Autoridades y fiscalizadores (OEFA / Municipalidades):** Para sustentar requerimientos de clausura definitiva (*Recuperación*) o celdas transitorias de emergencia (*Reconversión*).
- **Ciudadanía y sociedad civil:** Para registrar denuncias de quemas clandestinas y focos críticos mediante ciencia ciudadana.

---

## 2. Arquitectura y Funcionalidades de la Web

La plataforma está construida como una Single Page Application (SPA) de alto rendimiento (HTML5, CSS3, JavaScript ES6+, Vite, Leaflet GIS y Chart.js) organizada en 4 vistas principales:

### Vista 1: Explorador de Mapa y Fichas Técnicas
- **Visor Cartográfico Dual:** Permite alternar entre **Vista Normal** (OpenStreetMap con calles y toponimia) y **Vista Satélite** (Esri World Imagery de alta resolución) para inspeccionar la textura del terreno y las columnas de humo.
- **Filtros Rápidos e Inteligentes:** Píldoras de 1 clic (`Todas`, `Quemas Activas`, `Para Clausura`, `Para Mejorar`) y panel de **Filtros Avanzados** (por distrito, extensión en hectáreas y volumen diario).
- **Capa de Radios Sanitarios y Reubicación:** Dibuja el radio crítico de 1 km (afectación directa por humo y olores) y el radio de 3 km (exclusión urbana MINAM), visualizando además **4 Zonas Candidatas para Reubicación** que cumplen el D.L. 1278.
- **Simulador de Rutas de Campo:** Traza rutas por carretera desde puntos de partida estratégicos (UTP al lado del Real Plaza, UNP, UDEP) o cualquier punto que el usuario marque en el mapa hacia los botaderos.
- **Ficha Técnica Oficial con Guía de Criticidad:** Modal detallado con datos oficiales de OEFA, poblaciones en riesgo, estrategia de clausura/reconversión, zona de reubicación sugerida, botón interactivo `¿Cómo se determina la criticidad?` y botón para **Imprimir Ficha Oficial**.

### Vista 2: Estadísticas y Analítica Territorial
- Métricas consolidadas: toneladas diarias acumuladas, hectáreas totales degradadas, tasa de quemas activas y porcentaje de botaderos en situación crítica.
- Gráficos interactivos de distribución por distrito, tipo de residuo y volumen diario.
- Clasificación de urgencia territorial por enfoque ambiental (humo/aire, ríos/agua, carga de residuos).

### Vista 3: Registro Colaborativo (Reporte Ciudadano)
- Formulario de ciencia ciudadana con selector interactivo de coordenadas sobre el mapa para reportar basurales clandestinos o quemas no catalogadas.

### Vista 4: Datos y Módulo de Ingesta Rápida Auditada
- Catálogo oficial OEFA de botaderos de Piura.
- **Herramienta de Auditoría y Depuración:** Permite ingresar nuevos vertederos validando en tiempo real:
  - Pertenencia al departamento de Piura (control de coordenadas).
  - Control antiduplicados (alerta si ya existe un botadero a menos de 500 metros).
  - Cruce automático con el UBIGEO distrital y estadísticas de generación del MINAM-SIGERSOL.
  - Persistencia automática en el navegador (`localStorage`) y exportación a formato CSV.

---

## 3. Reparto de la Exposición y Guiones para los 5 Integrantes

| Integrante | Rol en la Exposición | Sección de la Interfaz a Explicar |
| :--- | :--- | :--- |
| **Max** | Introducción y Visión General | Presentación del proyecto, problema de Piura, logotipo y barra superior. |
| **Diana** | Diagnóstico Territorial y Fichas | Lista lateral de botaderos, filtros avanzados y la Ficha Técnica con el botón `?`. |
| **Jhonatan** | Afectación Sanitaria y Reubicación | Capa de Radios de 1 km / 3 km y las 4 Zonas Aptas para Reubicación (D.L. 1278). |
| **Maria** | Planificación de Campo y Rutas | Simulador de rutas por carretera, selección de orígenes (UTP) y cómo llegar. |
| **Kevin** | Analítica, Ingesta Auditada y Cierre | Estadísticas, Reporte Ciudadano, Ingesta Rápida y conclusiones finales. |

---

### Guion 1: Max — Introducción, Problemática y Visión General

> **[Acción en pantalla]:** Mantener la pantalla principal abierta en la vista del Explorador con el mapa centrado en Piura. Señalar el logo y la barra superior de categorías.

**Palabras de Max:**
> *"Buenos días profesor y compañeros. Hoy nuestro equipo les presenta **ECOPIURA**, una plataforma web de inteligencia territorial desarrollada para abordar una de las problemáticas ambientales más severas de nuestra región: la proliferación de botaderos informales de basura y la falta de información unificada para su fiscalización y estudio.*
> 
> *Actualmente en Piura, decenas de toneladas de residuos se queman a diario o se arrojan a escasos metros de ríos y poblaciones vulnerables. Hasta ahora, la información del OEFA y del MINAM estaba dispersa en tablas técnicas difíciles de interpretar.*
> 
> *ECOPIURA resuelve esto mediante un sistema cartográfico web intuitivo. Como pueden observar en la interfaz superior, contamos con un diseño limpio y moderno con 4 grandes módulos: **Explorar Mapa**, **Estadísticas**, **Reportar Basura** y **Datos**. Además, disponemos de un buscador inteligente y un botón de reporte inmediato.*
> 
> *A continuación, mi compañera Diana les mostrará cómo se exploran y diagnostican las áreas degradadas en la plataforma."*

---

### Guion 2: Diana — Explorador Lateral, Filtros y Ficha Técnica

> **[Acción en pantalla]:** Mostrar la columna lateral izquierda. Hacer clic en los filtros rápidos (`Quemas Activas`, `Para Clausura`), abrir el botón `Filtros Avanzados` para mostrar el drawer, y luego hacer clic en una tarjeta (ejemplo: *Botadero Castilla - Km 2.5 El Chical*) para abrir el modal de la Ficha Técnica. En la ficha, señalar el nivel de criticidad y hacer clic en el botón `[?] ¿Cómo se determina la criticidad?`.

**Palabras de Diana:**
> *"Gracias Max. En la columna izquierda encontramos el listado de las 20 áreas degradadas oficiales inventariadas por OEFA en Piura. Para facilitar la búsqueda, el usuario no se marea con tecnicismos:*
> 
> *Contamos con píldoras de acceso rápido como **Quemas Activas**, **Para Clausura** o **Para Mejorar**, además de un panel de **Filtros Avanzados** donde podemos filtrar por distrito, hectáreas de terreno o toneladas de basura diaria.*
> 
> *Cada tarjeta muestra el nombre del vertedero, su distrito, su categoría OEFA y su **Nivel de Criticidad**, clasificado en **Alta**, **Media** o **Baja** sin números confusos.*
> 
> *Si hacemos clic en un botadero, se despliega la **Ficha Técnica Oficial**. Aquí vemos sus variables de campo (hectáreas, toneladas, distancia a fuentes de agua y presencia de quemas).*
> 
> *Si el profesor o un estudiante se pregunta cómo se define ese nivel de riesgo, basta con presionar este botón interactivo: **'¿Cómo se determina la criticidad?'**.*
> 
> *Al hacer clic, la web despliega de forma muy sencilla los 5 factores ambientales oficiales: si hay humo por quemas activas, si está pegado a ríos o canales a menos de 1 km, cuánta basura diaria acumula, cuántas hectáreas mide y cuántas viviendas tiene cerca.*
> 
> *Finalmente, podemos presionar el botón **'Imprimir Ficha Oficial'** para generar un documento PDF académico listo para sustentar tesis o informes de fiscalización. Ahora le doy el pase a Jhonatan."*

---

### Guion 3: Jhonatan — Radios Sanitarios y Propuestas de Reubicación (MINAM)

> **[Acción en pantalla]:** Cerrar el modal. En la esquina superior derecha del mapa, señalar las dos filas de controles. Hacer clic en el botón `Radios y Reubicación` (se ilumina en azul con texto blanco). El mapa dibuja los círculos concéntricos de 1 km (rojos) y 3 km (ámbares), y aparecen los 4 escudos verdes de reubicación. Hacer clic sobre el marcador de *Pampa El Cenizo - Corredor Piura-Paita*.

**Palabras de Jhonatan:**
> *"Gracias Diana. Uno de los puntos más importantes señalados por nuestro docente fue analizar si cerca de los botaderos existen poblaciones afectadas y qué alternativas existen para reubicarlos conforme a la ley peruana.*
> 
> *Para responder a esto de forma visual, implementamos la capa **'Radios y Reubicación'**. Al activarla, Leaflet dibuja dos perímetros sobre cada botadero:*
> 1. *El **círculo rojo punteado (1,000 metros):** Es el radio crítico de afectación inmediata donde el humo tóxico, los lixiviados y las moscas impactan directamente en la salud.*
> 2. *El **círculo ámbar punteado (3,000 metros):** Es la franja sanitaria de exclusión recomendada por el MINAM.*
> 
> *Casi la totalidad de los botaderos de Piura violan el **Decreto Legislativo 1278**, ya que tienen asentamientos humanos a menos de 800 metros.*
> 
> *Por eso, el sistema propone **4 Zonas Aptas Candidatas para Reubicación Regional**, representadas con estos escudos verdes. Por ejemplo, al hacer clic en **Pampa El Cenizo en el Km 24 de la vía Piura-Paita**, la web nos demuestra que el terreno cumple estrictamente con el MINAM: está a más de 6 km de zonas urbanas, a más de 4 km de ríos, posee suelo arcilloso de baja permeabilidad y tiene acceso asfaltado directo.*
> 
> *A continuación, mi compañera Maria explicará cómo los estudiantes y fiscalizadores pueden trazar rutas hacia estos puntos."*

---

### Guion 4: Maria — Simulador de Rutas y Logística de Campo

> **[Acción en pantalla]:** Hacer clic en el botón `Trazar Rutas` en el mapa. Mostrar el panel flotante inferior. Elegir como origen la *UTP - Sede Piura (Av. Vice / Real Plaza)* y seleccionar un botadero de destino (o hacer clic en el mapa para fijar un origen libre). Mostrar la polilínea verde trazada por carretera y las métricas de distancia kilométrica y tiempo estimado.

**Palabras de Maria:**
> *"Gracias Jhonatan. Cuando los estudiantes de ingeniería o ciencias ambientales tenemos que realizar trabajo de campo, muestras de suelo o inspección visual, llegar a un vertedero suele ser difícil y peligroso si no se conoce la ruta.*
> 
> *Por ello, integramos un **Simulador de Rutas por Carretera** directamente dentro del explorador cartográfico. El usuario puede:*
> 1. *Seleccionar un punto de partida predefinido, como nuestra universidad **UTP Piura**, que está correctamente georreferenciada junto al Real Plaza en la Av. Vice, o la UNP y UDEP.*
> 2. *O si lo prefiere, hacer clic en cualquier calle o punto del mapa para fijar su ubicación actual.*
> 
> *Al seleccionar el botadero destino, el sistema calcula de inmediato la ruta optimizada por la red vial, dibuja el trazado vectorial en verde y nos entrega una ficha logística con la **distancia exacta en kilómetros** y el **tiempo estimado de traslado** en vehículo.*
> 
> *Con esto, cualquier equipo de estudio puede planificar sus salidas de campo de forma segura y eficiente. Ahora mi compañero Kevin presentará las estadísticas, la auditoría de datos y las conclusiones."*

---

### Guion 5: Kevin — Analítica, Ingesta Rápida Auditada y Cierre

> **[Acción en pantalla]:** Hacer clic en la pestaña superior `Estadísticas`. Mostrar rápidamente los gráficos y el ranking. Luego hacer clic en la pestaña `Datos` y mostrar la tabla oficial y el módulo inferior `Incorporar y Auditar Nuevo Botadero`. Cargar un botadero del catálogo oficial o presionar `Autollenar Caso Real`, presionar `Comprobar y Validar Datos` para ver la caja de auditoría en verde y luego regresar al mapa.

**Palabras de Kevin:**
> *"Gracias Maria. Para completar la plataforma, en el módulo de **Estadísticas** condensamos la analítica regional: distribución de residuos por provincia, hectáreas totales y comparativas de criticidad para sustentar la toma de decisiones.*
> 
> *Y en la pestaña **Datos**, abordamos el reto que nos planteó el profesor: ¿cómo incorporar más botaderos rápidamente sin que los datos vengan sucios o desordenados?*
> 
> *Desarrollamos una **Herramienta de Ingesta Auditada**: el usuario puede seleccionar registros del inventario complementario de OEFA o ingresar coordenadas de campo. Antes de guardarse, el sistema ejecuta 4 controles automáticos:*
> 1. *Verifica que las coordenadas caigan dentro del polígono territorial de Piura.*
> 2. *Aplica control antiduplicados mediante fórmula de Haversine para evitar registrar vertederos ya existentes a menos de 500 metros.*
> 3. *Cruza automáticamente el distrito con su código UBIGEO y toneladas anuales del SIGERSOL.*
> 4. *Calcula automáticamente su Nivel de Criticidad sin que el usuario tenga que inventarlo.*
> 
> *Los datos se guardan con persistencia local en el navegador y pueden descargarse en CSV para trabajar en Excel o ArcGIS.*
> 
> *En conclusión, **ECOPIURA** no es solo un mapa bonito, sino una herramienta integral de ciencia e ingeniería territorial que pone la información ambiental al servicio de la universidad y de nuestra región. Muchas gracias, quedamos atentos a sus preguntas."*

---

## 4. Banco de Preguntas y Respuestas para el Jurado

Anticípense a las preguntas típicas del profesor y compañeros con estas respuestas precisas:

### P1: ¿De dónde salieron los datos de los 20 botaderos y sus coordenadas?
> **Respuesta:** *"Provienen del **Inventario Nacional de Áreas Degradadas por Residuos Sólidos del OEFA** y del portal nacional **SIGERSOL del MINAM**. Las coordenadas geográficas fueron normalizadas y depuradas satelitalmente para asegurar que caigan con precisión milimétrica en los vertederos reales de Piura (por ejemplo, el botadero de Castilla en El Chical, Curumuy, Catacaos, Sullana y Talara)."*

### P2: ¿Cómo se calcula la criticidad si ya no usan fórmulas complejas?
> **Respuesta:** *"Se utiliza una evaluación multicriterio lineal basada en 5 factores medibles oficiales:*
> 1. *Humo y quemas activas a cielo abierto.*
> 2. *Proximidad a ríos y canales (crítico a menos de 1 km).*
> 3. *Carga diaria de basura en toneladas.*
> 4. *Superficie del vertedero en hectáreas.*
> 5. *Población expuesta del distrito.*
> *La combinación de estos factores califica el botadero en **Alto (Crítico)**, **Medio** o **Bajo**, permitiendo priorizar cuáles requieren intervención urgente sin confusiones matemáticas."*

### P3: ¿Bajo qué base legal plantean las Zonas de Reubicación?
> **Respuesta:** *"Nos basamos en el **Decreto Legislativo N° 1278 (Ley de Gestión Integral de Residuos Sólidos)** y las Guías Técnicas de Selección de Sitio del MINAM. La norma establece que un relleno sanitario debe ubicarse a más de 1,000 metros de poblaciones y fuentes de agua (recomendando más de 3,000 metros para rellenos interdistritales mecanizados), en suelos con baja permeabilidad hidrogeológica y con accesibilidad vial continua. Nuestras 4 zonas candidatas (como Pampa El Cenizo o Tablazo de Talara) cumplen con cada uno de estos requisitos técnicos."*

### P4: ¿Por qué eliminaron los emojis de la web?
> **Respuesta:** *"Para darle un estándar visual académico y profesional conforme a las directrices de diseño UI modernas (estilo Apple Human Interface Guidelines). Toda la iconografía de la web está construida con **vectores SVG nítidos**, lo que garantiza que los iconos no se pixelen al cambiar de resolución y brinda un acabado serio para informes técnicos."*

### P5: ¿Cómo funciona el simulador de rutas y por qué ubicaron la UTP junto al Real Plaza?
> **Respuesta:** *"La UTP Sede Piura se encuentra exactamente en la Av. Vice, frente a la zona de Real Plaza. El simulador utiliza las coordenadas oficiales de partida y se conecta con el servicio de enrutamiento cartográfico de Leaflet para calcular la trayectoria por carretera asfaltada y trocha carrozable, entregando la distancia real en kilómetros y el tiempo estimado de viaje."*

### P6: ¿Se pierden los datos si recargo la página o si agrego nuevos botaderos?
> **Respuesta:** *"No. La plataforma utiliza persistencia local con `localStorage` y versionado automático. Cualquier botadero nuevo agregado o reporte ciudadano queda almacenado en el navegador y puede exportarse a formato `.csv` para su análisis en Excel, R o software SIG."*
