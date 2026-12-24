/* Carrossel de Natal — controle do loop de slides.
 * ES5 puro (compatível com navegadores de TV LG/webOS antigos). */
(function (raiz) {
  'use strict';

  var LARGURA = 1920;
  var ALTURA = 1080;
  var TOTAL = 10;
  var DUR_PADRAO = 20;
  var DUR_MINIMA = 3;

  function lerValor(search, nome) {
    var texto = (search || '').replace(/^\?/, '');
    if (!texto) return null;
    var partes = texto.split('&');
    for (var i = 0; i < partes.length; i++) {
      var par = partes[i].split('=');
      if (decodeURIComponent(par[0]) === nome) return decodeURIComponent(par[1] || '');
    }
    return null;
  }

  function inteiro(valor) {
    if (valor === null || !/^\d+$/.test(valor)) return null;
    return parseInt(valor, 10);
  }

  function lerParametros(search) {
    var slide = inteiro(lerValor(search, 'slide'));
    if (slide === null || slide < 1 || slide > TOTAL) slide = null;
    var dur = inteiro(lerValor(search, 'dur'));
    if (dur === null || dur < DUR_MINIMA) dur = DUR_PADRAO;
    return { slide: slide, dur: dur };
  }

  function proximoIndice(i, total) {
    return (i + 1) % total;
  }

  function calcularEscala(larg, alt) {
    return Math.min(larg / LARGURA, alt / ALTURA);
  }

  function iniciar(opcoes) {
    opcoes = opcoes || {};
    var dur = opcoes.dur || DUR_PADRAO;
    var doc = raiz.document;
    var palco = doc.getElementById('palco');
    var slides = palco.querySelectorAll('.slide');
    var atual = opcoes.slide ? opcoes.slide - 1 : 0;
    var timer = null;

    function ajustarEscala() {
      var w = raiz.innerWidth, h = raiz.innerHeight;
      var e = calcularEscala(w, h);
      var x = (w - LARGURA * e) / 2, y = (h - ALTURA * e) / 2;
      var t = 'translate(' + x + 'px,' + y + 'px) scale(' + e + ')';
      palco.style.webkitTransform = t;
      palco.style.transform = t;
    }

    function ativar(indice) {
      for (var i = 0; i < slides.length; i++) {
        if (i !== indice) slides[i].className = slides[i].className.replace(/\s*\bativo\b/g, '');
      }
      var alvo = slides[indice];
      alvo.className = alvo.className.replace(/\s*\bativo\b/g, '');
      void alvo.offsetWidth; // força reflow para reiniciar as animações CSS
      alvo.className += ' ativo';
      var ev;
      try {
        ev = new raiz.CustomEvent('slide-ativo', { detail: { id: alvo.id } });
      } catch (e) {
        ev = doc.createEvent('CustomEvent');
        ev.initCustomEvent('slide-ativo', false, false, { id: alvo.id });
      }
      doc.dispatchEvent(ev);
    }

    function agendar() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        atual = proximoIndice(atual, slides.length);
        ativar(atual);
        agendar();
      }, dur * 1000);
    }

    ajustarEscala();
    raiz.addEventListener('resize', ajustarEscala);
    ativar(atual);
    if (!opcoes.slide) agendar();
  }

  var api = {
    lerParametros: lerParametros,
    proximoIndice: proximoIndice,
    calcularEscala: calcularEscala,
    iniciar: iniciar
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Carrossel = api;
})(typeof window !== 'undefined' ? window : this);
