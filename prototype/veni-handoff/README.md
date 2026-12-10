# Veni — pacote de handoff

Tudo o que o Cursor precisa para construir o e-commerce da Veni a partir do design aprovado (direção **Claustro**).

```
veni-handoff/
├── README.md               este arquivo
├── HANDOFF.md              especificação completa: rotas, telas, comportamento, regras, integrações, pendências
├── .cursor/rules/veni.mdc  regras que o Cursor aplica sempre (tokens, voz, acessibilidade)
├── design-system/
│   ├── README.md           guia da marca
│   ├── tokens.json         tokens (fonte)
│   ├── tokens.css          variáveis CSS geradas + classes de texto .t-*
│   ├── components.css      componentes base em CSS (prefixo vn-)
│   ├── components/*.md     diretrizes de cada componente
│   └── examples/*.html     exemplo vivo de cada componente (abra no navegador)
├── screens/
│   ├── README.md           como ler as telas, mapa arquivo → rota, hex → token
│   └── source/*.dc.html    telas finais desktop e mobile
└── data/catalogo.json      produtos de exemplo e constantes de negócio
```

## Como usar no Cursor

1. Copie esta pasta para a raiz do repositório. A pasta `.cursor/` precisa ficar na raiz para as regras valerem.
2. Abra `design-system/examples/*.html` no navegador para ver os componentes.
3. Comece por um prompt como:

> Leia `HANDOFF.md`, `design-system/README.md` e `screens/README.md`. Monte a base do projeto com Next.js (App Router) e TypeScript, importe `design-system/tokens.css` e `components.css` globalmente e crie os componentes de layout (AnnouncementBar, Navbar desktop/mobile, Footer) seguindo `screens/source/Navbar.dc.html` e `Footer.dc.html`. Use só variáveis de tokens.

4. Depois, vá tela por tela, na ordem do `HANDOFF.md` (§4). Para cada uma, aponte o arquivo de referência: “implemente `/produto/[slug]` seguindo `screens/source/Produto.dc.html` e o §4.4 do HANDOFF”.
5. Use `data/catalogo.json` como seed até existir um backend ou CMS.

Antes de publicar, resolva a lista de pendências do `HANDOFF.md` (§10).
