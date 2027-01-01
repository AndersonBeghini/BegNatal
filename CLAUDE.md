# BegNatal — Carrossel multi-temas

Página estática com uma tela inicial de dois botões (Temas Natalinos e Temas de Fim de Ano). Cada tema tem 10 slides de 20 s, em loop. Ela roda no navegador de uma Smart TV LG e fica hospedada na Vercel.

- Repositório: https://github.com/AndersonBeghini/BegNatal
- Site no ar: https://begnatal.vercel.app (Vercel, preset Other, sem build; cada push no main publica de novo)
- Desenho do projeto: `docs/superpowers/specs/2026-12-24-carrossel-natal-design.md`
- Plano: `docs/superpowers/plans/2026-12-24-carrossel-natal.md`

## Temas (2026-12-30)

- **Navegação** (`js/temas.js`, `css/inicio.css`): tudo numa página só, para a tela cheia e o som liberados pelo OK não se perderem. O tema aberto fica no `#` do endereço (`#natal`, `#fim-de-ano`), então o Voltar do controle retorna à tela inicial. Setas e ponteiro movem o destaque; OK ou clique abre; Esc, Backspace ou o botão "Trocar de tema" (visível só enquanto o ponteiro se mexe) voltam. `?slide=N` sem `#` continua abrindo o Natal (links antigos).
- **Natal**: seções `#slide01`…`#slide10` dentro de `#tema-natal`.
- **Fim de Ano**: seções `#ano01`…`#ano10` dentro de `#tema-fim-de-ano`. A frase é animada palavra por palavra e fica fora da câmera (parada). Frases, quebras de linha e efeito (`amanhece`, `aproxima`, `caminha`, `brota`, `acende`) ficam em `slides/fim_de_ano/frases.json`; posição, cor e sombra de cada slide, em `css/fim_de_ano.css` (fonte Alegreya). Os originais `slides/fim_de_ano/SLIDEn.jpeg` viram `img/anoNN.jpg` com a função `fim_de_ano()` do `otimizar.py`.
- **Cenas do Fim de Ano (2026-12-30)**: o que se mexe por cima de cada foto está em `slides/fim_de_ano/anoNN.html`, com as animações em `css/fim_de_ano_cenas.css`. Todas têm zoom lento de 5% (ímpares aproximam, pares afastam). 1 sol e rio; 2 raios e partículas; 3 (foto trocada em 2026-12-30: grupo com as mãos unidas; original em `SLIDE3-nova.jpeg`, que o `otimizar.py` prefere ao `SLIDE3.jpeg`) raios de sol, poeira dourada e brilho nas mãos; 4 névoa e pássaros; 5 gotas e pontos de luz; 6 névoa e reflexos no lago; 7 clarão nas mãos junto com a palavra "luz" e névoa; 8 estrelas e estrelas cadentes; 9 fogos em canvas (`js/fogos.js`), com os fogos da foto apagando e voltando (`.noite`); 10 raios e neblina. As pessoas nunca se mexem.
- `<!--PONTOS ...-->` nos fragmentos gera pontos de luz (atributos explicados no topo do `montar.js`). As texturas `img/raios.png`, `img/nevoa.png` e `img/nevoa-quente.png` vêm de `raios_e_nevoa()` no `otimizar.py`.
- O `montar.js` põe `?v=<hash>` no endereço das imagens do `index.html`, porque o navegador as guarda por 24 h. **Trocou uma foto em `img/`? Rode `npm run montar`**, senão a antiga continua aparecendo.
- As fotos `<img>` dos temas usam `data-src` (trocado pelo `montar.js`) e só carregam quando o tema abre.
- **Para criar outro tema**: botão e `<div class="tema" id="tema-NOME">` em `ferramentas/index.modelo.html`, seções no `montar.js` e título em `TITULOS` no `js/temas.js`.

## Estrutura

- `index.html`: o palco (`#palco`, 1920×1080) com a tela inicial (`#inicio`) e um grupo `.tema` por tema.
- `css/base.css`: tela cheia, escala, fade entre slides. Na troca, o slide novo recebe `ativo visivel` e o antigo fica `ativo saindo` até o fim do fade (1,1 s), para a animação dele não pular.
- **Mudança de forma (2026-12-24):** o usuário pediu cenas realistas. Cada slide agora usa uma imagem gerada por IA (`imagens/slideNN.jpg`), e o código anima por cima (neve, brilhos, chamas, recortes em movimento).
- `prompts/slideNN.md`: os pedidos de imagem (em inglês) para colar em outra IA. As instruções estão em `prompts/LEIA-ME.md`.
- `imagens/`: as imagens geradas pelo usuário. O slide 7 vem de `Slide7-1.jpeg` (telhado com chaminé) e `Slide7-2.png` (Noel em pé em fundo verde, removido com Python e PIL), que o `otimizar.py` transforma em `img/slide07-fundo.jpg` e `img/slide07-noel.png`.
- `slides/slideNN.html`: o conteúdo de cada cena. O `index.html` é GERADO por `npm run montar` (`ferramentas/montar.js` e `ferramentas/index.modelo.html`). Não edite o `index.html` à mão.
- `css/slideNN.css`: as animações de cada cena. Todas ficam sob `#slideNN.ativo`, para recomeçarem quando o slide entra.
- `ferramentas/treno.html`: a silhueta SVG do trenó com 4 renas, usada nos slides 1 e 2 (`<!--TRENO-->`). **(2026-12-24)** O Papai Noel foi redesenhado de perfil, com gorro caído e pompom, barba, barriga, braço segurando as rédeas e saco de presentes, num trenó com encosto curvo, voluta na frente e esquis com suportes. As renas não mudaram.
- `js/carrossel.js`: o loop, com `lerParametros`, `proximoIndice`, `calcularEscala`, `prepararPalco` (escala) e `iniciar({container, slide, dur})`, que roda os slides de um tema e devolve `{parar}`. A cada troca, dispara `slide-ativo` no slide que entra e, ao fim do fade, `slide-inativo` no que saiu. `?dur` fora de 3..3600 volta para 20; um `%` malformado na URL é ignorado.
- `js/neve.js`: a neve em canvas (`<canvas class="neve" data-neve="N">`). Neve e fogo usam `Neve.fatorTempo` para andar no mesmo ritmo em qualquer taxa de quadros.
- `js/fogo.js`: o fogo de partículas em canvas (`<canvas class="fogo" data-base="x0,x1,y" data-altura data-quantidade data-jatos>`). A constante `VELOCIDADE` controla o ritmo.
- `ferramentas/otimizar.py`: gera as imagens de `img/` a partir de `imagens/` e cria `slide05-semfogo.jpg`, a foto com as chamas apagadas.
- `js/tv.js`: cuidados com a TV. Usa a Wake Lock API e, como reserva, um vídeo mudo em loop (`media/keepalive.*`, do NoSleep.js, licença MIT) para impedir o protetor de tela. **(2026-12-24)** Na TV LG, o relógio do protetor aparecia depois de uns 3 min (no fim da volta). Por isso o vídeo agora cobre a tela inteira por trás do palco (`z-index:-1`, antes tinha 2 px), toca com som depois do primeiro OK (a trilha é silêncio) e é vigiado a cada 15 s. **(2027-01-01)** O relógio voltou a aparecer no Fim de Ano. Medido no Chromium, o estado do vídeo é igual nos dois temas, mas o vídeo de 1 s parava a cada volta para recomeçar. Agora o principal é `media/keepalive-longo.mp4` (10 min, 1280×720, preto, com áudio em silêncio, feito com ffmpeg); o `keepalive.webm` ficou de reserva. Causa não confirmada na TV: se o relógio voltar, o próximo passo é passar o tema como um vídeo de verdade em tela cheia. OK, Enter ou clique colocam em tela cheia, e o cursor some depois de 3 s.
- `vercel.json` e `.vercelignore`: o site é estático, sem build; só os arquivos do site são publicados.
- `tests/`: testes da lógica, com `node --test`.

## Como testar

- `npm test`: roda os testes de lógica.
- `npx http-server -p 8080 -c-1`: sobe o servidor local.
- `http://localhost:8080/?slide=N`: prende a página no slide N do Natal; com `?slide=N#fim-de-ano`, no slide N do Fim de Ano.
- `?dur=S`: define a duração de cada slide (mínimo 3 s).
- Captura de tela: `npx playwright screenshot --viewport-size=1920,1080 --wait-for-timeout 3000 "http://localhost:8080/?slide=N" Temporários/slideNN.png`

## Regras

- O JavaScript deve ser compatível com ES5 (navegador webOS antigo): sem módulos, sem arrow functions e sem `class`.
- Animar só `transform` e `opacity` sempre que possível. No máximo 250 flocos de neve por slide.
- Arquivos temporários ficam em `Temporários/`, que é ignorada pelo git.

## Progresso das cenas (Natal)

- [x] 1 Pinheiros com neve (foto + neve, névoa, estrelas, trenó ao longe)
- [x] 2 Lua e trenó (trenó cruza a lua, janelas, luzes do telhado, fumaça)
- [x] 3 Árvore com luzes (100 luzes detectadas na foto, pisca-pisca marcado + escurecida sincronizada)
- [x] 4 Sagrada Família (estrela, feixe, partículas, chamas, luz no menino)
- [x] 5 Lareira com meias (foto sem as chamas estáticas, img/slide05-semfogo.jpg + fogo de partículas js/fogo.js; VELOCIDADE=0.65)
- [x] 6 Sala com janela e neve (neve com máscara dos vidros img/slide06-vidro.png, pisca-pisca, vapor)
- [x] 7 Noel na chaminé do telhado (recorte img/slide07-noel.png, 390×585, desce do céu, fica da cintura para cima acenando e afunda; clipado em `.acima-chamine` até y=250; fuligem, faíscas, neve, lua e pisca-pisca)
- [x] 8 Reis Magos (estrela com raios e feixe, vento de areia, câmera acompanha a caravana)
- [x] 9 Boneco de neve (braço recortado img/slide09-braco.png acenando sobre img/slide09-base.jpg, neve, cristais)
- [x] 10 Guirlanda e Feliz Natal (luzes, bokeh, texto escrito em Great Vibes com brilho e reflexo; fonte em fontes/)
