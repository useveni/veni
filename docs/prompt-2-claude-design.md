# Prompt 2 — Claude Design (Telas Finais da Veni)

Copie e cole o bloco abaixo no Claude Design (na mesma conversa/projeto onde o Design System **Claustro** da Veni já foi consolidado).

```text
Agora vamos desenhar todas as telas finais do e-commerce da **Veni** (useveni.com.br) usando estritamente o Design System **Claustro** que já consolidamos (tema Claustro claro `#EEEAE2`, tema Noite invertido `#161513`, `ink` `#1C1B19`, `stone` `#6E685E`, `accent` `#7A2A22`, `surface` `#F8F6F1`, `surface-sunken` `#E2DDD3`, fontes Instrument Serif + Inter, cantos retos `radius-none`, divisões em `hairline` 1px, prefixo `.vn-`, sem sombras nos cards, sem emoji, sem pontos de exclamação, sem texto `stone` sobre `surface-sunken`).

## Regras de texto e anti-slop (obrigatório)
- Escreva em português natural do Brasil, direto e humano — como uma pequena marca autoral de roupa bem feita falaria.
- Proibido clichê de IA ou de marketing exagerado: NÃO use frases como "eleve sua fé", "descubra o poder", "transforme seu ambiente", "qualidade incomparável", "feito com amor e propósito", "peça única que conta uma história", "aproveite agora", nem adjetivos vazios em excesso.
- Títulos curtos, concretos e calmos. Descrições objetivas (falar de tecido, gramatura, caimento, dimensões reais do quadro, prazo de produção).
- Citações bíblicas ou latim: no máximo 1 por bloco, com referência exata (ex.: Jo 1, 39) e tradução discreta quando necessário.
- Preços reais de referência da loja: Oversized R$ 139,90 | Regular R$ 99,90 | Quadro A3 R$ 119,90 | Frete grátis acima de R$ 249,00 | 5% OFF no Pix | Até 3x sem juros no cartão.

## Telas e fluxos obrigatórios (Desktop 1280px + Mobile 390px)

### 1. Home (`/`)
- **AnnouncementBar (tema Noite):** uma frase curta e calma (`Frete grátis acima de R$ 249,00 · 5% no Pix`).
- **Navbar (76px, hairline inferior):** wordmark `VENI` à esquerda; links `Oversized`, `Camisetas`, `Quadros`, `Sobre`; à direita: busca (ícone), `Rastrear` e `Sacola (2)`.
- **Hero (2 colunas alinhadas pela base, padding `space-10`):**
  - Esquerda: eyebrow discreto, título em `display-xl` curto (3–5 palavras), 1 frase direta explicando o que vendemos (camisetas pesadas e quadros autorais) e 1 botão primário (`Ver peças`) + 1 link fantasma (`Quadros`).
  - Direita: foto 4:5 editorial limpa (luz natural, sem banner de desconto por cima).
- **Vitrine de destaques (3 colunas desktop / 1 mobile):**
  - Cada `ProductCard` sem borda nem sombra, foto 4:5 em `surface-sunken` com **estado de hover mostrando as costas da camiseta** (a arte principal fica nas costas) + seletor discreto de tamanho rápido (`P M G GG XGG`) ao passar o mouse.
  - Abaixo da foto: nome da peça, tipo (ex.: `Oversized · 180g`), preço `R$ 139,90` e linha discreta `R$ 132,90 no Pix · 3x de R$ 46,63`.
- **Bloco de categorias (2 colunas):** entrada editorial para `Vestuário` (Oversized + Regular) e `Quadros` (Pôsteres e molduras A3/A4) com foto real em ambiente calmo.
- **Manifesto curto (tema Noite):** `EditorialBlock` enxuto explicando o nome *Veni* em 2–3 frases humanas, sem melodrama, com link `Ler mais`.
- **Faixa de transparência (3 colunas em hairline):** informações práticas que tiram medo de comprar online — `Algodão pesado e medidas reais`, `Produzido sob demanda no Brasil (3 a 5 dias úteis)`, `Primeira troca simples em até 7 dias`.
- **Rodapé (tema Noite):** wordmark, navegação limpa (Loja, Atendimento, Políticas, Rastrear pedido), link de WhatsApp para dúvidas de tamanho, espaço de identificação legal (CNPJ/CPF + cidade) e assinatura discreta.

### 2. Listagem / Coleção (`/colecao/[slug]`)
- Abertura de coleção com título em `display-l` e 1 linha objetiva.
- Barra de filtros horizontal separada por `hairline`: Categoria (`Todos`, `Oversized`, `Regular`, `Quadros`), Cor (swatches retos), Tamanho (`P–XGG`) e Ordenação (`Destaques`, `Novidades`, `Menor preço`, `Maior preço`).
- Grade 3 colunas com os mesmos `ProductCard`s (incluindo variação de item esgotado com badge discreto `ESGOTADO`).

### 3. Página de Produto (`/produto/[slug]`)
- Layout 2 colunas: galeria 4:5 à esquerda (frente, costas, detalhe da estampa/tecido, peça vestida ou quadro na parede com escala humana) e coluna de compra à direita.
- Coluna de compra:
  - Eyebrow da categoria, nome em `h1`, preço `R$ 139,90`, sublinha clara `R$ 132,90 no Pix (5% OFF) · ou 3x de R$ 46,63 sem juros`.
  - Seletor de cor (quadrados retos com borda `ink` no ativo).
  - `SizeSelector` (`P`, `M`, `G`, `GG`, `XGG`) com link ao lado **`Tabela de medidas`** que abre um **Modal** com tabela real em cm (largura, comprimento, manga) + referência prática (ex.: "Modelo tem 1,78m e veste G").
  - Botão primário largura total `Adicionar à sacola` (altura 52px).
  - **Calculadora de frete por CEP** (`Field` + botão `Calcular`) retornando valor e prazo total já somando produção + transporte (ex.: `R$ 18,90 · chega entre 7 e 10 dias úteis`).
  - **Acordeões em hairline:**
    1. `Tecido e acabamento` (100% algodão, gramatura, estampa DTF, cuidados de lavagem).
    2. `Sobre a arte` (2–3 linhas sóbrias sobre a referência bíblica/litúrgica ou gravura da peça).
    3. `Produção, envio e trocas` (feito sob demanda, rastreio por e-mail, 7 dias para troca/devolução).
  - Link discreto: `Dúvida sobre tamanho? Fale no WhatsApp`.
- Abaixo da dobra: seção `Combine com` (3 itens sugeridos, misturando camiseta + quadro).

### 4. Sacola (Drawer lateral sobre `surface` + `shadow-overlay`)
- Cabeçalho `Sacola (2)` + botão fechar.
- **Barra de progresso de Frete Grátis** minimalista (linha 2px em `accent` sobre `border`, texto calmo: `Faltam R$ 109,10 para frete grátis` ou `Frete grátis liberado`).
- Lista de itens com miniatura 4:5, nome, cor/tamanho, `QuantityStepper` (`- 1 +`), botão `Remover` e preço.
- Bloco discreto `Leve junto` com 1 sugestão (ex.: Pôster A4 ou outra peça) com botão `+ Adicionar`.
- Campo de cupom expansível (`Tem cupom?`), resumo (Subtotal + aviso do desconto de 5% no Pix no próximo passo) e botão primário `Ir para o pagamento`.

### 5. Checkout (`/checkout`)
- Header reduzido (apenas `VENI` + `Ambiente seguro` discreto + link `Voltar à sacola`).
- Layout 2 colunas: formulário à esquerda, resumo do pedido fixo à direita.
- Blocos sequenciais limpos em `hairline`:
  1. `Seus dados` (nome completo, e-mail para rastreio, CPF para envio/nota, WhatsApp).
  2. `Entrega` (CEP com preenchimento automático, rua, número, complemento, bairro, cidade/UF + opção de frete calculado com prazo).
  3. `Pagamento` (duas abas limpas: **Pix — 5% OFF, aprovação na hora** e **Cartão de crédito — até 3x sem juros**, deixando espaço estruturado para o embed do **Mercado Pago Bricks**).
- Botão primário `Finalizar pedido`.

### 6. Confirmação (`/pedido/[codigo]`) e Rastreamento (`/rastrear`)
- **Confirmação:** código do pedido (`#VN-1042`), status claro, QR Code + código copia-e-cola se for Pix pendente, resumo dos itens e endereço, aviso de que o rastreio chega por e-mail.
- **Rastrear (`/rastrear`):** busca por número do pedido + e-mail/CPF, exibindo timeline horizontal/vertical limpa em 4 passos (`Confirmado` → `Em produção` → `Enviado` → `Entregue`) + código de rastreio com botão `Copiar`.

### 7. Páginas de leitura (`/sobre`, `/trocas`, `/privacidade`)
- Container estreito `measure` (640px), boa respiração vertical, hierarquia Instrument Serif + Inter, sem enfeite.

Por favor, priorize clareza na compra, hierarquia impecável e fidelidade total aos tokens do Design System Claustro. Ao finalizar, deixe a estrutura pronta para exportação limpa em HTML/CSS/componentes.
```
