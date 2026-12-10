import { test } from "node:test";
import assert from "node:assert/strict";
import { pendentesDaEntrada, categoriasDaEntrada, nichoDaEntrada } from "./entrada.ts";

test("pendências da entrada: lista sob cabeçalho, riscado resolvido, instrução do modelo ignorada", () => {
  const md = [
    "Campo vazio fica `PENDENTE`, nunca estimado.",
    "| Preço | PENDENTE |",
    "| Estoque | 10 |",
    "**Ainda PENDENTE:**",
    "- peso bruto",
    "- ~~GTIN~~",
    "texto solto",
  ].join("\n");
  assert.deepEqual(pendentesDaEntrada(md), ["Preço | PENDENTE |", "peso bruto"]);
});

test("categoria ausente diz o que falta e onde preencher", () => {
  assert.throws(() => categoriasDaEntrada("- **Categoria:** tintas"), /ID MLB \(ex\.: MLB123456\) no campo \*\*Categoria\*\*/);
  assert.deepEqual(categoriasDaEntrada("- **Categoria:** mlb123456"), ["MLB123456"]);
});

test("nicho da entrada: caminho do arquivo vira o nome; nenhum e modelo não contam", () => {
  assert.equal(nichoDaEntrada("- **Nicho:** nichos/tintas.md"), "tintas");
  assert.equal(nichoDaEntrada("- **Nicho:** Automotivo"), "automotivo");
  assert.equal(nichoDaEntrada("- **Nicho:** nenhum"), undefined);
  assert.equal(nichoDaEntrada("- **Nicho:** [nichos/<nicho>.md, ou \"nenhum\"]"), undefined);
  assert.equal(nichoDaEntrada("sem o campo"), undefined);
});
