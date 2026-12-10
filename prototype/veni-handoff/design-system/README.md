# Veni

**Silêncio de galeria. Pedra, tinta e uma única cor litúrgica.**

Veni (useveni.com.br · @usevenibr) é um e-commerce brasileiro de streetwear e quadros decorativos com temática católica/cristã minimalista: camisetas oversized, camisetas regulares e quadros/pôsteres autorais. O nome vem do latim, “vem”, a primeira palavra de orações como *Veni, Sancte Spiritus* e *Veni, Creator*.

Este design system parte da direção visual **Claustro**: um claustro contemporâneo, com muito espaço vazio, serifa de revista e fotografia em luz natural. A fé aparece pela contenção: nada grita, tudo tem intenção. É o oposto da “loja religiosa antiga”: sem dourado, sem moldura barroca, sem clip-art de santo.

## Como usar este sistema

- **Tokens**: `tokens.json` (cores em dois temas, tipografia, espaçamento, raios, sombra, medidas de layout). Use sempre as variáveis CSS geradas (`var(--ink)`, `var(--space-6)`, `var(--font-serif)`), nunca o hex escrito à mão.
- **Componentes**: classes CSS com prefixo `vn-` em `components/bundle.css`. Não há JavaScript: cada componente é HTML semântico + classes. A pasta de cada componente traz as diretrizes (`README.md`) e um exemplo vivo (`preview.html`), que é o markup de referência.
- **Fontes**: Instrument Serif e Inter, do Google Fonts. `bundle.css` já importa as duas; numa página própria, carregue `https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&display=swap`.
- Envolva a página em `.vn-root` para herdar fundo, cor de texto, links e anel de foco.

## Princípios

1. **Silêncio antes de som.** Espaço vazio é parte do layout. Seções respiram (`space-9`, `space-10`), e um card de produto não precisa de mais que nome, tipo e preço.
2. **Uma só cor litúrgica.** O `accent` (púrpura-sangue) aparece como um acento de altar: um badge de coleção, o traço do wordmark, um hover. Nunca como fundo de seção inteira.
3. **Bordas, não sombras.** Linhas de 1px (`hairline`) organizam a página. Cantos retos em tudo (`radius-none`). Sombra só em camadas que flutuam (`shadow-overlay`).
4. **Serifa fala, sans trabalha.** Instrument Serif para o que se lê como revista: títulos, citações, nomes de coleção. Inter para o que se usa: navegação, preço, botão, formulário.
5. **Respeito, não referência solta.** Textos sagrados são citados com a referência (Jo 1, 39), sem adaptar o sentido para vender.

## Voz e conteúdo

A Veni fala como um amigo culto e sereno: frases curtas, verbos simples, nenhum ponto de exclamação. Convida, não empurra.

| Faça | Evite |
| --- | --- |
| “Vem, e vê.” | “APROVEITE JÁ!!! 🔥” |
| “Peças essenciais e quadros autorais para quem carrega a fé no cotidiano.” | “A melhor loja gospel do Brasil” |
| “Ver coleção” | “Clique aqui e compre agora” |
| “Esgotado. Avise-me quando voltar.” | “Ops! Acabou :(” |

- **Latim**: no máximo uma expressão por bloco, sempre em itálico ou como nome de peça (*Veni Sancte*, *Magnificat*, *Pax*). Se o sentido não é óbvio, traduza logo abaixo, em `caption`.
- **Citações bíblicas**: abreviatura do livro + capítulo, vírgula, versículo (Jo 1, 39; Mt 26, 41), em `caption` e cor `stone`.
- **Caixa-alta** só em `eyebrow`, `badge` e no wordmark. Títulos e botões em caixa de frase.
- **Números**: preço sempre “R$ 000,00”, com algarismos tabulares.
- **Sem emoji** na interface ou nas descrições.

## Fundamentos visuais

### Cor

O tema **Claustro (claro)** é a loja. O tema **Noite** é a mesma paleta invertida, para o rodapé, a faixa de anúncio, a página de um drop especial ou um bloco de manifesto. Cerca de 80% de qualquer tela é `bg` e `surface`; 15% é `ink` e `text`; o `accent` fica abaixo de 5%.

- Texto corrido: `text` sobre `bg`, `surface` ou `surface-sunken`.
- Texto secundário: `stone` sobre `bg` ou `surface`, **nunca** sobre `surface-sunken` (não passa 4.5:1).
- Controles (campos, seletor de tamanho, stepper) têm borda `ink`. `border` e `border-strong` são só decorativos.
- Erros usam `accent` + ícone + mensagem escrita. Confirmações usam `success` + texto.

### Tipografia

- **Display (Instrument Serif)**: `display-xl` no hero (uma vez por página), `display-l` em aberturas de coleção, `h1` no nome do produto, `h2` em títulos de seção, `h3` em gavetas e modais, `quote` em citações.
- **Text (Inter)**: `body-l` em textos de apoio, `body` em descrições, `body-s` na navegação, `caption` em metadados, `eyebrow` acima de títulos, `badge`, `button`, `price`.
- Itálico da serifa: só em citações e em **uma** palavra de ênfase num título (“Vem, e *vê*.”).
- Texto corrido nunca passa de `measure` (640px) de largura.

### Espaço e grade

- Contêiner de `container-max` (1280px) com `gutter-desktop` (40px) nas laterais; `gutter-mobile` (20px) no celular.
- Vitrine de produtos: 3 colunas no desktop, 2 no tablet, 1 no celular, gap `space-6`.
- Padding vertical de seção: `space-9`; seções editoriais e hero: `space-10`.
- Hero em duas colunas (texto + foto 4:5), alinhadas pela base.

### Superfícies e linhas

- Divisões de seção: linha `hairline` em `border`, de ponta a ponta.
- Card de produto: sem borda, sem sombra, sem fundo; só a foto em `surface-sunken` e o texto abaixo.
- Gavetas e modais: `surface` + `shadow-overlay`.

## Fotografia

- Luz natural, de janela, de manhã ou fim de tarde. Sombras macias e longas.
- Paleta da foto alinhada à marca: pedra, linho, madeira clara, preto. Nada de saturação alta ou filtro quente exagerado.
- Peças em pessoas reais, em espaços calmos (parede de cal, escada de pedra, quarto vazio), ou still sobre `surface-sunken`.
- Quadros fotografados na parede, com escala humana visível (uma cadeira, um batente).
- Proporções: 4:5 para produto e hero; 3:2 para editorial em largura total.
- Evite imagens sacras kitsch, auréolas brilhantes, pombas em photoshop e montagens com raios de luz.

## Iconografia

- Ícones lineares, traço de 1.4px num grid de 24px, terminações retas, sem preenchimento. Cor `currentColor`, herdando `ink`.
- Só o essencial: buscar, sacola, conta, menu, fechar, setas, mais/menos, check, alerta.
- A cruz, quando usada, é um traço fino vertical (como o traço do wordmark), nunca um ícone ornamentado.
- Ícone sozinho sempre com `aria-label`.

## Wordmark

“VENI” em Instrument Serif, caixa-alta, espacejamento de 0.34em, com um traço curto em `accent` embaixo: o silêncio depois da palavra. Ainda não há arquivo de logo: o wordmark é tipográfico (componente **Wordmark**). Versões: com traço (padrão), sem traço (navbar, rodapé, etiquetas pequenas), sobre `ink` no tema Noite. Não aplique sombra, contorno, gradiente ou dourado, e não troque a fonte.

## Componentes

| Componente | Para quê |
| --- | --- |
| Wordmark | O nome VENI nas três versões |
| Button | Ações: primário, secundário, fantasma |
| Badge | Novo, Oversized, coleção, esgotado |
| Field | Campos de texto com rótulo, ajuda e erro |
| SizeSelector | Escolha de tamanho da camiseta |
| QuantityStepper | Quantidade no carrinho |
| ProductCard | Item da vitrine |
| Navbar | Navegação principal da loja |
| EditorialBlock | Citação + texto de manifesto |
| AnnouncementBar | Faixa de aviso no topo |

## Acessibilidade

- Contraste mínimo de 4.5:1 para texto (3:1 a partir de 24px) nos dois temas. Os pares dos tokens já passam; a exceção documentada é `stone` sobre `surface-sunken`.
- Áreas de toque de pelo menos 44px. Botões têm 52px de altura padrão.
- Anel de foco visível em tudo: 2px em `focus-ring`, afastado 2px.
- Use elementos reais: `<button>`, `<a href>`, `<input>` com `<label>`, `<fieldset>` com `<legend>` no seletor de tamanho.

## O que evitar

- Dourado, texturas de pergaminho, molduras ornamentadas, fontes góticas ou caligráficas.
- Mais de uma cor de destaque numa tela.
- Cantos arredondados em botões e cards.
- Gradientes, cards com borda colorida à esquerda, emoji.
- Banners de desconto gritando no hero.
