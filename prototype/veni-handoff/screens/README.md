# Telas de referência

As telas foram desenhadas no Claude Design. Cada arquivo `.dc.html` é HTML normal com estilos inline (os valores exatos) e uma pequena camada de template. **Use-os como especificação visual e de comportamento, não como código para copiar**: reconstrua com os componentes do projeto e as variáveis de `design-system/tokens.css`.

## Arquivo → rota

| Rota / estado | Desktop (1280) | Mobile (390) |
| --- | --- | --- |
| `/` | `Home.dc.html` | `HomeMobile.dc.html` |
| `/colecao/[slug]` | `Colecao.dc.html` | `ColecaoMobile.dc.html` |
| `/produto/[slug]` | `Produto.dc.html` | `ProdutoMobile.dc.html` |
| Modal Tabela de medidas | `TabelaMedidas.dc.html` | `TabelaMedidasMobile.dc.html` |
| Gaveta Sacola | `Sacola.dc.html` | `SacolaMobile.dc.html` |
| `/checkout` | `Checkout.dc.html` | `CheckoutMobile.dc.html` |
| `/pedido/[codigo]` | `Pedido.dc.html` | `PedidoMobile.dc.html` |
| `/rastrear` | `Rastrear.dc.html` | `RastrearMobile.dc.html` |
| `/sobre` | `Sobre.dc.html` | `SobreMobile.dc.html` |
| `/trocas` | `Trocas.dc.html` | `TrocasMobile.dc.html` |
| `/privacidade` | `Privacidade.dc.html` | `PrivacidadeMobile.dc.html` |

Componentes compartilhados: `Navbar.dc.html`, `Footer.dc.html`, `ProductCard.dc.html`, `ProductArt.dc.html`.

A maioria dos arquivos `*Mobile.dc.html` só renderiza a tela desktop com `mobile = true` numa largura de 390px: as diferenças de mobile ficam dentro do arquivo desktop, nos blocos `<sc-if value="{{ mobile }}">`. `HomeMobile` e `ProdutoMobile` são cópias completas.

## Como ler a sintaxe

| No arquivo | Significa |
| --- | --- |
| `<x-dc>`, `<helmet>`, `<script src="./support.js">` | Invólucro do editor. Ignore. |
| `{{ nome }}` | Valor vindo de `renderVals()` no `<script>` do fim do arquivo. |
| `<sc-for list="{{ itens }}" as="p">…</sc-for>` | `itens.map(p => …)` |
| `<sc-if value="{{ cond }}">…</sc-if>` | `cond && …` |
| `<dc-import name="ProductCard" item="{{ p }}" force-hover="{{ true }}">` | `<ProductCard item={p} forceHover />` (kebab-case vira camelCase) |
| `class Component extends DCLogic { renderVals() { … } }` | Estado (`this.state`, `this.setState`) e dados da tela. Aqui estão os cálculos de exemplo (frete grátis, Pix, parcelas). |
| `data-props='{…}'` | Props do componente e tamanho de preview. Ignore `$preview`. |
| `data-picture-slot` | Lugar de **foto real**. O texto dentro descreve a foto esperada. |
| `onClick="{{ fn }}"`, `onMouseEnter` | Interações reais do protótipo. |
| `href="Produto.dc.html"` | Link entre telas → troque pela rota. |
| `clamp(20px, 3.2vw, 40px)` | Margem lateral fluida: 40px no desktop, 20px no celular. |

## Hex → token

As telas usam os valores hex diretamente. Ao implementar, troque cada um pelo token:

| Hex | Token | | Hex (tema Noite) | Token |
| --- | --- | --- | --- | --- |
| #EEEAE2 | `--bg` | | #161513 | `--bg` |
| #F8F6F1 | `--surface` (ou `--on-ink`) | | #1F1D1A | `--surface` |
| #E2DDD3 | `--surface-sunken` | | #F8F6F1 | `--ink` |
| #1C1B19 | `--ink` | | #E6E1D7 | `--text` |
| #2B2925 | `--text` | | #A9A296 | `--stone` |
| #6E685E | `--stone` | | #3A3732 | `--border` |
| #D6D0C5 | `--border` | | #C9705F | `--accent` |
| #C9C2B6 | `--border-strong` | | | |
| #7A2A22 | `--accent` | | | |
| #3F5B3A | `--success` | | | |

Outras cores:
- `#DDD7CC`: só o fundo provisório das fotos (vira `--surface-sunken` ou a própria foto).
- `rgba(22, 21, 19, 0.55)`: scrim de modal e gaveta (criar `--scrim`).
- `#F3EFE7`, `#CFC4B0`, `#5A5E4A`, `#B9AE98`, `#2B2925` em SVG: cores das peças e da moldura nas ilustrações provisórias. São dados de produto, não tokens.

## Ilustrações provisórias

`ProductArt.dc.html` desenha camisetas (frente e costas) e quadros em SVG só para o protótipo. Em produção, troque por fotos 4:5 (frente, costas, detalhe, vestida). Mantenha o fundo `--surface-sunken`.
