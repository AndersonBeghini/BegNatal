# BegNatal — Carrossel de Natal

Página estática com 10 cenas natalinas animadas (20 s cada, em loop). Ela roda no navegador de uma Smart TV LG e fica hospedada na Vercel.

- Repositório: https://github.com/AndersonBeghini/BegNatal
- Desenho do projeto: `docs/superpowers/specs/2026-12-24-carrossel-natal-design.md`
- Plano: `docs/superpowers/plans/2026-12-24-carrossel-natal.md`

## Estrutura

- `index.html`: o palco (`#palco`, 1920×1080) com as 10 seções `#slide01`…`#slide10`.
- `css/base.css`: tela cheia, escala, fade entre slides.
- `css/slideNN.css`: as animações de cada cena. Todas ficam sob `#slideNN.ativo`, para recomeçarem quando o slide entra.
- `js/carrossel.js`: o loop, com `lerParametros`, `proximoIndice`, `calcularEscala` e `iniciar`. A cada troca, dispara o evento `slide-ativo`.
- `js/neve.js`: a neve em canvas (`<canvas class="neve" data-neve="N">`).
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

- [ ] 1 Pinheiros com neve
- [ ] 2 Lua e trenó
- [ ] 3 Árvore com luzes
- [ ] 4 Sagrada Família
- [ ] 5 Lareira com meias
- [ ] 6 Sala com janela e neve
- [ ] 7 Noel descendo a lareira
- [ ] 8 Reis Magos
- [ ] 9 Boneco de neve
- [ ] 10 Guirlanda e Feliz Natal
