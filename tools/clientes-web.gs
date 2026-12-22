// Correos de la web nueva (favoritos, avisos y novedades) → pestaña «Clientes web» de esta hoja.
// Va en el MISMO proyecto de Apps Script que hoja-privada.gs (Extensiones > Apps Script > + > Script, nombre «clientes-web»).
// Después: Implementar > Gestionar implementaciones > editar (lápiz) > Versión: Nueva versión > Implementar.
// Así la dirección /exec no cambia. La web la llama sin clave: este código solo AÑADE filas a esa pestaña, nunca lee nada.
const PESTANA_CLIENTES = 'Clientes web';
const CABECERA_CLIENTES = ['Fecha', 'Qué pide', 'Correo', 'Coche', 'Detalles', 'Acepta avisos', 'Acepta novedades', 'Texto aceptado', 'Página'];
const TIPOS_CLIENTES = ['favoritos', 'favorito', 'favorito quitado', 'aviso coche', 'avisos coches nuevos', 'novedades'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.web) return salidaClientes_('ok'); // casilla trampa: la rellenan los robots
  const correo = String(p.correo || '').trim().toLowerCase();
  if (correo.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) return salidaClientes_('ERROR: correo');
  const tipo = TIPOS_CLIENTES.indexOf(p.tipo) >= 0 ? p.tipo : 'otro';
  // Texto tal cual: sin fórmulas (una celda que empieza por = + - @ se guarda como texto)
  const celda = (v, n) => { const s = String(v || '').slice(0, n || 300); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const libro = SpreadsheetApp.getActive();
    let hoja = libro.getSheetByName(PESTANA_CLIENTES);
    if (!hoja) {
      // Al final del todo: la primera pestaña sigue siendo la de los coches.
      hoja = libro.insertSheet(PESTANA_CLIENTES, libro.getNumSheets());
      hoja.appendRow(CABECERA_CLIENTES);
      hoja.setFrozenRows(1);
      hoja.getRange(1, 1, 1, CABECERA_CLIENTES.length).setFontWeight('bold');
    }
    hoja.appendRow([new Date(), tipo, celda(correo, 120), celda(p.coche), celda(p.detalles, 500),
      celda(p.acepta_avisos, 3), celda(p.acepta_novedades, 3), celda(p.texto_aceptado, 500), celda(p.pagina, 200)]);
  } finally {
    lock.releaseLock();
  }
  return salidaClientes_('ok');
}

function salidaClientes_(texto) {
  return ContentService.createTextOutput(texto);
}
