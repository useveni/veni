# SizeSelector

Grupo de botões de rádio quadrados para escolher o tamanho da camiseta; o escolhido fica sólido em `ink`.

## Markup

```html
<fieldset class="vn-sizes">
  <legend class="vn-sizes__legend"><span>Tamanho</span><a href="#guia">Guia de medidas</a></legend>
  <div class="vn-sizes__options">
    <label class="vn-size"><input type="radio" name="tam" value="P"><span>P</span></label>
    <label class="vn-size"><input type="radio" name="tam" value="M" checked><span>M</span></label>
    <label class="vn-size"><input type="radio" name="tam" value="GG" disabled><span>GG</span></label>
  </div>
</fieldset>
```

## Regras

- Sempre `<fieldset>` + `<legend>` e inputs `radio` reais: funciona com teclado e leitor de tela.
- Tamanho esgotado: `disabled` (borda tracejada, riscado). Mantenha-o visível para o cliente entender a grade.
- O link “Guia de medidas” fica na mesma linha da legenda, alinhado à direita.
- Sem tamanho escolhido, o botão “Adicionar à sacola” mostra “Escolha um tamanho” desabilitado.
- Quadros usam o mesmo componente para formato (A4, A3, 50×70).
