var test = require('node:test');
var assert = require('node:assert');
var T = require('../js/temas.js');

test('temaDoEndereco: sem tema abre a tela inicial', function () {
  assert.strictEqual(T.temaDoEndereco('', ''), null);
  assert.strictEqual(T.temaDoEndereco('#', '?dur=5'), null);
  assert.strictEqual(T.temaDoEndereco('#pascoa', ''), null);
});
test('temaDoEndereco: # escolhe o tema', function () {
  assert.strictEqual(T.temaDoEndereco('#natal', ''), 'natal');
  assert.strictEqual(T.temaDoEndereco('#fim-de-ano', '?slide=3'), 'fim-de-ano');
});
test('temaDoEndereco: ?slide=N sem tema continua abrindo o Natal (links antigos)', function () {
  assert.strictEqual(T.temaDoEndereco('', '?slide=3'), 'natal');
  assert.strictEqual(T.temaDoEndereco('', '?slide=99'), null);
});
test('proximoBotao: setas andam entre os botões sem sair da ponta', function () {
  assert.strictEqual(T.proximoBotao(0, 39, 2), 1);
  assert.strictEqual(T.proximoBotao(1, 39, 2), 1);
  assert.strictEqual(T.proximoBotao(1, 37, 2), 0);
  assert.strictEqual(T.proximoBotao(0, 37, 2), 0);
  assert.strictEqual(T.proximoBotao(0, 40, 2), 1);
  assert.strictEqual(T.proximoBotao(1, 38, 2), 0);
  assert.strictEqual(T.proximoBotao(0, 13, 2), 0);
});
