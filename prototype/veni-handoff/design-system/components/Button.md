# Button

Botão retangular, sem cantos arredondados, com rótulo em Inter 500 e espacejamento leve; o hover de qualquer variação passa pelo accent ou pela inversão.

## Markup

```html
<a href="/colecao" class="vn-btn">Ver coleção</a>
<button type="button" class="vn-btn vn-btn--secondary">Quadros</button>
<a href="/manifesto" class="vn-btn vn-btn--ghost">Ler o manifesto</a>
```

## Variações

| Classe | Uso |
| --- | --- |
| `vn-btn` (primário) | A ação principal da tela: “Adicionar à sacola”, “Ver coleção”, “Finalizar compra”. Uma por área visível. Fundo `ink`, hover `accent`. |
| `vn-btn--secondary` | Ação alternativa ao lado do primário. Contorno `ink`, hover invertido. |
| `vn-btn--ghost` | Ação terciária em texto sublinhado: “Ler o manifesto”, “Ver guia de medidas”. |
| `vn-btn--sm` | 44px de altura, para gavetas, filtros e listas. |
| `vn-btn--block` | Largura total: botão de compra no celular, gaveta do carrinho. |
| `disabled` / `aria-disabled="true"` | Sem tamanho escolhido, esgotado. Contorno `border-strong`, texto `stone`. |

## Regras

- Rótulo em caixa de frase, verbo no infinitivo ou imperativo curto. Nunca tudo em caixa-alta, nunca com exclamação.
- Altura padrão 52px; nunca abaixo de 44px.
- Navegação usa `<a href>`; ação na página usa `<button>`.
- Ícone opcional à direita (seta) ou à esquerda (sacola), 18px, traço 1.4px.
