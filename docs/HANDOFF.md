# Veni — Handoff de design para desenvolvimento

E-commerce da **Veni** (useveni.com.br · @usevenibr): camisetas oversized e regulares de algodão pesado e quadros autorais com temática cristã minimalista. Produção sob demanda no Brasil. Este documento descreve o que construir; o visual exato está em `design-system/` e nas telas de referência em `screens/source/`.

---

## 1. Fontes de verdade, nesta ordem

1. **`design-system/tokens.json` / `tokens.css`**: cores, tipografia, espaçamento, raios, sombra, medidas.
2. **`design-system/README.md`**: guia da marca (princípios, voz, fotografia, iconografia, acessibilidade, o que evitar).
3. **`design-system/components/*.md` + `components.css` + `examples/*.html`**: componentes base em HTML/CSS puro (prefixo `vn-`).
4. **`screens/source/*.dc.html`**: telas finais. Como ler esses arquivos: `screens/README.md`.
5. **Este arquivo**: rotas, comportamento, regras de negócio e integrações.
6. **`data/catalogo.json`**: dados de exemplo e constantes de negócio.

Se algo divergir, o token vence o valor escrito na tela.

---

## 2. Stack sugerida (adaptável)

O design não depende de framework. Sugestão, se ainda não houver decisão:

- **Next.js (App Router) + TypeScript**, rotas abaixo como páginas.
- **CSS**: importar `tokens.css` e `components.css` globalmente e escrever o resto com CSS Modules ou classes `vn-`. Se usar Tailwind, mapear o `theme` para as variáveis CSS (`colors.ink = 'var(--ink)'` etc.), nunca hex soltos.
- **Fontes**: Instrument Serif (400, itálico) e Inter (400, 500, 600) pelo Google Fonts (`next/font/google` no Next).
- **Pagamento**: Mercado Pago Bricks (ver §7).

Estrutura de componentes sugerida:

```
components/
  brand/      Wordmark
  layout/     AnnouncementBar, Navbar, MobileMenu, Footer, CheckoutHeader
  ui/         Button, Badge, Field, Select, Tabs, Accordion, Modal, Drawer, Breadcrumb, ColorSwatch, SizeSelector, QuantityStepper
  commerce/   ProductCard, ProductGallery, PriceBlock, ShippingCalculator, FreeShippingBar, CartLine, CartDrawer, OrderSummary, PaymentTabs, OrderTimeline
  content/    EditorialBlock, TrustStrip, CategoryCard, ReadingLayout
```

---

## 3. Design System em uma página

**Temas**: `Claustro` (claro, padrão, `:root`) e `Noite` (invertido, `[data-theme="dark"]`), usado na faixa de anúncio, no manifesto da home e no rodapé.

| Token | Claro | Noite | Uso |
| --- | --- | --- | --- |
| `--bg` | #EEEAE2 | #161513 | Fundo da página |
| `--surface` | #F8F6F1 | #1F1D1A | Blocos, gavetas, modais, campos |
| `--surface-sunken` | #E2DDD3 | #2A2824 | Fundo das fotos de produto |
| `--ink` | #1C1B19 | #F8F6F1 | Títulos, botão primário, bordas de controles |
| `--on-ink` | #F8F6F1 | #1C1B19 | Texto sobre ink |
| `--text` | #2B2925 | #E6E1D7 | Texto corrido |
| `--stone` | #6E685E | #A9A296 | Texto secundário (**nunca** sobre surface-sunken) |
| `--border` | #D6D0C5 | #3A3732 | Linhas de 1px decorativas |
| `--border-strong` | #C9C2B6 | #4A4640 | Chips decorativos |
| `--accent` | #7A2A22 | #C9705F | Única cor de destaque (<5% da tela), foco, erro |
| `--success` | #3F5B3A | #93B08A | Confirmações, desconto Pix |

Regras que não mudam:
- **Cantos retos** em tudo (`--radius-none`). `--radius-full` só em contador da sacola, rádio e pontos.
- **Bordas, não sombras**: linhas de `--hairline` (1px). Sombra só em gaveta, modal e menu (`--shadow-overlay`).
- **Serifa** (Instrument Serif) para títulos, nomes de peça e citações; **Inter** para todo o resto.
- Caixa-alta só em eyebrow, badge e no wordmark.
- Container 1280px, margem lateral 40px (desktop) / 20px (mobile).
- Alvos de toque ≥ 44px; botões 52px; campos 48px com fonte 16px.
- Foco visível: `outline: 2px solid var(--focus-ring); outline-offset: 2px`.

Cor extra fora dos tokens, usada nas telas: **scrim** de modal/gaveta `rgba(22, 21, 19, 0.55)`. Sugestão: criar `--scrim`.

---

## 4. Rotas e telas

Cada tela existe em desktop (1280) e mobile (390). Arquivos de referência entre parênteses.

### 4.1 Home `/` (`Home.dc.html`, `HomeMobile.dc.html`)

Ordem das seções:
1. **AnnouncementBar** (tema Noite): `Frete grátis acima de R$ 249,00 · 5% no Pix`.
2. **Navbar** 76px (64px no mobile), linha inferior. Desktop: `VENI` à esquerda; `Oversized`, `Camisetas`, `Quadros`, `Sobre` ao centro; busca (ícone), `Rastrear`, `Sacola (2)` à direita. Mobile: menu (ícone) / `VENI` centralizado / busca + sacola com contador.
3. **Hero**, 2 colunas alinhadas pela base: eyebrow `Coleção de Advento`; título `display-xl` “Vem, e *vê*.”; frase “Camisetas de algodão pesado e quadros autorais com arte cristã, feitos sob demanda no Brasil.”; botão `Ver peças` + link fantasma `Quadros`. Direita: foto 4:5 com legenda (peça · cor / Jo 1, 39). Mobile: empilhado, texto primeiro. Título com `clamp(64px, 10.3vw, 132px)`.
4. **Destaques**: título `h2` + link “Ver todas as peças”; grade 3 colunas (1 no mobile) de `ProductCard`.
5. **Categorias**, 2 colunas: Vestuário (Oversized e regular) e Quadros (Pôsteres e molduras), cada uma com foto 4:3, eyebrow, `h3`, texto e link.
6. **Manifesto** (tema Noite): eyebrow “Sobre o nome”, título “Veni quer dizer “vem”. Só isso, e já é muito.”, 2–3 frases e link `Ler mais` → `/sobre`.
7. **Faixa de transparência**: 3 colunas separadas por hairline (algodão e medidas reais / sob demanda 3–5 dias úteis / primeira troca em até 7 dias), cada uma com ícone de linha.
8. **Footer** (tema Noite).

### 4.2 ProductCard (componente central)

- Foto 4:5 em `--surface-sunken`, sem borda, sem sombra. Badge opcional no canto superior esquerdo (`Novo` sólido, coleção em accent, `Esgotado` discreto).
- **Hover (desktop)**: troca a foto da frente pela **foto das costas** (a arte principal fica nas costas) e mostra uma barra na base da foto com tamanhos rápidos `P M G GG XGG` (quadros: `A4 A3`). Clicar num tamanho adiciona à sacola (ou abre a gaveta com o item). Sem hover no mobile.
- Abaixo: nome (link) à esquerda e preço à direita; tipo em `--stone` (`Oversized · 180g · Off-white`); linha do Pix e parcelas em `--stone` (`R$ 132,90 no Pix · 3x de R$ 46,63`).
- Esgotado: sem barra de tamanhos; troca a linha do Pix por link “Avise-me quando voltar”.
- O card inteiro leva a `/produto/[slug]` (imagem e nome são links; os botões de tamanho ficam fora do link).
- Referência: `ProductCard.dc.html`. A ilustração da camiseta (`ProductArt.dc.html`) é **provisória**: em produção são fotos (frente, costas).

### 4.3 Coleção `/colecao/[slug]` (`Colecao.dc.html`)

- Migalha `Início / Coleções`, título `display-l` (“Advento”), 1 linha de descrição.
- **Barra de filtros** entre duas hairlines: Categoria (`Todos`, `Oversized`, `Regular`, `Quadros`; ativo = sólido ink), Cor (quadrados retos, ativo com contorno ink afastado 3px), Tamanho (`P–XGG`), Ordenar (`Destaques`, `Novidades`, `Menor preço`, `Maior preço`, select nativo estilizado).
- Mobile: categorias em linha com rolagem horizontal; abaixo, 2 botões lado a lado: “Cor e tamanho” (abre gaveta de filtros) e “Ordenar”.
- Contador “N itens” e grade 3 colunas de ProductCard (inclui item esgotado).
- Filtros refletem na URL (`?categoria=oversized&cor=preto&tamanho=G&ordem=menor-preco`).

### 4.4 Produto `/produto/[slug]` (`Produto.dc.html`, `ProdutoMobile.dc.html`)

- Migalha `Início / Oversized / Veni Sancte`.
- **Galeria** (esquerda): grade 2×2 de fotos 4:5: frente, costas, detalhe da estampa/tecido, peça vestida (“modelo 1,78 m, veste G”). Quadros: quadro, detalhe, quadro na parede com escala humana. Mobile: carrossel horizontal com snap e indicador de 4 traços.
- **Coluna de compra** (máx. 480px):
  - Eyebrow da categoria, nome em `h1`, preço 22px `R$ 139,90`, sublinha `R$ 132,90 no Pix (5% OFF) · ou 3x de R$ 46,63 sem juros`.
  - **Cor**: quadrados 44px, ativo com borda ink; o rótulo mostra a cor (“Cor: Off-white”). Trocar a cor troca as fotos.
  - **Tamanho**: botões 56×48 (borda `--stone`, ativo sólido ink) + link **Tabela de medidas** à direita da legenda → abre o modal (4.5). Tamanho sem estoque: desabilitado, tracejado e riscado.
  - **Adicionar à sacola**: largura total, 52px, ícone de sacola. Sem tamanho escolhido: desabilitado com o texto “Escolha um tamanho”. Abaixo: “Produzida depois do pedido, em 3 a 5 dias úteis.”
  - **Frete e prazo**: campo CEP + botão `Calcular` → linha com prazo e valor (`Chega entre 7 e 10 dias úteis · R$ 18,90`) + nota “O prazo já soma produção e transporte. Frete grátis acima de R$ 249,00.”
  - **Acordeões em hairline** (um aberto por vez, o primeiro aberto por padrão): `Tecido e acabamento`, `Sobre a arte`, `Produção, envio e trocas`.
  - Link “Dúvida sobre tamanho? Fale no WhatsApp” (`https://wa.me/55[NUMERO]?text=...` com o nome da peça).
- **Combine com**: 3 ProductCards misturando camiseta e quadro.

### 4.5 Tabela de medidas (modal) (`TabelaMedidas.dc.html`)

- Desktop: modal centralizado de 680px sobre scrim. Mobile: folha que sobe da base (até 92% da altura, rolagem interna).
- Título `h3`, botão fechar (44px, `aria-label="Fechar"`), abas `Oversized` / `Regular`.
- Nota “Medidas da peça, em centímetros, com a camiseta esticada sobre uma superfície plana.”
- Tabela: Tamanho / A · Largura / B · Compr. / C · Manga, com valores reais em cm (**pendente**, ver `data/catalogo.json`).
- Diagrama da camiseta indicando A, B e C.
- Caixa de referência: “Modelo tem 1,78 m e veste G.” + dica por modelagem.
- Link para WhatsApp.
- Acessível: `role="dialog"`, `aria-modal`, foco preso dentro, `Esc` fecha, foco volta ao link que abriu.

### 4.6 Sacola (gaveta lateral) (`Sacola.dc.html`)

- Desktop: gaveta de 440px à direita sobre scrim; mobile: tela cheia. Fundo `--surface`, `--shadow-overlay`.
- Cabeçalho `Sacola (N)` + fechar.
- **Barra de frete grátis**: linha de 2px em `--accent` sobre `--border`, com a porcentagem de `subtotal / 249`; texto `Faltam R$ X para frete grátis` ou `Frete grátis liberado`.
- Itens: miniatura 4:5 (80px), nome, `cor · tamanho`, QuantityStepper (`− 1 +`, mínimo 1), `Remover`, preço da linha.
- **Leve junto**: 1 sugestão (miniatura, nome, formato · preço, botão `+ Adicionar`). Some quando o item já está na sacola.
- Rodapé: `Tem cupom?` (expande campo + `Aplicar`), Subtotal, nota “No Pix, 5% de desconto no próximo passo. Frete calculado no pagamento.” e botão `Ir para o pagamento` → `/checkout`.
- Estado vazio: “Sua sacola está vazia.” + link `Ver peças`.
- A sacola persiste (localStorage ou carrinho no servidor) e abre ao adicionar um item.

### 4.7 Checkout `/checkout` (`Checkout.dc.html`)

- **Header reduzido**: `VENI`, “Ambiente seguro” com cadeado e link `Voltar à sacola`. Sem navbar nem rodapé.
- Desktop: formulário (máx. 680px) à esquerda e **resumo fixo** (`position: sticky`) de 420px à direita em `--surface`. Mobile: resumo recolhível no topo (“Resumo do pedido +” com o total).
- Blocos numerados, separados por hairline:
  1. **Seus dados**: Nome completo; E-mail (“O rastreio chega por aqui.”); CPF (“Para a nota fiscal e o envio.”); WhatsApp (“Só para avisos do pedido.”).
  2. **Entrega**: CEP (preenche o endereço), Rua, Número, Complemento (opcional), Bairro, Cidade/UF; opções de frete como rádios grandes (Padrão `R$ 18,90 · 7 a 10 dias úteis` / Expresso `[valor]`) e a nota “Os prazos já somam produção (3 a 5 dias úteis) e transporte.”
  3. **Pagamento**: duas abas (**Pix**: 5% OFF, aprovação na hora / **Cartão de crédito**: até 3x sem juros). Cada aba tem um container para o Mercado Pago Bricks (`#paymentBrick_container`, `#cardPaymentBrick_container`).
- Botão `Finalizar pedido · R$ total` (56px) + aceite dos Termos e da Privacidade.
- Resumo: itens com miniatura, Subtotal, Frete, Desconto Pix (em `--success`, só com Pix), Total (24px) e alternativa (“ou R$ 258,70 em até 3x de R$ 86,23 no cartão”), “Primeira troca simples em até 7 dias depois de receber.”
- Validação inline com mensagem do que fazer (“Digite um CEP com 8 números.”), borda 2px `--error`, `aria-invalid`, `aria-describedby`.

### 4.8 Confirmação `/pedido/[codigo]` (`Pedido.dc.html`)

- Navbar sem faixa de anúncio, sacola zerada.
- Eyebrow `Pedido #VN-1042`, título “Pedido recebido.”, status em selo (`Aguardando pagamento via Pix` em accent; outros estados: Pagamento aprovado, Em produção, Enviado, Entregue).
- **Pix pendente**: bloco com QR Code (200px), “Pague R$ X com Pix”, instruções, campo copia-e-cola somente leitura + botão `Copiar código` (vira “Copiado”) e validade do código.
- Nota: “Assim que o Pix for aprovado, sua peça entra em produção (3 a 5 dias úteis). O código de rastreio chega por e-mail quando o pedido for postado.”
- Itens + totais | Entrega (endereço, frete e prazo) + Pagamento + ações `Acompanhar pedido` → `/rastrear` e `Continuar comprando`.
- Atualizar o status do Pix por polling ou webhook e trocar o bloco ao aprovar.

### 4.9 Rastrear `/rastrear` (`Rastrear.dc.html`)

- Título, instrução, formulário com Número do pedido + E-mail ou CPF + `Buscar`.
- Resultado em `--surface`: `Pedido #VN-1042`, previsão de entrega, **linha do tempo** de 4 passos (`Confirmado` → `Em produção` → `Enviado` → `Entregue`): horizontal no desktop, vertical no mobile. Concluído = círculo ink com check; atual = anel accent; pendente = contorno stone. Cada passo com data.
- Código de rastreio + `Copiar` + “Ver na transportadora”.
- Erro de busca: mensagem inline (“Não encontramos esse pedido. Confira o número e o e-mail.”).

### 4.10 Páginas de leitura `/sobre`, `/trocas`, `/privacidade` (`Sobre`, `Trocas`, `Privacidade`)

- Navbar + rodapé; coluna de 640px (`--measure`) centralizada.
- Eyebrow, título serif 72px, lead 19px, hairline, seções com `h2` serif 30px e parágrafos 17px/1.7.
- Sobre: citação em destaque (“Vinde e vede.” — Jo 1, 39). Trocas: passos numerados em lista com hairlines.
- **Os textos de Trocas e Privacidade são ponto de partida e precisam de revisão jurídica.**

---

## 5. Regras de negócio

| Regra | Valor |
| --- | --- |
| Preços | Oversized R$ 139,90 · Regular R$ 99,90 · Quadro A3 R$ 119,90 · Quadro A4 `[preço]` |
| Pix | 5% sobre o **subtotal de produtos** (frete não entra). Arredondar **para baixo** ao centavo (139,90 → 132,90; 119,90 → 113,90; 99,90 → 94,90) |
| Cartão | Até 3x sem juros. Exibição estimada `total / 3` arredondado ao centavo (46,63 · 39,97 · 33,30). O valor oficial é o do Mercado Pago |
| Frete grátis | Subtotal de produtos ≥ R$ 249,00, antes do desconto Pix (**confirmar**) |
| Barra de frete | `min(100%, subtotal / 249)`; texto `Faltam R$ (249 − subtotal)` |
| Prazo exibido | Produção (3–5 dias úteis) + transporte, sempre somados |
| Troca/devolução | 7 dias corridos após o recebimento |
| Formato de moeda | `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`, algarismos tabulares |
| Código do pedido | `VN-` + número sequencial (ex.: VN-1042) |

Pedido de exemplo (para testes): 2 itens, subtotal R$ 239,80, frete R$ 18,90, desconto Pix − R$ 11,99, total Pix R$ 246,71, cartão R$ 258,70 (3x R$ 86,23).

---

## 6. Modelo de dados sugerido

```ts
type Product = {
  slug: string; name: string; category: 'oversized' | 'regular' | 'quadros';
  gsm?: string; format?: string;               // "180g" | "A3 · 29,7 × 42 cm"
  price: number;
  colors: { id: string; label: string; hex: string;
            images: { front: string; back: string; detail?: string; worn?: string } }[];
  sizes: { id: string; inStock: boolean }[];   // P–XGG | A4, A3
  badge?: { text: string; kind: 'solid' | 'accent' | 'muted' };
  artTitle: string; artReference?: string;     // "Veni, Sancte" | "Jo 1, 39"
  copy: { fabric: string; art: string; shipping: string };
  soldOut: boolean;
};
type CartItem = { productSlug: string; colorId: string; sizeId: string; qty: number; unitPrice: number };
type OrderStatus = 'aguardando_pagamento' | 'confirmado' | 'em_producao' | 'enviado' | 'entregue' | 'cancelado';
type Order = { code: string; status: OrderStatus; items: CartItem[]; subtotal: number; shipping: number;
               pixDiscount: number; total: number; paymentMethod: 'pix' | 'card';
               customer: { name: string; email: string; cpf: string; whatsapp?: string };
               address: { cep: string; street: string; number: string; complement?: string; district: string; city: string; uf: string };
               trackingCode?: string; timeline: { status: OrderStatus; at: string }[] };
```

---

## 7. Integrações

- **Mercado Pago Bricks**: Payment Brick (Pix) e Card Payment Brick (cartão, até 3x sem juros), montados nos containers do checkout. Pix: gerar QR Code e copia-e-cola, mostrar na confirmação e ouvir o webhook de aprovação. Conferir a documentação oficial do Mercado Pago para o SDK.
- **CEP**: preenchimento automático do endereço (ex.: ViaCEP).
- **Frete**: cálculo por CEP (transportadora ou agregador a definir) somando os dias de produção ao prazo devolvido.
- **E-mails transacionais**: pedido recebido, pagamento aprovado, pedido enviado (com rastreio).
- **WhatsApp**: links `wa.me` com mensagem pré-preenchida (dúvida de tamanho, pedido).

---

## 8. Conteúdo e voz

- Português do Brasil, direto e calmo. Frases curtas, sem ponto de exclamação, sem emoji.
- Proibido: “eleve sua fé”, “descubra o poder”, “transforme seu ambiente”, “qualidade incomparável”, “feito com amor e propósito”, “peça única que conta uma história”, “aproveite agora” e adjetivos vazios.
- Descrições objetivas: tecido, gramatura, caimento, dimensões, prazo.
- Latim ou citação bíblica: no máximo 1 por bloco, com referência (Jo 1, 39) e tradução discreta.
- Os textos das telas são finais, exceto o que está entre colchetes.

---

## 9. Acessibilidade (obrigatório)

- Elementos reais: `<button>`, `<a href>`, `<input>` com `<label>`, `<fieldset>`/`<legend>` em cor e tamanho, `role="tablist"` nas abas, `aria-expanded` nos acordeões.
- Contraste ≥ 4.5:1 (os pares dos tokens já passam; exceção: `--stone` sobre `--surface-sunken`).
- Foco visível em tudo; modal e gaveta prendem o foco e fecham com `Esc`.
- Ícone sem texto com `aria-label`; SVG decorativo com `aria-hidden="true"`.
- `alt` das fotos de produto descreve cor, modelagem e estampa.

---

## 10. Pendências (entre colchetes nas telas)

- [ ] Medidas reais em cm (oversized e regular).
- [ ] Gramatura da camiseta regular (confirmar 180g da oversized).
- [ ] Preço do quadro A4 e se há opção de moldura.
- [ ] CNPJ/CPF e cidade/UF do rodapé e da privacidade.
- [ ] Número de WhatsApp e e-mail de contato.
- [ ] Frete Expresso: valor e prazo.
- [ ] Validade do código Pix.
- [ ] Política da primeira troca (quem paga o frete).
- [ ] Prazo de resposta a pedidos da LGPD.
- [ ] Confirmar: frete grátis calculado antes do desconto Pix.
- [ ] Fotos: hero, categorias, galeria de cada produto (frente, costas, detalhe, vestida), quadros na parede.
- [ ] Revisão jurídica de Trocas e Privacidade.

---

## 11. Checklist de aceite

- [ ] Todas as telas batem com as referências em 1280px e 390px.
- [ ] Nenhum hex fora de `tokens.css` (exceto cores de produto e o scrim).
- [ ] Hover do ProductCard mostra as costas e os tamanhos rápidos; nada disso no toque.
- [ ] Trocar a cor no produto troca as fotos; tamanho obrigatório antes de adicionar.
- [ ] Barra de frete grátis e totais recalculam ao mudar a quantidade.
- [ ] Pix aplica 5% só nos produtos; total muda ao trocar de aba no checkout.
- [ ] Modal e gaveta: foco preso, `Esc` fecha, scrim fecha.
- [ ] Navegação completa só com teclado; Lighthouse de acessibilidade ≥ 95.
