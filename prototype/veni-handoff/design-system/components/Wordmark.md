# Wordmark

O nome VENI em Instrument Serif caixa-alta com espacejamento largo, opcionalmente com um traço curto em `accent` embaixo.

## Markup

```html
<a href="/" class="vn-wordmark" aria-label="Veni — início">
  <span class="vn-wordmark__word">VENI</span>
  <span class="vn-wordmark__rule" aria-hidden="true"></span>
</a>
```

## Variações

- `vn-wordmark--lg`: 56px, para hero de “sobre”, embalagem e telas de carregamento.
- `vn-wordmark--sm`: 22px, para rodapé e etiquetas.
- `vn-wordmark--plain`: sem o traço. Use na navbar e em qualquer tamanho abaixo de 24px.
- Tema Noite: o mesmo markup dentro de `data-theme="dark"`; o traço vira o accent claro.

## Regras

- O traço tem a largura de ~0.9em e 1px (`hairline`). Ele é o “silêncio depois da palavra”; não o engrosse.
- `padding-left: 0.34em` compensa o espacejamento da última letra, para o nome ficar opticamente centrado. Não remova.
- Respiro mínimo em volta: a altura de uma letra.
- Não aplique sombra, contorno, dourado ou outra fonte. Não escreva “Veni” em caixa baixa no wordmark.
- Ainda não há arquivo de logo; quando houver um símbolo, ele entra em `assets/Logos/`.
