/* Fogo de partículas em canvas: chamas que nascem na base, sobem, mudam de cor e somem.
 * Uso: <canvas class="fogo" width="W" height="H" data-base="x0,x1,y" data-altura="A" data-quantidade="N">
 * Só roda quando o slide está ativo (evento 'slide-ativo'). ES5. */
(function (raiz) {
  'use strict';

  var MAXIMO = 320;
  var VELOCIDADE = 0.65; // 1 = rápido; menor = chamas mais calmas

  function limitar(n) { return Math.min(n, MAXIMO); }

  // jatos: pontos de onde as línguas de fogo nascem (deslocam-se devagar com o tempo)
  function posicaoJato(base, k, total, t) {
    var largura = base.x1 - base.x0;
    var u = (k + 0.5) / total + Math.sin(t * (0.45 + k * 0.15) + k * 1.7) * (0.35 / total);
    return base.x0 + Math.max(0, Math.min(1, u)) * largura;
  }

  function novaParticula(aleatorio, base, t) {
    var largura = base.x1 - base.x0;
    var jatos = base.jatos || 6;
    var k = Math.floor(aleatorio() * jatos);
    var cx = posicaoJato(base, k, jatos, t || 0);
    var x = cx + (aleatorio() + aleatorio() - 1) * largura * 0.05;
    x = Math.max(base.x0, Math.min(base.x1, x));
    var u = (x - base.x0) / largura;
    var centro = 1 - Math.abs(u - 0.5) * 2;            // 1 no meio da base, 0 nas pontas
    var subida = (1.6 + aleatorio() * 1.4 + centro * 1.6) * VELOCIDADE;
    var frames = (base.altura * (0.35 + centro * 0.65) * (0.6 + aleatorio() * 0.5)) / subida;
    return {
      x: x,
      y: base.y + (aleatorio() - 0.5) * 20,
      vx: (aleatorio() - 0.5) * 0.3,
      vy: -subida,
      r: 8 + aleatorio() * 8 + centro * 9,
      vida: 1,
      taxa: 1 / Math.max(frames, 10),
      fase: aleatorio() * Math.PI * 2
    };
  }

  // k = quantos "quadros de 60 fps" se passaram (1 a 60 fps, 2 a 30 fps): velocidade igual em qualquer aparelho
  function atualizar(p, t, k) {
    if (k === undefined) k = 1;
    for (var i = 0; i < k - 1e-9; i += 1) {
      var passo = Math.min(1, k - i);
      p.x += (p.vx + Math.sin(t * 3.2 + p.fase + p.y * 0.03) * 0.6) * passo;
      p.y += p.vy * passo;
      p.vy *= Math.pow(0.997, passo);
      p.vida -= p.taxa * passo;
      p.r *= Math.pow(0.986, passo);
    }
  }

  function sprite(doc, cores) {
    var c = doc.createElement('canvas');
    c.width = c.height = 64;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (var i = 0; i < cores.length; i++) grad.addColorStop(cores[i][0], cores[i][1]);
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  function anexar(canvas) {
    var doc = raiz.document;
    var ctx = canvas.getContext('2d');
    var b = (canvas.getAttribute('data-base') || '0,100,100').split(',');
    var base = { x0: +b[0], x1: +b[1], y: +b[2], altura: +(canvas.getAttribute('data-altura') || 200) };
    var quantidade = limitar(parseInt(canvas.getAttribute('data-quantidade') || '160', 10));
    base.jatos = parseInt(canvas.getAttribute('data-jatos') || '6', 10);
    var amarelo = sprite(doc, [[0, 'rgba(255,240,170,1)'], [0.3, 'rgba(255,200,80,.85)'], [0.65, 'rgba(255,130,20,.3)'], [1, 'rgba(255,110,0,0)']]);
    var laranja = sprite(doc, [[0, 'rgba(255,210,110,.95)'], [0.3, 'rgba(255,140,30,.7)'], [0.7, 'rgba(220,70,10,.25)'], [1, 'rgba(200,40,0,0)']]);
    var vermelho = sprite(doc, [[0, 'rgba(255,120,40,.7)'], [0.4, 'rgba(200,50,10,.35)'], [1, 'rgba(120,20,0,0)']]);
    var particulas = [];
    var raf = null, t = 0, ultimo = null, sobra = 0;
    var tempo = raiz.Neve && raiz.Neve.fatorTempo ? raiz.Neve.fatorTempo : function () { return 1; };

    function quadro(ts) {
      var agora = typeof ts === 'number' ? ts : new Date().getTime();
      var k = tempo(ultimo, agora);
      ultimo = agora;
      t += 0.016 * k;
      // ritmo de nascimento oscilante: dá o "pulsar" irregular do fogo
      var ritmo = 0.75 + 0.25 * Math.sin(t * 4.7) * Math.sin(t * 2);
      sobra += (quantidade / 46) * ritmo * k;
      var nascer = Math.floor(sobra);
      sobra -= nascer;
      for (var n = 0; n < nascer && particulas.length < quantidade; n++) {
        particulas.push(novaParticula(Math.random, base, t));
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = particulas.length - 1; i >= 0; i--) {
        var p = particulas[i];
        atualizar(p, t, k);
        if (p.vida <= 0 || p.r < 1) { particulas.splice(i, 1); continue; }
        var img = p.vida > 0.8 ? amarelo : (p.vida > 0.4 ? laranja : vermelho);
        ctx.globalAlpha = Math.min(1, p.vida * 1.5) * 0.44;
        var d = p.r * 2;
        ctx.drawImage(img, p.x - p.r, p.y - p.r * 2.6, d, d * 2.6);
      }
      ctx.globalAlpha = 1;
      raf = raiz.requestAnimationFrame(quadro);
    }

    return {
      iniciar: function () { if (raf === null) raf = raiz.requestAnimationFrame(quadro); },
      parar: function () {
        if (raf !== null) raiz.cancelAnimationFrame(raf);
        raf = null;
        ultimo = null;
        particulas.length = 0;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }

  function ativarAutomatico() {
    var doc = raiz.document;
    var telas = doc.querySelectorAll('canvas.fogo');
    var controles = [];
    for (var i = 0; i < telas.length; i++) {
      var slide = telas[i].parentNode;
      while (slide && !/\bslide\b/.test(slide.className || '')) slide = slide.parentNode;
      controles.push({ slideId: slide ? slide.id : null, fogo: anexar(telas[i]) });
    }
    doc.addEventListener('slide-ativo', function (ev) {
      for (var j = 0; j < controles.length; j++) {
        if (controles[j].slideId === ev.detail.id) controles[j].fogo.iniciar();
      }
    });
    doc.addEventListener('slide-inativo', function (ev) {
      for (var j = 0; j < controles.length; j++) {
        if (controles[j].slideId === ev.detail.id) controles[j].fogo.parar();
      }
    });
  }

  var api = { limitar: limitar, novaParticula: novaParticula, atualizar: atualizar, anexar: anexar, ativarAutomatico: ativarAutomatico };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Fogo = api;
})(typeof window !== 'undefined' ? window : this);
