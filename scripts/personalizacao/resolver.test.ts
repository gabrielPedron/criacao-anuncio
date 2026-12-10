import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { resolver, avisosDeAtualizacao, lerMetodo, listar, desfazer, lerBlocos } from "./resolver.ts";

// Uma instalação de mentira: cada teste escreve só os arquivos que importam para ele.
function instalacao(arquivos: Record<string, string>): string {
  const raiz = mkdtempSync(join(tmpdir(), "personalizacao-"));
  for (const [caminho, md] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(raiz, caminho)), { recursive: true });
    writeFileSync(join(raiz, caminho), md);
  }
  return raiz;
}

const METODO_IMAGENS = [
  "# Imagens — método",
  "Texto antes do primeiro bloco é comentário.",
  "",
  "## capa-sem-texto [invariante]",
  "A capa nunca tem texto, selo, logo nem marca d'água.",
  "",
  "## foto-1-capa",
  "Produto centralizado em fundo quase branco.",
  "```",
  "## isto está dentro de um bloco de código e não abre bloco",
  "```",
  "",
  "## foto-2-qualidade",
  "Close no diferencial.",
  "",
  "## foto-3-duvidas",
  "Responder as dúvidas do dossiê.",
  "",
].join("\n");

const bloco = (r: ReturnType<typeof resolver>, nome: string) => r.blocos.find((b) => b.nome === nome);

test("sem personalização devolve o método, com origem método e sem avisos", () => {
  const raiz = instalacao({ "metodo/imagens.md": METODO_IMAGENS });
  const r = resolver("imagens", { raiz });
  assert.deepEqual(r.blocos.map((b) => b.nome), ["capa-sem-texto", "foto-1-capa", "foto-2-qualidade", "foto-3-duvidas"]);
  assert.ok(r.blocos.every((b) => b.origens.join() === "método"));
  assert.match(bloco(r, "foto-1-capa")!.conteudo, /## isto está dentro de um bloco de código/);
  assert.deepEqual(r.avisos, []);
  assert.deepEqual(r.set, ["foto-1-capa", "foto-2-qualidade", "foto-3-duvidas"]);
});

test("mesmo nome sobrepõe e diz a origem; nome novo acrescenta ao set", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## foto-1-capa\nFundo cinza-claro de estúdio.\n\n## foto-6-na-obra\nProduto aplicado numa parede real.\n",
  });
  const r = resolver("imagens", { raiz });
  assert.equal(bloco(r, "foto-1-capa")!.conteudo, "Fundo cinza-claro de estúdio.");
  assert.deepEqual(bloco(r, "foto-1-capa")!.origens, ["operador"]);
  assert.deepEqual(bloco(r, "foto-6-na-obra")!.origens, ["operador"]);
  assert.deepEqual(r.set, ["foto-1-capa", "foto-2-qualidade", "foto-3-duvidas", "foto-6-na-obra"]);
  assert.match(r.texto, /## foto-1-capa\n_origem: operador_\n\nFundo cinza-claro/);
});

test("só foto- seguido de número entra no set; foto-base é regra, não foto", () => {
  const raiz = instalacao({ "metodo/imagens.md": "## foto-base\nComo escolher.\n\n## foto-1-capa\nCapa.\n\n## foto-10-extra\nX.\n" });
  assert.deepEqual(resolver("imagens", { raiz }).set, ["foto-1-capa", "foto-10-extra"]);
});

test("[acrescentar] junta ao texto do método e mostra as duas origens", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## foto-3-duvidas [acrescentar]\nSempre mostrar a medida com cotas.\n",
  });
  const b = bloco(resolver("imagens", { raiz }), "foto-3-duvidas")!;
  assert.equal(b.conteudo, "Responder as dúvidas do dossiê.\n\nSempre mostrar a medida com cotas.");
  assert.deepEqual(b.origens, ["método", "operador"]);
});

test("produto vence nicho, que vence operador; o nicho sai da entrada.md do produto", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## foto-1-capa\nDo operador.\n\n## foto-2-qualidade\nDo operador.\n\n## foto-3-duvidas\nDo operador.\n",
    "personalizacao/nichos/tintas/imagens.md": "## foto-1-capa\nDo nicho.\n\n## foto-2-qualidade\nDo nicho.\n",
    "produtos/manta/entrada.md": "# Ficha de entrada — Manta\n- **Nicho:** nichos/tintas.md\n",
    "produtos/manta/personalizacao/imagens.md": "## foto-1-capa\nDo produto.\n",
  });
  const r = resolver("imagens", { raiz, produto: "produtos/manta" });
  assert.equal(bloco(r, "foto-1-capa")!.conteudo, "Do produto.");
  assert.deepEqual(bloco(r, "foto-1-capa")!.origens, ["produto manta"]);
  assert.equal(bloco(r, "foto-2-qualidade")!.conteudo, "Do nicho.");
  assert.deepEqual(bloco(r, "foto-2-qualidade")!.origens, ["nicho tintas"]);
  assert.equal(bloco(r, "foto-3-duvidas")!.conteudo, "Do operador.");
  // O nicho passado à mão vence o da entrada.md; "nenhum" desliga a camada do nicho.
  assert.equal(bloco(resolver("imagens", { raiz, nicho: "nenhum" }), "foto-2-qualidade")!.conteudo, "Do operador.");
});

test("[remover] tira o bloco do set e registra quem removeu", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## foto-2-qualidade [remover]\n",
  });
  const r = resolver("imagens", { raiz });
  assert.equal(bloco(r, "foto-2-qualidade"), undefined);
  assert.deepEqual(r.set, ["foto-1-capa", "foto-3-duvidas"]);
  assert.deepEqual(r.removidos, [{ nome: "foto-2-qualidade", por: "operador" }]);
});

test("apagar o arquivo ou deixar o bloco vazio não remove nada do método", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## foto-2-qualidade\n\n",
  });
  const r = resolver("imagens", { raiz });
  assert.equal(bloco(r, "foto-2-qualidade")!.conteudo, "Close no diferencial.");
  assert.match(r.avisos.join("\n"), /foto-2-qualidade.*vazio.*\[remover\]/);
});

test("invariante: remover é recusado e sobrepor vira acréscimo, os dois com aviso", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## capa-sem-texto [remover]\n",
    "personalizacao/nichos/tintas/imagens.md": "## capa-sem-texto\nPode ter o logo da loja.\n",
  });
  const r = resolver("imagens", { raiz, nicho: "tintas" });
  const b = bloco(r, "capa-sem-texto")!;
  assert.ok(b.invariante);
  assert.match(b.conteudo, /^A capa nunca tem texto/);
  assert.match(b.conteudo, /Pode ter o logo da loja\.$/);
  assert.deepEqual(r.removidos, []);
  assert.match(r.avisos.join("\n"), /capa-sem-texto.*invariante.*não se remove/);
  assert.match(r.avisos.join("\n"), /capa-sem-texto.*invariante.*acrescentad/);
});

test("ordem-das-fotos reordena o set; foto não citada vai para o fim com aviso", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## ordem-das-fotos\n- foto-3-duvidas\n1. foto-1-capa\nfoto-9-inexistente\n",
  });
  const r = resolver("imagens", { raiz });
  assert.deepEqual(r.set, ["foto-3-duvidas", "foto-1-capa", "foto-2-qualidade"]);
  assert.equal(bloco(r, "ordem-das-fotos"), undefined);
  assert.match(r.avisos.join("\n"), /foto-2-qualidade.*não está em ordem-das-fotos/);
  assert.match(r.avisos.join("\n"), /foto-9-inexistente/);
});

test("modo desconhecido e [invariante] fora do método são avisados, não aplicados", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## foto-1-capa [remove]\n\n## foto-7-nova [invariante]\nTexto.\n\n## foto-8-fantasma [remover]\n",
  });
  const r = resolver("imagens", { raiz });
  assert.ok(bloco(r, "foto-1-capa"));
  assert.equal(bloco(r, "foto-7-nova")!.invariante, false);
  const avisos = r.avisos.join("\n");
  assert.match(avisos, /\[remove\].*não reconhecido/);
  assert.match(avisos, /\[invariante\] só vale no método/);
  assert.match(avisos, /foto-8-fantasma.*não existe/);
});

test("perfil de plataforma: o contexto escolhe o arquivo e plataforma sem perfil é erro claro", () => {
  const raiz = instalacao({
    "metodo/plataformas/mercado-livre.md": "## titulo-limite [invariante]\n60 caracteres.\n",
    "personalizacao/plataformas/mercado-livre.md": "## tom [acrescentar]\nDireto.\n",
  });
  const r = resolver("plataforma", { raiz });
  assert.equal(r.arquivo, "plataformas/mercado-livre.md");
  assert.deepEqual(r.blocos.map((b) => b.nome), ["titulo-limite", "tom"]);
  assert.throws(() => resolver("plataforma", { raiz, plataforma: "shopee" }), /plataformas\/shopee\.md/);
  assert.throws(() => resolver("fotos", { raiz }), /metodo\/fotos\.md/);
});

test("mudança do método numa parte sobreposta gera aviso no atualizar; parte não tocada, não", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## foto-1-capa\nMinha capa.\n",
    "produtos/manta/personalizacao/imagens.md": "## foto-3-duvidas [remover]\n",
  });
  const antes = lerMetodo(raiz);
  const depois = {
    "imagens.md": METODO_IMAGENS
      .replace("Produto centralizado em fundo quase branco.", "Produto centralizado, fundo branco puro.")
      .replace("Close no diferencial.", "Close no diferencial, luz lateral.")
      .replace("## foto-3-duvidas\nResponder as dúvidas do dossiê.\n", ""),
  };
  const avisos = avisosDeAtualizacao(raiz, antes, depois);
  assert.equal(avisos.length, 2);
  assert.match(avisos[0], /foto-1-capa.*mudou.*personalizacao\/imagens\.md/);
  assert.match(avisos[1], /foto-3-duvidas.*saiu do método.*produtos\/manta\/personalizacao\/imagens\.md/);
  assert.deepEqual(avisosDeAtualizacao(raiz, antes, antes), []);
});

test("listar mostra o que está personalizado em cada camada e o que está no padrão", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "## foto-1-capa\nMinha.\n\n## foto-2-qualidade [remover]\n\n## foto-6-nova\nNova.\n",
    "personalizacao/EXEMPLO.md": "## nada\nmodelo não conta\n",
    "personalizacao/nichos/tintas/imagens.md": "## foto-3-duvidas [acrescentar]\nMedida.\n",
  });
  const l = listar(raiz);
  const imagens = l.find((a) => a.arquivo === "imagens.md")!;
  assert.deepEqual(imagens.personalizados, [
    { camada: "operador", caminho: "personalizacao/imagens.md", nome: "foto-1-capa", modo: "sobrepor" },
    { camada: "operador", caminho: "personalizacao/imagens.md", nome: "foto-2-qualidade", modo: "remover" },
    { camada: "operador", caminho: "personalizacao/imagens.md", nome: "foto-6-nova", modo: "novo" },
    { camada: "nicho tintas", caminho: "personalizacao/nichos/tintas/imagens.md", nome: "foto-3-duvidas", modo: "acrescentar" },
  ]);
  assert.deepEqual(imagens.noPadrao, ["capa-sem-texto"]);
});

test("desfazer tira o bloco da camada, guarda em desfeitos.md e o resolvedor volta ao método", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/imagens.md": "Comentário do operador.\n\n## foto-1-capa\nMinha capa.\n\n## foto-2-qualidade [remover]\n",
  });
  const r = desfazer(raiz, "imagens", { bloco: "foto-1-capa" });
  assert.deepEqual(r.desfeitos, ["foto-1-capa"]);
  assert.equal(bloco(resolver("imagens", { raiz }), "foto-1-capa")!.conteudo, "Produto centralizado em fundo quase branco.\n```\n## isto está dentro de um bloco de código e não abre bloco\n```");
  const resto = readFileSync(join(raiz, "personalizacao/imagens.md"), "utf8");
  assert.match(resto, /Comentário do operador/);
  assert.match(resto, /## foto-2-qualidade \[remover\]/);
  assert.doesNotMatch(resto, /Minha capa/);
  assert.match(readFileSync(join(raiz, "personalizacao/desfeitos.md"), "utf8"), /## foto-1-capa\nMinha capa\./);
  assert.throws(() => desfazer(raiz, "imagens", { bloco: "foto-9" }), /foto-9.*não está personalizado/);
});

test("desfazer sem bloco desfaz o arquivo inteiro daquela camada", () => {
  const raiz = instalacao({
    "metodo/imagens.md": METODO_IMAGENS,
    "personalizacao/nichos/tintas/imagens.md": "## foto-1-capa\nA.\n\n## foto-2-qualidade [remover]\n",
  });
  const r = desfazer(raiz, "imagens", { nicho: "tintas" });
  assert.deepEqual(r.desfeitos, ["foto-1-capa", "foto-2-qualidade"]);
  assert.equal(existsSync(join(raiz, "personalizacao/nichos/tintas/imagens.md")), false);
  assert.ok(existsSync(join(raiz, "personalizacao/nichos/tintas/desfeitos.md")));
});

test("lerBlocos devolve nome, modo e conteúdo, ignorando o texto antes do primeiro ##", () => {
  assert.deepEqual(lerBlocos("intro\n## a [acrescentar]\nx\n\n## B\ny\n"), [
    { nome: "a", modo: "acrescentar", conteudo: "x", inicio: 1, fim: 4 },
    { nome: "b", modo: "sobrepor", conteudo: "y", inicio: 4, fim: 7 },
  ]);
});
