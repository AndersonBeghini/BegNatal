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

test('lerParametros: % malformado não derruba a página', function () {
  ['?slide=%', '?%=1', '?slide=%E0%A4%A', '?dur=%zz'].forEach(function (s) {
    var r = C.lerParametros(s);
    assert.ok(r.slide === null || typeof r.slide === 'number', s);
    assert.strictEqual(typeof r.dur, 'number', s);
  });
  assert.deepStrictEqual(C.lerParametros('?slide=%'), { slide: null, dur: 20 });
});
test('lerParametros: dur tem teto de 3600 s', function () {
  assert.strictEqual(C.lerParametros('?dur=3000000').dur, 20);
  assert.strictEqual(C.lerParametros('?dur=3600').dur, 3600);
});

function el(id, cls) { return { id: id, className: cls || 'slide', offsetWidth: 0 }; }
function tem(e, c) { return (' ' + e.className + ' ').indexOf(' ' + c + ' ') >= 0; }

test('troca: o slide que sai continua animado e visível por baixo durante o fade', function () {
  var a = el('slide01', 'slide ativo visivel'), b = el('slide02');
  C.entrarSlide(b);
  C.sairSlide(a);
  assert.ok(tem(b, 'ativo') && tem(b, 'visivel'), 'novo slide ativo e visível');
  assert.ok(tem(a, 'ativo'), 'o antigo continua ativo (animações não reiniciam)');
  assert.ok(tem(a, 'saindo') && !tem(a, 'visivel'), 'o antigo fica por baixo');
  C.finalizarSaida(a);
  assert.ok(!tem(a, 'ativo') && !tem(a, 'saindo') && !tem(a, 'visivel'), 'depois do fade, o antigo é desligado');
  assert.ok(tem(a, 'slide'), 'mantém a classe base');
});
test('troca: reentrar num slide reinicia as classes sem duplicar', function () {
  var a = el('slide01', 'slide ativo saindo');
  C.entrarSlide(a);
  assert.strictEqual(a.className.replace(/\s+/g, ' ').trim(), 'slide ativo visivel');
});
test('iniciar/parar: ao parar, nenhum slide fica ativo e o que estava ativo avisa que saiu', function () {
  var avisos = [];
  var slides = [el('ano01'), el('ano02')];
  global.window = {
    CustomEvent: function (tipo, o) { this.type = tipo; this.detail = o.detail; },
    document: { dispatchEvent: function (ev) { avisos.push(ev.type + ':' + ev.detail.id); } }
  };
  var caminho = require.resolve('../js/carrossel.js');
  delete require.cache[caminho];
  var c = require(caminho).iniciar({ container: { querySelectorAll: function () { return slides; } }, dur: 20, slide: 2 });
  assert.ok(tem(slides[1], 'ativo') && !tem(slides[0], 'ativo'));
  c.parar();
  assert.ok(!tem(slides[1], 'ativo') && !tem(slides[1], 'visivel'));
  assert.deepStrictEqual(avisos, ['slide-ativo:ano02', 'slide-inativo:ano02']);
  delete global.window;
});
