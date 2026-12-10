# QuantityStepper

Controle de quantidade com botões de menos e mais em volta do número, dentro de uma única borda `ink`.

## Markup

```html
<div class="vn-qty" role="group" aria-label="Quantidade">
  <button type="button" aria-label="Diminuir">−</button>
  <output aria-live="polite">1</output>
  <button type="button" aria-label="Aumentar">+</button>
</div>
```

## Regras

- Usado no carrinho e na página do produto, ao lado do botão de compra.
- Cada botão tem 44×44px e `aria-label`; o número anuncia mudanças com `aria-live`.
- No 1, o botão de menos remove o item só depois de confirmar (“Remover da sacola?”) ou é trocado por um link “Remover”.
- O consumidor controla o valor e os limites de estoque.
