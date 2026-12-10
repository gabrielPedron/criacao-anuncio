// Resolvedor de personalização: a única costura entre o método (metodo/, versionado) e a
// personalização de quem opera (personalizacao/ e produtos/<slug>/personalizacao/, fora do git).
//
// Recebe o artefato (imagens, texto, plataforma) e o contexto (produto, nicho, plataforma) e
// devolve o conteúdo efetivo, a origem de cada bloco e os avisos. Precedência fixa:
// produto > nicho > operador > método. Formato e regras em docs/21-personalizacao.md.
//
// Só lê e escreve arquivo local. Não chama API nenhuma.
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, appendFileSync, rmSync } from "node:fs";
import { join, relative, isAbsolute, basename } from "node:path";
import { nichoDaEntrada } from "../ml/entrada.ts";

export type Modo = "sobrepor" | "acrescentar" | "remover" | "invariante";
export type BlocoLido = { nome: string; modo: Modo | "desconhecido"; conteudo: string; inicio: number; fim: number; marca?: string };
export type Bloco = { nome: string; conteudo: string; origens: string[]; invariante: boolean };
export type Contexto = { raiz: string; produto?: string; nicho?: string; plataforma?: string };
export type Resultado = {
  artefato: string;
  arquivo: string;            // caminho relativo a metodo/ (e a cada pasta de personalização)
  contexto: string[];         // camadas aplicadas, em ordem
  blocos: Bloco[];
  set: string[];              // blocos foto-*, na ordem do set
  removidos: { nome: string; por: string }[];
  avisos: string[];
  texto: string;              // o que o agente lê
};

const ORDEM = "ordem-das-fotos";
const MODOS_MARCADOS = ["acrescentar", "remover", "invariante"];
const ARQUIVOS_DA_PASTA = new Set(["EXEMPLO.md", "desfeitos.md"]);
const ehFoto = (nome: string) => /^foto-\d/.test(nome);   // "foto-base" é regra, não foto do set
const posix = (p: string) => p.replaceAll("\\", "/");

/** Blocos de um markdown: cada `## nome [modo]` até o próximo `##`, fora de bloco de código. */
export function lerBlocos(md: string): BlocoLido[] {
  const linhas = md.replace(/\r\n/g, "\n").split("\n");
  const out: BlocoLido[] = [];
  let atual: BlocoLido | null = null;
  let cerca = false;
  const fecha = (fim: number) => {
    if (!atual) return;
    atual.fim = fim;
    atual.conteudo = linhas.slice(atual.inicio + 1, fim).join("\n").replace(/^(?:[ \t]*\n)+/, "").replace(/\s+$/, "");
    out.push(atual);
  };
  linhas.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) cerca = !cerca;
    if (cerca || !/^## /.test(l)) return;
    fecha(i);
    const m = l.slice(3).trim().match(/^(.*?)\s*(?:\[([^\]]*)\])?$/)!;
    const marca = m[2]?.trim().toLowerCase();
    const modo = !marca ? "sobrepor" : MODOS_MARCADOS.includes(marca) ? (marca as Modo) : "desconhecido";
    atual = { nome: m[1].trim().toLowerCase(), modo, conteudo: "", inicio: i, fim: i };
    if (modo === "desconhecido") atual.marca = m[2]!.trim();
  });
  fecha(linhas.length);
  return out;
}

/** `plataforma` vira o perfil da plataforma do contexto; o resto é o nome do arquivo em metodo/. */
export function arquivoDoArtefato(artefato: string, plataforma = "mercado-livre"): string {
  if (artefato === "plataforma") return `plataformas/${plataforma}.md`;
  return artefato.replace(/\.md$/, "") + ".md";
}

/** Pasta do produto relativa à raiz, aceitando "produtos/x", "x" ou caminho absoluto. */
function pastaDoProduto(raiz: string, produto: string): string {
  if (isAbsolute(produto)) return posix(relative(raiz, produto));
  if (existsSync(join(raiz, produto))) return posix(produto).replace(/\/$/, "");
  return `produtos/${produto}`;
}

type Camada = { rotulo: string; pasta: string };

/** As camadas do contexto, da mais fraca para a mais forte (o método fica de fora). */
export function camadasDoContexto(ctx: Contexto): Camada[] {
  const camadas: Camada[] = [{ rotulo: "operador", pasta: "personalizacao" }];
  const produto = ctx.produto ? pastaDoProduto(ctx.raiz, ctx.produto) : null;
  let nicho = ctx.nicho;
  if (!nicho && produto && existsSync(join(ctx.raiz, produto, "entrada.md"))) {
    nicho = nichoDaEntrada(readFileSync(join(ctx.raiz, produto, "entrada.md"), "utf8"));
  }
  if (nicho && nicho !== "nenhum") camadas.push({ rotulo: `nicho ${nicho}`, pasta: `personalizacao/nichos/${nicho}` });
  if (produto) camadas.push({ rotulo: `produto ${basename(produto)}`, pasta: `${produto}/personalizacao` });
  return camadas;
}

/** Todas as camadas que existem na instalação (para o listar e o aviso do atualizar). */
export function camadasExistentes(raiz: string): Camada[] {
  const camadas: Camada[] = [];
  if (existsSync(join(raiz, "personalizacao"))) camadas.push({ rotulo: "operador", pasta: "personalizacao" });
  const nichos = join(raiz, "personalizacao", "nichos");
  if (existsSync(nichos)) {
    for (const n of readdirSync(nichos).sort()) {
      if (statSync(join(nichos, n)).isDirectory()) camadas.push({ rotulo: `nicho ${n}`, pasta: `personalizacao/nichos/${n}` });
    }
  }
  const produtos = join(raiz, "produtos");
  if (existsSync(produtos)) {
    for (const p of readdirSync(produtos).sort()) {
      if (existsSync(join(produtos, p, "personalizacao"))) camadas.push({ rotulo: `produto ${p}`, pasta: `produtos/${p}/personalizacao` });
    }
  }
  return camadas;
}

const nomesDaOrdem = (conteudo: string) =>
  conteudo.split("\n").map((l) => l.replace(/^\s*(?:[-*]|\d+[.)])\s*/, "").trim().toLowerCase()).filter(Boolean);

export function resolver(artefato: string, ctx: Contexto): Resultado {
  const arquivo = arquivoDoArtefato(artefato, ctx.plataforma);
  const doMetodo = join(ctx.raiz, "metodo", arquivo);
  if (!existsSync(doMetodo)) {
    throw new Error(`O método não tem metodo/${arquivo}. Artefatos: imagens, texto, plataforma (com --plataforma mercado-livre).`);
  }
  const avisos: string[] = [];
  const blocos: Bloco[] = [];
  const removidos: { nome: string; por: string }[] = [];
  let ordem: { nomes: string[]; origem: string } | null = null;

  for (const b of lerBlocos(readFileSync(doMetodo, "utf8"))) {
    if (b.nome === ORDEM) { ordem = { nomes: nomesDaOrdem(b.conteudo), origem: "método" }; continue; }
    blocos.push({ nome: b.nome, conteudo: b.conteudo, origens: ["método"], invariante: b.modo === "invariante" });
  }

  const camadas = camadasDoContexto(ctx);
  for (const camada of camadas) {
    const rel = `${camada.pasta}/${arquivo}`;
    const caminho = join(ctx.raiz, rel);
    if (!existsSync(caminho)) continue;
    for (const b of lerBlocos(readFileSync(caminho, "utf8"))) {
      if (b.modo === "desconhecido") {
        avisos.push(`${rel}: [${b.marca}] em "${b.nome}" não reconhecido (use [acrescentar] ou [remover]); bloco não aplicado.`);
        continue;
      }
      if (b.nome === ORDEM) { ordem = { nomes: nomesDaOrdem(b.conteudo), origem: rel }; continue; }
      const existente = blocos.find((x) => x.nome === b.nome);
      if (b.modo === "remover") {
        if (!existente) avisos.push(`"${b.nome}" não existe no método nem numa camada anterior: nada a remover (${rel}). O método pode ter mudado o nome do bloco.`);
        else if (existente.invariante) avisos.push(`"${b.nome}" é invariante e não se remove; bloco mantido (${rel}).`);
        else { blocos.splice(blocos.indexOf(existente), 1); removidos.push({ nome: b.nome, por: camada.rotulo }); }
        continue;
      }
      let modo = b.modo;
      if (modo === "invariante") {
        avisos.push(`${rel}: [invariante] só vale no método; "${b.nome}" entrou como bloco comum.`);
        modo = "sobrepor";
      }
      if (!b.conteudo) {
        avisos.push(`"${b.nome}" está vazio em ${rel}: nada mudou. Para tirar do método, use ## ${b.nome} [remover].`);
        continue;
      }
      if (!existente) { blocos.push({ nome: b.nome, conteudo: b.conteudo, origens: [camada.rotulo], invariante: false }); continue; }
      if (existente.invariante && modo === "sobrepor") {
        avisos.push(`"${b.nome}" é invariante: o seu texto foi acrescentado, não substituiu (${rel}).`);
        modo = "acrescentar";
      }
      if (modo === "acrescentar") { existente.conteudo += "\n\n" + b.conteudo; existente.origens.push(camada.rotulo); }
      else { existente.conteudo = b.conteudo; existente.origens = [camada.rotulo]; }
    }
  }

  // Set de fotos: blocos foto-*, na ordem do arquivo ou na do ordem-das-fotos. As regras ficam onde estão.
  const fotos = blocos.filter((b) => ehFoto(b.nome)).map((b) => b.nome);
  let set = fotos;
  if (ordem) {
    const citadas = ordem.nomes.filter((n) => fotos.includes(n));
    for (const n of ordem.nomes.filter((n) => !fotos.includes(n))) avisos.push(`${ORDEM} cita "${n}", que não está no set (${ordem.origem}).`);
    const fora = fotos.filter((n) => !citadas.includes(n));
    for (const n of fora) avisos.push(`"${n}" não está em ${ORDEM}: foi para o fim do set.`);
    set = [...citadas, ...fora];
    const fila = set.map((n) => blocos.find((b) => b.nome === n)!);
    blocos.forEach((b, i) => { if (ehFoto(b.nome)) blocos[i] = fila.shift()!; });
  }

  const contexto = camadas.map((c) => c.rotulo);
  return { artefato, arquivo, contexto, blocos, set, removidos, avisos, texto: renderizar(artefato, arquivo, contexto, blocos, set, removidos, avisos) };
}

function renderizar(artefato: string, arquivo: string, contexto: string[], blocos: Bloco[], set: string[], removidos: Resultado["removidos"], avisos: string[]): string {
  const topo = [
    `# ${artefato} — conteúdo efetivo (metodo/${arquivo} + personalização)`,
    `Camadas lidas: método · ${contexto.join(" · ")}`,
  ];
  if (set.length) topo.push(`Set de fotos: ${set.join(", ")}`);
  if (removidos.length) topo.push(`Removido: ${removidos.map((r) => `${r.nome} (por ${r.por})`).join(", ")}`);
  if (avisos.length) topo.push("", "Avisos:", ...avisos.map((a) => `- ${a}`));
  const corpo = blocos.map((b) =>
    `## ${b.nome}${b.invariante ? " [invariante]" : ""}\n_origem: ${b.origens.join(" + ")}_\n\n${b.conteudo}`);
  return [topo.join("\n"), ...corpo].join("\n\n") + "\n";
}

/** Os arquivos de metodo/, pelo caminho relativo (o mesmo que a personalização usa). */
export function lerMetodo(raiz: string): Record<string, string> {
  const out: Record<string, string> = {};
  const base = join(raiz, "metodo");
  const anda = (dir: string) => {
    if (!existsSync(dir)) return;
    for (const a of readdirSync(dir).sort()) {
      const p = join(dir, a);
      if (statSync(p).isDirectory()) anda(p);
      else if (a.endsWith(".md")) out[posix(relative(base, p))] = readFileSync(p, "utf8");
    }
  };
  anda(base);
  return out;
}

const conteudoPorNome = (md: string | undefined) =>
  new Map((md ? lerBlocos(md) : []).map((b) => [b.nome, b.modo === "invariante" ? `[invariante]\n${b.conteudo}` : b.conteudo]));

/**
 * Compara o método antes e depois de uma atualização e avisa de cada bloco que mudou, saiu ou
 * entrou no método e que alguma camada da personalização sobrepõe, acrescenta ou remove.
 */
export function avisosDeAtualizacao(raiz: string, antes: Record<string, string>, depois: Record<string, string>): string[] {
  const avisos: string[] = [];
  const camadas = camadasExistentes(raiz);
  for (const arquivo of [...new Set([...Object.keys(antes), ...Object.keys(depois)])].sort()) {
    const a = conteudoPorNome(antes[arquivo]);
    const d = conteudoPorNome(depois[arquivo]);
    const nomes = [...new Set([...a.keys(), ...d.keys()])].filter((n) => a.get(n) !== d.get(n));
    if (!nomes.length) continue;
    for (const nome of nomes) {
      for (const c of camadas) {
        const rel = `${c.pasta}/${arquivo}`;
        if (!existsSync(join(raiz, rel))) continue;
        if (!lerBlocos(readFileSync(join(raiz, rel), "utf8")).some((b) => b.nome === nome)) continue;
        const oque = !d.has(nome) ? "saiu do método (ou mudou de nome)" : !a.has(nome) ? "entrou no método com o mesmo nome de um bloco seu" : "mudou no método";
        avisos.push(`metodo/${arquivo} › "${nome}" ${oque} e você o personaliza em ${rel}. Compare e decida se mantém a sua versão: npm run personalizacao -- ver ${arquivo.replace(/\.md$/, "")}`);
      }
    }
  }
  return avisos;
}

export type Personalizado = { camada: string; caminho: string; nome: string; modo: string };

/** Por arquivo do método: o que cada camada personaliza e o que segue no padrão. */
export function listar(raiz: string): { arquivo: string; personalizados: Personalizado[]; noPadrao: string[] }[] {
  const camadas = camadasExistentes(raiz);
  return Object.entries(lerMetodo(raiz)).map(([arquivo, md]) => {
    const doMetodo = lerBlocos(md).map((b) => b.nome);
    const personalizados: Personalizado[] = [];
    for (const c of camadas) {
      const caminho = `${c.pasta}/${arquivo}`;
      if (!existsSync(join(raiz, caminho))) continue;
      for (const b of lerBlocos(readFileSync(join(raiz, caminho), "utf8"))) {
        const modo = b.nome === ORDEM ? "ordem"
          : b.modo === "desconhecido" ? `[${b.marca}] não reconhecido`
          : b.modo === "sobrepor" && !doMetodo.includes(b.nome) ? "novo"
          : b.modo;
        personalizados.push({ camada: c.rotulo, caminho, nome: b.nome, modo });
      }
    }
    const tocados = new Set(personalizados.map((p) => p.nome));
    const noPadrao = doMetodo.filter((n) => n !== ORDEM && !tocados.has(n));
    return { arquivo, personalizados, noPadrao };
  });
}

/** Arquivos de personalização sem arquivo do método correspondente (erro de nome, geralmente). */
export function orfaos(raiz: string): string[] {
  const metodo = new Set(Object.keys(lerMetodo(raiz)));
  const out: string[] = [];
  for (const c of camadasExistentes(raiz)) {
    const base = join(raiz, c.pasta);
    const anda = (dir: string) => {
      for (const a of readdirSync(dir).sort()) {
        const p = join(dir, a);
        const rel = posix(relative(base, p));
        if (statSync(p).isDirectory()) { if (!(c.rotulo === "operador" && rel === "nichos")) anda(p); continue; }
        if (a.endsWith(".md") && !ARQUIVOS_DA_PASTA.has(rel) && !metodo.has(rel)) out.push(`${c.pasta}/${rel}`);
      }
    };
    anda(base);
  }
  return out;
}

/**
 * Volta ao padrão: tira o bloco (ou o arquivo inteiro) de uma camada. Nada se perde: o texto
 * desfeito vai para desfeitos.md na pasta da camada, com a data.
 */
export function desfazer(raiz: string, artefato: string, opc: { bloco?: string; nicho?: string; produto?: string; plataforma?: string } = {}) {
  const arquivo = arquivoDoArtefato(artefato, opc.plataforma);
  const pasta = opc.produto ? `${pastaDoProduto(raiz, opc.produto)}/personalizacao` : opc.nicho ? `personalizacao/nichos/${opc.nicho}` : "personalizacao";
  const rel = `${pasta}/${arquivo}`;
  const caminho = join(raiz, rel);
  if (!existsSync(caminho)) throw new Error(`Nada personalizado em ${rel}.`);
  const md = readFileSync(caminho, "utf8").replace(/\r\n/g, "\n");
  const linhas = md.split("\n");
  const todos = lerBlocos(md);
  const nome = opc.bloco?.toLowerCase();
  const alvo = nome ? todos.filter((b) => b.nome === nome) : todos;
  if (nome && !alvo.length) throw new Error(`"${opc.bloco}" não está personalizado em ${rel}. Personalizados ali: ${todos.map((b) => b.nome).join(", ") || "nenhum"}.`);

  let guardado: string;
  let restante: string;
  if (nome) {
    guardado = alvo.map((b) => linhas.slice(b.inicio, b.fim).join("\n").replace(/\s+$/, "")).join("\n\n");
    const tirar = new Set(alvo.flatMap((b) => Array.from({ length: b.fim - b.inicio }, (_, i) => b.inicio + i)));
    restante = linhas.filter((_, i) => !tirar.has(i)).join("\n").replace(/\n{3,}/g, "\n\n");
  } else {
    guardado = md.replace(/\s+$/, "");
    restante = "";
  }

  mkdirSync(join(raiz, pasta), { recursive: true });
  const desfeitos = join(raiz, pasta, "desfeitos.md");
  appendFileSync(desfeitos, `\n# Desfeito em ${new Date().toLocaleString("pt-BR")} — de ${arquivo}\n\n${guardado}\n`);
  if (lerBlocos(restante).length || restante.trim()) writeFileSync(caminho, restante.replace(/\s+$/, "") + "\n");
  else rmSync(caminho);
  return { arquivo: rel, desfeitos: alvo.map((b) => b.nome), guardadoEm: `${pasta}/desfeitos.md` };
}
