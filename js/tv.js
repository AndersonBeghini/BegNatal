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
    // Tela inteira, por trás do palco (z-index negativo): para o webOS ele conta como "vídeo visível tocando"
    // e segura o protetor de tela (o relógio). Um vídeo de 2 px quase transparente era ignorado.
    video.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;background:#000;pointer-events:none;';
    var webm = doc.createElement('source');
    webm.src = 'media/keepalive.webm';
    webm.type = 'video/webm';
    var mp4 = doc.createElement('source');
    mp4.src = 'media/keepalive-longo.mp4';
    mp4.type = 'video/mp4';
    // O mp4 tem 10 min em HD: um vídeo de 1 s parava a cada volta para recomeçar, e a TV podia contar isso como parado
    video.appendChild(mp4);
    video.appendChild(webm);
    doc.body.appendChild(video);

    function tocar() {
      var p = video.play();
      if (p && p.then) p.then(null, function () {});
    }

    // Depois de um gesto (OK/clique): tira o mudo. A trilha de áudio do vídeo é silêncio, então nada se ouve,
    // mas navegadores de TV antigos só seguram o protetor de tela com mídia tocando com áudio.
    function comSom() {
      video.muted = false;
      video.removeAttribute('muted');
      var p = video.play();
      if (p && p.then) p.then(null, function () { video.muted = true; tocar(); });
    }

    tocar();
    // Vigia: se o vídeo parar (TV pausou, aba voltou do protetor), toca de novo e renova a trava de tela
    raiz.setInterval(function () {
      if (video.paused || video.ended) tocar();
      pedirTrava();
    }, 15000);
    doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'visible') tocar(); });
    return { tocar: tocar, comSom: comSom, pedirTrava: pedirTrava };
  }

  function prepararTelaCheia(acordada) {
    var doc = raiz.document;
    var el = doc.documentElement;
    var timerCursor = null;

    function entrar() {
      var pedir = el.requestFullscreen || el.webkitRequestFullscreen || el.webkitRequestFullScreen;
      var ativo = doc.fullscreenElement || doc.webkitFullscreenElement;
      if (pedir && !ativo) {
        // o OK num botão gera tecla e clique: o segundo pedido pode ser recusado, sem problema
        try {
          var p = pedir.call(el);
          if (p && p.then) p.then(null, function () {});
        } catch (e) {}
      }
      // um gesto do usuário também libera o vídeo mudo e a trava de tela
      if (acordada) { acordada.comSom(); acordada.pedirTrava(); }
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
