# Field

Campo de texto retangular com borda `ink`, rótulo sempre visível acima e texto de ajuda ou erro abaixo.

## Markup

```html
<div class="vn-field">
  <label class="vn-field__label" for="cep">CEP</label>
  <input class="vn-field__input" id="cep" inputmode="numeric" placeholder="00000-000" aria-describedby="cep-help">
  <span class="vn-field__help" id="cep-help">Para calcular o frete.</span>
</div>
```

Estado de erro: adicione `vn-field--error` no contêiner, `aria-invalid="true"` no input e troque a ajuda pela mensagem, com ícone de alerta.

## Regras

- O rótulo nunca é substituído pelo placeholder. Placeholder só mostra o formato (“00000-000”).
- Altura 52px, fonte de 16px (evita zoom automático no iOS).
- Fundo `surface` sobre `bg`; sobre `surface`, use `bg` como fundo do campo.
- Mensagem de erro diz o que fazer: “Digite um CEP com 8 números.”, não “Campo inválido”.
- Agrupe campos com gap `space-5`; campos curtos (CEP, número) podem ficar lado a lado.
