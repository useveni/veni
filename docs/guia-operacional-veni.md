# Guia Operacional e Referência Permanente — Veni (`useveni.com.br`)

Documento vivo consolidando todas as decisões, regras da YouDraw, jurídico/fiscal, propriedade intelectual, trocas/devoluções, stack técnica e prompts para o Claude Design.

---

## 1. Marca e Ativos (Veni)

- **Nome:** Veni (latim, ligado à oração e contemplação).
- **Domínio principal:** `useveni.com.br` (reserva sugerida: `venioficial.com.br`).
- **Redes sociais:** `@usevenibr` (Instagram + TikTok) — tentar reservar também `@useveni` no Instagram. Evitar `@venistore`.
- **INPI (triagem 08/12/2026):**
  - Livre nas classes **25** (vestuário), **16** (pôsteres/impressos) e **20** (quadros/molduras).
  - **Atenção:** existe registro "VENI" na **classe 35** (varejo/publicidade, proc. 934107360). Depositar primeiro em **25 + 16** (e **20** se usar moldura) como **marca mista (nome + logo)**; avaliar classe 35 com agente de PI.

---

## 2. Prompt 1 — Claude Design (Descoberta de 5 Temas)

```text
Preciso criar a identidade visual e o Design System da **Veni** (useveni.com.br / @usevenibr), um e-commerce brasileiro moderno de streetwear e quadros decorativos com temática católica/cristã minimalista (camisetas oversized, camisetas regulares e quadros/pôsteres autorais).

O nome "Veni" vem do latim ("vem", ligado à oração e contemplação), mas a marca deve ter cara contemporânea, editorial, limpa e respeitosa — fugindo completamente do visual clichê ou datado de "loja religiosa antiga".

Não quero te enviesar com cores ou fontes específicas. Por favor, proponha 5 temas visuais completamente distintos entre si para a Veni.

Para cada um dos 5 temas, apresente:
1. Conceito, personalidade e atmosfera da Veni
2. Paleta de cores (primária, secundária, fundo, superfície, texto, destaque)
3. Tipografia (títulos, corpo, detalhes/badges) + sugestão de wordmark simples para "VENI"
4. Uma página genérica de demonstração apenas para eu visualizar o estilo (navbar com "VENI", hero, grade de 3 cards de produto e um bloco editorial)

Depois que eu escolher 1 tema, vamos consolidar o Design System da Veni antes de eu te passar o briefing completo das telas finais.
```

---

## 3. Trocas, Devoluções e Reembolsos (YouDraw vs CDC)

A YouDraw tem regras bem claras em sua **Política de Reembolso e Trocas** (`youdraw.com.br/politica-reembolso`) e **Termos de Produção** (`youdraw.com.br/termos-de-producao`):

- **Defeito de fabricação, estampa divergente, peça errada, dano no transporte ou extravio:**
  - **Quem paga:** a **YouDraw** refaz e reenvia **sem custo** (ou reembolsa item + frete se não for possível refazer).
  - **Prazo:** comunicar em até **7 dias corridos** após o recebimento com fotos nítidas do produto e da embalagem.
- **Arrependimento do cliente ou erro na escolha de tamanho/cor (após entrar em produção):**
  - **A YouDraw NÃO aceita troca nem devolução** porque a peça é produzida sob demanda.
  - **Na prática, quem absorve o custo é a Veni (você):** pelo CDC (art. 49), em venda online o consumidor tem **7 dias corridos** para se arrepender. Se o cliente errar o tamanho e pedir troca, **você paga uma nova produção + frete** na YouDraw.
  - **Como reduzir isso quase a zero:**
    1. Comprar amostra real, **medir com fita métrica** e exibir tabela de medidas real em cm + altura/peso de referência na página do produto.
    2. Incluir uma **reserva de ~5% no preço** (em uma oversized de R$139,90, ~R$7/peça já cobrem tranquilamente 1 troca a cada ~15 vendas).
    3. Quando houver devolução por tamanho, você pode receber a peça devolvida em casa e usar como **estoque de pronta entrega, brinde/permuta com influenciador ou sorteio**.
- **Cancelamento antes de entrar em produção:** reembolso integral pela YouDraw.
- **Erro de endereço digitado:** se voltar por erro de CEP/número, novo frete fica por conta do lojista/cliente.

---

## 4. Arte com IA e Propriedade Intelectual (Brasil)

- **Posso usar IA para criar as artes das camisetas e quadros?**
  - **Sim, para vender comercialmente**, desde que os **termos da ferramenta de IA** usada autorizem uso comercial (ex.: planos pagos do Midjourney, Adobe Firefly, etc.) e que a arte **não copie** marcas, personagens, estilos de artistas vivos ou rostos reais.
- **Entra como propriedade intelectual (direito autoral)?**
  - **Arte 100% gerada por prompt puro (sem edição humana): NÃO tem proteção autoral clara no Brasil.** A Lei de Direitos Autorais (Lei 9.610/98) exige **autor humano** ("criação do espírito"). Ou seja, outra pessoa poderia copiar uma imagem puramente gerada por IA e seria difícil barrar juridicamente.
  - **Arte híbrida (IA como ferramenta + direção/edição humana forte):** quando você usa IA para gerar elementos/texturas e faz **composição, vetorização, tipografia autoral, acabamento e layout** no Illustrator/Figma/Photoshop, há argumento muito mais forte de autoria humana — e a peça também fica com cara de marca premium, não de "imagem de IA".
  - **Dica para tema católico:** gravuras sacras clássicas (séculos XV–XIX) estão em **domínio público** — combiná-las com tipografia minimalista autoral cria peças lindas, legítimas e com zero risco de copyright.
- **Regras técnicas obrigatórias da YouDraw para evitar defeito sem refação:**
  - **PNG com 300 DPI** no tamanho final de impressão (o editor bloqueia abaixo de 150 DPI em roupas e 100 DPI em quadros; IA ampliada sem nitidez sai borrada e **não gera refação**).
  - **Fundo transparente real** (sem fundo branco/xadrez e sem degradês/fumaças sumindo no transparente, que saem serrilhados no DTF).
  - **Espessura mínima no DTF:** traços >= **1 mm**, letras >= **3 mm** de altura (no DTG: 0,5 mm / 2 mm).

---

## 5. Stack Técnica, Gateway e Segurança

- **Repositório do site:** criar um repo próprio separado (`C:\Users\igord\repos\veni-store`), sem misturar com `app-ideas`.
- **Stack:** Next.js (App Router + TypeScript + Tailwind) na **Vercel** (grátis) + **Neon Postgres** (grátis) + **Drizzle ORM** + **Resend** (e-mails).
- **Gateway escolhido:** **Mercado Pago** (Checkout Bricks / Checkout Pro) — aceita CPF e depois MEI, **Pix a 0,99% caindo na hora**, cartão em 3x sem juros + até 12x, sem mensalidade. *(Stripe BR descartado: Pix por convite e sem parcelamento BR; Pagar.me exige CNPJ; Asaas segura cartão em D+32.)*
- **Fulfillment:** YouDraw Commercial API (`https://api.youdraw.com.br/api/v1`, Plano Grátis R$0/mês).
- **Checklist de segurança obrigatório:**
  - `YOUDRAW_API_KEY` (`yd_live_`), `YOUDRAW_WEBHOOK_SECRET`, `MP_ACCESS_TOKEN` e `DATABASE_URL` somente server-side (nunca `NEXT_PUBLIC_`).
  - Recalcular preço e frete 100% no servidor antes de criar pagamento.
  - Validar assinatura HMAC nos webhooks da YouDraw e do Mercado Pago + reconsultar pagamento na API do MP antes de criar pedido na YouDraw.
  - Usar `Idempotency-Key` determinística em `POST /orders` na YouDraw.
  - Flag `YOUDRAW_DRY_RUN=true` em dev/preview (a YouDraw ainda não tem sandbox `yd_test_`).

---

## 6. Jurídico, Fiscal e Contas

- **CPF vs MEI:** começar no **CPF** é permitido pela YouDraw e pelo Mercado Pago para validar as primeiras vendas. Porém:
  - Lei do E-commerce (Decreto 7.962/2013) exige exibir CPF ou CNPJ no rodapé.
  - A partir de **01/01/2027** (Resolução 190 do CGSN), **MEI emite NF em toda venda**, inclusive para pessoa física (via Nota Fiscal Fácil).
  - **CNAEs MEI:** `4781-4/00` (vestuário) + `4789-0/99` (quadros/outros). Confirmar fluxo de NF na venda à ordem (POD) com contador.
- **Contas a criar:** Registro.br (`useveni.com.br`), Cloudflare (DNS + e-mail `contato@useveni.com.br`), GitHub, Vercel, Neon, Resend, YouDraw (Grátis), Mercado Pago, Instagram (`@usevenibr`), TikTok (`@usevenibr`), Pinterest, WhatsApp Business, GA4 + Meta Pixel.

---

## 7. Amostras, Conteúdo e Tráfego

- **Amostras obrigatórias (~R$150–250):** pedir 2 oversizeds (preta + off-white) + 1 quadro na YouDraw para validar qualidade, medir tabela real em cm e gravar fotos/vídeos reais.
- **Modelos:** não contratar no início. Usar flat-lay com luz natural + vídeos POV vestindo a peça (inclusive de costas, sem precisar mostrar rosto).
- **Tráfego Mês 1–2:** 100% orgânico (3–5 Reels/TikToks por semana + Pinterest para quadros + 3–5 permutas com micro-criadores católicos de 5k–30k seguidores). Ligar Meta Ads (R$20–30/dia) apenas após validar criativos orgânicos e as primeiras 5–10 vendas.
