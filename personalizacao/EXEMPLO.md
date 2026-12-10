# Personalização — modelo

Esta pasta é **sua**: tudo aqui fica fora do git e sobrevive ao `npm run atualizar`. Só este modelo
vai para o projeto. Explicação completa em [docs/21](../docs/21-personalizacao.md).

Você não precisa escrever estes arquivos à mão: diga ao agente o que quer mudar ("nas minhas fotos,
sempre põe a medida na foto 3") e ele propõe o bloco, mostra a diferença e grava com o seu OK.

## Onde cada arquivo vai

O arquivo tem o mesmo caminho do arquivo do método que ele ajusta:

| Para ajustar | Escreva em |
|---|---|
| `metodo/imagens.md` (set de fotos e prompts), em todo produto | `personalizacao/imagens.md` |
| o mesmo, só num nicho | `personalizacao/nichos/<nicho>/imagens.md` |
| o mesmo, só num produto | `produtos/<slug>/personalizacao/imagens.md` |
| `metodo/texto.md` (título, ficha, descrição) | `personalizacao/texto.md` |
| `metodo/plataformas/mercado-livre.md` (perfil do ML) | `personalizacao/plataformas/mercado-livre.md` |

Vale o mais específico: produto > nicho > você > método.

## Os quatro jeitos de escrever um bloco

Exemplo de `personalizacao/imagens.md` (copie só o que quiser usar):

```
## foto-1-capa
Gere uma foto de capa a partir da imagem anexada, em fundo cinza-claro de estúdio,
sombra suave, produto ocupando 80% do quadro.

## foto-3-duvidas [acrescentar]
Sempre mostrar a medida (altura x largura) com cotas ao lado do produto.

## foto-6-na-obra
*Produto em uso, numa obra real.*
Gere uma foto do produto aplicado numa parede de obra, luz natural.

## foto-7-prova-social [remover]

## ordem-das-fotos
foto-1-capa
foto-3-duvidas
foto-2-objecao-principal
foto-4-como-usar
foto-6-na-obra
```

- **Mesmo nome** de um bloco do método: o seu texto entra no lugar.
- **`[acrescentar]`**: o seu texto vai no fim do texto do método.
- **Nome novo**: bloco novo. Com `foto-` e um número no começo (`foto-6-...`), entra no set de
  fotos. O número é só um nome: a ordem vem do `ordem-das-fotos`.
- **`[remover]`**: tira o bloco do método. Apagar o arquivo não remove nada.
- **`ordem-das-fotos`**: a ordem do set, um nome por linha.

Os blocos `[invariante]` do método (produto fiel à foto base, capa sem texto, selo nem logo,
prova social só real, limites da plataforma) só aceitam acréscimo.

## Comandos

```
npm run personalizacao                                   o que está personalizado
npm run personalizacao -- ver imagens --produto produtos/<slug>
npm run personalizacao -- desfazer imagens foto-3-duvidas
```

Para compartilhar com um colega, copie a pasta `personalizacao/` (ou só a de um nicho).
