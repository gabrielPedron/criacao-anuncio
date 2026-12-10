// Testa scripts/verificar.ts pelo que o operador vê: roda o script numa cópia do projeto em pasta
// temporária (o RAIZ vem do caminho do script) e confere a saída e o código de saída.
// Nenhum caso chama a rede: sem .tokens.json e sem chave da OpenAI, o verificar não sai da máquina.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const RAIZ = resolve(import.meta.dirname, "../..");
const OPERACAO_SEM_API = "# Operação\n\n## Quem opera\n\n- **Modo:** sem API\n- **Negócio:** Loja Teste, tintas\n";
const OPERACAO_COM_API = "# Operação\n\n## Quem opera\n\n- **Modo:** com API\n- **Negócio:** Loja Teste, tintas\n";

function projeto(arquivos: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "verificar-"));
  cpSync(join(RAIZ, "scripts"), join(dir, "scripts"), { recursive: true });
  cpSync(join(RAIZ, "package.json"), join(dir, "package.json"));
  for (const [nome, conteudo] of Object.entries(arquivos)) writeFileSync(join(dir, nome), conteudo);
  return dir;
}

function verificar(arquivos: Record<string, string>, ...args: string[]) {
  const dir = projeto(arquivos);
  try {
    const r = spawnSync(process.execPath, ["scripts/verificar.ts", ...args], { cwd: dir, encoding: "utf8", timeout: 30_000 });
    return { codigo: r.status, saida: r.stdout + r.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("--sem-api: sem .env, token e chave da OpenAI, passa e não cita as chaves", () => {
  const { codigo, saida } = verificar({ "OPERACAO.md": OPERACAO_SEM_API }, "--sem-api");
  assert.equal(codigo, 0, saida);
  assert.match(saida, /modo sem API/);
  assert.match(saida, /✓ Node \d+/);
  assert.match(saida, /não são exigidos/);
  assert.match(saida, /✓ OPERACAO\.md preenchido/);
  assert.doesNotMatch(saida, /✗/);
  assert.doesNotMatch(saida, /ML_CLIENT_ID|OPENAI_API_KEY|ml:autorizar/);
});

test("--sem-api: .env pela metade não é lido nem cobrado", () => {
  const env = "ML_CLIENT_ID=\nML_CLIENT_SECRET=\nOPENAI_API_KEY=\n";
  const { codigo, saida } = verificar({ ".env": env, "OPERACAO.md": OPERACAO_SEM_API }, "--sem-api");
  assert.equal(codigo, 0, saida);
  assert.doesNotMatch(saida, /está vazio no \.env/);
});

test("--sem-api: segue cobrando o OPERACAO.md", () => {
  const { codigo, saida } = verificar({}, "--sem-api");
  assert.equal(codigo, 1, saida);
  assert.match(saida, /✗ OPERACAO\.md não existe/);
});

test("--sem-api: avisa quando o OPERACAO.md não diz Modo: sem API (o agente seguiria o pipeline com API)", () => {
  const { codigo, saida } = verificar({ "OPERACAO.md": OPERACAO_COM_API }, "--sem-api");
  assert.equal(codigo, 0, saida);
  assert.match(saida, /! .*Modo:.*sem API/);
});

test("--sem-api: a linha do modelo, ainda com as duas opções, não conta como sem API", () => {
  const modelo = "- **Modo:** [com API / sem API — `sem API` segue manual/03-MODO-SEM-API.md]\n- **Negócio:** Loja\n";
  const { saida } = verificar({ "OPERACAO.md": modelo }, "--sem-api");
  assert.match(saida, /! .*Modo:.*sem API/);
});

test("sem a opção: continua cobrando .env e token, e aponta o modo sem API para quem ainda não tem chave", () => {
  const { codigo, saida } = verificar({ "OPERACAO.md": OPERACAO_COM_API });
  assert.equal(codigo, 1, saida);
  assert.match(saida, /✗ \.env não existe/);
  assert.match(saida, /✗ Mercado Livre ainda não autorizado/);
  assert.match(saida, /verificar -- --sem-api/);
});
