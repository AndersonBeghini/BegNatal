var test = require('node:test');
var assert = require('node:assert');
var F = require('../js/fogos.js');
function meio() { return 0.5; }

test('explodir: espalha as faíscas para todos os lados a partir do centro', function () {
  var ps = F.explodir(100, 80, Math.random);
  assert.ok(ps.length >= 40 && ps.length <= 90);
  ps.forEach(function (p) { assert.ok(p.x === 100 && p.y === 80 && p.vida === 1); });
  assert.ok(ps.some(function (p) { return p.vx > 0; }) && ps.some(function (p) { return p.vx < 0; }));
  assert.ok(ps.some(function (p) { return p.vy > 0; }) && ps.some(function (p) { return p.vy < 0; }));
});
test('atualizar: a faísca freia, cai e se apaga', function () {
  var p = { x: 0, y: 0, vx: 4, vy: 0, vida: 1, gasto: 0.01 };
  for (var i = 0; i < 60; i++) F.atualizar(p, 1);
  assert.ok(p.vx < 4 && p.vx > 0 && p.vy > 0 && p.vida < 0.5);
});
test('atualizar: mesmo ritmo a 30 e a 60 quadros por segundo', function () {
  var a = { x: 0, y: 0, vx: 4, vy: -2, vida: 1, gasto: 0.01 }, b = { x: 0, y: 0, vx: 4, vy: -2, vida: 1, gasto: 0.01 };
  for (var i = 0; i < 60; i++) F.atualizar(a, 1);
  for (i = 0; i < 30; i++) F.atualizar(b, 2);
  assert.ok(Math.abs(a.x - b.x) < 4 && Math.abs(a.y - b.y) < 4 && Math.abs(a.vida - b.vida) < 1e-6);
});
test('novoFoguete: sobe e explode dentro da área', function () {
  var f = F.novoFoguete(640, 420, meio);
  assert.ok(f.y > f.alvo && f.alvo > 0 && f.x > 0 && f.x < 640 && f.vy < 0);
});
