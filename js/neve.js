/* Neve em canvas — leve, só roda no slide ativo. ES5. */
(function (raiz) {
  'use strict';

  var MAXIMO = 250;

  function gerarFlocos(n, larg, alt, aleatorio) {
    n = Math.min(n, MAXIMO);
    var flocos = [];
    for (var i = 0; i < n; i++) {
      var prof = aleatorio(); // 0 = longe, 1 = perto
      flocos.push({
        x: aleatorio() * larg,
        y: aleatorio() * alt,
        r: 1 + prof * 3.5,
        vy: 0.4 + prof * 1.6,
        vx: (aleatorio() - 0.5) * 0.4,
        fase: aleatorio() * Math.PI * 2,
        a: 0.45 + prof * 0.5
      });
    }
    return flocos;
  }

  // Quantos "quadros de 60 fps" se passaram desde o último quadro (limitado a 3 após pausas)
  function fatorTempo(anterior, agora) {
    if (anterior === null || anterior === undefined) return 1;
    var f = (agora - anterior) / (1000 / 60);
    if (f < 0.25) f = 0.25;
    if (f > 3) f = 3;
    return f;
  }

  function agoraMs(ts) {
    return typeof ts === 'number' ? ts : (raiz.performance && raiz.performance.now ? raiz.performance.now() : new Date().getTime());
  }

  // "x,y,w,h;x,y,w,h" → [[x,y,w,h], ...] (áreas onde a neve aparece; vazio = tela toda)
  function lerRecortes(texto) {
    if (!texto) return [];
    var saida = [];
    var partes = texto.split(';');
    for (var i = 0; i < partes.length; i++) {
      var n = partes[i].split(',');
      if (n.length !== 4) continue;
      saida.push([+n[0], +n[1], +n[2], +n[3]]);
    }
    return saida;
  }

  function anexar(canvas, quantidade) {
    var ctx = canvas.getContext('2d');
    var larg = canvas.width, alt = canvas.height;
    var flocos = gerarFlocos(quantidade, larg, alt, Math.random);
    var vento = parseFloat(canvas.getAttribute('data-vento') || '0.3');
    var recortes = lerRecortes(canvas.getAttribute('data-recorte'));
    var raf = null, t = 0, ultimo = null;

    function quadro(ts) {
      var agora = agoraMs(ts);
      var k = fatorTempo(ultimo, agora);
      ultimo = agora;
      t += 0.016 * k;
      ctx.clearRect(0, 0, larg, alt);
      if (recortes.length) {
        ctx.save();
        ctx.beginPath();
        for (var k = 0; k < recortes.length; k++) ctx.rect(recortes[k][0], recortes[k][1], recortes[k][2], recortes[k][3]);
        ctx.clip();
      }
      ctx.fillStyle = '#ffffff';
      for (var i = 0; i < flocos.length; i++) {
        var f = flocos[i];
        f.y += f.vy * k;
        f.x += (f.vx + vento * f.vy * 0.5 + Math.sin(t + f.fase) * 0.3) * k;
        if (f.y - f.r > alt) { f.y = -f.r; f.x = Math.random() * larg; }
        if (f.x > larg + f.r) f.x = -f.r;
        else if (f.x < -f.r) f.x = larg + f.r;
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (recortes.length) ctx.restore();
      raf = raiz.requestAnimationFrame(quadro);
    }

    return {
      iniciar: function () { if (raf === null) raf = raiz.requestAnimationFrame(quadro); },
      parar: function () {
        if (raf !== null) raiz.cancelAnimationFrame(raf);
        raf = null;
        ultimo = null;
      }
    };
  }

  function ativarAutomatico() {
    var doc = raiz.document;
    var telas = doc.querySelectorAll('canvas.neve');
    var controles = [];
    for (var i = 0; i < telas.length; i++) {
      var c = telas[i];
      var slide = c.parentNode;
      while (slide && !/\bslide\b/.test(slide.className || '')) slide = slide.parentNode;
      controles.push({
        slideId: slide ? slide.id : null,
        neve: anexar(c, parseInt(c.getAttribute('data-neve') || '150', 10))
      });
    }
    // começa quando o slide entra; só para depois que o fade de saída terminar
    doc.addEventListener('slide-ativo', function (ev) {
      for (var j = 0; j < controles.length; j++) {
        if (controles[j].slideId === ev.detail.id) controles[j].neve.iniciar();
      }
    });
    doc.addEventListener('slide-inativo', function (ev) {
      for (var j = 0; j < controles.length; j++) {
        if (controles[j].slideId === ev.detail.id) controles[j].neve.parar();
      }
    });
  }

  var api = { gerarFlocos: gerarFlocos, lerRecortes: lerRecortes, fatorTempo: fatorTempo, anexar: anexar, ativarAutomatico: ativarAutomatico };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Neve = api;
})(typeof window !== 'undefined' ? window : this);
