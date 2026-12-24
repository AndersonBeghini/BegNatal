var test = require('node:test');
var assert = require('node:assert');
var Fogo = require('../js/fogo.js');

var base = { x0: 60, x1: 320, y: 280, altura: 220 };

test('novaParticula: nasce na base e sobe', function () {
  for (var i = 0; i < 50; i++) {
    var p = Fogo.novaParticula(Math.random, base);
    assert.ok(p.x >= base.x0 && p.x <= base.x1, 'x na base');
    assert.ok(Math.abs(p.y - base.y) <= 20, 'y perto da base');
    assert.ok(p.vy < 0, 'sobe');
    assert.ok(p.vida > 0 && p.vida <= 1, 'vida');
  }
});
test('atualizar: envelhece e move para cima', function () {
  var p = Fogo.novaParticula(function () { return 0.5; }, base);
  var y0 = p.y, v0 = p.vida;
  Fogo.atualizar(p, 0.5);
  assert.ok(p.y < y0, 'subiu');
  assert.ok(p.vida < v0, 'envelheceu');
});
test('quantidade máxima de partículas', function () {
  assert.strictEqual(Fogo.limitar(999), 320);
  assert.strictEqual(Fogo.limitar(80), 80);
});
