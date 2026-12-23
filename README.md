# Web de Multiservice Car Esparreguera

Web estática de coches de ocasión. Los coches salen de una Google Sheet: se edita la hoja y la web se regenera sola cada hora.

## Cómo actualizar los coches

Una fila por coche en la Google Sheet. Los coches nuevos se añaden abajo: la web muestra primero las últimas filas (los reservados, al final). Columnas:

| Columna | Valores | Notas |
| --- | --- | --- |
| id | `seat-leon-2018` | Opcional. Si se deja vacío se crea con marca, modelo y año. No cambiarlo una vez publicado: es la dirección de la ficha. |
| estado | disponible / reservado / vendido | Los vendidos desaparecen de la web y su dirección lleva al stock (mejor dejar la fila como "vendido" que borrarla). |
| destacado | sí / no | Salen en el slider de fotos de arriba de la portada (solo los que tienen foto). Sin ninguno, sale una foto fija. No cambian el orden del stock. |
| marca, modelo, version | SEAT, León, 1.2 TSI Style 110 cv | |
| año, km, cv, precio | números sin puntos ni €| `11500`, no `11.500 €` (aunque también se entiende). |
| combustible, cambio, carroceria | Gasolina, Manual, Berlina | Alimentan los filtros. Escribirlos siempre igual. |
| etiqueta | 0 / ECO / C / B / H | H = histórico. |
| consumo | `5,2` o texto libre | Opcional. Solo el número = l/100 km (kWh/100 km si es eléctrico). También vale escribirlo entero: `4,8 l/100 km mixto`. Vacío = no sale en la ficha. |
| fotos | vacío, enlace de una carpeta de Drive, o enlaces separados por espacios | Normalmente vacío: las fotos salen de la carpeta de Drive del coche (ver abajo). Si se pone el enlace de una carpeta, de cada foto o URLs de imágenes, se usan esos. Si no hay nada en Drive, se usan las fotos de `fotos/<id>/` del repositorio. |
| descripcion | texto libre | Resumen del coche, siempre visible en la ficha y en Google: no poner notas internas. |
| equipamiento | elementos separados por comas | Sale en la ficha como lista desplegable «Equipamiento». Vacío = el de la web antigua (`data/textos-antiguos.csv`). |
| comentarios | texto libre | Desplegable «Comentarios del vendedor». Vacío = el de la web antigua. |
| ficha_antigua | URL de la web antigua | Esa dirección redirige a la ficha nueva para no perder lo que Google ya tenía. |

## Fotos

En Google Drive hay una carpeta madre (su enlace va en `carpetaFotos` de `config.mjs`), compartida con "cualquier persona con el enlace". Dentro, una subcarpeta por coche con el mismo nombre que su `id` de la hoja (`seat-leon-2018`; también vale "SEAT León 2018"). Salen todas las fotos de la subcarpeta ordenadas por nombre: la primera es la portada (ponerle `01` delante a la que se quiera). Los cambios en Drive salen en la web en menos de una hora.

Para publicar al momento sin esperar a la hora: en GitHub, pestaña Actions > "Publicar web" > Run workflow.

## Configuración

- Datos del negocio (teléfono, dirección, horario): `config.mjs`.
- Enlace de la hoja: variable del repositorio `SHEET_CSV_URL` (Settings > Secrets and variables > Actions > Variables), con el enlace de Archivo > Compartir > Publicar en la web > CSV.
- Hoja privada (recomendado): pega `tools/hoja-privada.gs` en la hoja (Extensiones > Apps Script), cambia la clave e impleméntalo como aplicación web (ejecutar como tú, acceso: cualquier usuario). Guarda el enlace `.../exec?clave=TU_CLAVE` como secreto `SHEET_CSV_URL` (Settings > Secrets and variables > Actions > Secrets). Así la hoja puede estar en "Restringido".
- Alternativa: secreto `GOOGLE_SA_KEY` con la clave JSON de una cuenta de servicio con la Google Sheets API activada y la hoja compartida con su email como Lector (algunas organizaciones de Google bloquean crear claves).
- Por defecto se usa la hoja indicada en `config.mjs`. Para probar sin conexión: `SHEET_CSV_URL=data/coches.csv npm run dev`.

## SEO

Lo genera `build.mjs` solo, en cada publicación:

- Título, descripción, URL canónica, Open Graph y Twitter en cada página. La URL pública llega sola desde GitHub Pages (`SITE_URL`); al pasar a mcesparreguera.com no hay que cambiar nada.
- Datos estructurados JSON-LD: el negocio (AutoDealer), cada coche (Car con oferta y precio), lista del stock, preguntas frecuentes y migas de pan.
- `sitemap.xml` con fotos, `robots.txt`, `404.html`, favicon y `site.webmanifest`.
- Fotos en WebP a varios tamaños (necesita `npm install`, que instala sharp), fuentes servidas desde la web y CSS dentro de cada página.
- Redirecciones de las fichas de la web antigua (columna `ficha_antigua` y `redirecciones` en `config.mjs`).

Cuando haya dirección y horario, rellenar `direccion`, `cp` y `horarioSchema` en `config.mjs` para que Google los muestre.

## Desarrollo

```
npm install   # una vez
npm run dev   # genera dist/ y la sirve en http://localhost:8080
```

## Hosting propio (mcesparreguera.com en IONOS)

El workflow "Publicar web" también sube la web por SFTP al hosting si existe la variable `SFTP_CARPETA`:

- Secretos (Settings > Secrets and variables > Actions > Secrets): `SFTP_SERVIDOR`, `SFTP_USUARIO`, `SFTP_CONTRASENA`.
- Variables: `SFTP_CARPETA` (la carpeta a la que apunta el dominio en IONOS, p. ej. `/`) y `DOMINIO` (`mcesparreguera.com`).
- Antes, el WordPress se mueve a `wordpress-backup/` dentro de esa carpeta: si sigue ahí (wp-config.php, index.php...) la subida se para. La subida solo borra dentro de `coches/` y `fotos/`, así que la copia no se toca, y la subida le pone un `.htaccess` que impide abrirla desde la web (el suyo queda como `.htaccess-original`).
- El build genera `.htaccess` con redirecciones 301 de la web antigua, https, sin www y página 404.

## Dos dominios: mcesparreguera.com y martocoches.com

La misma web se genera dos veces en cada publicación, desde la misma hoja y las mismas fotos de Drive:

- `MARCA=mc` → mcesparreguera.com (Multiservice Car). Variables `SFTP_CARPETA` y `DOMINIO`.
- `MARCA=marto` → martocoches.com (Marto Coches, su logo en `src/img/marto/`). Variable `SFTP_CARPETA_MARTO`.

Solo cambian el nombre, el logo, los iconos y el dominio (ver `MARCAS` en `config.mjs`). martocoches.com indica a Google
que la principal es mcesparreguera.com (canonical) y no publica mapa del sitio, para que no compitan entre ellas.
Probar en local: `MARCA=marto DIST=dist-marto SHEET_CSV_URL=data/coches.csv node build.mjs`.

## Web «Showroom» (versión de prueba en mcesparreguera.com/nueva-web/)

Tercera salida del mismo sistema, con el diseño nuevo (oscuro, giro 360°, test, comparador, favoritos, avisos, reserva de visita…).
La genera `VARIANTE=showroom node build.mjs` con `showroom/` (plantilla, estilos, script y ajustes) y la sube el workflow
`showroom.yml` a la subcarpeta `nueva-web` de `SFTP_CARPETA`. Lleva `noindex` y no está enlazada. No cambia nada de las otras dos webs.

Columnas opcionales de la hoja (si están vacías, esa parte no sale):

| Columna | Ejemplo | Para qué |
| --- | --- | --- |
| giro | `2 3 4 5 6 7 1` o `no` | Fotos de la vuelta 360°, en orden (número del nombre del archivo). Vacío = vuelta estándar o la de `showroom/ajustes.mjs`. |
| maletero | `380` o `380 / 1210` | Litros (y con asientos abatidos) para «¿Cabe lo mío?». |
| historial | `2019 ITV favorable · 2021 Revisión: 60.000 km` | Línea de tiempo de la ficha. |
| uso | `ciudad, familia` | Afinar el test (ciudad, familia, trabajo, escapadas, gusto). Vacío = se deduce. |
| consumo, etiqueta | (las de siempre) | Coste al mes y etiqueta DGT / ZBE. |

Mapa de daños: subcarpeta `daños` dentro de la carpeta del coche en Drive; cada foto con la zona en el nombre,
p. ej. `puerta delantera izquierda - roce 2 cm.jpg` o `paragolpes trasero.jpg`.

Correos (favoritos, avisos, novedades): se guardan en la pestaña «Clientes web» de la hoja con `tools/clientes-web.gs`
(mismo proyecto de Apps Script que `hoja-privada.gs`, nueva versión de la misma implementación).

Probar en local: `VARIANTE=showroom DIST=dist-showroom SHEET_CSV_URL=data/coches.csv node build.mjs`.
