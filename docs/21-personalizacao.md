# Personalização do criador

O criador tem duas camadas. O **método** vem do projeto, está em `metodo/` e se atualiza com o
`npm run atualizar`. A **personalização** é de quem opera, fica em `personalizacao/` (fora do git) e
sobrevive à atualização. O agente lê o método e aplica a personalização por cima, pelo resolvedor
(`scripts/personalizacao/resolver.ts`), que é a única costura entre as duas.

Preferência em prosa continua onde já estava: o jeito de anunciar na seção "Minhas preferências de
anúncio" do `OPERACAO.md` e o que se sabe do nicho em `nichos/<nicho>.md`. A pasta nova recebe a
**estrutura**: o set de fotos, o prompt de cada foto, as regras de texto e o perfil da plataforma.

## Onde mora cada camada

```
metodo/                              vem do projeto (não edite: trava o atualizar)
  imagens.md                         set de fotos + prompt de cada foto + regras das fotos
  texto.md                           regras de título e de descrição
  plataformas/mercado-livre.md       perfil do Mercado Livre (limites, com fonte e data)

personalizacao/                      SÓ SUA, fora do git
  imagens.md                         vale para todo produto
  nichos/<nicho>/imagens.md          só nos produtos desse nicho
  EXEMPLO.md                         modelo (este vai para o git)

produtos/<slug>/personalizacao/
  imagens.md                         só neste produto
```

O arquivo da personalização tem o **mesmo caminho** do arquivo do método que ele ajusta:
`personalizacao/plataformas/mercado-livre.md` ajusta `metodo/plataformas/mercado-livre.md`.

**Precedência fixa:** produto > nicho > operador > método. O nicho do produto vem do campo
**Nicho** da `entrada.md` (`nichos/tintas.md` → `tintas`).

**Compartilhar com um colega:** copiar a pasta `personalizacao/` (ou só `personalizacao/nichos/<nicho>/`).

## Formato: um bloco por título `##`

Cada bloco começa num título `## nome` e vai até o próximo `##`. Texto antes do primeiro `##` é
comentário e não entra. `##` dentro de bloco de código (```` ``` ````) não abre bloco novo.

| No arquivo da personalização | O que acontece |
|---|---|
| `## foto-1-capa` (nome que já existe) | **sobrepõe**: o seu texto entra no lugar do texto do método |
| `## foto-3-duvidas [acrescentar]` | **acrescenta** o seu texto ao fim do texto que já existe |
| `## foto-6-na-obra` (nome novo) | **acrescenta** um bloco novo (no `imagens.md`, uma foto nova no set) |
| `## foto-7-prova-social [remover]` | **remove** o bloco. Sem conteúdo embaixo. |
| `## ordem-das-fotos` | um nome de foto por linha: define a ordem do set |

Apagar o arquivo, ou deixar um bloco vazio, **não** remove nada do método: remover exige `[remover]`.

No `imagens.md`, os blocos cujo nome é `foto-` seguido de um número (`foto-6-na-obra`) são o
**set de fotos**, na ordem do
arquivo (ou na do `ordem-das-fotos`). Foto que a ordem não cita vai para o fim, com aviso.

## O que a personalização não muda

Blocos marcados `[invariante]` no método só aceitam acréscimo. Sobrepor vira acréscimo, remover é
recusado, e os dois casos geram aviso:

- `fidelidade-foto-base`: produto igual à foto base;
- `capa-sem-texto`: capa sem texto, selo, logo nem marca d'água;
- `prova-social-real`: prova social só real;
- no perfil da plataforma, os limites que o código impõe (título de 60 caracteres, por exemplo).

Fora do resolvedor e fora do alcance de qualquer personalização: a trava de escrita na API
(`scripts/ml/api.js`), o `--confirmo` de custo das imagens, os quatro checkpoints humanos e os dados
que só o operador dá (preço, estoque, embalagem, garantia, GTIN, categoria).

## Comandos

```bash
npm run personalizacao                                   # o que está personalizado e o que está no padrão
npm run personalizacao -- ver imagens --produto produtos/<slug>   # conteúdo efetivo, com a origem de cada parte
npm run personalizacao -- ver texto --nicho tintas
npm run personalizacao -- ver plataforma --plataforma mercado-livre
npm run personalizacao -- desfazer imagens foto-3-duvidas          # volta esse bloco ao padrão (camada do operador)
npm run personalizacao -- desfazer imagens --nicho tintas          # desfaz o arquivo inteiro daquele nicho
```

O `desfazer` não apaga: move o bloco para `desfeitos.md` na mesma pasta, com a data. Refazer é
copiar de volta.

## Quando o método muda

O `npm run atualizar` compara os arquivos de `metodo/` antes e depois de baixar. Se mudou um bloco
que você sobrepõe, acrescenta ou remove em qualquer camada, ele avisa qual bloco, em qual arquivo
seu e como comparar. Você decide se mantém a sua versão ou desfaz para adotar a nova.

## Como o agente usa

- Antes dos prompts de imagem, do título e da descrição: `npm run personalizacao -- ver <artefato>
  --produto produtos/<slug>`. O conteúdo efetivo substitui a leitura direta de `metodo/`.
- O `prompts-imagens.json` do produto continua sendo o que o `midia:gerar` consome. Muda só de onde
  vêm os prompts que o agente preenche.
- **Ajustar o criador** (CLAUDE.md/AGENTS.md): no fim de cada anúncio, ou quando o operador pedir
  ("quero mudar o jeito das fotos"), o agente junta as correções feitas no processo, propõe os blocos
  e a camada (todo produto, o nicho ou só este produto), mostra o diff e grava com o OK. Na resposta,
  diz qual parte do método foi sobreposta.

## Decisões e alternativas

- **Pasta:** `personalizacao/` na raiz, nicho dentro dela, produto dentro da pasta do produto
  (escolha do operador, 09/12/2026). Alternativa descartada: nicho em `nichos/<nicho>/`, ao lado
  do `nichos/<nicho>.md`. Ficaria tudo do nicho junto, mas compartilhar exigiria copiar duas pastas.
- **Blocos:** título `## nome`, com modo entre colchetes (escolha do operador). Alternativa
  descartada: comentário HTML (`<!-- bloco: x -->`). É mais robusto, mas fica invisível no arquivo
  renderizado e é menos legível para quem abre cru.
- **Remoção:** `[remover]` no título (escolha do operador). Alternativa: uma seção `## remover` com
  a lista. Descartada por ser mais um bloco especial para aprender.
- **`[acrescentar]`** (decisão do agente): sem ele, "sempre põe a medida na foto 3" obrigaria a
  copiar o prompt inteiro, que fica velho na primeira atualização do método.
- **Aviso de atualização por comparação antes/depois** (decisão do agente), sem guardar hash na
  personalização: o arquivo do operador continua só texto que ele lê.
- **Plataforma além do ML** fica para a C4: hoje o contexto `plataforma` escolhe só o perfil
  (`plataformas/<plataforma>.md`). Set de fotos por plataforma entra quando a Shopee existir.
