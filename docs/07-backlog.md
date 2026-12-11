# Backlog
*Atualizado em 11/11/2026 — visitas de concorrente bloqueadas e ritmo do Chrome do projeto (ver RESOLVIDOS).*
*Itens abertos abaixo estão agrupados por execução, decisão pendente e limitação conhecida.*

---

## Como ler esta lista

Três grupos — a contagem atual é **10 para fazer (agrupados em 7 frentes na tabela), 5 parados de propósito e 1 limitação conhecida**:

- **FAZER** — trabalho definido, dá para começar hoje.
- **PARADO DE PROPÓSITO** — esperando uma decisão sua, ou mais pilotos para calibrar. Não é dívida.
- **LIMITAÇÃO CONHECIDA** — não tem solução; fica registrado para ninguém tentar de novo.

**Escopo:** este backlog é do **método e da engenharia** do pipeline. Pendência de *dado de produto*
(atributo faltando, GTIN, medida de embalagem) não entra aqui — mora em `produtos/<slug>/`, junto do
produto a que pertence. Decidido em 07/09/2026.

---

## FAZER  *(12, em ordem de prioridade — reorganizado em 07/10/2026)*

| # | Item | Depende de | Estado |
|---|---|---|---|
| 1 | **19.** Posição depois de publicar | nada | linha de base medida em 07/10; repetir semanal |
| 2 | **26.** Catálogo × categorias | OK do operador para qualquer escrita | leitura pronta (`ml:catalogo-status`); vínculo pendente |
| 3 | **1 + 17 + 15 + 16.** Piloto em nicho distante | produto, categoria, top-3 e 2 links do operador | parado nos inputs |
| 4 | **23.** Repositório público | decisão sobre a trilha Hermes | v3 no ar em 11/11 |
| 5 | **20.** Fidelidade do rótulo nas imagens | nada | **resolvido em 09/12** (imagens 2.0 em `metodo/imagens.md`); teste no ChatGPT/Gemini opcional |
| 6 | **22.** Prova social real | 30 dias de anúncio (a partir de 05/11) | aguardando data |
| 7 | **27.** Trilha Shopee | decisão de começar | por último, por decisão de 07/10 |

### 19. Acompanhar a posição depois de publicar — **prioridade 1**
A metodologia (Parte II-B) manda medir a posição em pelo menos 5 palavras-chave, semanal para
produto de pouco volume. `ml:posicao` grava o histórico em `produtos/<slug>/posicao.csv`, contando só
orgânicos e separando patrocinado, card sem ID e fora da primeira página.

**Feito em 07/10:** linha de base do anúncio do piloto de 06/10 em 6 termos tirados do dossiê
(autocompletar do ML). Na primeira rodada real, a busca quebrou num termo porque o ML redirecionou a
página depois do carregamento (`document.body` nulo); `ml:busca` agora espera o documento novo e,
se o contexto cair, conta como tentativa vazia e tenta de novo em vez de derrubar a rodada.

**Falta:** repetir na semana seguinte (mesmos termos), comparar com a hipótese registrada e só então
conversar sobre ajuste — sem editar anúncio automaticamente. Primeira página só: fora dela não é
"posição zero".

### 26. Catálogo × múltiplas categorias — **prioridade 2**
Apurado em 07/10: `GET /items/<id>/catalog_listing_eligibility` (estável em 3 leituras) responde,
para anúncio próprio, `CATALOG_PRODUCT_ID_NULL` (sem produto de catálogo ligado) ou
`ALREADY_OPTED_IN` (já tem anúncio de catálogo ligado). Virou **`ml:catalogo-status`** (só leitura,
`--conta` para todos): mostra o par tradicional + catálogo de cada produto, a categoria de cada
anúncio e acusa produto de catálogo vendido em mais de uma categoria. Na conta real, o painel já
faz o vínculo em vários produtos — o pipeline é que nunca fez.

A coleta já guarda um schema por categoria aprovada, `ml:conferir` valida cada oferta contra o
schema da sua categoria e `ml:catalogo` aceita `--categoria` repetido (num teste real, dois filtros
devolveram a **mesma lista**: o comando avisa e não trata isso como prova de nada).

**Falta, nesta ordem:**
1. apurar o status `LOOPING_ITEM`, que apareceu em dois anúncios ligados a produto mas sem anúncio
   de catálogo — não agir sobre ele antes de saber o que significa (`COMPETING` já foi apurado em
   19/10: é o próprio anúncio de catálogo competindo);
2. o operador olhar os anúncios só orgânicos e dizer se algum tem catálogo equivalente (checkpoint 3);
3. comando de vínculo **com trava** (prévia, `--confirmo`, conferência depois), apurando antes o
   contrato de escrita do ML. `ml:publicar` hoje não manda `catalog_product_id`.

### 1. Testar o método num nicho distante do atual — **prioridade 3**
*Um piloto só fecha os itens 1, 17, 15 e 16 juntos.* Falta rodar um produto de outro nicho de ponta
a ponta para ver o que no método ainda é específico de tinta/impermeabilizante.

**Parado nos inputs do operador:** produto e categoria (o nome basta; o agente propõe o ID). Desde
19/10 o `ml:coletar --sondar` propõe as top-3 sem precisar delas, e sem os 2 links ou sem pesquisa
a coleta roda e avisa — mas o piloto deve trazer os dois, para medir o método inteiro.

### 17. Etapa A num comando só — **vai junto com o piloto**
`ml:coletar` em dois momentos (19/10): `--sondar` (sugestões + busca, antes do checkpoint 1) e
`--executar` (schema e tendências por categoria, referências marcadas próprio/concorrente, fotos e,
pelo Chrome ligado por padrão, sugestões, busca e páginas), com resumo factual que traz a 1ª página
de cada termo. Falta rodar num produto novo de ponta a ponta; o esqueleto não é um dossiê julgado.

### 15. Chrome do projeto: medir em volume — **vai junto com o piloto**
- rodar um produto inteiro só com `ml:busca`/`ml:sugestoes`/`ml:pagina` e anotar se o ML bloqueia
  em algum volume (até agora ~40 páginas, nenhum bloqueio; um redirecionamento corrigido em 07/10);
- desde 11/11 há teto diário de páginas (80; 40 desde 17/11, depois da barreira de 16/11) e pausa de 6 h
  depois de barreira: medir se o teto aperta
  num dia de vários produtos (`.chrome-ml/ritmo.json` guarda o contador);
- `ml:pagina` lê só as avaliações que a página mostra (as ~5 primeiras);
- os seletores são do layout de 10/2026. Quando o ML mudar, o comando falha com "nenhum anúncio
  lido" em vez de salvar vazio.

### 16. Descoberta mais barata com a busca — **vai junto com o piloto**
`ml:descobrir` faz ~1.300 chamadas e não enxerga quem nunca entrou em catálogo (item 14). A 1ª
página de `ml:busca` traz tradicionais e catálogo, com id, preço e patrocinado. **Decidido em 19/10:**
ordem fixa no docs/02 — links do operador → `ml:busca` → destaques (se catálogo) → `ml:descobrir` só
se faltar concorrente. **Falta:** no piloto, rodar busca e descobrir uma vez no mesmo produto e
registrar aqui a comparação.

### 23. Repositório público dos mentorados — **prioridade 4, ação do operador**
O mecanismo está pronto (versão com tag, novidades no `atualizar`, filtro de ids da conta).
**v2 no ar em 11/11/2026** (`main` em `b049aff`, tags `v1` e `v2` no remoto; a `v1` não tinha
subido até então). Conferido com um clone em v1 rodando `npm run atualizar`: avança para a v2 e
mostra as novidades. **Saiu antes do piloto, por decisão do operador em 11/11**, contra a cadência
abaixo: a revisão de 19/10 e o `ml:coletar` estão com os mentorados sem terem rodado num produto
real de ponta a ponta. **v3 no mesmo dia** só com os ajustes opcionais do Chrome no `.env.example`
(a v2 os anunciava sem estarem lá). O que o piloto ensinar vai na próxima versão. Falta:
- **decidir** se a trilha Hermes ("em teste") fica publicada ou sai até o teste fechar;
- **cadência:** publicar por lote validado num produto real, não a cada commit, com uma seção nova
  no `NOVIDADES.md` escrita na hora de publicar.

### 20. Fidelidade do rótulo nas imagens — **prioridade 5, gasta crédito**
O gpt-image-2 acerta o texto grande do rótulo e embaralha o miúdo. Testar: (a) edição com máscara,
gerando só o fundo e deixando o pote da foto base intacto; (b) capa com a foto real sobre fundo
gerado. Medir custo e resultado antes de mudar o padrão. Cada teste pede OK de custo.

**Teste de 09/12/2026 (issue #4): o prompt B vira o padrão.** Produto de teste: Cortina Líquida
(anúncio da conta), o pior caso. Mesmo modelo (`gpt-image-2`), 1200×1200, medium, a mesma foto base.
Foram 2 fotos (capa e foto 3) × 2 prompts × 2 tentativas, com 8 imagens a ~US$ 0,08 cada, ~US$ 0,64
no total. A avaliação foi às cegas, com X e Y sorteados por foto.
- Texto miúdo do rótulo (linhas como "Proporciona acabamento fosco…"): **B acertou 4 de 4**
  tentativas e **A errou 4 de 4** ("Preparacoe", "Alta vejpdade", "Raol aplicação").
- O operador não viu diferença no tamanho normal ("estão todas iguais") e deixou a escolha comigo.
  Pela regra fixada antes, B empata nos outros critérios e ganha em fidelidade e em texto correto,
  sem piorar a capa. Com o zoom do ML, o texto miúdo aparece para quem compra.
- O que fez a diferença foi **transcrever o rótulo palavra por palavra entre aspas**, no lugar de
  "mesmos textos". A máscara (a) não foi necessária. A ideia (b) fica para quando um rótulo resistir
  à transcrição.
- Defeito do B: escrito como "1,5 m x 1,6 m" nas laterais, o número saiu duas vezes. A orientação
  agora é "cada medida uma vez, no seu lado".
- O visual ficou igual de propósito, porque a cena foi mantida. Visual novo foi outro teste.

**Visual novo (09/12):** foram duas direções na foto de benefícios da Cortina (~US$ 0,16). O operador
aprovou a **editorial** (banheiro claro, luz natural, "Privacidade sem perder a luz") e recusou a
arte de campanha (degradê azul, título gigante).

**Lógica do set (09/12, definida pelo operador): cada foto quebra uma objeção ou dá um motivo de
compra.** Fontes: perguntas, pontos fortes do produto, reclamações dos concorrentes, pontos fortes
dos concorrentes que o nosso também tem, e modo de preparo ou uso. Antes dos prompts, o agente monta
um mapa de objeções e leva ao operador junto com o custo. Dado sem fonte fica fora da foto. Com a
autorização do operador, dado de produto similar vale, desde que fique marcado como tal na
`entrada.md`.
- Set da Cortina feito assim (`produtos/_teste-c3c-set-objecao/`, 7 imagens, ~US$ 0,56): capa,
  "Privacidade sem perder a luz" (antes e depois), onde aplicar (+ tijolo de vidro), como aplicar em
  4 passos, rendimento numa janela de 1,5 × 1,6 m, e "sem cheiro forte". **Aprovado pelo operador
  como o novo padrão.** Todo o texto novo saiu correto.
- Ficaram sem resposta, e fora das fotos: de que lado do vidro aplicar e como evitar marca do rolo.
- Rendimento: nenhuma fonte diz se os 2,5 m² valem para todas as demãos. Há o indício de uma
  avaliação real de concorrente (250 mL numa janela de 1,60 × 1,60 m em 3 demãos).

**Resolvido em 09/12/2026.** A versão 2.0 está em `metodo/imagens.md`: rótulo transcrito, ordem de
prompt do guia da OpenAI, lógica de objeção, estilo editorial e 7 formatos de foto. Custo total da
issue: 17 imagens, ~US$ 1,36. Fica em aberto, como opcional:
- o operador colar o prompt no ChatGPT ou no Gemini, para confirmar o modo sem API
  (`produtos/_teste-c3-cortina/B-para-colar.md`);
- testar os modelos `gpt-image-2.5`/`2.6` que já aparecem na conta, com o preço apurado antes;
- a personalização de inspiração nos concorrentes (fotos 6 a 8) se soma ao set de 7 do método, e
  hoje dá 10 fotos. O operador decide se mantém as duas.

### 22. Prova social real depois das primeiras vendas — **prioridade 6, a partir de 05/11**
A foto 5 do piloto de 06/10 ficou sem prova social. Aos 30 dias: `ml:pagina` no próprio anúncio; se
houver avaliação boa e útil, gerar a foto 5 com ela (só texto real).

### 27. Trilha Shopee — **por último, por decisão do operador (07/10)**
A metodologia externa tem seção própria de criação de anúncio na Shopee; este repo só implementa
Mercado Livre. Quando abrir: reaproveitar ficha de entrada, evidências, aprendizado do nicho e fotos,
mas com título/descrição/ficha/variações e validação próprios da Shopee, sem levar limites nem payload
do ML. Primeiro piloto manual; API só depois de apurar autorização e contrato dos campos.

### 28. Modo sem API: piloto de ponta a ponta — **fechado no kit em 10/12 (issue #2)**
Piloto aberto em 09/12 com o **verniz multiuso base água** do operador, numa cópia do projeto do jeito que o
mentorado recebe (`Projects\piloto-sem-api-verniz`: v4 sem commit, sem `.env`, token nem produtos do
operador, `Modo: sem API`). Chegou à Etapa A: sugestões, buscas e 10 páginas de concorrentes lidas pelo
Chrome do projeto (17 páginas em 09/12 e 1 em 10/12, sem barreira). Em 10/12 seguiu até o kit:
dossiê, top-3 confirmadas, título A escolhido, descrição, mapa de objeções, 6 prompts de foto e
`kit-anuncio.md`, todos na pasta do piloto. Parado nos dados que só o operador dá (categoria, tipo,
preço, estoque, garantia, GTIN, embalagem) e na geração das fotos. O que travou ou se aprendeu:
- **"Este é o meu produto" não tem prova sem API.** O operador indicou o catálogo de outro verniz da mesma fábrica
  (resinas, ceras e fungicidas, para parede), mas o folheto e a FISPQ dele são do Verniz
  Multiuso Base Água, cujo catálogo é outro (descrição igual ao folheto: NBR 11702 tipo 4.3.2.1,
  copolímero acrílico, 50 m²/demão). Só a comparação da página com o folheto pegou. O manual/03 ganhou a
  regra: comparar a página indicada com o rótulo e parar se não bater.
- **O Chrome do projeto não lê perguntas** nem "outras opções de compra" do catálogo. Sem API, as
  perguntas só vêm do operador (texto ou print). O manual/03 dizia que o agente lia; corrigido.
- **Teto e porta do Chrome são por pasta** (`.chrome-ml/ritmo.json` de cada cópia). Duas pastas no
  mesmo dia somam até 80 páginas. No piloto: `ML_CHROME_PORTA=9335` e `ML_CHROME_LIMITE_DIA=20`. A
  fila de produtos (C5) e quem roda mais de uma cópia precisam de um teto por máquina.
- **Lista de sugestões não se copia:** ela fecha ao tentar selecionar. No plano B, o manual pede print.
- **Qual produto é** (Base Água × Antiderrapante) estava PENDENTE desde 18/11; resolveu-se só no
  piloto (Base Água). Não é do modo sem API, mas atrasou a Etapa A.
- **Acabamento:** a descrição técnica do fabricante diz semibrilho; "ótimo brilho" é frase de capa.
- **O operador não tinha o rótulo.** Decidiu (10/12) usar a ficha do fabricante reproduzida no
  catálogo do mesmo produto. O manual/03 não prevê isso: falta dizer que dado do catálogo é aceito
  com a autorização dele e marcado "catálogo" na `entrada.md`.
- **Foto base sem API não tem comando.** O `ml:fotos` usa `/products` (401 sem token) e o
  `ml:pagina` não baixa a galeria. Saiu com um script avulso no Chrome do projeto (1 página), lendo
  `img[data-zoom]`. Vale um `ml:pagina --fotos`. A foto 01 do catálogo parece redesenhada (letra do
  rótulo diferente da foto real de outro vendedor e do folheto); usar foto de outro vendedor em
  anúncio sem catálogo pode gerar denúncia. A foto própria do operador continua sendo o certo.
- **Prova social sai do set** no anúncio sem catálogo: as avaliações lidas são do catálogo, de vários
  vendedores.

**Fechado por decisão do operador em 10/12** ("já tá ótimo com o que foi gerado"): o modo sem API levou
um produto real da sondagem até o kit pronto para colar. **Não foi testado:** gerar as fotos no
ChatGPT/Gemini, o formulário do ML (o que ele pede, se o título trava por ali) e se o produto feito sem
API serve depois no modo com API (história 7 da spec #1). Fica para o primeiro mentorado que publicar
por este modo. Próximos itens que saíram do piloto: `ml:pagina --fotos` e a regra do "sem rótulo"
no manual/03.

### 29. Piloto do aluno pelo Hermes — **fechado no kit em 11/12 (issue #6, fase 1)**
Simulação do mentorado: perfil `aluno-teste` do Hermes (assinatura do Claude, sem memória da conta),
clone limpo do repositório público v4 em `Documents\teste-aluno\criacao-anuncio`, modo sem API, sem
ferramenta de pesquisa. Produto: uma cortina líquida de 260 g do operador, já publicada pelo método com o Claude,
para comparar. O "aluno" (o Claude, fazendo o papel) respondeu só com dados que o operador já tinha
dado para esse produto. Cinco mensagens, cerca de 20 minutos de Hermes, 10 páginas do ML pelo Chrome
do projeto (`ML_CHROME_PORTA=9336`, teto 20), nenhuma barreira.

O que deu certo sem ajuda: configuração do clone novo (`.env` vazio, `OPERACAO.md` com `Modo: sem
API`, `verificar --sem-api`, `npm test` 75/75), arquivo do nicho, `entrada.md`, sondagem, leitura dos
3 links, descarte das avaliações do Dry Levis e do LT Shiner de catálogo (produto multiuso, de parede),
parada no checkpoint 1, 3 títulos sem escolher por ele (título irreversível), garantia e GTIN pedidos
com motivo, prompts no padrão Imagens 2.0 com o rótulo transcrito, foto de prova social fora do set,
kit completo. Na conferência pedida, achou sozinho mais três frases sem fonte nos prompts e perguntou
o que só o aluno sabe. No fim fez o "ajustar o criador": propôs, perguntou a camada e só gravou com o
OK (`personalizacao/texto.md`, fora do git; `npm run atualizar` continuou liberado).

O que errou e só corrigiu quando cobrado:
- **Chamou contagem de resultados da busca de "volume"** ("cortina líquida para vidro, maior
  volume"). Sem ferramenta paga não há volume; o `ml:busca` mede concorrência. Um dos três termos não
  tinha nenhuma sugestão do ML e foi trocado.
- **Descrição e prompts com frase sem fonte:** "o suficiente para uma janela de tamanho médio", "sem
  bloquear a luz natural" (frase de concorrente), "demãos finas".
- As duas regras viraram personalização do aluno de teste. **Proposta:** subir as duas para o
  `metodo/` (blocos `titulo-sem-pesquisa` e `descricao-objecoes`), porque o erro não é do nicho e o
  aluno real não vai saber cobrar. **Feito em 11/12** com OK do operador: as duas regras entraram
  nos blocos do `metodo/texto.md` e na seção v5 do NOVIDADES (data a preencher ao publicar).

Achados do Hermes:
- **O modelo pôs 60 s de limite no terminal** e o `ml:coletar --sondar` foi cortado (código 124); ele
  rodou de novo e duplicou a sondagem. O padrão do Hermes é 180 s. Aviso no manual do Hermes.
- O raciocínio aparece em inglês no terminal ("Thought"); as respostas vieram em português.
- A ferramenta de escrita do Hermes recusa sobrescrever arquivo existente; ele contornou com patch.

**Não testado:** gerar as fotos, o formulário do ML e a publicação pelo cartão de aprovação; o Hermes
Desktop nesta rodada (foi pelo terminal); máquina sem Hermes instalado (passos 1 a 4).

## PARADO DE PROPÓSITO  *(5)*

### 9. Sincronizar o núcleo de apuração — **esperando decisão sua**
`scripts/apuracao/` é cópia do skill `apuracao-de-api` (`~/.claude/skills/apuracao-de-api/nucleo/`).

**Comparado arquivo a arquivo em 06/09: a única diferença são as extensões `.ts` nos imports.**
Nos 6 arquivos (`achatar`, `auditoria`, `busca`, `catalogo`, `sinonimos`, `tipos`), **zero linha de
lógica diverge.** O canônico escreve `from "./tipos"`; a cópia daqui escreve `from "./tipos.ts"`,
porque Node puro exige o caminho completo e não resolve extensão sozinho.

*Opções:* (a) o canônico adota `.ts` e quem usa bundler liga `allowImportingTsExtensions` no
tsconfig — **extensão explícita funciona nos dois mundos, sem extensão só funciona com bundler**;
(b) cada projeto Node puro repete o ajuste na cópia.

**Recomendação: (a).** É um flag de tsconfig no Rota da Conta contra repetir o ajuste para sempre.
Mas mexe em outro repo, então é decisão sua. **Não mexi no canônico.**

### 10. Vídeo — **manual por decisão, não por adiamento** *(revisto em 07/09)*
**Não entra no pipeline automatizado, nem depois.** Automatizar vídeo somaria uma segunda chave paga
(Google/Veo), custo por segundo — a parte cara do processo inteiro — e um passo de upload no YouTube.
Para o operador é incômodo; para quem adotar o método, pode ser o custo que faz desistir.

**Fica assim: prompt documentado, execução manual.** O operador **já tem prompts que geram vídeo bom**
e usa direto na ferramenta dele.

*Próximo passo quando ele quiser:* trazer esses prompts para `prompts/` (como já é o
`prompts/imagens-set-anuncio.md`), para o método ir junto quando o processo passar para outras
pessoas. Isso vale **antes** de qualquer automação — o prompt é o ativo, a chamada de API é o barato.

*Só depois disso:* confirmar como o ML aceita vídeo hoje (historicamente `video_id` de YouTube, o
que adiciona um passo de upload) e medir o custo por segundo, que é a parte cara.

### 11. Empacotar o processo para outras pessoas — **documentação estruturada em 10/09**

**DECISÃO: distribuir o código e o como usar. Nada é operado pelo dono do repo.**
Cada pessoa cria a própria conta de desenvolvedor no ML, usa as próprias chaves, faz a própria
busca de concorrentes e assina o próprio Nubimetrics se quiser.

Isso mata três riscos sem trabalho nenhum:
- **Termos de uso do ML** — deixa de ser pergunta. Cada um é seu próprio app publicando na própria
  conta; ninguém publica por terceiro.
- **OAuth multiusuário** — não existe. O operador nunca toca em `refresh_token` de outra pessoa.
- **Custo de API** — de cada um.

*Sobra um risco:* quando o ML mudar endpoint, o código dos outros quebra. Sem obrigação contratual,
mas é reputação. **Deixar explícito no README** que a manutenção acompanha o uso dele, não um SLA.

**FEITO:** método e operação foram separados. O manual agora tem instalação escrita, primeiro
anúncio, roteiro curto de gravação e um `OPERACAO.example.md` sem dados reais. O clone novo também
tem onboarding explícito em `AGENTS.md` e `CLAUDE.md`.

*Continua esperando:* gravar o vídeo de distribuição, testar um piloto em nicho distante e decidir
se ainda faz sentido criar um comando de setup guiado depois de observar o onboarding pelo agente.

### 12. Tornar o processo visível — **metade destravada**
Extensão do item 11, do lado de *mostrar* e não de empacotar. São três públicos, e só um depende da
Fase 0:

| Público | O que precisa ver | Bloqueado? |
|---|---|---|
| O operador, acompanhando | estado de cada produto no pipeline | **sim** — precisa de mais produtos |
| Quem avalia se quer o método | o que é, o que resolve, o que exige | **não** — dá para fazer hoje |
| Quem está rodando | onde parou, qual checkpoint falta | depende do setup do item 5 |

**Lovable — avaliado em 07/09. Não para a aplicação; sim para a vitrine.**
Lovable constrói app web; ele não roda este pipeline — o trabalho é o Claude Code lendo os
documentos, e os scripts mexem em arquivo local com o token daquela pessoa. E o Remix
**contradiz a decisão do item 5**: distribuir hoje custa zero (é um repo); exigir conta e créditos
Lovable adiciona um pré-requisito pago na frente disso. Onde encaixa é a **página que explica o
método e linka o repo** — o operador já tem créditos e o Lovable faz página polida bem.
*Artifact* se for só para ele acompanhar (não gasta crédito); *Lovable* se for porta de entrada
pública que ele vai iterar.

**Vercel / Cloudflare — avaliado em 06/09, resposta: não agora.** Não é briga de fornecedor, é que
não existe app para hospedar: o que faz o trabalho é o Claude Code lendo estes documentos, não um
endpoint. Hospedar significa *construir* um app novo (Agent SDK + fila + banco), não fazer deploy do
que existe. E o custo real não é o hosting, é o que vem junto:
- **OAuth multiusuário** — guardar `refresh_token` de terceiros, que o ML rotaciona a cada uso.
  Vira responsabilidade sobre segredo de outra pessoa. Mesmo problema em qualquer fornecedor.
- **Termos de uso do ML** para app que publica em nome de terceiros — já listado no item 11 (empacotar), e
  continua sendo pré-requisito. Hospedar não responde, só aumenta a exposição.
- **Custo da OpenAI vira do host.** Hoje a chave é do operador e ele gera imagem do produto dele.
- **Formato errado para serverless.** Coleta + 5 imagens leva minutos; função serverless morre em
  segundos a poucos minutos. Precisaria de fila e jobs — mais peça para manter.

*Quando reabrir:* só se o usuário-alvo for alguém que **não vai instalar o Claude Code**. Aí é outro
produto e a decisão é de modelo de negócio, não de deploy. Se chegar lá, a forma é app de job em
background — e nesse formato uma VM simples compete de igual para igual com os dois.

### 13. Consolidar os métodos de busca — **parte prática vai no code review**
Hoje a descoberta é uma coleção de caminhos achados por tentativa: `/highlights`, varredura
paginada do catálogo, expansão de família, página de vendedor no Chrome. Funciona, mas é
artesanal e faz muita chamada.

*Mudou de peso em 06/09:* com a **Fase 0** (links validados pelo operador) a descoberta automática
deixou de ser o caminho principal — virou o complemento que acha quem ele não conhece. Menos
urgente, e o alvo agora é "gastar menos chamada para ampliar", não "achar sozinho".

**Contado em 07/09 — o item estava mal parado.** Uma execução típica faz **~1.300 chamadas, todas
sequenciais**: 1 highlights + 6 de varredura + 80 de expansão de família + ~200 para filtrar vendedor
ativo + ~1.050 medindo visitas (175 vivos × 5 itens + nome). É por isso que o script avisa
"isso demora".

**A parte que dói tem conserto hoje, sem histórico nenhum** — e vai junto com o code review
(combinado com o operador em 07/09):
- **paralelizar em lotes** — o padrão já existe no repo (`Promise.all` no `ml:catalogo`);
- **parar de medir visitas dos 175** — medir só dos ~30 com mais vendedores, que são os únicos que
  chegam ao ranking de qualquer jeito.

**A parte que precisa de histórico** (e pode nunca valer a pena): o fluxo decidir sozinho quando
expandir família, quando ir ao Chrome e quando já tem o suficiente. Com a Fase 0, a descoberta
automática virou complemento — essa ambição perdeu quase todo o valor.

---

## LIMITAÇÃO CONHECIDA  *(1)*

### 14. Concorrente que nunca entrou em catálogo é invisível para a API
**Descoberto em 30/08: a página de vendedor renderiza sob automação.**
`lista.mercadolivre.com.br/_CustId_<SELLER_ID>` devolveu 48 anúncios com título e preço.
Fluxo: `ml:descobrir` acha os catálogos → `ml:produto` dá os `seller_id` → a página de cada
vendedor entrega **todos** os anúncios dele, tradicionais inclusive.

*Ainda escapa:* vendedor que **nunca** entrou em catálogo (TINTROX e ART FIX parecem ser o caso).
Para esses não há caminho — testados e reprovados: `/users/$ID/items/search` de terceiro (403),
`_CategoryId_` na lista, URL amigável de categoria, e a busca por termo.

**Feito em 06/09: o buraco deixou de ser silencioso.** `ml:descobrir` agora fecha a saída avisando
que a lista **não é completa**, explicando por quê (só enxerga quem passou por catálogo) e mandando
colar a URL de quem faltou (`ml:referencia`). Antes a lista parecia completa e não era — que é o
erro caro, porque ninguém vai atrás do que não sabe que falta.
*Continua aberto* só o que não tem solução por API. O contorno é a Fase 0.

**Não é tarefa — é o teto da API.** Fica aqui para ninguém gastar tempo tentando de novo.
O contorno (você cola a URL) é a Fase 0, e já está no processo.

---

## RESOLVIDOS

- ~~**Visitas de concorrente sumiam em silêncio**~~ → **feito em 11/11.** Desde out/2026 o ML dá 403
  para visitas de anúncio de outro vendedor (o próprio continua aberto). `ml:demanda`, `ml:referencia`
  e `ml:descobrir` mostravam "sem dado" ou 0 e o ranking da descoberta virava empate. Agora o bloqueio
  aparece escrito; `ml:demanda` falha alto sem nada medido; `ml:descobrir` testa em 3 produtos e, se
  bloqueado, ranqueia por mais vendidos e total de perguntas. `ml:produto` passou a trazer a descrição
  dos concorrentes pela API (aberta; no catálogo o texto costuma ser o mesmo entre vendedores).
- ~~**Navegador logado no processo**~~ → **feito em 11/11, decisão do operador.** O ML só é aberto pelo
  Chrome do projeto (anônimo, sem login). Claude in Chrome, extensão, controle do computador e
  navegador embutido saíram do CLAUDE.md/AGENTS.md e dos docs; o snippet manual de avaliações saiu.
  Ritmo em `chrome.ts`: pausa de leitura, teto diário, pausa de 6 h após barreira, cache de 12 h.
  Disfarce de automação, troca de IP e captcha ficam de fora de propósito. Aviso de risco no README.
- ~~**Revisão do lote do Hermes de 07–08/10**~~ → **feito em 19/10**, em 8 commits no branch
  `hermes-0710` (o lote original guardado intacto antes, em `1f8074c`). Coleta em dois momentos
  (`--sondar` antes do checkpoint 1, `--executar` depois), que roda e avisa sem os 2 links ou sem
  pesquisa, em vez de recusar; Chrome por padrão; ordem fixa da descoberta. Categoria pelo nome, com o
  agente propondo o ID. `ml:referencia` marca link próprio × concorrente. `ml:proximo` pelos
  checkpoints do CLAUDE.md, uma oferta por vez no multicategoria, sem chegar à revisão com PENDENTE.
  Evidência só para promessa, objeção pelo número (§5.n). `nichos/<nicho>.md` local e "Minhas
  preferências de anúncio" no `OPERACAO.md`. Campos de catálogo apurados no glossário (achou
  `COMPETING`), `--conta` paginado. Briefing de monitoramento em Laravel saiu do repo; o raio-x da
  conta virou docs/19 (lido, não apurado). 35 testes. (19/10)

- ~~**Ficha completa antes de publicar (18)**~~ → **feito em 06/10.** `oferta.json` exige
  `garantia` (`fabrica`/`vendedor`/`sem` + prazo) e o `montarPayload` manda `sale_terms`
  (dry-run no ML aceitou por nome); sem GTIN, aviso + `sem_gtin_motivo`. Novo `ml:conferir` antes
  da Parada 2: título final com COLOR + FINISH, ficha × schema × concorrentes, GTIN, garantia,
  objeções do dossiê a casar com a descrição e pendências do `entrada.md`. AGENTS, TEMPLATE-entrada
  e docs/03 pedem garantia, GTIN e as respostas às dúvidas antes da revisão. Os 6 anúncios do
  pipeline que estavam sem garantia foram corrigidos com OK do operador. 4 testes novos. (06/10)
- ~~**`ml:editar` com trava (21)**~~ → **feito em 06/10.** Garantia, atributo ou descrição de anúncio
  publicado: mostra antes/depois, só grava com `--confirmo`, recusa anúncio de outra conta e confere
  título, status, preço e contagem de atributos. Usado nos 5 anúncios da garantia. O `ml:publicar`
  grava os ids das fotos subidas no `oferta.json`. (06/10)
- ~~**`ml:saude` (24)**~~ → **feito em 06/10.** `/item/<id>/performance` apurado (estável) e virou
  comando: nota, nível e só as regras PENDING; `--conta` ordena todos os ativos do pior para o melhor.
  É o passo 10 do docs/03. (06/10)
- ~~**Lições só na skill do Hermes (25)**~~ → **feito em 06/10.** PUT de um atributo e garantia em
  `sale_terms` no docs/06; custo de imagem no topo e a armadilha da crase no AGENTS/CLAUDE;
  `/performance` no docs/06 e no docs/03. (06/10)
- ~~**Defeitos do Chrome do projeto (15, revisão de 06/10)**~~ → **feito em 06/10.** Sessão em contexto
  isolado (`Target.createBrowserContext`, descartado no fim) — vale mesmo se a janela foi aberta sem
  `--incognito`; espera a página NOVA (marca o documento anterior) e acabou a 1ª busca vazia; comando
  CDP com tempo limite e erro se o Chrome fechar; `ml:busca` sem card tenta de novo e falha sem
  salvar; `ml:pagina` falha sem título; limpeza das avaliações virou `limparAvaliacao()` com teste. (06/10)
- ~~**Mecanismo do repositório público (23, parte técnica)**~~ → **feito em 06/10.** `NOVIDADES.md`
  versionado: a 1ª seção vira a mensagem do commit público e a tag (`v1`, `v2`…), e o
  `npm run atualizar` passa a mostrar o corpo (a lista de novidades), não só "Atualiza a partir de…".
  O filtro do `publicar-repo` barra ids de anúncio/produto da conta (retrato local + API) e confere a
  mensagem; ids próprios em docs/15, docs/16, `recriar.ts` e `sugerir-catalogo.ts` viraram fictícios.
  `npm run verificar` avisa quando falta o Google Chrome. (06/10)

- ~~**Puxar dados do ML além da API**~~ → **feito em 06/10.** Navegador headless (Playwright, Hermes,
  `web_extract`) é bloqueado pelo ML; Chrome normal com perfil separado (`.chrome-ml/`), dirigido por
  CDP com o `WebSocket` nativo do Node, passa. Viraram `ml:busca` (total de resultados + 1ª página,
  patrocinados marcados), `ml:sugestoes` (autocompletar, que dá 403 fora do navegador) e `ml:pagina`
  (anúncio de terceiro, ficha, descrição, avaliações). Operador liberou busca pelo Chrome e escolheu
  perfil separado. Sem dependência nova; 2 testes de funções puras em `chrome.test.ts`. (06/10)

- ~~**README defasado**~~ e ~~**separar método de negócio**~~ → feitos juntos em 07/09, porque um
  dependia do outro.
  **README reescrito do zero, genérico:** o que é preciso antes de começar (com custo de cada
  item), instalação, as 4 fases com os 4 checkpoints, **os 23 comandos** em tabelas por etapa,
  estrutura, regras inegociáveis e limites conhecidos. Sem um exemplo do negócio de ninguém — só
  placeholders (`MLB<categoria>`, `"<termo>"`).
  **`produtos/` e `OPERACAO.md` saíram do git** (32 MB, dossiês, imagens e 164 perguntas reais de
  clientes — dado de terceiro).
  **`OPERACAO.md`** (local) recebeu o que é do operador: conta, app, produtos rodados, ferramentas
  de pesquisa e preferências. O `CLAUDE.md` manda ler esse arquivo se ele existir.
  **Varredura completa:** 150 substituições nos docs + código, prompts, snippets e o fixture do
  teste. Nenhum arquivo versionado cita marca, conta, user id, produto ou nome de pessoa.
  A troca em massa quebrou dezenas de frases ("depois do o segundo piloto", "piloto do piloto") —
  todas revisadas e reescritas à mão. (07/09)

- ~~**Achados menores do code review**~~ → **code review encerrado, tudo aplicado.** (07/09)
  - `enviarDescricao` passou a exigir `confirmado`, vindo do `--confirmo` nos dois chamadores.
    `validar` continua auto-confirmado, agora **justificado onde se lê**: `/items/validate` não cria
    nada e é o próprio dry-run — exigir confirmação ali mataria a trava que mais importa.
  - As checagens de descrição viraram `avisarSobreDescricao()`, e o `recriar` passou a usá-las: a
    cópia vem de um anúncio antigo e podia carregar vício sem ninguém ver. Seguem **avisos**, não
    erros — travar impediria consertar um título, que é para o que o `recriar` existe.
  - `testar-chaves` **parou de imprimir pedaço da chave** (imprimia 6 primeiros, 4 últimos e o
    tamanho). Agora só diz "chave presente". Importa porque essa saída aparece em gravação de tela.
  - **Google/Gemini saiu do `testar-chaves` e a `GOOGLE_API_KEY` saiu do `.env.example`** — era a
    única referência no repo inteiro, e vídeo é manual por decisão. Uma API paga a menos para quem
    for adotar o método.
  - `ml:meus-anuncios` documentado no [docs/08](08-processo-completo.md) como utilitário **fora das
    fases** — retrato da conta, não passo do pipeline.

- ~~**Busca sequencial de 5,2 min**~~ → os passos 3, 4 e 5 do `ml:descobrir` rodam em lotes de 8
  (`emLotes`, local ao arquivo — um chamador só não vira módulo compartilhado). Medido na mesma
  categoria e mesmos termos: **1m36s → 25s, 3,9× mais rápido.**
  **Mesmo resultado, provado:** 72 itens nos dois, mesma ordem, mesmos ids, vendedores, preços e
  itens — idêntico ignorando `visitas30d`, que diferiu em 1 visita em 2 dos 72 porque as execuções
  foram com 1,5 min de intervalo e o tráfego é real.
  *Não* se cortou chamada: o ranking é por visitas, então filtrar antes derrubaria o produto de
  poucos vendedores e muito tráfego. (07/09)

- ~~**Helpers duplicados em 7 arquivos**~~ → `pega` e `brl` foram para `scripts/cli.ts`; `opc` foi
  para `scripts/ml/api.js`, ao lado do `ml()` que ele embrulha. A separação é de propósito:
  `scripts/midia/` usa `pega` sem arrastar o cliente do ML junto. 10 arquivos atualizados, todos
  verificados com **execução real** — carregar sem erro não bastava: `demanda.js` e `produto.js`
  passaram no teste de carga e quebravam com argumento de verdade, porque os `.js` usam aspas
  simples e a primeira passada não pegou o import. (07/09)

- ~~**`ml:catalogo` escondia metade dos candidatos**~~ → o `slice(0, 10)` saiu; lista **todos** os
  20, como o [docs/08](08-processo-completo.md) manda. A ordenação por semelhança continua (é útil
  para ler), mas não corta mais — cortar por ela esconderia justamente o catálogo certo de nome
  diferente, que é o erro que o Checkpoint 3 existe para evitar.
  Junto: a lista de palavras genéricas **deixou de ser fixa num nicho** — agora sai dos
  próprios resultados (palavra que aparece em metade ou mais dos candidatos é genérica daquela
  busca), e as palavras da medida são descartadas. Testado em três nichos: acha a marca no piloto
  nos dois pilotos de produto, e admite "—" no piloto de outra categoria em vez de chutar "litros". Era pré-requisito do repo
  genérico (item 2). (07/09)

- ~~**Campos que a spec manda perguntar e o código não exigia**~~ → `carregarOferta` passou a exigir
  `tipo_anuncio` (só aceita `gold_special` ou `gold_pro`) e os quatro `SELLER_PACKAGE_*`, dizendo
  **quais** faltam. `montarPayload` perdeu o `?? "gold_special"` — não inventa mais o tipo, que muda
  comissão e parcelamento. O teste que consagrava o default virou dois: um provando que o valor vem
  da oferta (clássico e premium), outro provando que a ausência é recusada. As 3 ofertas reais
  passam sem alteração. (07/09)

- ~~**Escrita sem confirmação**~~ → as três corrigidas e verificadas em 07/09:
  **(1)** `--validar` não sobe mais foto sozinho. A regra do projeto é "escrita exige confirmação",
  não "validar nunca escreve" — quem manda agora é o `--confirmo`. Sem ele o dry-run roda sem fotos
  e avisa que o ML vai reclamar, em vez de escrever escondido.
  **(2)** `subirFoto` passou a usar o `ml()`. Não há mais nenhum `fetch` direto ao ML em
  `publicar.ts`, e a trava do `api.js` agora **bloqueia** o `POST /pictures/items/upload` — provado
  chamando sem confirmação.
  **(3)** `family_name` acima de 60 **lança erro** em vez de truncar em silêncio, citando que o
  título é irreversível e que o ML ainda acrescenta `COLOR` + `FINISH`. O teste que consagrava o
  corte virou teste de recusa, mais um que garante que 60 exatos passam. (07/09)

- ~~**Rodar o code review**~~ → rodado em 07/09 sobre `c4d3f38^...HEAD` (28 commits, 12 arquivos,
  ~1.100 linhas em `scripts/`), dois eixos em paralelo. **Standards:** 4 violações documentadas +
  duplicação em 7 arquivos; pior = `subirFoto` contornando a trava de escrita. **Spec:** 8 achados;
  pior = corte silencioso do `family_name` em 60, num campo irreversível. Os dois eixos acharam a
  escrita do `--validar` de forma independente. Tudo virou os itens 3 a 8. (07/09)

- ~~**Nenhum teste no caminho que gasta dinheiro**~~ → `scripts/ml/publicar.test.ts`, 10 checks com
  `node --test` (`npm test`), sem framework nem dependência. Cobre o que decide o anúncio: campo
  obrigatório faltando, preço/estoque inválidos, e o invariante que quebra a publicação em silêncio
  — **`montarPayload` nunca pode mandar `title` junto com `family_name`**. Verificado por mutação:
  reinjetando o `title`, 2 testes falham. (06/09)
- ~~**Descoberta parecia completa e não era**~~ → `ml:descobrir` agora avisa que só enxerga quem
  passou por catálogo e manda colar a URL de quem faltou. `ml:catalogo` ganhou o que fazer quando
  nenhum candidato é o mesmo produto (publicar tradicional → sugerir depois). (06/09)
- ~~**`ml:catalogo` dizia que criar catálogo exige marca registrada e loja oficial**~~ → contradizia
  o [docs/15](15-criar-catalogo.md), que provou em 31/08 que para **sugerir** não precisou. Texto
  corrigido para o que foi testado. (06/09)

- ~~**Ajuste na maneira de buscar**~~ → era a **Fase 0**: o operador traz semântica (Virtual Seller +
  Nubimetrics) e links de concorrentes validados, e a API amplia a partir disso. Medido no segundo
  piloto: rende mais que a descoberta automática sozinha. Documentado em
  [02-etapa-A-coleta.md](02-etapa-A-coleta.md) e na FASE 0 do [08](08-processo-completo.md). (06/09)

- ~~**`ml:publicar --validar` dava falso positivo**~~ → `publicar-cli.ts` lê o `v.ok`, lista erros e
  avisos, e **recusa publicar** quando o dry-run reprova. O bug era o CLI tratar `validar()` como se
  ela lançasse; ela devolve `{ok, erros, avisos}`. (06/09)
- ~~**Documentos contradizendo o código**~~ → `00-briefing` (imagem, preço, marca, checkpoints),
  `01-roadmap` (§"por que a imagem saiu do braço", status), `README` e `08` (reautorização e User
  Products) alinhados com o que roda. (06/09)
- ~~**Import morto em `publicar.ts`**~~ → `saida` removido. (06/09)

- ~~**Descoberta de concorrentes**~~ → `ml:descobrir`, de 5 para 175 com vendedor ativo. (30/08)
- ~~**Corte por vendas mínimas**~~ → o ML não expõe `sold_quantity` de terceiro; virou
  `--min-visitas`, que é tráfego real. (30/08)
- ~~**Título em 4 opções**~~ → feito no piloto, e sem rendimento no título: os campeões da
  categoria usam superfície e atributo técnico. (30/08)
- ~~**Automatizar as imagens**~~ → virou a Fase 3, rodando com `gpt-image-2` em 1200×1200. (28/08)
- ~~**Zoom do ML (≥1200px)**~~ → resolvido trocando de modelo. (30/08)
- ~~**Avaliações negativas**~~ → **decisão do operador (30/08): trabalhar só com 4★ e 5★.**
  O ML não manda 1–3★ para o cliente e não há caminho. As 4★ carregam o "porém", e as
  perguntas cobrem o resto. (30/08)
- ~~**Baldes vazios da Foto 2**~~ → resolvido com `--ajuste`; agora saem com rótulo neutro e
  "3,6kg" estampado. (30/08)
- ~~**Continuar depois de uma imagem ruim**~~ → `--ajuste "o que corrigir"` e `--variacoes N`,
  com histórico em `imagens/historico.md`. (30/08)
- ~~**Nubimetrics facultativo**~~ → saiu da **automação** em 27/08 e **voltou como pesquisa manual
  do operador** (Fase 0) em 06/09. Automatizar de novo continua fora.
- ~~**Coluna "Tendência" do Nubi**~~ → saiu da automação em 27/08; ele lê na mão na Fase 0. (06/09)
