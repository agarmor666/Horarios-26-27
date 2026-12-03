const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const codigo = fs.readFileSync(__dirname + '/Codigo.gs', 'utf8');
vm.runInNewContext(codigo + `
  assert.equal(PREMIOS.nombres.length, 40);
  assert.equal(new Set(PREMIOS.nombres).size, 40);
  assert.ok(PREMIOS.nombres.includes('García Plaza, Ana Isabel'));
  assert.equal(new Date(PREMIOS.cierre).toISOString(), '2026-12-14T23:00:00.000Z');
  assert.equal(listo_(), true);
  assert.equal(PREMIOS.descripciones.length, 17);
  assert.ok(PREMIOS.bases[4].includes('votarse a uno mismo'));
  Date.now = () => PREMIOS.apertura - 1;
  assert.throws(() => registrarPremios('irrelevante', []), /todavía no está abierta/);
  const estado = {usados: [], recuento: [Array(17).fill(0), Array(17).fill(0)]};
  const votos1 = [0, ...Array(16).fill(-1)];
  const votos2 = [1, ...Array(16).fill(-1)];
  assert.throws(() => aplicarPapeleta_(estado, 'a', votos1, false, 2), /Revisa/);
  assert.throws(() => aplicarPapeleta_(estado, 'a', Array(17).fill(-1), true, 2), /Revisa/);
  assert.throws(() => aplicarPapeleta_(estado, 'a', Array(17).fill(2), true, 2), /Revisa/);
  assert.equal(aplicarPapeleta_(estado, 'a', votos1, true, 2), true);
  assert.equal(aplicarPapeleta_(estado, 'a', votos2, true, 2), false);
  assert.equal(aplicarPapeleta_(estado, 'b', votos2, true, 2), true);
  const [empate, sinVotos] = calcularResultados_(estado, ['Primera', 'Segunda'], ['A', 'B']);
  assert.equal(empate.ganadores.join(','), 'A,B');
  assert.equal(empate.total, 2);
  assert.equal(empate.votosGanadores, 1);
  assert.equal(sinVotos.ganadores.length, 0);
  assert.equal(sinVotos.total, 0);
  PREMIOS.categorias = Array.from({length: 17}, (_, i) => 'Prueba ' + i);
  PREMIOS.bases = Array(10).fill('Base de prueba');
  PREMIOS.permiteAbstencion = true;
  assert.equal(listo_(), true);
  Date.now = () => PREMIOS.cierre;
  assert.throws(() => registrarPremios('irrelevante', []), /cerrada/);
`, {assert, LockService: {getScriptLock: () => ({waitLock() {}, releaseLock() {}})}});
console.log('Pruebas de censo, configuración, validación, duplicados, empate y cierre superadas.');

const validCodes = ['a'.repeat(32), 'b'.repeat(32)];
const admin = 'c'.repeat(32);
let votosGuardados = JSON.stringify({usados: [], recuento: Array.from({length: 40}, () => Array(17).fill(0))});
let bloqueo = false;
const celda = {
  getValue: () => votosGuardados,
  setValue: value => {
    assert.equal(bloqueo, true);
    votosGuardados = value;
  }
};
const hoja = {
  getUrl: () => 'https://example.test/hoja-privada',
  getSheetByName: nombre => ({
    getRange: rango => nombre === 'Recuento privado' ? celda : {
      getDisplayValues: () => validCodes.map(code => [code]),
      getDisplayValue: () => {
        assert.equal(rango, 'A2');
        return admin;
      }
    }
  })
};
vm.runInNewContext(codigo + `
  Date.now = () => PREMIOS.apertura;
  assert.equal(datosPremios().nombres.length, 40);
  assert.throws(() => registrarPremios('codigo-incorrecto', []), /identificar esta sesión/);
  const a = [0, ...Array(16).fill(-1)];
  const b = [1, ...Array(16).fill(-1)];
  assert.equal(registrarPremios(validCodes[0], a).guardado, true);
  assert.equal(registrarPremios(validCodes[0], b).guardado, false);
  assert.equal(registrarPremios(validCodes[1], b).guardado, true);
  assert.throws(() => resultadosPremios(validCodes[0]), /clave de Dirección/);
  assert.equal(resultadosPremios(admin).participaciones, 2);
  assert.equal(resultadosPremios(admin).resultados.length, 0);
  Date.now = () => PREMIOS.cierre;
  assert.throws(() => registrarPremios(validCodes[0], a), /cerrada/);
  const final = resultadosPremios(admin);
  assert.equal(final.resultados.length, 17);
  assert.equal(final.resultados[0].ganadores.length, 2);
  assert.equal(final.resultados[1].ganadores.length, 0);
`, {
  assert, validCodes, admin,
  LockService: {getScriptLock: () => ({
    waitLock() { assert.equal(bloqueo, false); bloqueo = true; },
    releaseLock() { bloqueo = false; }
  })},
  PropertiesService: {getScriptProperties: () => ({getProperty: () => 'hoja-simulada'})},
  SpreadsheetApp: {openById: () => hoja, flush: () => assert.equal(bloqueo, true)},
  Utilities: {
    DigestAlgorithm: {SHA_256: 'sha256'},
    computeDigest: (alg, token) => require('node:crypto').createHash(alg).update(token).digest(),
    base64EncodeWebSafe: buffer => buffer.toString('base64url')
  }
});
assert.ok(!validCodes.some(code => votosGuardados.includes(code)));
console.log('Prueba de integración superada con Google Sheets simulado.');
