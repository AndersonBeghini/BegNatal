/* Fogos de artifício em canvas: <canvas class="fogos" width height>. Só roda no slide ativo. ES5.
 * O canvas é desenhado em meia resolução e ampliado pelo CSS (mais leve na TV e com brilho mais macio). */
(function (raiz) {
  'use strict';

  var GRAVIDADE = 0.012;
  var FREIO = 0.975;       // quanto da velocidade sobra a cada quadro de 60 fps
  var MAXIMO = 260;        // faíscas ao mesmo tempo
  var RASTRO = 0.945;      // quanto do rastro de luz sobra a cada quadro
  var INTERVALO = 48;      // quadros entre um foguete e outro (mais um sorteio)
  var CORES = ['255,214,140', '255,190,110', '255,240,210', '255,160,120'];

  function novoFoguete(larg, alt, aleatorio) {
    var alvo = alt * (0.16 + aleatorio() * 0.34);
    return {
      x: larg * (0.2 + aleatorio() * 0.62),
      y: alt,
      vy: -(alt - alvo) / 55,
      alvo: alvo
    };
  }

  function explodir(x, y, aleatorio) {
    var n = 48 + Math.floor(aleatorio() * 36);
    var forca = 2.6 + aleatorio() * 1.6;
    var cor = CORES[Math.floor(aleatorio() * CORES.length) % CORES.length];
    var faiscas = [];
    for (var i = 0; i < n; i++) {
      var ang = (i / n) * Math.PI * 2 + aleatorio() * 0.2;
      var v = forca * (0.35 + 0.65 * Math.sqrt(aleatorio()));
      faiscas.push({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 1, gasto: 0.007 + aleatorio() * 0.005, cor: cor });
    }
    return faiscas;
  }

  // k = quadros de 60 fps que se passaram
  function atualizar(p, k) {
    var f = Math.pow(FREIO, k);
    p.vx *= f;
    p.vy = p.vy * f + GRAVIDADE * k;
    p.x += p.vx * k;
    p.y += p.vy * k;
    p.vida -= p.gasto * k;
  }

  function anexar(canvas) {
    var ctx = canvas.getContext('2d');
    var larg = canvas.width, alt = canvas.height;
    var foguetes = [], faiscas = [], raf = null, ultimo = null, espera = 40;

    function risco(x1, y1, x2, y2, cor, a, esp) {
      ctx.strokeStyle = 'rgba(' + cor + ',' + a.toFixed(2) + ')';
      ctx.lineWidth = esp;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    function quadro(ts) {
      var k = raiz.Neve.fatorTempo(ultimo, ts), i;
      ultimo = ts;
      // em vez de limpar a tela, apaga um pouco dela: o caminho das faíscas vira rastro
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,' + (1 - Math.pow(RASTRO, k)).toFixed(3) + ')';
      ctx.fillRect(0, 0, larg, alt);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      espera -= k;
      if (espera <= 0) {
        foguetes.push(novoFoguete(larg, alt, Math.random));
        espera = INTERVALO * (0.5 + Math.random());
      }
      for (i = foguetes.length - 1; i >= 0; i--) {
        var r = foguetes[i], ry = r.y;
        r.y += r.vy * k;
        risco(r.x, ry, r.x, r.y, '255,220,160', 0.45, 1.3);
        if (r.y <= r.alvo) {
          foguetes.splice(i, 1);
          if (faiscas.length < MAXIMO - 84) faiscas = faiscas.concat(explodir(r.x, r.alvo, Math.random));
        }
      }
      for (i = faiscas.length - 1; i >= 0; i--) {
        var p = faiscas[i], px = p.x, py = p.y;
        atualizar(p, k);
        if (p.vida <= 0) { faiscas.splice(i, 1); continue; }
        var a = Math.min(1, p.vida * 1.4);
        risco(px, py, p.x, p.y, p.cor, a, 1.5);
      }
      raf = raiz.requestAnimationFrame(quadro);
    }

    return {
      iniciar: function () { if (raf === null) raf = raiz.requestAnimationFrame(quadro); },
      parar: function () {
        if (raf !== null) raiz.cancelAnimationFrame(raf);
        raf = null;
        ultimo = null;
        espera = 40;
        foguetes = [];
        faiscas = [];
        ctx.clearRect(0, 0, larg, alt);
      }
    };
  }

  function ligar(canvas) {
    var doc = raiz.document, fogos = anexar(canvas), slide = canvas.parentNode;
    while (slide && !/\bslide\b/.test(slide.className || '')) slide = slide.parentNode;
    if (!slide) return;
    doc.addEventListener('slide-ativo', function (ev) { if (ev.detail.id === slide.id) fogos.iniciar(); });
    doc.addEventListener('slide-inativo', function (ev) { if (ev.detail.id === slide.id) fogos.parar(); });
  }

  function ativarAutomatico() {
    var telas = raiz.document.querySelectorAll('canvas.fogos');
    for (var i = 0; i < telas.length; i++) ligar(telas[i]);
  }

  var api = { novoFoguete: novoFoguete, explodir: explodir, atualizar: atualizar, ativarAutomatico: ativarAutomatico };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Fogos = api;
})(typeof window !== 'undefined' ? window : this);
