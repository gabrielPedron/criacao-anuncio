// O que está personalizado, o conteúdo efetivo e como desfazer. Só lê e escreve arquivo local.
//
//   npm run personalizacao                                          → personalizado × padrão, por arquivo
//   npm run personalizacao -- ver imagens --produto produtos/<slug>   → conteúdo efetivo, com a origem
//   npm run personalizacao -- ver texto --nicho tintas
//   npm run personalizacao -- ver plataforma --plataforma mercado-livre
//   npm run personalizacao -- desfazer imagens foto-3-duvidas       → volta o bloco ao padrão
//   npm run personalizacao -- desfazer imagens --nicho tintas       → desfaz o arquivo daquele nicho
//
// Formato e regras em docs/21-personalizacao.md.
import { RAIZ } from "../ml/auth.js";
import { morrer } from "../ml/api.js";
import { args, pega } from "../cli.ts";
import { resolver, listar, orfaos, desfazer } from "./resolver.ts";

const FLAGS = ["--produto", "--nicho", "--plataforma"];
const soltos = args.filter((a, i) => !a.startsWith("--") && !FLAGS.includes(args[i - 1]));
const [comando, artefato, bloco] = soltos;
const opc = {
  produto: pega("--produto") ?? undefined,
  nicho: pega("--nicho") ?? undefined,
  plataforma: pega("--plataforma") ?? undefined,
};

try {
  if (!comando || comando === "listar") {
    const tudo = listar(RAIZ);
    console.log("\nPersonalização do criador (docs/21-personalizacao.md)\n");
    for (const a of tudo) {
      console.log(`metodo/${a.arquivo}`);
      if (!a.personalizados.length) console.log("  tudo no padrão do método");
      for (const p of a.personalizados) console.log(`  ${p.nome.padEnd(32)} ${p.modo.padEnd(12)} ${p.camada.padEnd(16)} ${p.caminho}`);
      if (a.personalizados.length && a.noPadrao.length) console.log(`  no padrão: ${a.noPadrao.join(", ")}`);
      console.log("");
    }
    const sobra = orfaos(RAIZ);
    if (sobra.length) {
      console.log("⚠ Arquivos de personalização sem arquivo do método com o mesmo caminho (não são lidos):");
      for (const o of sobra) console.log(`  ${o}`);
      console.log("");
    }
  } else if (comando === "ver") {
    if (!artefato) throw new Error("Uso: npm run personalizacao -- ver <imagens|texto|plataforma> [--produto produtos/<slug>] [--nicho x]");
    process.stdout.write(resolver(artefato, { raiz: RAIZ, ...opc }).texto);
  } else if (comando === "desfazer") {
    if (!artefato) throw new Error("Uso: npm run personalizacao -- desfazer <imagens|texto|plataforma> [bloco] [--nicho x | --produto produtos/<slug>]");
    const r = desfazer(RAIZ, artefato, { bloco, ...opc });
    console.log(`\n✓ Desfeito em ${r.arquivo}: ${r.desfeitos.join(", ")}`);
    console.log(`  Voltou ao padrão do método. O texto antigo ficou em ${r.guardadoEm}; para refazer, copie de lá.\n`);
  } else {
    throw new Error(`Comando "${comando}" não existe. Use: listar, ver ou desfazer.`);
  }
} catch (e) { morrer(e as Error); }
