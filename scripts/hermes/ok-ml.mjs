// Hook do Hermes (pre_tool_call): antes de qualquer comando que escreve no Mercado Livre,
// pede o OK do operador na tela (cartão "Approval needed"). Sem resposta, bloqueia.
// Lê o pedido da ferramenta em JSON pela entrada padrão; responde em JSON pela saída padrão.
// Como ligar: manual/HERMES-INSTALACAO.md, seção "OK antes de publicar".
// Mudou este arquivo? O consentimento do Hermes vale para o texto antigo: rode o --accept-hooks de novo.
import { randomUUID } from 'node:crypto';

const ESCRITA = [
  /ml:(publicar|recriar|editar|sugerir-catalogo)\b/i,
  /scripts[\\/]+ml[\\/]+(publicar|recriar|editar|sugerir-catalogo)\b/i,
  /confirmadoPeloHumano/i,
];

function textos(valor, saida = []) {
  if (typeof valor === 'string') saida.push(valor);
  else if (Array.isArray(valor)) valor.forEach((v) => textos(v, saida));
  else if (valor && typeof valor === 'object') Object.values(valor).forEach((v) => textos(v, saida));
  return saida;
}

function pedirOk(motivo, texto) {
  const trecho = texto.replace(/\s+/g, ' ').trim().slice(0, 160);
  process.stdout.write(JSON.stringify({
    action: 'approve',
    message: `${motivo}: ${trecho || '(vazio)'}. Aprove uma vez, só se você deu o OK.`,
    // Chave nova a cada pedido: "aprovar sempre" nunca vale para a próxima publicação.
    rule_key: `ml-escrita-${randomUUID()}`,
  }));
}

let entrada = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (parte) => { entrada += parte; });
process.stdin.on('end', () => {
  let pedido;
  try {
    pedido = JSON.parse(entrada);
  } catch {
    pedido = undefined;
  }
  // Entrada fora do esperado (vazia, JSON quebrado, sem tool_input): não dá para saber o que
  // vai rodar, então pergunta em vez de deixar passar sem olhar.
  if (!pedido || typeof pedido !== 'object' || !pedido.tool_input || typeof pedido.tool_input !== 'object') {
    pedirOk('Não consegui ler o comando', entrada);
    return;
  }
  const tudo = textos(pedido.tool_input).join('\n');
  const achado = ESCRITA.map((re) => tudo.match(re)).find(Boolean);
  if (!achado) return; // nada a ver com o ML: segue sem perguntar
  pedirOk(`Escreve no Mercado Livre (${achado[0]})`, tudo);
});
