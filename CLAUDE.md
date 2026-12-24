# BegNatal — Carrossel de Natal

Página estática com 10 cenas natalinas animadas (20 s cada, em loop). Ela roda no navegador de uma Smart TV LG e fica hospedada na Vercel.

- Repositório: https://github.com/AndersonBeghini/BegNatal
- Site no ar: https://begnatal.vercel.app (Vercel, preset Other, sem build; cada push no main publica de novo)
- Desenho do projeto: `docs/superpowers/specs/2026-12-24-carrossel-natal-design.md`
- Plano: `docs/superpowers/plans/2026-12-24-carrossel-natal.md`

## Estrutura

- `index.html`: o palco (`#palco`, 1920×1080) com as 10 seções `#slide01`…`#slide10`.
- `css/base.css`: tela cheia, escala, fade entre slides. Na troca, o slide novo recebe `ativo visivel` e o antigo fica `ativo saindo` até o fim do fade (1,1 s), para a animação dele não pular.
- **Mudança de forma (2026-12-24):** o usuário pediu cenas realistas. Cada slide agora usa uma imagem gerada por IA (`imagens/slideNN.jpg`), e o código anima por cima (neve, brilhos, chamas, recortes em movimento).
- `prompts/slideNN.md`: os pedidos de imagem (em inglês) para colar em outra IA. As instruções estão em `prompts/LEIA-ME.md`.
- `imagens/`: as imagens geradas pelo usuário. O slide 7 vem de `Slide7-1.jpeg` (telhado com chaminé) e `Slide7-2.png` (Noel em pé em fundo verde, removido com Python e PIL), que o `otimizar.py` transforma em `img/slide07-fundo.jpg` e `img/slide07-noel.png`.
- `slides/slideNN.html`: o conteúdo de cada cena. O `index.html` é GERADO por `npm run montar` (`ferramentas/montar.js` e `ferramentas/index.modelo.html`). Não edite o `index.html` à mão.
- `css/slideNN.css`: as animações de cada cena. Todas ficam sob `#slideNN.ativo`, para recomeçarem quando o slide entra.
- `ferramentas/treno.html`: a silhueta SVG do trenó com 4 renas, usada nos slides 1 e 2 (`<!--TRENO-->`). **(2026-12-24)** O Papai Noel foi redesenhado de perfil, com gorro caído e pompom, barba, barriga, braço segurando as rédeas e saco de presentes, num trenó com encosto curvo, voluta na frente e esquis com suportes. As renas não mudaram.
- `js/carrossel.js`: o loop, com `lerParametros`, `proximoIndice`, `calcularEscala` e `iniciar`. A cada troca, dispara `slide-ativo` no slide que entra e, ao fim do fade, `slide-inativo` no que saiu. `?dur` fora de 3..3600 volta para 20; um `%` malformado na URL é ignorado.
- `js/neve.js`: a neve em canvas (`<canvas class="neve" data-neve="N">`). Neve e fogo usam `Neve.fatorTempo` para andar no mesmo ritmo em qualquer taxa de quadros.
- `js/fogo.js`: o fogo de partículas em canvas (`<canvas class="fogo" data-base="x0,x1,y" data-altura data-quantidade data-jatos>`). A constante `VELOCIDADE` controla o ritmo.
- `ferramentas/otimizar.py`: gera as imagens de `img/` a partir de `imagens/` e cria `slide05-semfogo.jpg`, a foto com as chamas apagadas.
- `js/tv.js`: cuidados com a TV. Usa a Wake Lock API e, como reserva, um vídeo mudo em loop (`media/keepalive.*`, do NoSleep.js, licença MIT) para impedir o protetor de tela. **(2026-12-24)** Na TV LG, o relógio do protetor aparecia depois de uns 3 min (no fim da volta). Por isso o vídeo agora cobre a tela inteira por trás do palco (`z-index:-1`, antes tinha 2 px), toca com som depois do primeiro OK (a trilha é silêncio) e é vigiado a cada 15 s. OK, Enter ou clique colocam em tela cheia, e o cursor some depois de 3 s.
- `vercel.json` e `.vercelignore`: o site é estático, sem build; só os arquivos do site são publicados.
- `tests/`: testes da lógica, com `node --test`.

## Como testar

- `npm test`: roda os testes de lógica.
- `npx http-server -p 8080 -c-1`: sobe o servidor local.
- `http://localhost:8080/?slide=N`: prende a página no slide N.
- `?dur=S`: define a duração de cada slide (mínimo 3 s).
- Captura de tela: `npx playwright screenshot --viewport-size=1920,1080 --wait-for-timeout 3000 "http://localhost:8080/?slide=N" Temporários/slideNN.png`

## Regras

- O JavaScript deve ser compatível com ES5 (navegador webOS antigo): sem módulos, sem arrow functions e sem `class`.
- Animar só `transform` e `opacity` sempre que possível. No máximo 250 flocos de neve por slide.
- Arquivos temporários ficam em `Temporários/`, que é ignorada pelo git.

## Progresso das cenas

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
