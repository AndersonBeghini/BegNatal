/* Cuidados para rodar numa Smart TV: manter a tela acordada, tela cheia pelo controle e cursor escondido. ES5. */
(function (raiz) {
  'use strict';

  function ehTeclaAtivar(codigo) {
    return codigo === 13 || codigo === 32;
  }

  // Wake Lock (navegadores novos) + vídeo mudo em loop (reserva para navegadores de TV antigos)
  function manterAcordada() {
    var doc = raiz.document;
    var nav = raiz.navigator;
    var trava = null;

    function pedirTrava() {
      if (!nav.wakeLock || doc.visibilityState !== 'visible') return;
      nav.wakeLock.request('screen').then(function (t) { trava = t; }, function () {});
    }
    pedirTrava();
    doc.addEventListener('visibilitychange', function () { if (!trava || trava.released) pedirTrava(); });

    var video = doc.createElement('video');
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('loop', '');
    video.muted = true;
    video.loop = true;
    video.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none;';
    var webm = doc.createElement('source');
    webm.src = 'media/keepalive.webm';
    webm.type = 'video/webm';
    var mp4 = doc.createElement('source');
    mp4.src = 'media/keepalive.mp4';
    mp4.type = 'video/mp4';
    video.appendChild(webm);
    video.appendChild(mp4);
    doc.body.appendChild(video);

    function tocar() {
      var p = video.play();
      if (p && p.then) p.then(null, function () {});
    }
    tocar();
    return { tocar: tocar, pedirTrava: pedirTrava };
  }

  function prepararTelaCheia(acordada) {
    var doc = raiz.document;
    var el = doc.documentElement;
    var timerCursor = null;

    function entrar() {
      var pedir = el.requestFullscreen || el.webkitRequestFullscreen || el.webkitRequestFullScreen;
      var ativo = doc.fullscreenElement || doc.webkitFullscreenElement;
      if (pedir && !ativo) {
        try { pedir.call(el); } catch (e) {}
      }
      // um gesto do usuário também libera o vídeo mudo e a trava de tela
      if (acordada) { acordada.tocar(); acordada.pedirTrava(); }
    }

    doc.addEventListener('click', entrar);
    doc.addEventListener('keydown', function (ev) {
      if (ehTeclaAtivar(ev.keyCode)) entrar();
    });

    function mostrarCursor() {
      doc.body.className = doc.body.className.replace(/\s*\bsem-cursor\b/g, '');
      clearTimeout(timerCursor);
      timerCursor = setTimeout(function () { doc.body.className += ' sem-cursor'; }, 3000);
    }
    doc.addEventListener('mousemove', mostrarCursor);
    mostrarCursor();
  }

  function iniciar() {
    prepararTelaCheia(manterAcordada());
  }

  var api = { ehTeclaAtivar: ehTeclaAtivar, manterAcordada: manterAcordada, prepararTelaCheia: prepararTelaCheia, iniciar: iniciar };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.TV = api;
})(typeof window !== 'undefined' ? window : this);
