const PREMIOS = {
  apertura: Date.parse('2026-12-03T00:00:00+01:00'),
  cierre: Date.parse('2026-12-14T23:59:59.999+01:00') + 1,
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
  "Martínez Plaza, Ana Isabel",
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
  "Yanguez López-Cano, Rafael",
  "Almela Tripiana, Mónica"
],
  categorias: [
  "Sonrisa Permanente",
  "Paciencia Infinita",
  "Alma de la Fiesta",
  "Salvavidas",
  "Reloj Suizo",
  "Creatividad sin Límites",
  "Wikipedia del Cole",
  "Estilazo",
  "Duracell",
  "Soluciones Mágicas",
  "Abrazo del Claustro",
  "Diplomacia",
  "FBI",
  "Modo Zen",
  "Club de la Comedia",
  "Corazón del Bartolomé",
  "¿Eso estaba en el correo?"
],
  descripciones: [
  "A quien siempre está de buen humor.",
  "A quien nunca pierde los nervios.",
  "A quien anima cualquier celebración.",
  "A quien siempre está dispuesto a ayudar.",
  "A la persona más puntual.",
  "A quien siempre tiene ideas originales.",
  "A quien mejor conoce el funcionamiento del colegio.",
  "A quien tiene el mejor estilo.",
  "A quien nunca se le acaban las pilas.",
  "A quien resuelve cualquier imprevisto.",
  "A la persona más cercana y cariñosa.",
  "A quien siempre consigue poner paz.",
  "A quien se entera de todo, incluso antes que el equipo directivo.",
  "A quien, aunque el colegio esté patas arriba, mantiene una tranquilidad envidiable.",
  "A quien convierte cualquier momento de la jornada escolar en motivo de risa.",
  "A quien, con su compañerismo, cercanía y calidad humana, representa los valores del colegio y hace que venir a trabajar sea un poquito mejor.",
  "A quien nunca se entera de las comunicaciones."
],
  bases: [
  "Podrá participar todo el profesorado del centro, incluida la orientadora.",
  "La participación será voluntaria y la votación anónima.",
  "Cada participante podrá cumplimentar el formulario una sola vez.",
  "Se podrá votar a una persona por cada una de las 17 categorías.",
  "No estará permitido votarse a uno mismo.",
  "No será obligatorio votar en todas las categorías.",
  "Cada persona podrá ganar como máximo dos premios. Los premios se adjudicarán de mayor a menor número de votos. Si una persona ya ha ganado dos, se pasará a la siguiente candidatura con votos que aún pueda ganar. Si dos categorías tienen el mismo número de votos en la adjudicación, se seguirá el orden de la papeleta.",
  "En caso de empate en el mayor número de votos entre candidaturas elegibles de una categoría, el premio será compartido. Cada persona recibirá un diploma y el premio contará para su máximo de dos.",
  "El plazo de votación finalizará el lunes 14 de diciembre a las 23:59 horas.",
  "Los resultados permanecerán en secreto hasta la entrega de premios, que tendrá lugar durante la comida de Navidad del viernes 18 de diciembre."
],
  permiteAbstencion: true
};

function doGet(e) {
  const page = HtmlService.createTemplateFromFile('Premios');
  page.admin = e.parameter.vista === 'direccion';
  if (page.admin) verificarDireccion_();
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
    access.getRange('A2').setNumberFormat('@');
    access.getRange('A1:A2').setValues([
      ['Clave de Dirección'], [Utilities.getUuid().replace(/-/g, '')]
    ]);
    SpreadsheetApp.flush();
    p.setProperty('HOJA_PREMIOS', sheet.getId());
    return sheet.getUrl();
  });
}

function datosPremios() {
  const configurado = listo_() && Boolean(PropertiesService.getScriptProperties().getProperty('HOJA_PREMIOS'));
  return {
    configurado,
    pendiente: Date.now() < PREMIOS.apertura,
    cerrado: Date.now() >= PREMIOS.cierre,
    nombres: configurado ? PREMIOS.nombres : [],
    categorias: configurado ? PREMIOS.categorias : [],
    descripciones: configurado ? PREMIOS.descripciones : [],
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
  return typeof code === 'string' ? code.trim().normalize('NFC').toLowerCase() : '';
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

function registrarPremios(navegador, votos) {
  return conBloqueo_(() => {
    if (!listo_()) throw new Error('La votación aún no está configurada.');
    if (Date.now() < PREMIOS.apertura) throw new Error('La votación todavía no está abierta.');
    if (Date.now() >= PREMIOS.cierre) throw new Error('La votación está cerrada.');
    if (typeof navegador !== 'string' || !/^[0-9a-f]{32}$/.test(navegador))
      throw new Error('No se pudo identificar esta sesión de votación.');
    const celda = hoja_().getSheetByName('Recuento privado').getRange('A1');
    const estado = JSON.parse(celda.getValue());
    if (Date.now() >= PREMIOS.cierre) throw new Error('La votación está cerrada.');
    completarRecuento_(estado);
    if (!aplicarPapeleta_(estado, huella_(navegador), votos, PREMIOS.permiteAbstencion, PREMIOS.nombres.length))
      return { guardado: false };
    celda.setValue(JSON.stringify(estado));
    SpreadsheetApp.flush();
    return { guardado: true };
  });
}

function completarRecuento_(estado) {
  while (estado.recuento.length < PREMIOS.nombres.length)
    estado.recuento.push(Array(PREMIOS.categorias.length).fill(0));
}

function calcularResultados_(estado, categorias, nombres) {
  const resultados = categorias.map((categoria, i) => ({
    categoria,
    descripcion: PREMIOS.descripciones[i] || '',
    total: estado.recuento.reduce((suma, fila) => suma + fila[i], 0),
    ganadores: [],
    votosGanadores: 0
  }));
  const niveles = categorias.flatMap((_, categoria) => {
    const porVotos = new Map();
    estado.recuento.forEach((fila, persona) => {
      const votos = fila[categoria];
      if (votos === 0) return;
      if (!porVotos.has(votos)) porVotos.set(votos, []);
      porVotos.get(votos).push(persona);
    });
    return [...porVotos].map(([votos, personas]) => ({categoria, votos, personas}));
  });
  // Un empate entre categorías usa el orden oficial de la papeleta.
  niveles.sort((a, b) => b.votos - a.votos || a.categoria - b.categoria);
  const premiosPorPersona = nombres.map(() => 0);
  for (const {categoria, votos, personas} of niveles) {
    const resultado = resultados[categoria];
    if (resultado.ganadores.length) continue;
    const elegibles = personas.filter(persona => premiosPorPersona[persona] < 2);
    if (!elegibles.length) continue;
    resultado.votosGanadores = votos;
    resultado.ganadores = elegibles.map(persona => nombres[persona]);
    elegibles.forEach(persona => { premiosPorPersona[persona]++; });
  }
  return resultados;
}

function verificarDireccion_() {
  const cuenta = Session.getActiveUser().getEmail();
  if (!cuenta || cuenta !== Session.getEffectiveUser().getEmail())
    throw new Error('Entra con la cuenta del colegio propietaria del panel de Dirección.');
}

function resultadosPremios(code) {
  verificarDireccion_();
  const token = normalizarCodigo_(code);
  const sheet = hoja_();
  const clave = sheet.getSheetByName('Acceso privado').getRange('A2').getDisplayValue();
  if (!token || token.length > 128 || huella_(token) !== huella_(normalizarCodigo_(clave)))
    throw new Error('La clave de Dirección no es válida.');
  const estado = JSON.parse(sheet.getSheetByName('Recuento privado').getRange('A1').getValue());
  completarRecuento_(estado);
  const cerrado = Date.now() >= PREMIOS.cierre;
  return { participaciones: estado.usados.length, censo: PREMIOS.nombres.length, cerrado,
    urlHoja: sheet.getUrl(),
    resultados: cerrado && listo_() ? calcularResultados_(estado, PREMIOS.categorias, PREMIOS.nombres) : [] };
}
