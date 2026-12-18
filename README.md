# ¿Cuánto vale realmente una reserva hotelera?

Clientes, precios y riesgo: una perspectiva integral del Revenue Management.

PEC 3 de Visualización de Datos, Máster Universitario en Ciencia de Datos, Universitat Oberta de Catalunya, curso 2026–2027. Trabajo académico individual en revisión. Sin publicación ni afiliación editorial institucional.

## Abrir en local

Desde la carpeta del proyecto que contiene visualizacion, con Node.js 24 o equivalente en el PATH, ejecutar en PowerShell:

~~~powershell
node .\visualizacion\tests\serve.cjs 8174
~~~

En otra ventana:

~~~powershell
Start-Process 'http://127.0.0.1:8174/'
~~~

Si la consola ya está en visualizacion, usar `node .\tests\serve.cjs 8174`. Para detener el servidor, Ctrl+C en la primera consola. Si el puerto está ocupado, usar otro, por ejemplo 8180, tanto para el comando como para la URL. El servidor solo escucha en la interfaz local y expone recursos de la publicación. Como alternativa, con Python 3 instalado, ejecutar desde la raíz del proyecto `py -m http.server 8174 --bind 127.0.0.1 --directory visualizacion`. Abrir mediante HTTP. El doble clic sobre el HTML no permite cargar de forma fiable los módulos y JSON.

## Arquitectura

- index.html contiene la secuencia completa, los puntos de montaje y el método.
- css/styles.css controla la retícula, el desplazamiento natural, figuras fijas cuando caben, foco, adaptación móvil y preferencias de movimiento.
- js/data.js carga 12 agregados, verifica controles esenciales y formatea cifras en español. js/charts.js crea SVG y tablas. js/main.js gestiona los capítulos, la navegación, los filtros locales y las lecturas dinámicas.
- assets/images/costa.svg es una ilustración vectorial original creada para esta práctica con ayuda de Codex. No reproduce ningún hotel concreto. No se usaron fotografías, mapas externos ni logotipos.
- assets/vendor contiene [D3 7.9.0](https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js) y su [licencia ISC](assets/vendor/D3-LICENSE.txt), e [Inter variable Latin de Fontsource 5.2.5](https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.2.5/files/inter-latin-wght-normal.woff2) con [SIL OFL](assets/vendor/Inter-LICENSE.txt). Georgia en cursiva es una preferencia del sistema para una palabra de portada, sin distribuir su archivo.
- tests contiene el servidor auxiliar y pruebas para Node. No se necesita Node, R, un servicio de datos ni compilación en el sitio publicado. Todas las rutas de recursos internos son relativas.

La [página de marca de la UOC](https://www.uoc.edu/es/marca) sirve de referencia para los dos azules y la jerarquía editorial. No se ha comprobado una autorización específica para incluir el logotipo en una publicación pública estudiantil, por lo que la identificación es textual. La [ficha oficial de la titulación](https://www.uoc.edu/es/estudios/masters/master-universitario-data-science.html) respalda la denominación. El 18/12 se añadió el nombre indicado expresamente por el autor en cabecera y pie.

## Contrato de datos

Se copian once JSON agregados de resultados/integral. calendario.json extrae hotel, m, previstas, realizadas y noches de las 24 filas de resultados/H3_calendario_2016.csv. Los valores de base corresponden a llegadas de 2016, año completo. La unidad de observación es la reserva. El contenido narrativo fijo también recoge los contrastes históricos aprobados. Si se regeneran las tablas o cambia el año hay que volver a contrastar los textos y las pruebas.

| Escena | Tablas de data/ (extensión .json) | Operación |
|---|---|---|
| 1. Contexto | total_2016, total_principal, flujo | Población bruta y comparable. Motivos excluyentes de 2016 |
| 2. Perfiles | perfiles, hotel_perfil | Dos escalas para euros por estancia y euros totales |
| 3. Temporada | perfiles, mensual, calendario | Medias mensuales comparables y tres meses con mayor actividad por criterio sobre el hotel completo |
| 4. Antelación | perfiles, diario_economico, altos, tramos | Altas acumuladas por corte, cuartiles y medias de estancias por intervalo |
| 5. Riesgo | tramos, hitos | Sumar conteos disjuntos y dividir. Seleccionar solo muestra principal y un corte |
| 6. Valor | perfiles, hotel_perfil, sensibilidad | Dos denominadores, composición, clasificación y escenarios individuales |

El total suma ADR por noches de Check-Out con tarifa positiva menor de 1.000 €, noches positivas, adultos y composición conocida. Las demás reservas comparables aportan cero al alojamiento por estancia. No se infieren cobros o pérdidas. Se conserva la población bruta en la introducción. Sumar totales y denominadores, nunca medias, medianas o porcentajes. No sumar cortes acumulativos ni escenarios. La población comparable reconcilia 55.626 registros, 35.428 estancias, 19.548 cancelaciones explícitas, 650 ausencias y 11.641.872,59 €.

## Ajustes al storyboard

- Se añade altos.json para verificar el ejemplo 108 frente a 28 días. Las curvas usan diario_economico.json y no requieren una segunda copia del diario bruto.
- Se emplean indicadores mensuales conmutables sobre el mismo calendario, sin doble eje. Las siete celdas que incumplen el mínimo de 30 registros y 15 estancias presentan huecos. Se retiró la banda de demanda para separar euros por estancia de los recuentos del hotel. Las tres clasificaciones se muestran juntas. La comparación de cien reservas conserva porcentajes redondeados y cálculos exactos desplegables.
- El capítulo 4 compara los siete intervalos disjuntos de tramos.json por hotel y perfil. Las barras parten de cero y llegan al máximo del indicador elegido. Se distingue entre euros por noche, noches e ingreso estimado por estancia. En el capítulo 5 se dividen las cancelaciones explícitas entre las reservas de cada extremo y se restan las tasas antes de redondear.
- En el capítulo 6, js/reveal.js dibuja pendientes con un eje común y ordena los perfiles por cada una de las tres medidas. Cada escala parte de cero y anuncia su límite. Los dos selectores de hotel de este capítulo se sincronizan. El análisis de composición y la sensibilidad conservan ambos hoteles.
- js/intro.js transforma las plantas en barras decorativas sin valor numérico. Con movimiento reducido o si falta el SVG se usa el enlace normal. Las capturas de precios y clasificación se numeran de 0 a 2 en el orden de los controles. Las capturas antiguas con el nombre «derrumbe» corresponden a la versión anterior.
- La portada usa ilustración propia. En móvil se apilan las barras. Las figuras demasiado altas dejan de fijarse para no ocultar controles.
- La ficha de cortes admite el conjunto y subconjuntos, recalculados desde filas disjuntas. En dos perfiles de City a 365 días no hay altas. Se muestra un aviso y se omiten tasas sin denominador. La sensibilidad solo se ofrece para ambos hoteles.
- La conclusión separa composición y materialización. La inversión de las medias agregadas no ocurre dentro de cada hotel. No hay un filtro global de segmento, mes y día acumulado ni se reconstruye inventario activo.

## Verificación

Desde la carpeta superior a visualizacion:

~~~powershell
node .\visualizacion\tests\data.mjs
$env:SITE_URL = 'http://127.0.0.1:8174/'
node .\visualizacion\tests\browser.cjs
~~~

La primera prueba solo necesita Node. La segunda requiere el servidor abierto, Chrome y el módulo Playwright accesible a Node. Se utilizó Node 24.22.1 y Playwright 1.62.1 del entorno local. Si falta Playwright, se puede instalar exclusivamente en una carpeta de herramientas fuera de la publicación y definir NODE_PATH apuntando a su node_modules. SITE_URL debe terminar en barra.

Las pruebas de datos verifican totales por perfil, hotel, mes, estado y tramo, ingresos, denominadores, tamaños, nulos, curvas monótonas, umbrales, escenarios y líderes. En Chrome sin interfaz se probaron anchos de 320, 390, 768, 1024 y 1440 px, enlaces de capítulos, controles, restablecimientos, cambio de hotel, huecos, slider, teclado, menú, movimiento reducido, presentación con movimiento, consola y respuesta a una carga fallida simulada. Las capturas se escriben en revision_local, fuera del sitio. No se consideran probados los lectores de pantalla, Safari, Firefox, dispositivos físicos ni el entorno publicado.

## Publicación futura, pendiente de aprobación

1. Revisar autoría, metodología, permisos y contenido con el estudiante. Preparar un repositorio de publicación separado. Copiar solamente index.html, css, js, data y assets en su raíz, manteniendo las licencias. No subir la carpeta académica, documentos, RDS, CSV, capturas, tests, archivos personales ni microdatos.
2. Cuando el estudiante lo autorice, subir ese contenido al repositorio seleccionado. En Settings → Pages, elegir Deploy from a branch, la rama de publicación y la carpeta raíz. Otra opción es colocar ese mismo contenido en /docs y seleccionar esa carpeta. [Guía de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
3. Comprobar la URL final, los JSON, las licencias, las anclas, los dos DOI y los filtros en móvil y escritorio. No se ha creado un repositorio ni se han realizado commits o despliegues.

