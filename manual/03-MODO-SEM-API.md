# Modo sem API — para quem está começando com IA

Este guia é para quem **ainda não conectou o Mercado Livre nem a OpenAI** (sem app de desenvolvedor,
sem chave, sem `.env` preenchido). Você não precisa saber o que é API. A IA faz o trabalho de
escrita e de análise; **você** faz os cliques que mexem na sua conta e cola o que ela entregar.

Quando quiser publicar direto pelo agente, siga o [manual de instalação](01-INSTALACAO.md) e
conecte as chaves. Nada do que você fizer aqui se perde: o kit do anúncio serve nos dois modos.

## O que muda

| Etapa | Com API | Sem API (este guia) |
|---|---|---|
| Categoria e ficha | o agente lê da conta | o agente pede o nome, você confere no formulário do ML |
| Concorrentes | o agente lê as páginas | o agente lê com o Chrome do projeto (sem a sua conta); se der erro, **você cola o texto ou manda prints** |
| Semântica (o que as pessoas buscam) | ferramenta de pesquisa + sugestões do ML | o agente lê as sugestões do ML com o Chrome do projeto; você soma a sua ferramenta de pesquisa, se tiver; opcional: Google Trends |
| Título, ficha, descrição | o agente escreve | **igual**: o agente escreve |
| Imagens | o agente gera pela API (custa crédito) | o agente escreve os prompts; **você gera no ChatGPT ou Gemini** com a sua foto |
| Publicar | `ml:publicar`, com OK | **você preenche o formulário "Anunciar"** com o kit, campo a campo |
| Catálogo | o agente lista candidatos | você abre o link e vê se é o mesmo produto |

A parte que mais vale (pensar a oferta, o título, a descrição, as imagens) fica igual. O que some é a
automação do cadastro e da leitura, e o agente avisa onde isso deixa o resultado mais fraco.

## Antes de começar (10 minutos)

1. Instale o Claude Code ou use o app do Claude com este projeto aberto (veja a Parte 1 do
   [manual de instalação](01-INSTALACAO.md): só os passos 1 a 5; **pule** as Partes 2 e 3).
2. Copie `OPERACAO.example.md` para `OPERACAO.md` e troque a linha **Modo:** de "Quem opera" por
   `- **Modo:** sem API`. É assim que o agente sabe que deve seguir este guia.
3. Rode `npm.cmd run verificar -- --sem-api`. Ele confere só o que este modo usa (Node,
   `OPERACAO.md` e o Google Chrome) e não reclama das chaves que você ainda não tem. Se o
   `OPERACAO.md` ainda não disser `Modo: sem API`, ele avisa.
4. Separe: **uma foto nítida do produto, de preferência com fundo branco**, e os dados que só você
   sabe (medidas, peso, rendimento, garantia, código de barras, preço, estoque).

## O passo a passo, conversando

Abra uma conversa nova para cada produto.

### 1. Mande o produto

```text
Quero criar um anúncio para [produto]. Estou no modo sem API (leia manual/03-MODO-SEM-API.md).
Categoria: [nome como aparece no ML, se souber]. Segue a foto.
Dados do produto: [medidas, peso, cor, rendimento, o que vem na caixa...]
```

O agente cria a ficha `produtos/<produto>/entrada.md` e pergunta o que faltar. Preço, estoque,
medidas da embalagem, peso, garantia e código de barras **sempre vêm de você**: ele não adivinha.

### 2. Traga o mercado (você indica, ele lê e analisa)

Você manda:

- **Os links de dois ou três anúncios concorrentes que são o mesmo produto.** Quem garante que é o
  mesmo produto é você.
- **Os termos da sua ferramenta de pesquisa** (Nubimetrics, Virtual Seller etc.), se tiver uma.

O agente lê as páginas dos concorrentes (preço, vendidos, título, ficha, descrição e avaliações) e
as sugestões de busca do ML com o **Chrome do projeto**: uma janela em guia anônima, num perfil
separado, **sem a sua conta**, no máximo 40 páginas do ML por dia. Precisa do Google Chrome
instalado. Essa leitura não é um canal oferecido pelo ML, e ele já barrou o Chrome do projeto uma vez.

**As perguntas dos compradores** o Chrome do projeto não lê (no modo com API elas vêm pela API).
Abra os 2 concorrentes principais, vá em "Perguntas" e cole o texto ou mande print.

**"Este é o meu produto" precisa bater com o rótulo.** Sem API, o agente não consegue provar de quem
é um anúncio. Ele compara a página que você indicou com o folheto ou o rótulo e para se a
composição, o acabamento ou o uso não baterem: nome parecido pode ser outro produto da mesma marca.

**Se der erro** (sem Chrome, ou o ML barrou), você traz à mão:

- **Concorrentes:** abra cada um, aperte `Ctrl+A` e `Ctrl+C` e cole o texto na conversa, com o link
  no começo. Se a cópia sair bagunçada, mande **prints** da página (preço e título, ficha,
  descrição, perguntas, opiniões).
- **O que as pessoas buscam:** digite o produto na busca do ML, **sem apertar Enter**, e mande um
  **print** da lista de sugestões (ela fecha quando você tenta copiar). Repita com 2 ou 3 variações
  do nome.

Antes de mandar um print, corte o topo da tela, onde aparecem o seu nome e a sua conta.

> **Ponto de decisão 1:** o agente propõe as 3 buscas principais. Você confirma ou corrige.

O agente monta o dossiê (`produtos/<produto>/dossie.md`). Onde faltou dado, ele escreve
**PENDENTE** e não inventa.

### 3. Título

Ele entrega 3 opções, cada uma com o ângulo de busca que cobre. Escolha com calma e trate o título
como **definitivo**: no fluxo por API o ML trava o título depois de publicado, e pelo formulário isso
ainda não foi conferido.

### 4. Imagens (sem gastar com API)

O agente escreve um prompt para cada foto do set. No padrão são 5 (capa, diferencial, dúvidas,
benefícios, prova social só se houver prova real); se você personalizou o set (mais fotos, outra
ordem, outro estilo), valem as suas ([docs/21](../docs/21-personalizacao.md)). Para cada uma:

1. Abra o ChatGPT (ou Gemini) e anexe a **sua foto do produto**.
2. Cole o prompt e gere.
3. Salve em `produtos/<produto>/imagens/` como `01.png`, `02.png`...
4. Mostre para o agente e diga se está certo.

> **Ponto de decisão 2:** produto, cor, rótulo e textos têm que ser iguais ao real. Imagem com
> informação inventada não entra. Se uma sair ruim, diga qual e o que está errado: o agente ajusta
> só o prompt daquela.

### 5. Descrição e ficha

O agente escreve descrição em texto corrido (sem emoji, sem lista, sem falar de envio) e responde a
cada dúvida do dossiê. Ele também lista os campos da ficha técnica para você conferir contra o
formulário do ML. Se faltar um dado, ele pergunta antes.

### 6. Montar o kit

No fim, o agente preenche `produtos/<produto>/kit-anuncio.md` (modelo em
[coleta/TEMPLATE-kit-anuncio.md](../coleta/TEMPLATE-kit-anuncio.md)): título, categoria, ficha,
descrição, preço, estoque, garantia, medidas e as imagens, **na ordem em que o formulário do ML
pede**, para você copiar e colar.

> **Ponto de decisão 3:** você lê o kit inteiro e diz "aprovado". Nada vai ao ar antes disso.

### 7. Publicar

**Jeito padrão (você preenche):** no Mercado Livre, vá em *Vender → Criar anúncio*, escolha a
categoria, e cole cada campo do kit. Antes de clicar em publicar, mande um print da última tela
(sem dados de pagamento) para o agente conferir título, preço, ficha e fotos contra o kit.

**Jeito assistido (opcional, só com a sua autorização na conversa):** o Claude in Chrome pode
preencher o formulário por você, na sua conta logada. Ele para na tela final; o clique em
**Publicar** é seu. Veja a seção abaixo.

### 8. Depois de publicar

Abra o anúncio no ar e confira título, preço, fotos e descrição. Peça ao agente para anotar o link
e o código em `OPERACAO.md` e propor o que se aprendeu para o arquivo do nicho.

## Onde o Claude in Chrome ajuda, e onde não

O Claude in Chrome é a extensão que deixa a IA ler e preencher páginas no **seu** Chrome. É útil
aqui, mas dentro do Mercado Livre ele age **dentro da sua conta logada**. Por isso:

| Uso | Padrão |
|---|---|
| Sites fora do ML: fabricante, fornecedor, Google, Google Trends, ficha técnica do produto | **Liberado.** Serve para achar os dados técnicos que a IA não sabe. |
| Gerar imagem no ChatGPT/Gemini | **Você faz.** Conta e termos de uso são seus. |
| Ler anúncios de concorrentes, busca e sugestões no ML | **Nunca na sua conta.** Quem lê é o Chrome do projeto, sem login. Se der erro, você cola o texto ou manda prints. |
| Preencher o formulário de anúncio | **Só com sua autorização na conversa**, em um produto de cada vez. |
| Clicar em **Publicar**, aceitar termos, mexer em anúncio já no ar | **Sempre você.** Ele para antes. |

Riscos de deixar a automação rodar na conta logada: o ML pode estranhar ritmo de máquina (pedido de
verificação, limitação da conta). Por isso, pouco volume, nada em loop ou agendado, e se aparecer
captcha ou aviso, o agente para e devolve para você. Ele nunca resolve captcha.

Para autorizar, escreva algo como: *"Pode usar o Claude in Chrome na minha conta do ML só para
preencher o formulário deste produto até a tela final. Não publique."*
A autorização vale para essa conversa e esse produto.

## O que fica sem verificar neste modo

- Se a categoria e os campos obrigatórios estão certos: quem confirma é o formulário do ML.
- Se há catálogo para o produto: você abre os links que o agente der e decide.
- Qualidade e posição do anúncio depois de publicado: você olha no painel do ML.
- Sem o volume de busca de uma ferramenta de pesquisa, o título sai com mais chute. O agente avisa.

## Quando migrar para o modo com API

Quando você estiver publicando mais de um produto por semana. A API tira os cliques repetidos e
confere a ficha automaticamente. O caminho está em [01-INSTALACAO.md](01-INSTALACAO.md), Partes 2 e 3.
