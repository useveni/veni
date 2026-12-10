# EditorialBlock

Seção em `surface` com uma citação grande em serifa à esquerda e um texto curto com link à direita, para manifesto, história de coleção e significado das estampas.

## Markup

```html
<section class="vn-editorial">
  <div class="vn-editorial__inner">
    <blockquote class="vn-editorial__quote">“Veni” é a primeira palavra de muitas orações.</blockquote>
    <div class="vn-editorial__body">
      <p class="vn-eyebrow">Manifesto</p>
      <p class="vn-editorial__text">…</p>
      <a href="/manifesto">Ler o manifesto</a>
    </div>
  </div>
</section>
```

## Regras

- Uma citação de até ~25 palavras. Citação bíblica leva a referência em `vn-editorial__ref` (Mt 26, 41).
- Texto de apoio com até 3 frases; o resto vai para a página do manifesto.
- No tema Noite (`data-theme="dark"` na seção), vira um bloco de destaque escuro; use no máximo um por página.
- Pode trocar a citação por uma foto 3:2 quando o assunto pede imagem (bastidores, processo).
