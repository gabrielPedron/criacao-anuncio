# Perfil da plataforma — Mercado Livre (MLB)

O que é do Mercado Livre, num lugar só. Cada limite traz de onde veio e quando foi apurado. Os
blocos `[invariante]` são regra da plataforma ou do projeto que o código também impõe: a
personalização acrescenta, nunca tira. Quando o ML mudar uma regra, muda aqui (e no script que a
impõe), com a fonte e a data novas.

**Não edite este arquivo**: personalize em `personalizacao/plataformas/mercado-livre.md`. Formato
em [docs/21](../../docs/21-personalizacao.md).

## titulo-limite [invariante]
O `family_name` (que vira o título) tem no máximo **60 caracteres**. O `ml:publicar` recusa acima
disso e o `ml:conferir` marca erro.
Fonte: resposta do ML na publicação, `scripts/ml/publicar.ts` e `scripts/ml/conferir.ts`; fluxo
User Products apurado em 04/09/2026 (docs/16).

## titulo-cor-acabamento [invariante]
O ML **acrescenta `COLOR` e `FINISH`** no fim do título. Não gastar caractere da família com cor ou
acabamento que já estão na ficha, e mostrar ao operador o título final com o acréscimo (o
`ml:conferir` mostra). Fonte: docs/16, família de 60 caracteres que saiu com 73 (04/09/2026).

## titulo-irreversivel [invariante]
Publicado com `family_name`, o título **não muda mais por API**, nem pelo item nem pela família.
Decidir com calma antes de publicar; depois, só pelo painel ou republicando. Fonte: docs/16
(04/09/2026).

## fotos-formato
Quadrado 1:1, **≥1200×1200** para ativar o zoom do ML. O `midia:gerar` gera 1200×1200 com o
`gpt-image-2`. Fonte: teste de 30/08/2026 (docs/01, backlog).

## fotos-capa [invariante]
Capa sem texto, selo, logo nem marca d'água (bloco `capa-sem-texto` do `imagens.md`). Fonte: regra
do ML, aplicada desde o piloto (docs/00).

## fotos-texto
Texto nas fotos 2 a 5 passa em catálogo; em orgânico o ML às vezes pede para tirar. Fonte: regra do
set de fotos do método, dos pilotos de 2026 (não reapurada).

## campos-texto-corrido [invariante]
Campos do ML em texto corrido, sem bullets, sem emoji. Exceção: o campo "modelo" em anúncio
orgânico. O `ml:publicar` avisa se a descrição tiver bullet ou emoji. Fonte: CLAUDE.md, regra do
projeto.

## descricao-sem-envio [invariante]
A descrição não cita método de envio (Full, agências): o ML implica. O `ml:publicar` avisa se
citar. Fonte: CLAUDE.md e docs/00, regra do projeto.

## campo-modelo
O campo modelo pode receber palavras-chave apenas no anúncio orgânico.

## tipos-de-anuncio
Clássico (`gold_special`) ou premium (`gold_pro`). Decisão do operador, perguntada antes de
publicar.

## dados-do-operador [invariante]
Preço, estoque, tipo de anúncio, dimensões e peso bruto da embalagem, garantia (tipo e prazo) e GTIN
(ou o motivo de não ter) vêm do operador e nunca se inferem. Categoria também é escolha dele. O
`ml:publicar` recusa oferta sem garantia. Fonte: CLAUDE.md, "Perguntar sempre antes de publicar".

## catalogo
O `ml:catalogo` só lista candidatos e o operador escolhe (checkpoint 3). O `ml:publicar` ainda não
vincula a oferta a um produto de catálogo (backlog 26).

## publicacao
Pela API, com `ml:publicar` (`--validar`, depois `--validar --publicar --confirmo` com o OK do
operador). A trava de escrita em `scripts/ml/api.js` fica fora do alcance de qualquer
personalização.
