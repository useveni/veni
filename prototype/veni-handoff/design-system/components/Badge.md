# Badge

Etiqueta pequena em caixa-alta, Inter 500 a 11px com espacejamento de 0.2em, para marcar estado ou categoria de um produto.

## Markup

```html
<span class="vn-badge">Novo</span>
<span class="vn-badge vn-badge--outline">Oversized</span>
<span class="vn-badge vn-badge--accent">Advento</span>
<span class="vn-badge vn-badge--muted">Esgotado</span>
```

## Variações

| Classe | Uso |
| --- | --- |
| `vn-badge` | “Novo”, “Pré-venda”. Sólido em `ink`. |
| `vn-badge--outline` | Categoria do produto: “Oversized”, “Regular”, “A3”. |
| `vn-badge--accent` | Nome de coleção ou edição especial: “Advento”, “Quaresma”. No máximo um por card e poucos por tela. |
| `vn-badge--muted` | “Esgotado”, “Últimas peças”. Contorno discreto. |

## Regras

- Uma palavra, duas no máximo. Sem ícone, sem emoji.
- No card de produto, fica no canto superior esquerdo da foto (`vn-product__badge`), afastado `space-4`.
- Um badge por card. Se precisa de dois, um deles é texto em `caption`.
