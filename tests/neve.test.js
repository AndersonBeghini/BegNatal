var test = require('node:test');
var assert = require('node:assert');
var Neve = require('../js/neve.js');

test('gerarFlocos: quantidade', function () {
  assert.strictEqual(Neve.gerarFlocos(10, 100, 50, function () { return 0.5; }).length, 10);
});
test('gerarFlocos: limites', function () {
  var f = Neve.gerarFlocos(50, 100, 50, Math.random);
  f.forEach(function (p) {
    assert.ok(p.x >= 0 && p.x <= 100, 'x');
    assert.ok(p.y >= 0 && p.y <= 50, 'y');
    assert.ok(p.r > 0, 'r');
    assert.ok(p.vy > 0, 'vy');
  });
});
test('gerarFlocos: máximo 250', function () {
  assert.strictEqual(Neve.gerarFlocos(999, 100, 50, Math.random).length, 250);
});
test('lerRecortes: retângulos "x,y,w,h;..."', function () {
  assert.deepStrictEqual(Neve.lerRecortes('10,20,30,40;1,2,3,4'), [[10, 20, 30, 40], [1, 2, 3, 4]]);
  assert.deepStrictEqual(Neve.lerRecortes(''), []);
  assert.deepStrictEqual(Neve.lerRecortes(null), []);
  assert.deepStrictEqual(Neve.lerRecortes('1,2,3'), []);
});
test('fatorTempo: velocidade independe do número de quadros por segundo', function () {
  assert.strictEqual(Neve.fatorTempo(null, 1000), 1);
  assert.ok(Math.abs(Neve.fatorTempo(1000, 1016.667) - 1) < 0.01, '60 fps → 1');
  assert.ok(Math.abs(Neve.fatorTempo(1000, 1033.333) - 2) < 0.01, '30 fps → 2');
  assert.strictEqual(Neve.fatorTempo(1000, 5000), 3, 'pausas longas são limitadas');
});
