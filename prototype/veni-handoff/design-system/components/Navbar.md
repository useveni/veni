# Navbar

Barra de navegação de 76px com o wordmark à esquerda, as categorias ao centro e busca e sacola à direita, separada da página por uma linha `hairline`.

## Markup

```html
<header class="vn-nav">
  <nav class="vn-nav__inner" aria-label="Principal">
    <a href="/" class="vn-wordmark vn-wordmark--plain" aria-label="Veni — início"><span class="vn-wordmark__word">VENI</span></a>
    <div class="vn-nav__links">
      <a href="/oversized" aria-current="page">Oversized</a>
      <a href="/camisetas">Camisetas</a>
      <a href="/quadros">Quadros</a>
      <a href="/manifesto">Manifesto</a>
    </div>
    <div class="vn-nav__actions">
      <a href="/busca" class="vn-nav__icon" aria-label="Buscar"><!-- ícone --></a>
      <a href="/sacola">Sacola<span class="vn-count">0</span></a>
    </div>
  </nav>
</header>
```

## Regras

- Categorias fixas: Oversized, Camisetas, Quadros, Manifesto. No máximo cinco itens.
- Página atual: `aria-current="page"` (sublinhado).
- No celular (abaixo de 720px): 64px de altura, as categorias vão para um menu “Menu” aberto em gaveta `surface` + `shadow-overlay`; ficam visíveis só wordmark, busca e sacola.
- Pode ficar fixa no topo ao rolar, com fundo `bg` opaco; sem desfoque nem transparência.
- A faixa de anúncio (AnnouncementBar), quando houver, vem acima da navbar.
