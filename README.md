# BegNatal 🎄

Um carrossel com dois temas, Natal e Fim de Ano. Cada um tem 10 slides de 20 segundos, que ficam rodando em loop. Foi feito para ser aberto no navegador de uma Smart TV LG.

## Usar na TV

1. Abra o navegador da TV e digite o endereço do site na Vercel.
2. Escolha o tema com as setas e aperte OK. A tela cheia entra junto.
3. Para trocar de tema, aperte Voltar ou mexa o ponteiro e clique em "Trocar de tema".

## Desenvolvimento

```bash
npm test
npx http-server -p 8080 -c-1
# http://localhost:8080/?slide=1   (prende a página num slide do Natal)
# http://localhost:8080/?slide=1#fim-de-ano   (o mesmo, no Fim de Ano)
# http://localhost:8080/?dur=3     (slides de 3 s)
```

O site é feito só de arquivos estáticos, sem build. Na Vercel, use Framework "Other" e deixe o comando de build vazio.
