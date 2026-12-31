/* Carrossel de Natal — controle do loop de slides.
 * ES5 puro (compatível com navegadores de TV LG/webOS antigos). */
(function (raiz) {
  'use strict';

  var LARGURA = 1920;
  var ALTURA = 1080;
  var TOTAL = 10;
  var DUR_PADRAO = 20;
  var DUR_MINIMA = 3;
  var DUR_MAXIMA = 3600;
  var FADE_MS = 1100; // um pouco mais que a transição de 1 s do CSS

  function lerValor(search, nome) {
    var texto = (search || '').replace(/^\?/, '');
    if (!texto) return null;
    var partes = texto.split('&');
    for (var i = 0; i < partes.length; i++) {
      var par = partes[i].split('=');
      try {
        if (decodeURIComponent(par[0]) === nome) return decodeURIComponent(par[1] || '');
      } catch (e) {
        // codificação % inválida (link colado errado): ignora o parâmetro
      }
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
    if (dur === null || dur < DUR_MINIMA || dur > DUR_MAXIMA) dur = DUR_PADRAO;
    return { slide: slide, dur: dur };
  }

  function proximoIndice(i, total) {
    return (i + 1) % total;
  }

  function calcularEscala(larg, alt) {
    return Math.min(larg / LARGURA, alt / ALTURA);
  }

  function semClasses(cls, nomes) {
    for (var i = 0; i < nomes.length; i++) cls = cls.replace(new RegExp('\\s*\\b' + nomes[i] + '\\b', 'g'), '');
    return cls.replace(/^\s+|\s+$/g, '');
  }

  // Slide que entra: animações reiniciam do zero e ele aparece por cima (fade de 1 s)
  function entrarSlide(el) {
    el.className = semClasses(el.className, ['ativo', 'visivel', 'saindo']);
    void el.offsetWidth; // força reflow para reiniciar as animações CSS
    el.className += ' ativo visivel';
  }

  // Slide que sai: continua animando e visível por baixo enquanto o novo aparece
  function sairSlide(el) {
    el.className = semClasses(el.className, ['visivel', 'saindo']) + ' saindo';
  }

  // Depois do fade: desliga o slide antigo
  function finalizarSaida(el) {
    el.className = semClasses(el.className, ['ativo', 'visivel', 'saindo']);
  }

  // Encaixa o palco de 1920x1080 na tela, qualquer que seja o tamanho dela
  function prepararPalco() {
    var palco = raiz.document.getElementById('palco');
    function ajustarEscala() {
      var w = raiz.innerWidth, h = raiz.innerHeight;
      var e = calcularEscala(w, h);
      var x = (w - LARGURA * e) / 2, y = (h - ALTURA * e) / 2;
      var t = 'translate(' + x + 'px,' + y + 'px) scale(' + e + ')';
      palco.style.webkitTransform = t;
      palco.style.transform = t;
    }
    ajustarEscala();
    raiz.addEventListener('resize', ajustarEscala);
  }

  // Roda os slides de opcoes.container (o tema escolhido). Devolve { parar }.
  function iniciar(opcoes) {
    var dur = opcoes.dur || DUR_PADRAO;
    var doc = raiz.document;
    var slides = opcoes.container.querySelectorAll('.slide');
    var atual = opcoes.slide ? opcoes.slide - 1 : 0;
    var timer = null;
    var saindo = null, timerSaida = null;

    function avisar(nome, id) {
      var ev;
      try {
        ev = new raiz.CustomEvent(nome, { detail: { id: id } });
      } catch (e) {
        ev = doc.createEvent('CustomEvent');
        ev.initCustomEvent(nome, false, false, { id: id });
      }
      doc.dispatchEvent(ev);
    }

    function concluirSaida() {
      clearTimeout(timerSaida);
      if (saindo) {
        finalizarSaida(saindo);
        avisar('slide-inativo', saindo.id);
        saindo = null;
      }
    }

    function ativar(indice, anterior) {
      concluirSaida();
      var alvo = slides[indice];
      entrarSlide(alvo);
      avisar('slide-ativo', alvo.id);
      if (anterior && anterior !== alvo) {
        sairSlide(anterior);
        saindo = anterior;
        timerSaida = setTimeout(concluirSaida, FADE_MS);
      }
    }

    function agendar() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var anterior = slides[atual];
        atual = proximoIndice(atual, slides.length);
        ativar(atual, anterior);
        agendar();
      }, dur * 1000);
    }

    function parar() {
      clearTimeout(timer);
      concluirSaida();
      saindo = slides[atual];
      concluirSaida();
    }

    ativar(atual);
    if (!opcoes.slide) agendar();
    return { parar: parar };
  }

  var api = {
    lerParametros: lerParametros,
    proximoIndice: proximoIndice,
    calcularEscala: calcularEscala,
    entrarSlide: entrarSlide,
    sairSlide: sairSlide,
    finalizarSaida: finalizarSaida,
    prepararPalco: prepararPalco,
    iniciar: iniciar
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Carrossel = api;
})(typeof window !== 'undefined' ? window : this);
