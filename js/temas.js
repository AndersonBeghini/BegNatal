/* Tela inicial e troca de tema. O tema aberto fica no # do endereço (#natal, #fim-de-ano):
 * assim o botão Voltar do controle da TV volta para a tela inicial. ES5. */
(function (raiz) {
  'use strict';

  var TITULOS = { 'natal': 'Feliz Natal', 'fim-de-ano': 'Feliz Ano Novo' };
  var ESQUERDA = 37, CIMA = 38, DIREITA = 39, BAIXO = 40, ESC = 27, APAGAR = 8;

  function temaDoEndereco(hash, search) {
    var nome = (hash || '').replace(/^#/, '');
    if (TITULOS.hasOwnProperty(nome)) return nome;
    // links antigos, de antes dos temas: ?slide=N abre o Natal
    var s = /[?&]slide=(\d+)(&|$)/.exec(search || '');
    if (!nome && s && +s[1] >= 1 && +s[1] <= 10) return 'natal';
    return null;
  }

  function proximoBotao(atual, tecla, total) {
    if (tecla === DIREITA || tecla === BAIXO) return Math.min(atual + 1, total - 1);
    if (tecla === ESQUERDA || tecla === CIMA) return Math.max(atual - 1, 0);
    return atual;
  }

  function carregarFotos(container) {
    var fotos = container.querySelectorAll('img[data-src]');
    for (var i = 0; i < fotos.length; i++) {
      fotos[i].src = fotos[i].getAttribute('data-src');
      fotos[i].removeAttribute('data-src');
    }
  }

  function iniciar() {
    var doc = raiz.document;
    var local = raiz.location;
    var inicio = doc.getElementById('inicio');
    var botoes = inicio.querySelectorAll('.escolha');
    var opcoes = raiz.Carrossel.lerParametros(local.search);
    var aberto = null, carrossel = null, focado = 0;
    var veioDoInicio = false; // o Voltar do histórico leva à tela inicial?

    function focar(i) {
      focado = i;
      botoes[i].focus();
    }

    function fechar() {
      if (!aberto) return;
      carrossel.parar();
      doc.getElementById('tema-' + aberto).className = 'tema';
      aberto = null;
    }

    function abrir(nome) {
      var container = doc.getElementById('tema-' + nome);
      carregarFotos(container);
      container.className = 'tema aberto';
      carrossel = raiz.Carrossel.iniciar({ container: container, slide: opcoes.slide, dur: opcoes.dur });
      aberto = nome;
    }

    function atualizar() {
      var nome = temaDoEndereco(local.hash, local.search);
      if (nome && nome === aberto) return;
      fechar();
      doc.title = nome ? TITULOS[nome] : 'BegNatal';
      doc.body.className = doc.body.className.replace(/\s*\bem-tema\b/g, '') + (nome ? ' em-tema' : '');
      if (nome) {
        if (doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
        abrir(nome);
      } else {
        veioDoInicio = false;
        focar(focado);
      }
    }

    function escolher(nome) {
      veioDoInicio = true;
      local.hash = nome;
    }

    function voltar() {
      if (veioDoInicio) raiz.history.back();
      // aberto direto por um link: "#inicio" não é tema nenhum, então mostra a tela inicial
      else local.replace('#inicio');
    }

    function ligar(i) {
      botoes[i].addEventListener('click', function () { escolher(botoes[i].getAttribute('data-tema')); });
      botoes[i].addEventListener('focus', function () { focado = i; });
      // o ponteiro do controle da LG move o destaque, como as setas
      botoes[i].addEventListener('mouseover', function () { if (!aberto) focar(i); });
    }
    for (var i = 0; i < botoes.length; i++) ligar(i);

    doc.getElementById('voltar').addEventListener('click', function () { this.blur(); voltar(); });
    doc.addEventListener('keydown', function (ev) {
      var t = ev.keyCode;
      if (aberto) {
        if (t === ESC || t === APAGAR) { ev.preventDefault(); voltar(); }
      } else if (t >= ESQUERDA && t <= BAIXO) {
        ev.preventDefault();
        focar(proximoBotao(focado, t, botoes.length));
      } else if (t === 13 && doc.activeElement !== botoes[focado]) {
        focar(focado); // clique fora tirou o foco: o OK só devolve o destaque
      }
    });
    raiz.addEventListener('hashchange', atualizar);
    atualizar();
  }

  var api = { temaDoEndereco: temaDoEndereco, proximoBotao: proximoBotao, iniciar: iniciar };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Temas = api;
})(typeof window !== 'undefined' ? window : this);
