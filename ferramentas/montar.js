/* Monta o index.html a partir de ferramentas/index.modelo.html, slides/slideNN.html (Natal)
 * e slides/fim_de_ano/frases.json (Fim de Ano: foto + frase animada).
 * + slides/fim_de_ano/anoNN.html (o que se mexe por cima da foto).
 * Marcadores aceitos nos fragmentos:
 *   <!--TRENO-->                                   → silhueta do trenó com renas (ferramentas/treno.html)
 *   <!--ESTRELAS n=90 x=0-1920 y=0-520 seed=11-->  → estrelas determinísticas (classes e1/e2/e3)
 *   <!--PONTOS n=20 tipo=pisca|flutua cor=ouro|branco|verde x=0-1920 y=0-500 t=8-20 d=2-5 seed=1-->
 *       pontos de luz espalhados na área (t = tamanho em px, d = duração em s); linha=x,y;x,y no lugar de x/y
 *       espalha ao longo de um traçado
 */
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');

var RAIZ = path.join(__dirname, '..');
var INICIO_FRASE = 1.2;    // s: espera o fade da foto
var PASSO_PALAVRA = 0.18;  // s entre uma palavra e a próxima
var NOMES = [
  'Pinheiros com neve caindo', 'Lua e o trenó do Papai Noel', 'Árvore de Natal com luzes e presentes',
  'Sagrada Família', 'Lareira com meias e presentes', 'Sala com árvore e janela com neve',
  'Papai Noel descendo a lareira', 'Três Reis Magos e a Estrela de Belém', 'Boneco de neve',
  'Guirlanda e Feliz Natal!'
];

function aleatorioComSemente(semente) {
  var a = semente >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function faixa(txt) { var p = txt.split('-'); return [parseFloat(p[0]), parseFloat(p[1])]; }

function estrelas(attrs) {
  var n = parseInt(attrs.n || '80', 10);
  var fx = faixa(attrs.x || '0-1920'), fy = faixa(attrs.y || '0-500');
  var rnd = aleatorioComSemente(parseInt(attrs.seed || '1', 10));
  var out = [];
  for (var i = 0; i < n; i++) {
    var x = (fx[0] + rnd() * (fx[1] - fx[0])).toFixed(1);
    var y = (fy[0] + Math.pow(rnd(), 1.4) * (fy[1] - fy[0])).toFixed(1);
    var r = (0.7 + Math.pow(rnd(), 3) * 2.2).toFixed(2);
    out.push('<circle class="estrela e' + (1 + (i % 3)) + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>');
  }
  return '<g fill="#fff">' + out.join('') + '</g>';
}

function lugarNaLinha(linha, rnd) {
  var pts = linha.split(';').map(function (p) { return p.split(',').map(Number); });
  var pos = rnd() * (pts.length - 1), i = Math.min(Math.floor(pos), pts.length - 2), f = pos - i;
  return [0, 1].map(function (c) { return pts[i][c] + (pts[i + 1][c] - pts[i][c]) * f + (rnd() - 0.5) * 8; });
}

function pontos(attrs) {
  var rnd = aleatorioComSemente(parseInt(attrs.seed || '1', 10));
  function sorteio(txt) { var f = faixa(txt); return f[0] + rnd() * (f[1] - f[0]); }
  var out = [];
  for (var i = 0; i < parseInt(attrs.n || '20', 10); i++) {
    var p = attrs.linha ? lugarNaLinha(attrs.linha, rnd) : [sorteio(attrs.x || '0-1920'), sorteio(attrs.y || '0-500')];
    var t = sorteio(attrs.t || '8-20'), d = sorteio(attrs.d || '2-5');
    var tempo = 'animation-duration:' + d.toFixed(2) + 's;', atraso = 'animation-delay:-' + (rnd() * d).toFixed(2) + 's;';
    out.push('<i class="ponto ' + (attrs.tipo || 'pisca') + ' ' + (attrs.cor || 'ouro') + '" style="left:' + p[0].toFixed(1) +
      'px;top:' + p[1].toFixed(1) + 'px;width:' + t.toFixed(1) + 'px;height:' + t.toFixed(1) + 'px;' +
      '-webkit-' + tempo + tempo + '-webkit-' + atraso + atraso + '"></i>');
  }
  return out.join('\n');
}

function lerAttrs(args) {
  var attrs = {};
  args.trim().split(/\s+/).forEach(function (kv) { var p = kv.split('='); if (p[0]) attrs[p[0]] = p[1]; });
  return attrs;
}

var TRENO = fs.readFileSync(path.join(__dirname, 'treno.html'), 'utf8').trim();

function processar(fragmento) {
  return fragmento
    .replace(/<!--TRENO-->/g, '<div class="treno">' + TRENO + '</div>')
    .replace(/<!--ESTRELAS([^>]*)-->/g, function (_, args) { return estrelas(lerAttrs(args)); })
    .replace(/<!--PONTOS([^>]*)-->/g, function (_, args) { return pontos(lerAttrs(args)); });
}

// img/x.jpg -> img/x.jpg?v=1a2b3c4d (do conteúdo): o navegador guarda as imagens por um dia,
// e o endereço novo faz a foto trocada aparecer na hora
function versionar(html) {
  return html.replace(/"(img\/[^"?]+)"/g, function (_, arq) {
    var v = crypto.createHash('md5').update(fs.readFileSync(path.join(RAIZ, arq))).digest('hex').slice(0, 8);
    return '"' + arq + '?v=' + v + '"';
  });
}

// Foto só carrega quando o tema abre (js/temas.js troca data-src por src)
function adiarFotos(html) {
  return html.replace(/(<img\b[^>]*?)\ssrc=/g, '$1 data-src=');
}

// Uma frase vira linhas de palavras; cada palavra entra um pouco depois da anterior
function frase(item) {
  var n = 0;
  var linhas = item.linhas.map(function (linha) {
    return '<span class="linha">' + linha.split(' ').map(function (palavra) {
      var atraso = (INICIO_FRASE + PASSO_PALAVRA * n++).toFixed(2) + 's';
      return '<span class="palavra" style="-webkit-animation-delay:' + atraso + ';animation-delay:' + atraso + '">' + palavra + '</span>';
    }).join(' ') + '</span>';
  });
  return '<p class="frase ' + item.efeito + '">\n' + linhas.join('\n') + '\n</p>';
}

function secoesFimDeAno() {
  var itens = JSON.parse(fs.readFileSync(path.join(RAIZ, 'slides', 'fim_de_ano', 'frases.json'), 'utf8'));
  return itens.map(function (item, i) {
    var nn = (i < 9 ? '0' : '') + (i + 1);
    var cena = processar(fs.readFileSync(path.join(RAIZ, 'slides', 'fim_de_ano', 'ano' + nn + '.html'), 'utf8')).trim();
    // a câmera alterna: um slide aproxima, o seguinte afasta. A frase fica fora dela, parada
    return '<section class="slide" id="ano' + nn + '">\n<div class="camera ' + (i % 2 ? 'afasta' : 'aproxima') + '">\n' +
      '<img class="foto" src="img/ano' + nn + '.jpg" alt="">\n' + cena + '\n</div>\n' +
      '<div class="sombra"></div>\n' + frase(item) + '\n</section>';
  });
}

function montar() {
  var modelo = fs.readFileSync(path.join(RAIZ, 'ferramentas', 'index.modelo.html'), 'utf8');
  var css = [], secoes = [];
  for (var i = 1; i <= 10; i++) {
    var nn = (i < 10 ? '0' : '') + i;
    var arqSlide = path.join(RAIZ, 'slides', 'slide' + nn + '.html');
    var arqCss = path.join(RAIZ, 'css', 'slide' + nn + '.css');
    var corpo = fs.existsSync(arqSlide)
      ? processar(fs.readFileSync(arqSlide, 'utf8')).trim()
      : '<div class="provisorio">' + i + '. ' + NOMES[i - 1] + '</div>';
    if (fs.existsSync(arqCss)) css.push('<link rel="stylesheet" href="css/slide' + nn + '.css">');
    secoes.push('<section class="slide" id="slide' + nn + '">\n' + corpo + '\n</section>');
  }
  var html = modelo.replace('<!--CSS-->', css.join('\n'))
    .replace('<!--SLIDES-NATAL-->', adiarFotos(secoes.join('\n\n')))
    .replace('<!--SLIDES-FIM-DE-ANO-->', adiarFotos(secoesFimDeAno().join('\n\n')));
  html = versionar(html);
  fs.writeFileSync(path.join(RAIZ, 'index.html'), html);
  return html;
}

if (require.main === module) { montar(); console.log('index.html montado'); }
module.exports = { montar: montar, processar: processar, versionar: versionar, aleatorioComSemente: aleatorioComSemente };
