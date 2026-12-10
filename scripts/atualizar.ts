// Recebe as melhorias publicadas no repositório sem tocar no que é seu.
//
//   npm run atualizar
//
// .env, .tokens.json, OPERACAO.md, nichos/, personalizacao/ e produtos/ estão no .gitignore: o git
// não mexe neles. O que trava a atualização é arquivo DO PROJETO alterado na sua máquina — por isso
// a personalização mora em personalizacao/ e no OPERACAO.md, nunca em metodo/, CLAUDE.md ou AGENTS.md.
// Se a atualização mudar um bloco do método que você personalizou, este script avisa (docs/21).
import { execFileSync } from "node:child_process";
import { RAIZ } from "./ml/auth.js";
import { lerMetodo, avisosDeAtualizacao } from "./personalizacao/resolver.ts";

const git = (...a: string[]) => execFileSync("git", a, { cwd: RAIZ, encoding: "utf8" }).trim();

try {
  git("--version");
} catch {
  console.error("\n✗ Git não encontrado. Instale em git-scm.com e abra o PowerShell de novo.\n");
  process.exit(1);
}

const alterados = git("status", "--porcelain", "--untracked-files=no");
if (alterados) {
  console.error("\n✗ Estes arquivos do projeto foram alterados na sua máquina:\n");
  console.error(alterados.split("\n").map((l) => "    " + l.slice(3)).join("\n"));
  console.error("\n  A atualização parou para não apagar nada. Peça à IA do projeto:");
  console.error('  "Quero atualizar o projeto. Mova minhas personalizações para a pasta personalizacao/');
  console.error('   (ou para o OPERACAO.md, se for preferência em prosa) e desfaça as alterações');
  console.error('   nos arquivos do projeto."\n');
  process.exit(1);
}

const antes = git("rev-parse", "HEAD");
const metodoAntes = lerMetodo(RAIZ);
try {
  git("pull", "--ff-only");
} catch (e: any) {
  console.error(`\n✗ Não foi possível baixar a atualização:\n  ${String(e.stderr || e.message).trim().split("\n")[0]}`);
  console.error("  Confira a internet e mande esta mensagem para a IA do projeto.\n");
  process.exit(1);
}

const depois = git("rev-parse", "HEAD");
if (antes === depois) {
  console.log("\n✓ Você já está na versão mais recente.\n");
} else {
  console.log("\n✓ Projeto atualizado. O que mudou:\n");
  // Assunto + corpo: o corpo de cada publicação traz a lista de novidades (vem do NOVIDADES.md).
  console.log(git("log", "--format=  %s%n%b", `${antes}..${depois}`).replace(/\n{3,}/g, "\n\n"));
  console.log("\n  Histórico completo em NOVIDADES.md. Rode agora: npm.cmd run verificar\n");
  const avisos = avisosDeAtualizacao(RAIZ, metodoAntes, lerMetodo(RAIZ));
  if (avisos.length) {
    console.log("⚠ A atualização mexeu em partes do método que você personalizou:\n");
    for (const a of avisos) console.log(`  - ${a}\n`);
    console.log("  A sua versão continua valendo. Peça à IA do projeto para comparar e decidir com você");
    console.log("  se mantém a sua ou volta ao padrão (npm run personalizacao -- desfazer ...).\n");
  }
}
