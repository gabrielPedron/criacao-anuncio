import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// O Hermes (e o Codex) leem o AGENTS.md; o Claude Code lê o CLAUDE.md. As regras do projeto
// precisam ser as mesmas nos dois. Quem mudar um, copie para o outro.
const raiz = fileURLToPath(new URL("../../", import.meta.url));
const ler = (nome: string) => readFileSync(raiz + nome, "utf8").replace(/\r\n/g, "\n");

test("AGENTS.md é igual ao CLAUDE.md (fora CRLF/LF)", () => {
  const agents = ler("AGENTS.md");
  const claude = ler("CLAUDE.md");
  if (agents === claude) return;
  const a = agents.split("\n");
  const c = claude.split("\n");
  let linha = 0;
  while (a[linha] === c[linha]) linha++; // para na primeira diferença (ou onde um acaba antes)
  assert.fail(
    `AGENTS.md e CLAUDE.md divergem a partir da linha ${linha + 1}:\n` +
      `  AGENTS.md: ${JSON.stringify(a[linha])}\n` +
      `  CLAUDE.md: ${JSON.stringify(c[linha])}\n` +
      "Copie um sobre o outro (Copy-Item CLAUDE.md AGENTS.md) depois de decidir qual está certo.",
  );
});
