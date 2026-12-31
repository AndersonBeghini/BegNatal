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
test('montar: 10 slides de fim de ano, separados do Natal, com as frases completas', function () {
  var html = M.montar();
  var ano = html.slice(html.indexOf('id="tema-fim-de-ano"'));
  assert.strictEqual((ano.match(/<section class="slide" id="ano\d\d">/g) || []).length, 10);
  assert.ok(ano.indexOf('id="slide01"') < 0, 'Natal fica no outro tema');
  var texto = ano.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.ok(texto.indexOf('Que a gratidão pelo que vivemos seja maior que a saudade do que passou.') >= 0);
  assert.ok(texto.indexOf('Que Deus abençoe nossa família, ilumine nossos caminhos e faça do novo ano um tempo de saúde, amor, paz e realizações!') >= 0);
});
test('montar: as fotos dos temas só carregam quando o tema abre', function () {
  var temas = M.montar().split('id="tema-natal"')[1];
  assert.ok(!/<img[^>]*\ssrc=/.test(temas));
  assert.ok(/<img[^>]*\sdata-src="img\/ano10\.jpg"/.test(temas));
});
