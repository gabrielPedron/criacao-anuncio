# Imagens — set de anúncio (método)

Um bloco `##` por regra e um por foto. Os blocos `foto-*` são o set padrão, nesta ordem. Os campos
entre colchetes de cada prompt são preenchidos a partir do dossiê e do mapa de objeções (blocos
`logica-do-set` e `mapa-dossie`).

**Não edite este arquivo**: ele vem do projeto e editar trava o `npm run atualizar`. Para mudar o
set, um prompt ou uma regra, escreva em `personalizacao/imagens.md` (ou na pasta do nicho ou do
produto). O agente lê o resultado com `npm run personalizacao -- ver imagens --produto produtos/<slug>`.
Formato em [docs/21](../docs/21-personalizacao.md).

Versão 2.0, de 09/12/2026 (issue #4). Foi decidida por comparação às cegas, e o registro está no
backlog, item 20. O mesmo texto serve à API (`midia:gerar`) e para colar no ChatGPT ou no Gemini
com a foto base anexada.

## fidelidade-foto-base [invariante]
**Fidelidade do produto:** o produto tem que ficar **exatamente igual à foto base**: mesma cor,
formato, proporções e detalhes. NÃO inventar variação, NÃO distorcer, NÃO trocar cor, NÃO adicionar
nem remover partes. Vale para todas as fotos, mesmo que o prompt da foto não repita. O rótulo entra
**transcrito palavra por palavra** no prompt (bloco `bloco-comum`): é isso que mantém o texto
miúdo correto.

## capa-sem-texto [invariante]
**Foto de capa (foto 1) NUNCA tem texto, selo, logo nem marca d'água** (regra do ML).

## prova-social-real [invariante]
Use SOMENTE prova social real e verdadeira: NÃO invente avaliações, nomes nem números. Sem
avaliação verdadeira coletada, a foto de prova social não entra.

## logica-do-set
**Cada foto quebra uma objeção ou dá um motivo para comprar.** O objetivo de toda foto é a compra.
Nenhuma foto é decorativa. Antes de escrever os prompts, o agente monta o **mapa de objeções** do
produto e leva o mapa ao operador junto com o pedido de custo.

1. **Juntar** objeções e motivos de compra destas cinco fontes:

| Fonte | De onde vem |
|---|---|
| Principais perguntas de quem compra | dossiê §5 (perguntas dos anúncios) |
| Pontos fortes do nosso produto | dossiê §4 (lacunas) + ficha técnica + `entrada.md` |
| Reclamações e problemas dos concorrentes | dossiê §5 (avaliações negativas e neutras) |
| Pontos fortes do concorrente que valem a pena | dossiê §3 (o que a concorrência acerta) + §7 (fotos deles) |
| Características e modo de preparo, aplicação ou uso | `entrada.md` bloco 2 + rótulo |

2. **Ordenar:** primeiro o que mais trava a compra, pelo volume de perguntas e reclamações. Depois
   o que mais vende. A foto 2 é a mais vista depois da capa e fica com a objeção nº 1.
3. **Uma objeção principal por foto.** Se sobrar objeção forte, o set cresce (o ML aceita mais de 5
   fotos) em vez de empilhar texto numa foto só. Foto do set padrão sem objeção que a sustente sai.
4. **Só dado com fonte.** Nada de reclamação do concorrente que o nosso produto não resolve
   comprovadamente, nem ponto forte do concorrente que o nosso produto não tem, nem passo de preparo
   que não venha do rótulo, do operador ou, com autorização dele, de produto similar (marcado assim
   na `entrada.md`). Falta o dado? Perguntar ao operador antes de gerar. Sem resposta, fica fora da
   foto. Nunca citar o concorrente na foto.
5. **A capa continua sem texto.** Ela quebra a objeção só com a imagem, por exemplo mostrando o
   resultado atrás do produto.

O mapa fica em `produtos/<slug>/mapa-objecoes.md`:

| Foto | Objeção ou motivo de compra | Fonte | Dado que falta |
|---|---|---|---|

## estrutura-do-prompt
Todo prompt segue esta ordem, com os rótulos em maiúsculas. Ela vem do guia oficial de prompt de
imagem da OpenAI
([cookbook](https://developers.openai.com/cookbook/examples/multimodal/image-gen-models-prompting-guide),
lido em 08/12/2026).

1. **RESULTADO:** que foto é, para quê, e o formato.
2. **IMAGEM 1:** o papel da foto anexada (a referência exata do produto).
3. **O QUE FICA IGUAL À IMAGEM 1 / TEXTO DO RÓTULO:** o `bloco-comum`.
4. **O QUE MUDA:** só a cena, o enquadramento e o tamanho do produto no quadro.
5. **TEXTO NOVO:** cada texto entre aspas, "exatamente uma vez, só estes", com posição e
   tipografia. Medida aparece uma vez só, no seu lado.
6. **ESTILO / LUZ** e **RESTRIÇÕES:** "nenhum outro texto", sem selo, nota ou marca de terceiro,
   "não mude nada no produto".

## bloco-comum
Entra em todas as fotos, preenchido com o rótulo do produto:

```
IMAGEM 1 (anexada): foto real do produto. É a referência exata do produto e do rótulo.

O QUE FICA IGUAL À IMAGEM 1: o produto inteiro, com o mesmo formato, proporções, cores, tampa e
material, e o rótulo inteiro, com a mesma diagramação, os mesmos ícones e o mesmo texto. Não
redesenhe, não reescreva, não traduza e não "corrija" o rótulo.

TEXTO DO RÓTULO (já impresso no produto; reproduzir exatamente estas palavras, sem acrescentar nem
trocar nenhuma):
[transcrição do rótulo, uma linha por item, cada uma entre aspas]
[linhas ilegíveis na própria foto base: "ficam como na Imagem 1: pequenas e suaves, sem virar palavras novas"]
Se alguma linha pequena não couber legível neste tamanho, deixe-a levemente suave, como numa foto
real, mas nunca a troque por outras letras ou palavras.
```

## estilo
**Editorial** (aprovado pelo operador em 09/12/2026): ambiente real e claro, ligado ao uso do
produto, luz natural suave, profundidade de campo rasa. O produto fica grande, de 45% a 60% da
altura do quadro. O título é curto, em negrito, sem serifa, na cor principal do rótulo, com 2 ou 3
linhas de apoio em peso regular. Alto contraste e texto grande o bastante para ler no celular. Sem
luz cinematográfica, sem tratamento de cor pesado e sem cara de banco de imagem.

```
ESTILO: editorial, ambiente real e claro, luz natural suave, profundidade de campo rasa. Sem luz cinematográfica nem tratamento de cor pesado.
Tipografia: sem serifa; título em negrito [cor do rótulo]; linhas de apoio em peso regular, [cor do rótulo]. Alto contraste, grande o bastante para ler no celular. Nada de texto miúdo.
```

## aparencia-profissional
Aparência de **foto de produto profissional**: nada que pareça artificial ou gerado.

## texto-nas-fotos
**Texto nas fotos:** liberado da foto 2 em diante e passa fácil em **catálogo**. Em **orgânico**
o ML às vezes pede para tirar; se acontecer, gere a versão **sem texto** do mesmo prompt.

## como-escolher-a-foto-base
- Tenha a **melhor foto do produto** (nítida, alta qualidade, rótulo de frente). Produto complexo?
  Anexe **vários ângulos**. Ideal: uma foto padrão com **fundo branco**.
- Cada bloco `foto-*` é um formato de foto. O mapa de objeções decide quantos entram, em que
  ordem e com que conteúdo. Um formato pode aparecer mais de uma vez.

## formato
O formato vem do perfil da plataforma (`npm run personalizacao -- ver plataforma`). No Mercado
Livre: quadrado 1:1, alta resolução (**≥1200×1200** para ativar o zoom).

## ambientacao-por-tipo
Produto apelativo (moda, suplemento): mais ambientação. Produto básico: fundo mais limpo, mas
sempre num ambiente real e claro, no estilo editorial. Na capa, o fundo mostra o contexto de uso ou
o resultado, desfocado, e o produto é o centro absoluto.

## foto-1-capa
*Capa: sem texto. Mostra o produto real grande e o resultado ou o uso ao fundo. É a que mais aparece na busca.*

```
RESULTADO: foto de capa de anúncio do Mercado Livre, quadrada 1:1, fotografia de produto realista.

[bloco-comum]

O QUE MUDA: só o ambiente ao redor do produto. [cena: onde o produto é usado, com o resultado ao
fundo, desfocado — ex.: "sobre uma bancada clara; atrás, desfocado, o vidro já fosco com a luz
passando"]

ENQUADRAMENTO: produto de frente, rótulo voltado para a câmera, centralizado, ocupando cerca de 60%
da altura do quadro, nítido e em foco.
ESTILO: [estilo]
RESTRIÇÕES: nenhum texto fora do rótulo. Sem logo, selo, marca d'água, borda ou moldura. Nenhum
objeto que dispute atenção com o produto. Não mude nada no produto.
```

## foto-2-objecao-principal
*Objeção nº 1 do mapa. Quase sempre é mostrar o resultado: antes e depois, o produto funcionando, a prova do que ele faz.*

```
RESULTADO: foto de anúncio do Mercado Livre que responde [objeção nº 1], quadrada 1:1, realista.

[bloco-comum]

O QUE MUDA: [cena que prova a resposta — ex.: o mesmo vidro dividido ao meio, antes e depois].
O produto em primeiro plano, de frente, no terço [esquerdo], ocupando cerca de 50% da altura.

TEXTO NOVO (cada um exatamente uma vez, só estes):
"[título que responde a objeção]" — no topo, [posição]
"[linha de apoio]" — embaixo do título
"[ANTES]" / "[DEPOIS]" — pequenos, sobre cada lado (se houver)
[tipografia do estilo]

ESTILO: [estilo]
RESTRIÇÕES: nenhum outro texto além do rótulo e do texto novo. Sem selo, nota, número de vendas ou
marca de outra empresa. Não mude nada no produto.
```

## foto-3-duvidas
*Onde usar e outras dúvidas do mapa: superfícies, ambientes, compatibilidade, o que vem na caixa.*

```
RESULTADO: foto de anúncio do Mercado Livre que responde [a dúvida], quadrada 1:1, layout limpo e claro.

[bloco-comum]

O QUE MUDA: o produto à esquerda, de frente, ocupando cerca de 50% da altura. À direita, [grade
2x2 de fotos pequenas e reais com cantos arredondados / ícones planos], cada uma mostrando [um uso,
um item, uma compatibilidade].

TEXTO NOVO (cada um exatamente uma vez, só estes):
"[título — ex.: ONDE APLICAR]" — acima da grade
"[rótulo de cada item]" — embaixo do seu item
"[linha extra, se houver — ex.: Também em tijolo de vidro]" — embaixo da grade
[tipografia do estilo]

ESTILO: [estilo]
RESTRIÇÕES: nenhum outro texto além do rótulo e do texto novo. Informação só do mapa. Não mude nada
no produto.
```

## foto-4-como-usar
*Modo de preparo, aplicação ou uso, em passos. Entra quando há dado com fonte para cada passo.*

```
RESULTADO: foto de anúncio do Mercado Livre que ensina, em passos, como [usar/aplicar] o produto, quadrada 1:1, layout limpo e claro.

[bloco-comum]

O QUE MUDA: o produto à esquerda, de frente, ocupando cerca de 50% da altura, com [a ferramenta de
uso] ao lado. Ao fundo, desfocado, [o ambiente de uso]. À direita, [3 ou 4] passos empilhados, cada
um com um número em círculo na cor do rótulo e um ícone pequeno, plano e simples.

TEXTO NOVO (cada um exatamente uma vez, só estes, nesta ordem):
"[COMO APLICAR / COMO USAR]" — título no topo, à direita
"1" "[passo 1]"
"2" "[passo 2]"
"3" "[passo 3]"
"[linha de apoio, se houver]" — embaixo dos passos
[tipografia do estilo]

ESTILO: [estilo]
RESTRIÇÕES: nenhum outro texto além do rótulo e do texto novo. Nenhum passo sem fonte. Não mude
nada no produto.
```

## foto-5-medidas-rendimento
*Quanto rende, tamanho ou medidas, traduzidos em algo que o comprador enxerga (ex.: "uma janela de 1,5 × 1,6 m").*

```
RESULTADO: foto de anúncio do Mercado Livre que traduz [o rendimento / a medida] em algo concreto, quadrada 1:1, realista.

[bloco-comum]

O QUE MUDA: [cena com a referência de tamanho — ex.: uma janela inteira com o acabamento pronto],
com linhas de cota finas na cor do rótulo. O produto em primeiro plano, de frente, no terço
[esquerdo], ocupando cerca de 45% da altura.

TEXTO NOVO (cada um exatamente uma vez, só estes):
"[título — ex.: 1 POTE RENDE CERCA DE 2,5 m²]" — no topo
"[medida 1]" — na cota da base
"[medida 2]" — na cota da lateral
"[linha de apoio]" — embaixo do título
[tipografia do estilo]

ESTILO: [estilo]
RESTRIÇÕES: nenhum outro texto além do rótulo e do texto novo. Cada medida uma vez só. Não mude
nada no produto.
```

## foto-6-por-que-este
*Pontos fortes do nosso produto que mais vendem: segurança, praticidade, composição, garantia.*

```
RESULTADO: foto de anúncio do Mercado Livre com os motivos para escolher este produto, quadrada 1:1, realista.

[bloco-comum]

O QUE MUDA: [o ambiente da capa], o produto de frente no terço esquerdo, ocupando cerca de 55% da
altura, com 1 ou 2 objetos do ambiente ao lado. À direita, sobre uma área limpa do fundo, o texto.

TEXTO NOVO (cada um exatamente uma vez, só estes):
"[título — o ponto forte nº 1]" — à direita, em cima
"[ponto 2]" · "[ponto 3]" · "[ponto 4]" — linhas curtas embaixo do título
[tipografia do estilo]

ESTILO: [estilo]
RESTRIÇÕES: nenhum outro texto além do rótulo e do texto novo. Nenhuma promessa sem fonte (ex.:
"seguro" sem laudo). Não mude nada no produto.
```

## foto-7-prova-social
*Situacional: só com prova real (avaliação verdadeira, número real de vendas).*

```
RESULTADO: foto de anúncio do Mercado Livre com a prova social real do produto, quadrada 1:1, realista e crível.

[bloco-comum]

O QUE MUDA: o produto em destaque, de frente, com um card de avaliação limpo ao lado.

TEXTO NOVO (exatamente uma vez, só este): "[texto real da avaliação, ou o número real]" — no card.
[tipografia do estilo]

ESTILO: [estilo]
RESTRIÇÕES: nenhuma avaliação, nota, nome de cliente ou número de vendas que não tenha vindo do
operador. Nenhum outro texto. Não mude nada no produto.
```

## mapa-dossie
Os campos entre colchetes não são chute: cada um sai do mapa de objeções (`logica-do-set`), que
sai do dossiê da Etapa A e da `entrada.md`.

| Campo | Fonte |
|---|---|
| `[transcrição do rótulo]` | Lida da foto base pelo agente, linha a linha. Linha ilegível na própria foto base fica de fora |
| `[nome do produto]` | Cabeçalho + título aprovado na Fase 2 |
| `[objeção nº 1]` (foto 2) | dossiê §5, a pergunta ou reclamação de maior volume |
| `[a dúvida]` (foto 3) | dossiê §5 + §4 (o uso que ninguém mostra) |
| passos (foto 4) | `entrada.md` bloco 2 + rótulo (+ similar, se o operador autorizar) |
| rendimento/medida (foto 5) | `entrada.md` + ficha técnica |
| pontos fortes (foto 6) | §4 + ficha técnica + rótulo |
| `[prova real]` (foto 7) | Avaliação real ou nº real de vendas. **Nunca inventar** |
| `[cena]`, `[cor do rótulo]` | foto base + `nichos/<nicho>.md` + preferências do `OPERACAO.md` |

Exemplo do teste com mochila tática: 12 das 50 perguntas eram sobre o patch da bandeira dos EUA.
Isso vira a foto 2 direto, sem adivinhar a dúvida.

## regras-operacionais
- **Foto base:** fundo branco, nítida, rótulo de frente. Produto complexo → vários ângulos.
- **Uma foto por chamada.** Não gerar o set inteiro numa tacada. No ChatGPT ou no Gemini, uma
  conversa nova por foto, com a foto base anexada.
- **Reprovar não contamina:** cada chamada parte da foto base original. A foto reprovada volta
  sozinha, sem mexer nas aprovadas e sem herdar o defeito da tentativa anterior.
- **Antes de mandar pro operador o agente confere cada imagem** contra: produto fiel à base
  (inclusive as linhas miúdas do rótulo, com zoom), texto novo correto e uma vez só, sem
  deformação, cumpre a objeção da foto, capa sem texto/logo/selo. Máximo 3 tentativas; depois sobe
  com o diagnóstico.
- **Se o ML pedir para tirar texto** em anúncio orgânico, gerar a versão sem texto do mesmo prompt.
- O `prompts-imagens.json` do produto recebe um item por foto do mapa, na ordem do mapa: `n`,
  `objetivo` (a objeção que a foto quebra) e `prompt` (o bloco de código preenchido), com os blocos
  `[invariante]` respeitados em todos.
