var test = require('node:test');
var assert = require('node:assert');
var M = require('../ferramentas/montar.js');

test('montar: gera 10 seções na ordem', function () {
  var html = M.montar();
  var ids = html.match(/<section class="slide" id="slide\d\d">/g);
  assert.strictEqual(ids.length, 10);
  assert.ok(ids[0].indexOf('slide01') > 0 && ids[9].indexOf('slide10') > 0);
});
test('processar: estrelas determinísticas', function () {
  var a = M.processar('<!--ESTRELAS n=5 seed=3-->');
  var b = M.processar('<!--ESTRELAS n=5 seed=3-->');
  assert.strictEqual(a, b);
  assert.strictEqual((a.match(/<circle/g) || []).length, 5);
});
