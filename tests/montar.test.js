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
  assert.ok(/<img[^>]*\sdata-src="img\/ano10\.jpg/.test(temas));
});
test('processar: pontos de luz determinísticos, na área ou ao longo de uma linha', function () {
  var m = '<!--PONTOS n=6 tipo=pisca cor=ouro x=100-200 y=10-20 seed=4-->';
  assert.strictEqual(M.processar(m), M.processar(m));
  var xs = M.processar(m).match(/left:([\d.]+)px/g).map(function (s) { return parseFloat(s.slice(5)); });
  assert.strictEqual(xs.length, 6);
  xs.forEach(function (x) { assert.ok(x >= 100 && x <= 200); });
  var l = M.processar('<!--PONTOS n=4 linha=0,0;300,0 seed=4-->').match(/top:(-?[\d.]+)px/g);
  l.forEach(function (s) { assert.ok(Math.abs(parseFloat(s.slice(4))) <= 6); });
});
test('montar: cada slide de fim de ano tem sua cena e a frase fica fora da câmera', function () {
  var ano = M.montar().split('id="tema-fim-de-ano"')[1].split('id="inicio"')[0];
  ano.split('<section').slice(1).forEach(function (s, i) {
    assert.ok(/class="camera [^"]*"/.test(s), 'câmera ' + (i + 1));
    assert.ok(s.indexOf('<!--') < 0, 'marcador sem processar ' + (i + 1));
    assert.ok(/<\/div>\s*<div class="sombra"><\/div>\s*<p class="frase/.test(s), 'frase fora da câmera ' + (i + 1));
  });
});
test('versionar: o endereço da imagem muda quando o arquivo muda (o navegador não mostra a foto antiga)', function () {
  var crypto = require('crypto'), fs = require('fs'), path = require('path');
  var v = crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname, '../img/ano03.jpg'))).digest('hex').slice(0, 8);
  assert.strictEqual(M.versionar('<img data-src="img/ano03.jpg">'), '<img data-src="img/ano03.jpg?v=' + v + '">');
  var html = M.montar();
  assert.ok(html.indexOf('img/ano03.jpg?v=' + v) > 0);
  assert.ok(!/"img\/[^"?]+"/.test(html), 'nenhuma imagem sem versão');
});
