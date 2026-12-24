# Carrossel de Natal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página estática com 10 cenas natalinas animadas (20 s cada) em loop, para o navegador de uma TV LG, publicada na Vercel a partir do GitHub.

**Architecture:** Um `index.html` com um palco fixo de 1920×1080, escalado por JS para caber na tela. Cada slide é uma `<section class="slide">` com SVG inline. As animações CSS ficam sob `.slide.ativo`, então recomeçam toda vez que o slide entra. `carrossel.js` troca a classe a cada 20 s, com fade de 1 s. `neve.js` desenha os flocos num `<canvas>` por slide e só roda quando o slide está ativo.

**Tech Stack:** HTML, CSS, JavaScript ES5 (sem build, sem framework). Testes de lógica com `node --test`. Capturas de tela com Playwright CLI (`npx playwright screenshot`). Servidor local `npx http-server`.

**Spec:** `docs/superpowers/specs/2026-12-24-carrossel-natal-design.md`

## Global Constraints

- O JavaScript deve ser compatível com ES5: `var`, `function`, sem módulos, sem arrow functions, sem `class`. Motivo: navegadores webOS antigos.
- Os scripts expõem globais (`window.Carrossel`, `window.Neve`) e também fazem `module.exports` quando existir `module`, para os testes no Node.
- O CSS deve evitar `inset`, `aspect-ratio`, `gap` em flex e `:has`. Animar só `transform` e `opacity`, salvo exceção justificada.
- Palco de 1920×1080, escalado com `transform: scale()` e centralizado sobre fundo `#000`.
- 10 slides de 20 s cada, com o fade de 1 s contido nos 20 s.
- `?slide=N` (de 1 a 10) prende a página no slide N. `?dur=S` define a duração de cada slide em segundos.
- No máximo 250 flocos de neve por slide.
- Arquivos temporários (capturas) ficam em `Temporários/`, que entra no `.gitignore`.
- Repositório: `https://github.com/AndersonBeghini/BegNatal`.
- Cada cena só é concluída depois da aprovação explícita do usuário.

## Review Focus

- `?slide=` inválido (`0`, `11`, `abc`): ignorar e rodar o loop normal (testado na Tarefa 1).
- `?dur=` inválido ou menor que 3: usar 20 (testado na Tarefa 1).
- Volta do slide 10 para o 1: as animações do slide 1 recomeçam do início (verificar na Tarefa 14 com `?dur=3`).
- Janela redimensionada ou TV 4K: o palco reescala sem cortar (testado na Tarefa 1, com `calcularEscala`).
- Aba ou TV em segundo plano: ao voltar, o loop continua sem acumular trocas (Tarefa 14: usar um único `setTimeout` reagendado, nunca vários `setInterval`).

---

### Task 1: Base do projeto, palco e lógica do carrossel

**Files:**
- Create: `index.html`, `css/base.css`, `js/carrossel.js`, `tests/carrossel.test.js`, `package.json`, `.gitignore`, `CLAUDE.md`, `README.md`

**Interfaces:**
- Produces: `Carrossel.lerParametros(search: string) -> { slide: number|null, dur: number }`, `Carrossel.proximoIndice(i: number, total: number) -> number`, `Carrossel.calcularEscala(larg: number, alt: number) -> number`, `Carrossel.iniciar(opcoes?: { dur?: number, slide?: number|null }) -> void`. Markup: `<div id="palco">` contém `<section class="slide" id="slideNN" data-neve="N">` (opcional).

- [ ] **Step 1:** `git init` e `git remote add origin https://github.com/AndersonBeghini/BegNatal.git`. Criar o `.gitignore` com `Temporários/` e `node_modules/`. Criar o `package.json` com `"scripts": { "test": "node --test tests/" }`.
- [ ] **Step 2: Escrever os testes que falham** em `tests/carrossel.test.js`:
  - `lerParametros('')` → `{slide:null, dur:20}`
  - `lerParametros('?slide=3')` → `slide:3`
  - `'?slide=0'`, `'?slide=11'` e `'?slide=abc'` → `slide:null`
  - `'?dur=5'` → `dur:5`
  - `'?dur=2'` e `'?dur=x'` → `dur:20`
  - `proximoIndice(0,10)` → `1`
  - `proximoIndice(9,10)` → `0`
  - `calcularEscala(1920,1080)` → `1`
  - `calcularEscala(3840,2160)` → `2`
  - `calcularEscala(1280,1080)` → `1280/1920`
- [ ] **Step 3:** Rodar `npm test` e conferir que FALHA (o módulo não existe).
- [ ] **Step 4:** Implementar `js/carrossel.js`:
  - as três funções puras;
  - `iniciar`, que aplica a escala no `#palco` (e de novo no `resize`), ativa o slide inicial e reagenda um único `setTimeout(dur*1000)` para a troca;
  - a troca remove `.ativo` do slide atual, força um reflow e adiciona `.ativo` ao próximo;
  - `iniciar` dispara `CustomEvent('slide-ativo', {detail:{id}})`, que o `neve.js` usa;
  - com `slide` fixo, não agenda nenhuma troca.
- [ ] **Step 5:** Rodar `npm test` e conferir que PASSA.
- [ ] **Step 6:** Criar `css/base.css`:
  - `html, body` com fundo preto, `overflow:hidden` e `margin:0`;
  - `#palco` com 1920×1080, `position:absolute` e `transform-origin: 0 0`;
  - `.slide` com `position:absolute`, ocupando todo o palco, `opacity:0` e `transition: opacity 1s`;
  - `.slide.ativo` com `opacity:1`.
- [ ] **Step 7:** Criar o `index.html` com 10 seções vazias (`slide01`…`slide10`), cada uma com o nome da cena em texto provisório. Incluir os scripts no fim do `body` e chamar `Carrossel.iniciar(Carrossel.lerParametros(location.search))`.
- [ ] **Step 8:** Rodar `npx http-server -p 8080 -c-1` em segundo plano. Depois rodar `npx playwright screenshot "http://localhost:8080/?slide=3" Temporários/base.png` e conferir que aparece o texto do slide 3.
- [ ] **Step 9:** Criar o `CLAUDE.md` (estrutura, como testar, `?slide`/`?dur`, restrições ES5) e o `README.md`. Fazer o commit: `git commit -m "base do carrossel"`.

### Task 2: Neve em Canvas

**Files:**
- Create: `js/neve.js`, `tests/neve.test.js`
- Modify: `index.html`

**Interfaces:**
- Consumes: o evento `slide-ativo` da Tarefa 1.
- Produces: `Neve.gerarFlocos(n: number, larg: number, alt: number, aleatorio: () => number) -> Array<{x,y,r,vy,vx}>`, `Neve.anexar(canvas: HTMLCanvasElement, quantidade: number) -> { iniciar(): void, parar(): void }`, e a ativação automática de todo `<canvas class="neve" data-neve="N">` cujo slide está ativo.

- [ ] **Step 1: Escrever os testes que falham:**
  - `gerarFlocos(10,100,50,()=>0.5).length === 10`;
  - todos os flocos com `0<=x<=100`, `0<=y<=50` e `r>0`;
  - `gerarFlocos(999,…)` com o tamanho limitado a `250`.
- [ ] **Step 2:** Rodar `npm test` e conferir que FALHA.
- [ ] **Step 3:** Implementar o `neve.js`:
  - usar `requestAnimationFrame`;
  - flocos que saem por baixo voltam pelo topo;
  - um balanço lateral leve, com `Math.sin`;
  - `parar` cancela o rAF;
  - ouvir `slide-ativo` para chamar `iniciar` no canvas do slide ativo e `parar` nos outros.
- [ ] **Step 4:** Rodar `npm test` e conferir que PASSA. Fazer o commit: `git commit -m "neve em canvas"`.

### Tasks 3–12: Uma cena por tarefa (slides 1 a 10)

O mesmo roteiro vale para cada cena N. Os arquivos são o SVG dentro da `<section id="slideNN">` em `index.html` e o arquivo `css/slideNN.css`, incluído no `<head>`.

| Tarefa | Slide | Cena | Animações-chave |
|---|---|---|---|
| 3 | 01 | Pinheiros com neve caindo | neve em 3 profundidades (canvas), pinheiros em camadas com balanço leve, céu noturno com estrelas cintilando |
| 4 | 02 | Lua vista da casa + trenó do Papai Noel | trenó atravessando a lua (translate ao longo de 20 s), janelas da casa acesas, estrelas cintilando |
| 5 | 03 | Árvore com enfeites, luzes piscando, presentes | luzes piscando em 3 grupos defasados, estrela no topo brilhando, presentes empilhados |
| 6 | 04 | Sagrada Família e menino Jesus na manjedoura | silhuetas suaves num estábulo, halo pulsando de leve, estrela acima e brilho quente |
| 7 | 05 | Lareira, meias com presentes, chamas crepitando | chamas em camadas (scale e opacity alternados), faíscas subindo, brilho oscilando |
| 8 | 06 | Sala: árvore à direita, janela grande à esquerda com neve | neve no canvas recortado na área da janela, luzes da árvore piscando |
| 9 | 07 | Papai Noel descendo pela lareira com o saco | Noel descendo do topo da chaminé até a lareira, fuligem e estrelinhas, brasas |
| 10 | 08 | Três Reis Magos seguindo a Estrela de Belém no deserto | camelos atravessando as dunas, estrela pulsando com rastro, dunas em paralaxe |
| 11 | 09 | Boneco de neve feliz, nariz de cenoura | boneco acenando com o braço, cachecol balançando, neve leve |
| 12 | 10 | Guirlanda no alto e "Feliz Natal!" embaixo | luzes da guirlanda piscando, laço balançando, texto entrando com brilho dourado |

- [ ] **Step 1:** Desenhar o SVG da cena (viewBox `0 0 1920 1080`) e criar `css/slideNN.css`, com todas as animações sob `#slideNN.ativo`. Duração da cena: 20 s.
- [ ] **Step 2:** Rodar `npx playwright screenshot --wait-for-timeout 3000 "http://localhost:8080/?slide=N" Temporários/slideNN.png`. Abrir a imagem e conferir a composição.
- [ ] **Step 3:** Abrir `http://localhost:8080/?slide=N` no navegador do usuário, mostrar a captura e pedir a aprovação.
- [ ] **Step 4:** Ajustar de acordo com os palpites até o usuário aprovar.
- [ ] **Step 5:** Atualizar o `CLAUDE.md` (cena concluída) e fazer o commit: `git commit -m "slide N: <cena>"`.

### Task 13: TV acordada e tela cheia

**Files:**
- Create: `js/tv.js`, `media/keepalive.mp4` (vídeo mudo de 1 s, 16×16)
- Modify: `index.html`

**Interfaces:**
- Produces: `TV.manterAcordada() -> void`, `TV.prepararTelaCheia() -> void`.

- [ ] **Step 1:** Implementar o `manterAcordada`:
  - usar `navigator.wakeLock.request('screen')` quando existir, e pedir de novo em `visibilitychange`;
  - como reserva, um `<video muted loop playsinline autoplay>` de 1×1 px com o `keepalive.mp4`.
- [ ] **Step 2:** Implementar o `prepararTelaCheia`:
  - o primeiro `click` ou `keydown` (OK do controle, `keyCode 13`) chama `requestFullscreen`, ou `webkitRequestFullscreen` quando for o caso;
  - esconder o cursor depois de 3 s parado.
- [ ] **Step 3:** Abrir `/` no navegador e conferir no console que não há erros e que o clique entra em tela cheia. Fazer o commit.

### Task 14: Loop completo

- [ ] **Step 1:** Abrir `http://localhost:8080/?dur=3` e assistir duas voltas. Conferir a ordem de 1 a 10, que a volta para o 1 recomeça as animações e que a neve só roda no slide ativo.
- [ ] **Step 2:** Abrir `/` sem parâmetros e medir com um cronômetro: o slide 1 deve voltar em 200 s ± 1 s.
- [ ] **Step 3:** Rodar `npm test` e conferir que todos os testes PASSAM. Fazer o commit.

### Task 15: Publicar no GitHub e na Vercel

**Files:**
- Create: `vercel.json` (`{ "cleanUrls": true }`, sem build)

- [ ] **Step 1:** `git push -u origin main`. Pedir confirmação ao usuário antes de executar.
- [ ] **Step 2:** O usuário importa o repositório `BegNatal` na Vercel (Framework: Other, sem comando de build). Anotar a URL gerada no `CLAUDE.md`.
- [ ] **Step 3:** Abrir a URL na TV LG, conferir o loop por uma volta completa e ajustar o número de flocos se travar.
