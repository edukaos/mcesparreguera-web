// Genera la web «Showroom» (versión de prueba) con los mismos coches y fotos que las webs publicadas.
// La llama build.mjs cuando VARIANTE=showroom. Es una sola página: inicio, fichas (#coche-<id>) y privacidad.
import { mkdir, writeFile, readFile, cp, readdir, rm } from "node:fs/promises";
import ajustes from "./ajustes.mjs";

const sinAcentos = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const numeros = s => (String(s || "").match(/\d+(?:[.,]\d+)?/g) || []).map(n => Number(n.replace(/\./g, "").replace(",", ".")));

// Número de foto según el nombre del archivo: «Tiguan140-03.jpg» → 3, «01.jpg» → 1, «FocusAuto-010.jpg» → 10.
const numFoto = nombre => { const m = sinAcentos(nombre).replace(/\.\w+$/, "").match(/(\d+)\D*$/); return m ? Number(m[1]) : null; };

// ---------- Mapa de daños: la zona sale del nombre de la foto ----------
// Coche visto desde arriba (dibujo de 600×260): delante a la derecha, lado izquierdo arriba.
const ZONAS = [
  [/paragolpes|parachoques|defensa/, { del: [560, 130], tras: [52, 130] }, "Paragolpes"],
  [/capo/, [478, 130], "Capó"],
  [/parabrisas/, [400, 130], "Parabrisas"],
  [/luna trasera|cristal trasero/, [140, 130], "Luna trasera"],
  [/maletero|porton/, [95, 130], "Maletero"],
  [/techo/, [270, 130], "Techo"],
  [/faro/, { izq: [538, 72], der: [538, 188] }, "Faro"],
  [/piloto/, { izq: [64, 72], der: [64, 188] }, "Piloto"],
  [/retrovisor|espejo/, { izq: [380, 22], der: [380, 238] }, "Retrovisor"],
  [/llanta|rueda|neumatico/, { delizq: [440, 30], delder: [440, 230], trasizq: [110, 30], trasder: [110, 230] }, "Llanta"],
  [/aleta/, { delizq: [470, 46], delder: [470, 214], trasizq: [140, 46], trasder: [140, 214] }, "Aleta"],
  [/puerta/, { delizq: [335, 40], delder: [335, 220], trasizq: [225, 40], trasder: [225, 220] }, "Puerta"],
  [/estribo|lateral|bajo/, { izq: [270, 36], der: [270, 224] }, "Lateral"],
  [/asiento|tapiceria|salpicadero|volante|interior|alfombr|moqueta/, [300, 130], "Interior"],
];
function zonaDano(nombre, i) {
  const base = String(nombre || "").replace(/\.\w+$/, "").replace(/^[\s\d._-]+/, "").trim();
  // «puerta delantera izquierda - roce de 2 cm» → título y detalle
  const [zonaTxt, ...resto] = base.split(/\s+[-–:]\s+|\s*[:–]\s*/);
  const n = sinAcentos(zonaTxt).replace(/[_-]+/g, " ");
  const del = /\bdel(antera|antero)?\b|\bfrontal\b|\bdelante\b/.test(n), tras = /\btras(era|ero)?\b|\bdetras\b|\bposterior\b/.test(n);
  const izq = /\bizq(uierda|uierdo|da|do)?\b/.test(n), der = /\bder(echa|echo)?\b|\bdcha\b|\bdcho\b/.test(n);
  const titulo = (zonaTxt || base).replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  const t = titulo ? titulo[0].toUpperCase() + titulo.slice(1) : `Detalle ${i + 1}`;
  const d = resto.join(" - ").trim();
  for (const [re, pos] of ZONAS) {
    if (!re.test(n)) continue;
    let p = pos;
    if (!Array.isArray(pos)) {
      const lado = izq ? "izq" : der ? "der" : "izq", eje = tras ? "tras" : "del";
      p = pos[eje + lado] || pos[eje] || pos[lado] || Object.values(pos)[0];
    }
    return { t, d, x: p[0], y: p[1] };
  }
  // Zona no reconocida: se reparte por el centro del coche para que no se tapen.
  return { t, d, x: 200 + (i % 5) * 50, y: 110 + (i % 2) * 40 };
}

// ---------- Columnas nuevas de la hoja ----------
// historial: «2019 ITV favorable · 2021 Revisión: 60.000 km» (separado por «·», «;», «|» o saltos de línea)
const historial = txt => String(txt || "").split(/\s*[·;|\n]\s*/).map(s => s.trim()).filter(Boolean).map(s => {
  const m = s.match(/^(\d{4})\s*[-:,]?\s*(.*)$/);
  const [y, rest] = m ? [m[1], m[2]] : ["", s];
  const [t, ...d] = rest.split(/\s*[:–]\s*|\s+-\s+/);
  return [y, t || rest, d.join(" · ")];
});
// maletero: «380» o «380 / 1210» (normal / con los asientos abatidos)
const maletero = txt => { const [l, L] = numeros(txt).filter(n => n >= 20); return { l: l || null, L: L && L > l ? L : null }; };
// uso para el test: columna «uso» (ciudad, familia, trabajo, escapadas, gusto) o deducido de la carrocería y la potencia
const USOS = { ciudad: "ciudad", familia: "familia", trabajo: "trabajo", escapadas: "aventura", aventura: "aventura", campo: "aventura", gusto: "placer", placer: "placer" };
function usos(c, col) {
  const dados = sinAcentos(col).split(/[\s,;]+/).map(u => USOS[u]).filter(Boolean);
  if (dados.length) return [...new Set(dados)];
  const car = sinAcentos(c.carroceria), txt = sinAcentos(`${c.marca} ${c.modelo} ${c.version}`), cv = c.cv || 0, t = new Set();
  const furgo = /furgon|comercial|van|monovolumen/.test(car), camper = /camper/.test(car);
  if (furgo && !/ambiente|combi|plazas|tourer|multivan|caravelle|viano|monovolumen/.test(txt)) t.add("trabajo");
  if (/monovolumen|familiar|suv|todo terreno/.test(car) || /ambiente|combi|plazas|tourer|multivan|caravelle|viano|monovolumen/.test(txt)) t.add("familia");
  if (/berlina/.test(car) && cv >= 90 && !/3p|3 puertas|smart|fortwo/.test(txt)) t.add("familia");
  if (!furgo && !camper && cv <= 140 && !/coupe|cabrio/.test(car)) t.add("ciudad");
  if (camper || /4x4|4motion|quattro|xdrive|4wd|awd|stepway|cross|trail|todo terreno/.test(txt + " " + car)) t.add("aventura");
  if (/coupe|cabrio|descapotable/.test(car) || cv >= 150 || /brabus|\bfr\b|\brs\b|gti|amg|\bm sport|cupra|abarth/.test(txt)) t.add("placer");
  if (!t.size) t.add("ciudad");
  return [...t];
}
const ETIQUETAS = { "0": "0", CERO: "0", ECO: "ECO", C: "C", B: "B", H: "H", HISTORICO: "H" };

// Foto ya optimizada → { b: ruta sin «-ancho.webp», w: [anchos] }; si no, { s: url }. Rutas relativas (la web vive en una subcarpeta).
const rel = u => u.startsWith("/") ? u.slice(1) : u;
function foto(im) {
  if (!im) return null;
  if (im.srcset) {
    const partes = im.srcset.split(", ").map(p => p.split(" "));
    return { b: rel(partes[0][0].replace(/-\d+\.webp$/, "")), w: partes.map(p => parseInt(p[1])) };
  }
  return { s: rel(im.src) };
}

export async function buildShowroom({ cars, cfg, DIST, driveFolder, localizePhotos, optimizePhotos }) {
  // Fotos de daños: subcarpeta «daños» dentro de la carpeta del coche en Drive.
  for (const c of cars) {
    c.danos = [];
    if (!c.danosCarpeta) continue;
    try {
      const { fotos, nombres } = await driveFolder(c.danosCarpeta);
      const tmp = { id: `${c.id}-danos`, fotos };
      await localizePhotos([tmp]);
      await optimizePhotos([tmp]);
      c.danos = tmp.img.map((im, i) => ({ ...zonaDano(nombres[i], i), ph: foto(im) }));
      console.log(`Fotos de daños (${c.id}): ${c.danos.length}`);
    } catch (e) {
      console.warn(`Carpeta de daños no leída (${c.id}): ${e.message}`);
    }
  }

  const datos = cars.map((c, i) => {
    const f = c.fila || {};
    const ph = (c.img || []).map(foto);
    // Giro 360: columna «giro» > giroPorCoche > vuelta estándar. Se buscan las fotos por el número de su nombre.
    const colGiro = (f.giro || "").trim();
    const orden = /^no$/i.test(colGiro) ? [] : colGiro ? numeros(colGiro) : ajustes.giroPorCoche[c.id] || ajustes.giroEstandar;
    const nums = (c.nombres || []).map(numFoto);
    const g = orden.map(n => { const k = nums.indexOf(n); return k >= 0 ? k : nums.every(x => x == null) ? n - 1 : -1; })
      .filter(k => k >= 0 && k < ph.length);
    const cons = numeros(c.consumo)[0] || null;
    const { l, L } = maletero(f.maletero || f["maletero (litros)"] || f.litros);
    return {
      id: c.id, m: c.marca, mo: c.modelo, v: c.version, y: c.year, km: c.km, f: c.combustible || "", t: c.cambio || "",
      cv: c.cv, c: c.carroceria ? c.carroceria[0].toUpperCase() + c.carroceria.slice(1) : "",
      e: ETIQUETAS[sinAcentos(c.etiqueta).toUpperCase()] || "", p: c.precio, est: c.estado, dest: c.destacado,
      ord: cars.length - i, ph, p1: Math.max(0, nums.indexOf(1)) < ph.length ? Math.max(0, nums.indexOf(1)) : 0, g: g.length >= ajustes.giroMinimo ? g : [],
      cons, consT: c.consumo || "", l, L, hist: historial(f.historial), dmg: c.danos,
      tags: usos(c, f.uso), desc: c.descripcion, eq: String(c.equipamiento || "").split(/\s*[,\n;]\s*/).filter(Boolean), com: c.comentarios,
    };
  });

  // Dirección del Apps Script de la hoja (sin la clave): recibe los correos de favoritos y avisos.
  const form = process.env.FORM_URL || (cfg.sheetCsvUrl.match(/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/) || [""])[0];
  const telf = cfg.telefono.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4");
  const datosWeb = {
    cfg: {
      nombre: cfg.nombre, tel: cfg.telefono, telf, wa: cfg.whatsapp, dir: cfg.direccion, cp: cfg.cp, email: cfg.email,
      url: cfg.siteUrl, form, horas: ajustes.horasVisita, festivos: ajustes.festivos,
    },
    cars: datos,
  };

  // Las fotos originales no hacen falta: la web solo usa las WebP.
  await quitarOriginales(`${DIST}/fotos`);

  const css = (await readFile("showroom/estilos.css", "utf8")).replace(/\n\s*/g, "\n");
  const version = Date.now().toString(36);
  const json = JSON.stringify(datosWeb).replace(/</g, "\\u003c");
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const html = (await readFile("showroom/plantilla.html", "utf8"))
    .replace("{{CSS}}", () => css).replace("{{DATOS}}", () => json).replace("{{VERSION}}", version)
    .replaceAll("{{NOMBRE}}", esc(cfg.nombre)).replaceAll("{{DIRECCION}}", esc(cfg.direccion)).replaceAll("{{CP}}", esc(cfg.cp))
    .replaceAll("{{TELF}}", telf).replaceAll("{{TEL}}", cfg.telefono).replaceAll("{{WA}}", cfg.whatsapp)
    .replaceAll("{{IG}}", esc(cfg.instagram))
    .replaceAll("{{ANIO}}", String(new Date().getFullYear()))
    .replaceAll("{{MAPS}}", esc("https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(`${cfg.direccion}, ${cfg.cp} Esparreguera`)))
    .replaceAll("{{HORARIO_PIE}}", cfg.horario ? `<p class="mut">${esc(cfg.horario)}</p>` : "")
    .replaceAll("{{HORARIO}}", cfg.horario ? `<div class="r"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${esc(cfg.horario)}</div>` : "");
  await writeFile(`${DIST}/index.html`, html);
  await cp("showroom/app.js", `${DIST}/app.js`);
  await cp("showroom/img", `${DIST}/img`, { recursive: true });
  await cp("showroom/fonts", `${DIST}/fonts`, { recursive: true });
  // Versión de prueba: que Google no la indexe.
  await writeFile(`${DIST}/robots.txt`, "User-agent: *\nDisallow: /\n");
  await writeFile(`${DIST}/.htaccess`, `Options -Indexes
<IfModule mod_headers.c>
Header set X-Robots-Tag "noindex, nofollow"
</IfModule>
<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType image/webp "access plus 1 month"
ExpiresByType font/woff2 "access plus 1 year"
ExpiresByType text/html "access plus 0 seconds"
</IfModule>
`);
  const con360 = datos.filter(d => d.g.length).length;
  console.log(`Web Showroom generada en ${DIST}/ con ${datos.length} coches (${con360} con giro 360°, ${datos.filter(d => d.dmg.length).length} con mapa de daños). Formularios: ${form ? "a la hoja" : "SIN DIRECCIÓN (no se guardan)"}`);
}

async function quitarOriginales(dir) {
  let entradas;
  try { entradas = await readdir(dir, { withFileTypes: true }); } catch { return; }
  const nombres = new Set(entradas.map(e => e.name));
  for (const e of entradas) {
    if (e.isDirectory()) { await quitarOriginales(`${dir}/${e.name}`); continue; }
    const base = e.name.replace(/\.(jpe?g|png)$/i, "");
    if (base !== e.name && [...nombres].some(n => n.startsWith(base + "-") && n.endsWith(".webp"))) await rm(`${dir}/${e.name}`);
  }
}
