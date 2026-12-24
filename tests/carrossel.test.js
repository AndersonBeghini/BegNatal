var test = require('node:test');
var assert = require('node:assert');
var C = require('../js/carrossel.js');

test('lerParametros: padrão', function () {
  assert.deepStrictEqual(C.lerParametros(''), { slide: null, dur: 20 });
});
test('lerParametros: slide válido', function () {
  assert.strictEqual(C.lerParametros('?slide=3').slide, 3);
  assert.strictEqual(C.lerParametros('?slide=10').slide, 10);
});
test('lerParametros: slide inválido', function () {
  ['?slide=0', '?slide=11', '?slide=abc', '?slide=2.5'].forEach(function (s) {
    assert.strictEqual(C.lerParametros(s).slide, null, s);
  });
});
test('lerParametros: dur', function () {
  assert.strictEqual(C.lerParametros('?dur=5').dur, 5);
  assert.strictEqual(C.lerParametros('?dur=2').dur, 20);
  assert.strictEqual(C.lerParametros('?dur=x').dur, 20);
  assert.strictEqual(C.lerParametros('?slide=4&dur=3').dur, 3);
});
test('proximoIndice', function () {
  assert.strictEqual(C.proximoIndice(0, 10), 1);
  assert.strictEqual(C.proximoIndice(9, 10), 0);
});
test('calcularEscala', function () {
  assert.strictEqual(C.calcularEscala(1920, 1080), 1);
  assert.strictEqual(C.calcularEscala(3840, 2160), 2);
  assert.strictEqual(C.calcularEscala(1280, 1080), 1280 / 1920);
  assert.strictEqual(C.calcularEscala(1920, 540), 0.5);
});
