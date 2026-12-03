const PREMIOS = {
  cierre: Date.parse('2026-12-15T00:00:00+01:00'),
  nombres: [
  "Alconchel Vázquez, Carlos",
  "Arévalo Molina, Francisco José",
  "Bautista Martínez, María Esther",
  "Corona Muñoz, María",
  "Del Caño Ceballos, María",
  "Enjuto Mena, Carolina",
  "Fernández Marcos Donate, Raquel",
  "Fernández Soler, Carmen",
  "Flores Ortega, Juana del Pilar",
  "García Arnau, Mireia",
  "García Piñero, Isabel María",
  "García Plaza, Ana Isabel",
  "Garrido Morales, Antonio Jesús",
  "González Carrillo, Francisco",
  "González Sanz, Nuria",
  "Guerrero Piñero, Ana Celia",
  "Haro Mansilla, Aladina",
  "Jimena Quesada, Luis María",
  "Jiménez Medina, Ana Bella",
  "Jiménez Torres, María José",
  "Mañas Villar, Lucía",
  "Martínez Guerrero, Isabel María",
  "Meroño Segura, Petronila",
  "Montoya Morales, María Luisa",
  "Moreno Alonso, Antonia",
  "Palomares Padilla, Pilar",
  "Pastor Reche, Carmen Dolores",
  "Peña Ruiz, María Cruz",
  "Ramos Muñoz, Patricia",
  "Reina Giráldez, Ana María",
  "Rodríguez Agüero, María Isabel",
  "Rodríguez Domínguez, Ana Belén",
  "Rodríguez Montes, Jesús",
  "Roldán Camenforte, Leónides",
  "Tafur Porras, Ángela María",
  "Teruel Ortiz, Carlos",
  "Torres Molina, Juan Carlos",
  "Vedia Salinas, Carmen Cristina",
  "Velázquez Peramos, María de la Cabeza",
  "Yanguez López-Cano, Rafael"
],
  categorias: [],
  bases: [],
  permiteAbstencion: null
};

function doGet(e) {
  const page = HtmlService.createTemplateFromFile('Premios');
  page.admin = e.parameter.vista === 'direccion';
  page.adminUrl = ScriptApp.getService().getUrl() + '?vista=direccion';
  return page.evaluate().setTitle('I Premios Bartolomé Flores 2026')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function listo_() {
  return PREMIOS.categorias.length === 17 && PREMIOS.bases.length === 10 &&
    PREMIOS.categorias.every(x => typeof x === 'string' && x.trim()) &&
    PREMIOS.bases.every(x => typeof x === 'string' && x.trim()) &&
    new Set(PREMIOS.categorias).size === 17 &&
    typeof PREMIOS.permiteAbstencion === 'boolean';
}

function configurarPremios_() {
  return conBloqueo_(() => {
    const p = PropertiesService.getScriptProperties();
    if (p.getProperty('HOJA_PREMIOS')) return 'La hoja ya está configurada.';
    const sheet = SpreadsheetApp.create('I Premios Bartolomé Flores 2026 — Dirección');
    sheet.setSpreadsheetTimeZone('Europe/Madrid');
    sheet.getSheets()[0].setName('Recuento privado').getRange('A1')
      .setValue(JSON.stringify({usados: [], recuento: PREMIOS.nombres.map(() => Array(17).fill(0))}));
    const access = sheet.insertSheet('Acceso privado');
    const codes = PREMIOS.nombres.map(() => Utilities.getUuid().replace(/-/g, ''));
    access.getRange(1, 1, codes.length + 3, 1).setValues([
      ['Clave de Dirección'], [Utilities.getUuid().replace(/-/g, '')], ['Códigos anónimos de un solo uso'],
      ...codes.map(code => [code])
    ]);
    access.getRange('A2:A43').setNumberFormat('@');
    SpreadsheetApp.flush();
    p.setProperty('HOJA_PREMIOS', sheet.getId());
    return sheet.getUrl();
  });
}

function datosPremios() {
  const configurado = listo_() && Boolean(PropertiesService.getScriptProperties().getProperty('HOJA_PREMIOS'));
  return {
    configurado,
    cerrado: Date.now() >= PREMIOS.cierre,
    nombres: configurado ? PREMIOS.nombres : [],
    categorias: configurado ? PREMIOS.categorias : [],
    bases: configurado ? PREMIOS.bases : [],
    permiteAbstencion: PREMIOS.permiteAbstencion
  };
}

function hoja_() {
  const id = PropertiesService.getScriptProperties().getProperty('HOJA_PREMIOS');
  if (!id) throw new Error('La votación aún no está configurada.');
  return SpreadsheetApp.openById(id);
}

function conBloqueo_(accion) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    return accion();
  } finally {
    lock.releaseLock();
  }
}

function huella_(code) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, code));
}

function normalizarCodigo_(code) {
  return typeof code === 'string' ? code.trim().toLowerCase() : '';
}

function aplicarPapeleta_(estado, huella, votos, admiteBlancos, total) {
  if (estado.usados.includes(huella)) return false;
  if (!Array.isArray(votos) || votos.length !== 17 ||
      !votos.every(v => Number.isInteger(v) && v >= (admiteBlancos ? -1 : 0) && v < total) ||
      !votos.some(v => v >= 0)) throw new Error('Revisa las opciones de la papeleta.');
  votos.forEach((v, categoria) => {
    if (v >= 0) estado.recuento[v][categoria]++;
  });
  estado.usados.push(huella);
  return true;
}

function registrarPremios(code, votos) {
  return conBloqueo_(() => {
    if (!listo_()) throw new Error('La votación aún no está configurada.');
    if (Date.now() >= PREMIOS.cierre) throw new Error('La votación está cerrada.');
    const token = normalizarCodigo_(code);
    const sheet = hoja_();
    const codigos = sheet.getSheetByName('Acceso privado').getRange(4, 1, PREMIOS.nombres.length, 1).getDisplayValues().flat();
    if (!/^[0-9a-f]{32}$/.test(token) || !codigos.includes(token)) throw new Error('Introduce un código de votación válido.');
    const celda = sheet.getSheetByName('Recuento privado').getRange('A1');
    const estado = JSON.parse(celda.getValue());
    if (Date.now() >= PREMIOS.cierre) throw new Error('La votación está cerrada.');
    if (!aplicarPapeleta_(estado, huella_(token), votos, PREMIOS.permiteAbstencion, PREMIOS.nombres.length))
      return { guardado: false };
    celda.setValue(JSON.stringify(estado));
    SpreadsheetApp.flush();
    return { guardado: true };
  });
}

function calcularResultados_(estado, categorias, nombres) {
  return categorias.map((categoria, i) => {
    const votos = estado.recuento.map(row => row[i]);
    const maximo = Math.max(...votos);
    return {
      categoria,
      total: votos.reduce((suma, n) => suma + n, 0),
      ganadores: maximo ? nombres.filter((_, n) => votos[n] === maximo) : [],
      votosGanadores: maximo
    };
  });
}

function resultadosPremios(code) {
  const token = normalizarCodigo_(code);
  const sheet = hoja_();
  const clave = sheet.getSheetByName('Acceso privado').getRange('A2').getDisplayValue();
  if (!/^[0-9a-f]{32}$/.test(token) || huella_(token) !== huella_(clave))
    throw new Error('La clave de Dirección no es válida.');
  const estado = JSON.parse(sheet.getSheetByName('Recuento privado').getRange('A1').getValue());
  const cerrado = Date.now() >= PREMIOS.cierre;
  return { participaciones: estado.usados.length, censo: PREMIOS.nombres.length, cerrado,
    urlHoja: sheet.getUrl(),
    resultados: cerrado && listo_() ? calcularResultados_(estado, PREMIOS.categorias, PREMIOS.nombres) : [] };
}
