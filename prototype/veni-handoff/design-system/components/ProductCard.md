# ProductCard

Item da vitrine: foto 4:5 sobre `surface-sunken`, com nome, tipo e preço abaixo, sem borda, sombra ou fundo.

## Markup

```html
<a href="/produto/veni-sancte" class="vn-product">
  <div class="vn-product__media">
    <span class="vn-badge vn-product__badge">Novo</span>
    <img src="..." alt="Camiseta oversized off-white com a frase Veni Sancte bordada no peito">
  </div>
  <div class="vn-product__info">
    <div class="vn-product__text">
      <h3 class="vn-product__name">Oversized “Veni Sancte”</h3>
      <p class="vn-product__meta">Camiseta oversized</p>
    </div>
    <span class="vn-product__price">R$ 000,00</span>
  </div>
</a>
```

## O que o consumidor fornece

- A foto (4:5, still sobre fundo neutro ou modelo em luz natural), com `alt` descrevendo cor, modelo e estampa.
- Nome com o título da peça entre aspas curvas (“ ”), tipo da peça e preço formatado.
- No máximo um badge.

## Regras

- O card inteiro é um link. Hover: a foto aproxima 3% e o nome ganha sublinhado.
- Na vitrine: grade de 3 colunas no desktop, gap `space-6`; 2 no tablet; 1 no celular.
- Quadros usam o mesmo card; a foto mostra o quadro na parede ou emoldurado sobre `surface-sunken`, e o tipo diz o formato (“Pôster autoral · A3”).
- Esgotado: badge `vn-badge--muted` “Esgotado” e o preço continua visível.
- Sem estrelas de avaliação, contador de vendas ou selos de desconto no card.
