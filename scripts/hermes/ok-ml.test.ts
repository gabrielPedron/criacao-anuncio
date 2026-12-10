import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Roda o hook do jeito que o Hermes roda: `node ok-ml.mjs`, pedido em JSON na entrada padrão.
const HOOK = fileURLToPath(new URL("./ok-ml.mjs", import.meta.url));

function rodar(entrada: string): { saida: string; codigo: number | null } {
  const r = spawnSync(process.execPath, [HOOK], { input: entrada, encoding: "utf8", timeout: 10_000 });
  assert.equal(r.stderr, "", `o hook escreveu erro: ${r.stderr}`);
  return { saida: r.stdout, codigo: r.status };
}

// Mesmo formato que o Hermes manda (agent/shell_hooks.py): hook_event_name, tool_name, tool_input...
function pedido(tool_name: string, tool_input: unknown): string {
  return JSON.stringify({
    hook_event_name: "pre_tool_call",
    tool_name,
    tool_input,
    session_id: "sessao-teste",
    cwd: "C:\\Users\\aluno\\Documents\\criacao-anuncio",
    profile: "anuncios",
    extra: {},
  });
}

function pedeOk(entrada: string) {
  const { saida, codigo } = rodar(entrada);
  assert.equal(codigo, 0);
  assert.notEqual(saida, "", "deveria mostrar o cartão de aprovação, mas deixou passar");
  const resposta = JSON.parse(saida);
  assert.equal(resposta.action, "approve");
  assert.match(resposta.rule_key, /^ml-escrita-[0-9a-f-]{36}$/);
  return resposta;
}

function passaSemPerguntar(entrada: string) {
  const { saida, codigo } = rodar(entrada);
  assert.equal(codigo, 0);
  assert.equal(saida, "", `deveria passar sem perguntar, mas respondeu: ${saida}`);
}

test("npm run ml:publicar pede OK", () => {
  const r = pedeOk(pedido("terminal", { command: "npm run ml:publicar -- produtos/x --confirmo" }));
  assert.match(r.message, /ml:publicar/);
});

test("node scripts\\ml\\editar.ts (barra invertida do Windows) pede OK", () => {
  pedeOk(pedido("terminal", { command: "node scripts\\ml\\editar.ts MLB123 --confirmo" }));
});

test("código rodado com confirmadoPeloHumano pede OK", () => {
  pedeOk(pedido("execute_code", {
    code: "import { put } from './scripts/ml/api.js';\nawait put('/items/MLB1', {}, { confirmadoPeloHumano: true });",
  }));
});

test("ml:recriar e ml:sugerir-catalogo num processo em segundo plano pedem OK", () => {
  pedeOk(pedido("process_manage", { action: "start", command: "npm run ml:recriar -- MLB1" }));
  pedeOk(pedido("terminal", { command: "npm run ml:sugerir-catalogo -- MLB1" }));
});

test("entrada que não é JSON pede OK (não deixa passar sem olhar)", () => {
  const r = pedeOk("isto não é json {");
  assert.match(r.message, /Não consegui ler/);
});

test("entrada vazia ou sem tool_input pede OK", () => {
  pedeOk("");
  pedeOk(pedido("terminal", null));
});

test("cada pedido ganha uma chave nova, para 'aprovar sempre' não valer na próxima", () => {
  const entrada = pedido("terminal", { command: "npm run ml:publicar" });
  assert.notEqual(pedeOk(entrada).rule_key, pedeOk(entrada).rule_key);
});

test("leitura passa sem perguntar: ml:conferir, ml:posicao, npm run verificar", () => {
  passaSemPerguntar(pedido("terminal", { command: "npm run ml:conferir -- MLB123" }));
  passaSemPerguntar(pedido("terminal", { command: "npm run ml:posicao -- MLB123 \"verniz antiderrapante\"" }));
  passaSemPerguntar(pedido("terminal", { command: "npm run verificar" }));
});

test("comando comum passa sem perguntar", () => {
  passaSemPerguntar(pedido("terminal", { command: "echo comando-normal" }));
});
