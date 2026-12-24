# Carrossel de Natal — Desenho do projeto

Data: 2026-12-24

## Intenção

Uma página web que fica rodando em loop numa Smart TV LG, como decoração durante as festas de Natal. São 10 cenas natalinas animadas, cada uma com 20 segundos. A página fica hospedada na Vercel e é aberta digitando o endereço no navegador da TV. Ninguém precisa mexer depois de abrir.

## Objetivos

- 10 slides animados, 20 s cada (ciclo de cerca de 3min20s), em loop infinito.
- Os temas, na ordem definida pelo usuário:
  1. Pinheiros com neve caindo.
  2. Lua vista da casa, com o Papai Noel e as renas passando na frente dela.
  3. Árvore de Natal com muitos enfeites, luzes piscando e muitos presentes no chão.
  4. Sagrada Família com o menino Jesus na manjedoura.
  5. Lareira com meias de Natal cheias de presentes e chamas crepitando.
  6. Sala com a árvore e os presentes à direita e, à esquerda, uma janela grande com neve caindo lá fora.
  7. Papai Noel descendo pela lareira com um saco cheio de presentes.
  8. Os três Reis Magos seguindo a Estrela de Belém no deserto.
  9. Boneco de neve feliz, com nariz de cenoura, numa paisagem gelada.
  10. Guirlanda enfeitada na parte de cima e "Feliz Natal!" embaixo.
- Funcionar bem no navegador da TV LG (webOS), em Full HD e em 4K.

## Fora do escopo

- Música e som: a TV bloqueia som automático.
- Controles interativos, painel de configuração, internacionalização.

## O que faria o projeto fracassar

- Travar ou engasgar na TV.
- Parar o loop, ou deixar a TV cair no protetor de tela.
- Cenas que pareçam genéricas ou de baixa qualidade para uma decoração de festa.

## Restrições

- O navegador da TV LG é mais fraco que o de um computador. É preciso limitar partículas e efeitos e preferir animações que a placa de vídeo faz sozinha (`transform` e `opacity`).
- Hospedagem estática na Vercel, sem servidor.
- Código no GitHub: https://github.com/AndersonBeghini/BegNatal. A Vercel publica a partir desse repositório.
- Prazo curto: hoje é véspera de Natal.

## Formas consideradas

| Opção | Como é | Troca |
|---|---|---|
| **A) Ilustração em SVG + animação em CSS** (escolhida) | Estilo cartão de Natal ilustrado, cada elemento animado | Leve, nítida em qualquer resolução e rápida de ajustar. O visual é ilustrado, não realista. |
| B) Canvas desenhado quadro a quadro | Tudo pintado pelo programa a cada quadro | Mais liberdade para efeitos, mas pesa mais na TV e cada cena demora mais. |
| C) Imagens realistas com efeitos por cima | Fotos ou imagens com neve e brilho sobrepostos | Visual realista, mas depende de 10 imagens que não existem, e a animação fica limitada. |

O usuário escolheu primeiro a **A**, com uma camada leve em Canvas para os flocos de neve.

**Revisão (2026-12-24):** depois de ver o slide 1 ilustrado, o usuário pediu imagens mais realistas. A nova forma escolhida:

- **Imagens realistas geradas por IA, com animação por cima.** Para cada slide há um pedido em `prompts/slideNN.md`. O usuário gera a imagem numa outra IA e salva em `imagens/`.
- **A animação fica a cargo do código:** neve em canvas, brilhos e luzes piscando sobre as lâmpadas, chamas e brasas tremulando, aproximação lenta da câmera, silhuetas e recortes em movimento (o trenó cruzando a lua, o Noel descendo).
- **Textos:** o "Feliz Natal!" é escrito pela página, e não pela IA de imagem.
- **Formas descartadas:** vídeos de bancos gratuitos, porque faltam vários temas e os estilos ficariam misturados; e a forma mista.
- **O que se perde:** movimentos grandes ficam limitados a recortes animados.

## Como vai ser construído

- **Tecnologia:** HTML, CSS e JavaScript puros, sem framework e sem etapa de build. A Vercel serve os arquivos estáticos direto.
- **Estrutura de arquivos:**
  - `index.html`: o palco, que contém os 10 slides.
  - `css/base.css`: tela cheia, transições e utilidades comuns.
  - `slides/slideNN.css`: as animações de cada cena. O SVG de cada cena fica dentro do `index.html` (ou num arquivo por cena incluído nele).
  - `js/carrossel.js`: o controle do loop.
  - `js/neve.js`: a neve em Canvas, que pode ser reutilizada.
- **O palco:** área fixa de 1920×1080, ajustada à tela mantendo a proporção 16:9. Fundo preto para ocupar a sobra.
- **O loop:** um slide ativo por vez, transição suave (fade) de cerca de 1 s e troca a cada 20 s. As animações de cada slide recomeçam do início quando ele entra, e os slides inativos ficam pausados para não gastar processamento.
- **Para manter a TV acordada:**
  - usar a Wake Lock API quando o navegador oferecer;
  - como reserva, um vídeo mudo minúsculo tocando em loop.
- **Tela cheia:** um clique ou OK no controle ativa a tela cheia. O cursor some quando fica parado.
- **Para testar:** o endereço `?slide=N` abre e prende a página no slide N, e `?dur=S` muda a duração de cada slide.

## Como vamos trabalhar

Uma cena por vez, na ordem de 1 a 10. Para cada uma:

1. Construo a cena.
2. Abro no navegador e mostro, inclusive com captura de tela.
3. O usuário opina e eu ajusto até ele aprovar.
4. Só então passo para a próxima.

No fim: teste do loop completo, publicação na Vercel e conferência na TV.

## O que fica a critério de quem constrói

- A paleta e os detalhes de composição de cada cena, ajustados pelos palpites do usuário.
- O número de flocos de neve e outros limites de desempenho, calibrados para a TV.
