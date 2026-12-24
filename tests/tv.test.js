var test = require('node:test');
var assert = require('node:assert');
var TV = require('../js/tv.js');

test('ehTeclaAtivar: OK do controle e Enter ativam a tela cheia', function () {
  assert.strictEqual(TV.ehTeclaAtivar(13), true);   // OK / Enter
  assert.strictEqual(TV.ehTeclaAtivar(32), true);   // espaço
  assert.strictEqual(TV.ehTeclaAtivar(37), false);  // seta esquerda
  assert.strictEqual(TV.ehTeclaAtivar(461), false); // voltar (LG)
});
