var test = require('node:test');
var assert = require('node:assert');
var TV = require('../js/tv.js');

test('ehTeclaAtivar: OK do controle e Enter ativam a tela cheia', function () {
  assert.strictEqual(TV.ehTeclaAtivar(13), true);   // OK / Enter
  assert.strictEqual(TV.ehTeclaAtivar(32), true);   // espaço
  assert.strictEqual(TV.ehTeclaAtivar(37), false);  // seta esquerda
  assert.strictEqual(TV.ehTeclaAtivar(461), false); // voltar (LG)
});

// A LG só segura o protetor de tela enquanto um vídeo toca; um vídeo de 1 s parava a cada volta para recomeçar
test('vídeo de manter acordada: longo, em HD, com áudio e escolhido primeiro', function () {
  var fs = require('node:fs'), path = require('node:path');
  var raiz = path.join(__dirname, '..');
  var d = fs.readFileSync(path.join(raiz, 'media/keepalive-longo.mp4'));
  var m = d.indexOf('mvhd'), v = d.indexOf('avc1', m);
  assert.ok(d.readUInt32BE(m + 20) / d.readUInt32BE(m + 16) >= 590, 'pelo menos 10 minutos');
  assert.strictEqual(d.readUInt16BE(v + 28), 1280);
  assert.strictEqual(d.readUInt16BE(v + 30), 720);
  assert.ok(d.indexOf('mp4a', m) > 0, 'tem trilha de áudio');
  assert.ok(m < d.indexOf('mdat'), 'índice no começo: toca sem baixar tudo');
  var js = fs.readFileSync(path.join(raiz, 'js/tv.js'), 'utf8');
  assert.ok(js.indexOf('appendChild(mp4)') < js.indexOf('appendChild(webm)'), 'mp4 antes do webm');
});
