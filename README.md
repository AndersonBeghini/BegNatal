# BegNatal 🎄

Um carrossel de Natal com 10 cenas animadas, de 20 segundos cada, que fica rodando em loop. Foi feito para ser aberto no navegador de uma Smart TV LG.

## Usar na TV

1. Abra o navegador da TV e digite o endereço do site na Vercel.
2. Aperte OK no controle para entrar em tela cheia.

## Desenvolvimento

```bash
npm test
npx http-server -p 8080 -c-1
# http://localhost:8080/?slide=1   (prende a página num slide)
# http://localhost:8080/?dur=3     (slides de 3 s)
```

O site é feito só de arquivos estáticos, sem build. Na Vercel, use Framework "Other" e deixe o comando de build vazio.
