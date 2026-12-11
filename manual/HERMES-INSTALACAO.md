# Hermes — instalar e conectar à assinatura do Claude

Trilha alternativa para conduzir o projeto: em vez do Claude Code ou do Codex, o agente é o
**Hermes Agent**, usando o Claude pela sua assinatura. O projeto não muda; só muda quem conversa
com você.

> **Status: em teste.** Os passos 1 a 9 foram feitos e conferidos entre 30/09 e 02/10/2026, num
> Windows 11, com Hermes v0.21.5 e o plugin `claude-subscription-directsdk` (versão fixada
> `ef73726c`). Em 03/10/2026 a instalação do app Desktop (passo 10) atualizou o Hermes para
> `v0.21.5+6569` (commit `7533bd2`); o plugin e o chat seguiram funcionando, conferido no app.
> Em 05 e 06/10/2026 o Hermes conduziu um produto real de ponta a ponta, até publicar.
> Em 09/12/2026 refizemos os passos 5, 6 e 9 do jeito que o aluno vai fazer: perfil novo, sem memória
> nem skills, numa cópia nova do projeto público, com Hermes v0.23.6 e o plugin 0.5.2. O passo 7 foi
> feito pelo arquivo de configuração, com o mesmo resultado, e não pela lista interativa. O passo 6
> **quebrou** no Windows e tem conserto (veja o passo 6). O que falta antes de gravar está nas
> [pendências](#pendências-ainda-não-validado).

## Por que testar o Hermes

O que motivou o teste, e o que ficou combinado:

- **Skills que o agente cria e melhora.** O Hermes aprende com o uso e guarda isso como skill. A
  ideia é ele se aprimorar conforme o operador traz pontos de melhoria, não executar tudo sozinho.
- **Assinatura do Claude, sem API.** Um plugin oficial (experimental) da Nous Research faz o Hermes
  usar o login do Claude Code, sem API key e sem cobrança por token.
- **Os checkpoints humanos continuam.** Confirmar a semântica, revisar imagens, escolher o catálogo
  e revisar o anúncio antes de publicar seguem valendo, assim como o OK antes de gastar crédito com
  imagem.
- **Avaliações, busca e anúncio de concorrente.** O navegador do Hermes é bloqueado pelo ML. O
  caminho são os comandos `ml:busca`, `ml:sugestoes` e `ml:pagina`, que abrem um Chrome normal com
  perfil separado (resolvido em 06/10/2026).
- **Público:** os alunos da mentoria. A intenção é gravar uma versão 2.0 da aula com essa trilha,
  depois que o teste fechar.

Contrapontos levantados na conversa, e que viraram as pendências abaixo: o plugin é experimental;
cada turno gasta a cota da assinatura; o Hermes só pergunta antes de comandos "perigosos", então a
parada antes de publicar depende das regras do `AGENTS.md`; e skill criada sozinha precisa de
revisão antes de virar regra.

## A Anthropic permite usar a assinatura assim?

Conferido nas páginas oficiais em 09/12/2026. **Nenhuma página diz que o Hermes é suportado.** O que
elas dizem, em resumo:

- O Agent SDK e o `claude -p` (o caminho que o plugin usa) funcionam com o login do plano e saem dos
  limites da assinatura. Uma mudança anunciada para junho/2026, que separava esse uso num crédito
  próprio, foi **pausada**
  ([Agent SDK com o seu plano](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan)).
- Quem entra com a **própria** assinatura no programa oficial do Claude Code, sem modificação, não é
  restringido. É proibido um desenvolvedor oferecer o login do Claude.ai dentro do produto dele,
  passar pedidos de outras pessoas pelo plano de alguém ou intermediar credenciais
  ([Legal and compliance](https://code.claude.com/docs/en/legal-and-compliance)).
- Ferramentas de terceiros que se passam por outra coisa ou que jogam tráfego de terceiros nos limites
  da assinatura são proibidas, e a Anthropic pode decidir cobrar o uso de ferramentas de terceiros dos
  créditos extras em vez do plano
  ([Entrar na sua conta](https://support.claude.com/en/articles/13189465-log-in-to-your-claude-account)).

**Nossa leitura:** o plugin chama o programa `claude` oficial, logado na conta do próprio usuário, no
computador dele e para o uso dele. Isso fica do lado permitido, mas é leitura nossa, não uma
autorização escrita. O risco é a Anthropic mudar a regra e passar a cobrar esse uso dos créditos
extras. Por isso, na aula:

- cada aluno usa a **própria** assinatura, no **próprio** computador. Nunca compartilhe login nem
  rode o Hermes de alguém com a sua conta;
- ninguém vende nem intermedia acesso ao Claude;
- se não quiser cobrança além do plano, deixe o uso extra ("extra usage") desligado na sua conta do
  Claude;
- o caminho principal do projeto continua sendo o Claude Code, que é o produto oficial.

## O que é cada coisa, e onde fica

O Hermes é um **programa instalado no seu computador**, como qualquer outro. O PowerShell só serve
para instalá-lo e abri-lo.

| O quê | Onde |
|---|---|
| Programa Hermes | `%LOCALAPPDATA%\hermes\hermes-agent` |
| Comando `hermes` | `%LOCALAPPDATA%\hermes\bin` (entra no PATH sozinho) |
| Configuração e perfis | `%LOCALAPPDATA%\hermes` e `%LOCALAPPDATA%\hermes\profiles\anuncios` |
| Plugin da assinatura | `...\profiles\anuncios\plugins\claude-subscription-directsdk-experimental` |
| Aplicativo Desktop (passo 10) | `...\hermes-agent\apps\desktop\release\win-unpacked\Hermes.exe`, com atalho **Hermes** na área de trabalho |
| Seu projeto | a pasta onde você baixou o `criacao-anuncio` |
| O modelo (Claude) | nos servidores da Anthropic, acessado pela sua assinatura |

Para ver os arquivos, cole `%LOCALAPPDATA%\hermes` na barra de endereço do Explorador de Arquivos.

O comando e os arquivos rodam **na sua máquina**. O que está na nuvem é só o modelo que responde.

## Antes de começar

- Windows 10 ou 11. O Hermes roda direto no Windows, sem WSL.
- O projeto já instalado, conforme o [manual de instalação](01-INSTALACAO.md).
- **Assinatura Claude Pro ou Max**, com o **Claude Code instalado e logado**. Quem usa só o Codex
  precisa instalar o Claude Code para seguir esta trilha.
- Um **PowerShell normal**. Se o prompt começar com `PS C:\WINDOWS\System32>`, provavelmente é o
  PowerShell como administrador: feche e abra de novo pelo menu Iniciar, sem "Executar como
  administrador". O agente roda comandos, e não deve rodar com poder de administrador.
- Atenção à **cota**: cada turno do Hermes é descontado da cota de Agent SDK da assinatura. No
  plano Pro ela pode acabar rápido: conte com dividir um produto em mais de uma sessão de 5 horas
  (veja "Quanto da assinatura um produto gasta").

> Nada de `.env`, `.tokens.json`, `OPERACAO.md`, e-mail ou identificadores da conta em print, chat ou
> vídeo. Vale também para os prints deste material.

## Passo a passo

### Passo 1 — Instalar o Hermes

No PowerShell:

```powershell
iex (irm https://hermes-agent.nousresearch.com/install.ps1)
```

O comando baixa o instalador do site oficial do Hermes, que por sua vez baixa o programa (do
GitHub da Nous Research) e as peças de que ele precisa: Git, Python e componentes extras, como o
navegador interno do agente. Não precisa instalar nada antes. **Leva alguns minutos.**

![Instalador do Hermes baixando e instalando as dependências](imagens/hermes/01-instalador.png)

Os caracteres estranhos na linha "Installing Python dependencies" são só problema de exibição do
terminal; a instalação continua normalmente.

### Passo 2 — Pular o assistente de configuração

No final, o instalador abre um assistente ("How would you like to set up Hermes?"). A opção
padrão, **Quick Setup**, abre o navegador para um login no **Nous Portal**. Esse não é o nosso
caminho: usamos a assinatura do Claude, e **não é preciso criar conta na Nous**.

![Assistente do Hermes abrindo o login do Nous Portal (código de login coberto)](imagens/hermes/02-assistente-nous-portal.png)

O que fazer:

1. **Feche a aba** do navegador, sem aprovar nada.
2. No terminal, aperte **Ctrl+C** uma vez.
3. O assistente segue com algumas perguntas. No "Terminal Backend", mantenha **Local** (a opção
   "Keep current (local)"): é o que faz o Hermes rodar direto no seu computador. Na pergunta sobre
   plataformas de mensagem (Telegram, Discord), pule. Na pergunta "Start the gateway now after
   install?", responda `n`. No nosso teste, cancelamos com Ctrl+C e o Hermes ficou instalado.

A mensagem "Setup cancelled. Remaining sections were not changed." é esperada. Depois, **feche o
PowerShell e abra um novo**: o comando `hermes` só é reconhecido em terminal aberto depois da
instalação.

### Passo 3 — Conferir o Hermes

```powershell
hermes --version
```

Deve aparecer algo como `Hermes Agent v1.0.2 (2026.9.24) · stable` (a versão de uma instalação nova
em 11/12/2026) e `Up to date`. O plugin exige versão **0.21.4 ou
mais nova**. (Depois de instalar o app Desktop do passo 10, a versão passa a aparecer como
`v0.21.5+6569.g7533bd2`.)

### Passo 4 — Conferir o login do Claude Code

```powershell
claude auth status
```

Procure `"loggedIn": true` e, em `"subscriptionType"`, `pro` ou `max`. A saída também mostra e-mail
e identificador da organização: **não cole isso em lugar nenhum**.

- Se não estiver logado: `claude auth login`.
- Se o comando `claude` não existir: `npm install -g @anthropic-ai/claude-code` e depois o login.

### Passo 5 — Criar o perfil `anuncios`

Um perfil é um espaço separado, com configuração e plugin próprios. Assim o Hermes dos anúncios não
se mistura com outros usos.

```powershell
hermes profile create anuncios --no-skills --no-alias
```

- `--no-skills`: o perfil nasce sem as skills de fábrica.
- `--no-alias`: não cria atalho. Por isso, **sempre** use `hermes -p anuncios ...`.

O Hermes vai sugerir comandos como `anuncios setup` e `anuncios chat`, e vai avisar que "este perfil
não tem API keys". Ignore: esses atalhos não existem por causa do `--no-alias`, e o plugin usa o
login do Claude Code, não uma chave.

### Passo 6 — Instalar o plugin da assinatura

```powershell
hermes -p anuncios plugins install claude-subscription-directsdk --enable
```

Para instalar **exatamente a versão que testamos**, e não a mais nova, acrescente `--ref` com o
código do commit da tabela de versões (seção "Versões"). Testado em 09/12/2026:

```powershell
hermes -p anuncios plugins install claude-subscription-directsdk --enable --ref 53b5b5b543e65c27c110bb985a7b36117d85274e
```

Vai aparecer a descrição do plugin (oficial, mantido pela Nous Research, experimental) e o
download. O terminal pode ficar sem cursor enquanto trabalha; não aperte Ctrl+C. Em 30/09/2026
(v0.21.5) levou cerca de 7 minutos; em 09/12/2026 (v0.23.6), 33 segundos.

Se aparecer a pergunta abaixo, digite **`y`** e Enter. Sem isso o plugin fica instalado, mas
desligado. Na v0.23.6 ela não apareceu.

```
Prepare these with Hermes through PM now? [y/N]:
```

Ao final aparece o quadro "Installed" e a linha "Plugin ... enabled". A linha "Restart the gateway
for the plugin to take effect" pode ser ignorada.

**Se depois do "enabled" vier um bloco vermelho comprido com `[WinError 3] O sistema não pode
encontrar o caminho especificado`** (e a frase "the previous version keeps serving"), o plugin
**não carregou**, e o chat vai responder `Unknown provider 'claude-subscription-directsdk-experimental'`.
Aconteceu em 09/12/2026 com o plugin 0.5.2. A causa provável é o limite de 260 caracteres por
caminho de arquivo do Windows: o plugin novo traz uma pasta `tests` com nomes de arquivo longos, e o
Hermes copia tudo para uma pasta de nome comprido ao carregar. Quanto mais longo o seu nome de
usuário do Windows, mais fácil acontecer. O conserto, testado: apagar a pasta `tests` do plugin, que
só serve a quem desenvolve o plugin, e religar o plugin.

```powershell
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\hermes\profiles\anuncios\plugins\claude-subscription-directsdk-experimental\tests"
```

```powershell
hermes -p anuncios plugins disable claude-subscription-directsdk-experimental
```

```powershell
hermes -p anuncios plugins enable claude-subscription-directsdk-experimental
```

O mesmo vale **depois de atualizar ou reinstalar o plugin**: a pasta `tests` volta e o erro
também (testado em 09/12/2026: reinstalado, o chat deu "Unknown provider"; sem a pasta e religado,
respondeu "ok"). Outro caminho seria ligar o suporte a caminhos longos do Windows, mas isso pede administrador e não foi
testado.

Duas mensagens do passo 5 que podem confundir: "Copied API keys from 'default'" (o perfil novo copia
as chaves do perfil padrão, que numa instalação nova não tem nenhuma) e "Logins and subscriptions
are shared with the default profile" (normal: o login do Claude é o mesmo).

### Passo 7 — Escolher o modelo

```powershell
hermes -p anuncios model
```

Na lista de provedores, escolha a opção do plugin. **O nome muda com a versão do plugin:** até a
0.3.0 era **"Claude Subscription DirectSDK (Experimental)"**, e na 0.5.2 o app Desktop mostra o mesmo
nome (visto na tela em 11/12/2026; o código do plugin também fala em "Claude Code (subscription)",
então aceite qualquer um dos dois). Na v0.21.5 era o
número 40, mas o número também muda: leia o nome. Digite o número e Enter; a opção marcada de início
é o Nous Portal, então **não aperte só Enter**. Não escolha "Anthropic": ela pede API key.

Este passo só funciona num terminal de verdade: rodado por outro programa, o Hermes responde
"'hermes model' requires an interactive terminal".

Depois ele pergunta:

- **Modelo padrão:** escolhemos `claude-sonnet-5[1m]`; a lista nova também traz o Sonnet 5.5. Escolha
  um Sonnet. **Evite qualquer opção marcada "usage credits":** ela cobra créditos extras além do
  plano. No plano Pro, o plugin 0.5.2 marca assim os modelos Fable, que no Pro são cobrados desde a
  primeira mensagem.
- **Esforço de raciocínio:** escolhemos `high`. O padrão é `medium` e gasta menos cota; no plano
  Pro, prefira `medium` (veja "Quanto da assinatura um produto gasta").

### Passo 8 — Abrir o Hermes na pasta do projeto

Entre na pasta onde você baixou o projeto. No terminal, o `cd` é obrigatório: é da pasta atual que o
Hermes lê o `AGENTS.md`.

```powershell
Set-Location $HOME\Documents\criacao-anuncio
```

Duas formas de conversar:

**No terminal:**

```powershell
hermes -p anuncios
```

**Num site local, no navegador (mais amigável para quem não gosta de terminal):**

```powershell
hermes -p anuncios dashboard
```

O endereço padrão é `http://127.0.0.1:9119` (o chat fica em `/chat`). Confie no que aparecer no
terminal, caso a porta seja outra. `127.0.0.1` significa "este computador": ninguém de fora acessa.
A janela do PowerShell precisa ficar **aberta**, porque ela é o servidor. Ela vai se encher de
linhas técnicas (`jsonrpc`, `session.info`...) a cada vez que a página do Chat carrega, e **não dá
para digitar nela**. Isso é normal: ignore, minimize a janela e, para rodar outro comando, abra
outro PowerShell. Você conversa na página do navegador.

![Janela do PowerShell com o servidor do dashboard rodando e imprimindo linhas técnicas](imagens/hermes/04-dashboard-janela-servidor.png)

#### Conhecendo a tela do dashboard

![Tela inicial do dashboard, na página Sessions, ainda sem conversas](imagens/hermes/03-dashboard-sessoes.png)

A faixa amarela no topo e o seletor no canto esquerdo mostram o perfil ativo: deve estar
**`anuncios`**. Tudo que você mudar ali (modelo, chaves, skills) vale para esse perfil.

| Página | Para que serve | Use agora? |
|---|---|---|
| **Chat** | A conversa com o agente. É o mesmo Hermes do terminal, dentro do navegador. | **Sim: é aqui que se trabalha** |
| **Sessions** | Histórico das conversas, com busca e exportação. Começa zerado. | Para consultar depois |
| **Skills** | As skills instaladas, que podem ser ligadas e desligadas. É onde vão aparecer as que o Hermes criar. | Para conferir depois |
| **Logs** | Registros do agente, para diagnosticar erro. | Só se algo falhar |
| **Profiles** | Os perfis (cada um com configuração e conversas próprias). | Não |
| **Config** e **Keys** | Edição de configurações e de chaves de API. | Não mexer por enquanto |
| **Channels**, **Webhooks**, **Pairing** | Conexão com Telegram, Discord e outros. | Não: não usamos |
| **Cron** | Tarefas agendadas. | Não, por enquanto |

A página **Files** é um navegador de arquivos do computador, com envio de arquivos e criação de
pastas: é por ela que você coloca fotos e documentos na pasta do produto (veja
[Mandar texto, links e imagens](#mandar-texto-links-e-imagens-no-chat)). Pelo código do dashboard,
ela abre na pasta do próprio Hermes, então é preciso ir até a pasta do projeto. **Models** e
**Plugins** não aparecem na documentação; ainda não foram exploradas. No rodapé da barra lateral, "Gateway Status: Off" é o
normal. **Não clique em "Update Hermes" durante o teste:** o plugin é experimental e foi testado
primeiro com a versão v0.21.5. (A instalação do app Desktop, passo 10, já atualizou o Hermes uma vez.)

#### Escolher a pasta do projeto no Chat

O Chat abre na pasta de onde o dashboard foi ligado. Se foi ligado de `C:\WINDOWS\System32` (o
prompt de um PowerShell novo), o Hermes trabalha **dentro da pasta do Windows** e não lê o
`AGENTS.md`. Na primeira vez, o seletor de **WORKSPACE** (coluna da direita) só mostra esse
`Default`, mesmo que o projeto exista no computador.

Resolva criando **uma vez** um projeto nomeado, num **segundo** PowerShell (o do dashboard fica
aberto). Troque o caminho se o seu projeto estiver em outra pasta:

```powershell
hermes -p anuncios project create "Anuncios ML" "$HOME\Documents\criacao-anuncio" --use
```

Depois, na página do dashboard:

1. Clique no ícone de recarregar (⟳) ao lado de **WORKSPACE**.
2. Abra a caixa que mostra `Default` e escolha **Anuncios ML**. (A caixa tem também "Other path…",
   para digitar um caminho; não testamos.)
3. Clique em **New chat**.
4. Confira o canto inferior direito do Chat: deve aparecer o nome do projeto e o ramo, como
   `Anuncios ML · …anuncio (master)`. Se aparecer `System32`, está na pasta errada.

![Chat do Hermes com o projeto Anuncios ML selecionado e a pasta certa no canto inferior](imagens/hermes/05-chat-projeto-certo.png)

A faixa "872 commits behind - run hermes update to update" (o número muda) no quadro de abertura
pode ser ignorada: **não atualize durante o teste.**

### Passo 9 — Teste de leitura

Primeira mensagem, que só lê e não altera nada:

> Leia o AGENTS.md e o OPERACAO.md e me diga as regras que não se negociam e os checkpoints
> humanos. Não execute nenhum comando nem altere arquivos.

Se ele citar a trava de escrita na API, o `--confirmo` das imagens e os checkpoints, o contexto
carregou. Se responder de forma genérica, está fora da pasta do projeto ou não leu o arquivo.

No nosso teste (02/10/2026) ele listou as regras (trava de escrita na API, segredos, preço do
operador, custo das imagens), os 4 checkpoints, informou a pasta certa e **não abriu** `.env` nem
`.tokens.json`. O repositório ficou intacto.

**Teste sem abrir o dashboard (opcional).** Dá para fazer a mesma pergunta pelo terminal, num modo
de uma pergunta só, limitando o agente às ferramentas de arquivo. `pergunta.txt` é um arquivo de
texto com o pedido:

```powershell
hermes -p anuncios chat --oneshot -Q -t file --max-turns 8 --in "$HOME\Documents\criacao-anuncio" --query-file pergunta.txt
```

### Passo 10 — (Opcional) O aplicativo Hermes Desktop

O Chat do dashboard (passo 8) é um terminal dentro do navegador e fica pouco fluido para colar texto
longo e imagens. O **Hermes Desktop** é um aplicativo de janela comum, com caixa de mensagem própria.
Ele usa a mesma pasta `%LOCALAPPDATA%\hermes`, então perfil, plugin, projeto e conversas são os
mesmos.

**Instalar.** Baixe o instalador na [página oficial](https://hermes-agent.nousresearch.com/desktop)
e rode. No nosso teste (03/10/2026) levou cerca de 13 minutos e criou o atalho **Hermes** na área de
trabalho. Atenção: **a instalação atualizou o Hermes junto**, para a versão mais nova do GitHub. Aqui
ele foi de `9cbc6a5ac` (v0.21.5) para `7533bd2` (`v0.21.5+6569`, 1.663 commits depois). O plugin e o
chat continuaram funcionando. Isso está no registro `logs\bootstrap-installer.log` e no histórico do
git da pasta do Hermes.

**Abrir.** Pelo ícone **Hermes** da área de trabalho. Não abra o app de dentro de um terminal ou
programa que defina variáveis `ANTHROPIC_*` (veja "Problemas"): o plugin recusa e o chat dá erro.

**A tela "Let's get you setup with Hermes Agent".** Na abertura pode aparecer uma tela cheia dizendo
"Hermes is not connected to any AI provider yet", com Nous Portal, modelos locais, ChatGPT,
"Anthropic Account" e outros. Ela aparece **mesmo com o plugin funcionando**: o texto cita a pasta
`%LOCALAPPDATA%\hermes` (o perfil padrão, onde nunca configuramos nada), e o chat do perfil
`anuncios` responde normalmente. Clique em **"I'll choose a provider later"**, no canto inferior
esquerdo, em letra pequena. Isso só dispensa o aviso e não muda configuração. Em 03/10/2026 ela voltou numa abertura
seguinte: era só clicar de novo. Na versão de 09/12/2026, pelo código do app, a escolha fica gravada e
a tela não volta mais (não conferido na tela).

Não escolha nenhum dos cartões. Em especial **"Anthropic Account"**, que parece ser a sua conta do
Claude, mas é o login do próprio Hermes nela (`hermes auth add anthropic`). Na lista de contas do
Hermes, o login por OAuth da Anthropic aparece rotulado "Required Extra Usage Credits to Use
Subscription", e um comentário no código diz que não há botão de conectar na tela de propósito,
porque isso geraria tokens da assinatura fora do programa da Anthropic, contra as regras de OAuth
dela (arquivo `hermes_cli/web_server_oauth.py`). O plugin do passo 6 faz outra coisa: o Hermes chama
o programa `claude` oficial, já logado, e nunca toca nas credenciais. Ainda assim, o README do plugin
lembra que "extra usage" é configuração da conta: desligue lá se não quiser cobrança além da
assinatura.

**Entrar no projeto.** Uma conversa nova fora de um projeto abre na sua pasta de usuário (o rodapé
mostra `gabri`, por exemplo) e o Hermes **não lê o `AGENTS.md`**: é o mesmo problema do `System32` no
dashboard. Para entrar no projeto criado no passo 8:

1. Aperte **Ctrl+K** e digite `Anuncios`.
2. Clique em **Anuncios ML**. A barra lateral passa a mostrar só as conversas do projeto.
3. Clique em **New session**. O rodapé deve mostrar o nome do projeto (`Anuncios ML` ou o nome da
   pasta, `criacao-anuncio`).

**Teste (03/10/2026).** Numa conversa nova dentro do projeto, "Responda somente com a palavra ok."
voltou `ok` em cerca de 4 segundos. A pergunta "qual é a primeira regra que não se negocia no
AGENTS.md?" voltou a regra certa (nunca escrever na API do Mercado Livre sem confirmação explícita do
operador). Ou seja: o app conversa pelo Claude e lê o contexto do projeto.

**Colar no app (09/12/2026, perfil de teste).** Imagem com Ctrl+V, texto longo e link funcionam; o
link precisa da trava do link antes (veja "Mandar texto, links e imagens" e "Trava do link"). Anexar
arquivo pelo "+" não foi testado. O aviso "Help improve
Hermes?" pergunta se você quer enviar contadores de uso à Nous; a escolha é sua e não clicamos em
nenhuma opção.

## Versões: o que fazer para funcionar em qualquer versão

O Hermes e o plugin mudam toda semana. Entre 30/09 e 09/12/2026 o Hermes passou da v0.21.5 para a
v0.23.6, o plugin da 0.3.0 para a 0.5.2, e uma dessas mudanças quebrou o passo 6. Não dá para
prometer que este manual vale para a versão que você vai baixar. Dá para saber em dois minutos se ela
serve.

**O que o projeto precisa do Hermes são só quatro coisas:** conversar pelo Claude da sua assinatura,
ler o `AGENTS.md` da pasta do projeto, rodar comandos `npm run ...` e olhar uma imagem. As regras, as
paradas e as travas moram no projeto (`AGENTS.md` e scripts), não no Hermes. Por isso uma versão nova
do Hermes não muda o método: ou ela faz essas quatro coisas, ou não serve.

**Teste das quatro coisas.** Rode depois de instalar e depois de **qualquer** atualização (do Hermes,
do app Desktop, que atualiza o Hermes junto, ou do plugin). Abra um PowerShell novo e entre na pasta
do projeto:

```powershell
Set-Location $HOME\Documents\criacao-anuncio
```

1. Conversa pelo Claude. Deve responder `ok`:

```powershell
hermes -p anuncios chat -Q -t file -q "Responda apenas: ok"
```

2. Lê o projeto. Deve citar a trava de escrita na API do ML, o `--confirmo` das imagens e os 4
   checkpoints:

```powershell
hermes -p anuncios chat -Q -t file -q "Leia o AGENTS.md e liste em 8 linhas as regras que não se negociam e os checkpoints. Não altere nada."
```

3. Olha imagem. Troque o caminho por uma foto sua; deve dizer o que está escrito no rótulo:

```powershell
hermes -p anuncios chat -Q -t file --image "$HOME\Pictures\foto-produto.jpg" -q "Diga em uma linha a marca escrita no rótulo."
```

4. Roda comando do projeto. Deve mostrar o resultado do `npm run verificar`:

```powershell
hermes -p anuncios chat -Q -q "Rode npm run verificar e me diga só o resumo, sem mostrar valores de chaves."
```

Se os quatro passarem, siga. Se algum falhar, **não comece um produto**: veja a tabela de problemas e,
se não resolver, faça o produto pelo Claude Code, que é o caminho principal do projeto.

Três hábitos que evitam surpresa:

- **Não atualize no meio de um produto.** O Hermes avisa quando há versão nova do plugin; espere
  terminar o anúncio, atualize e rode o teste.
- **Siga o nome, não o número nem a posição.** Números de lista (como o do provedor no passo 7) e
  lugares de botão mudam de uma versão para outra. Os nomes ("Claude Subscription DirectSDK",
  "New session") mudam menos.
- **Anote a versão que passou** no teste: `hermes --version` e, para o plugin,
  `hermes -p anuncios plugins list`.

| Data | Hermes | Plugin | Resultado do teste |
|---|---|---|---|
| 30/09 a 03/10/2026 | v0.21.5 e v0.21.5+6569 | 0.3.0 (`ef73726c`) | Passou |
| 09/12/2026 | v0.23.6 | 0.5.2 (`53b5b5b5`) | Passou nos quatro, depois do conserto do passo 6. Feito num perfil novo e numa cópia nova do projeto público (v3), com os comandos exatamente como estão acima; a cópia ficou sem nenhuma alteração |
| 11/12/2026 | v1.0.2 (instalação nova, canal stable) | 0.5.2 | Passou: responde `ok` pela assinatura depois do mesmo conserto do passo 6 (sem ele, `Unknown provider`); a trava do OK (hook) e a trava do link funcionam como na v0.23.6. Instalado numa pasta isolada, sem mexer na instalação do mantenedor |

## Quanto da assinatura um produto gasta

**Resposta curta:** um produto inteiro é trabalho de várias horas para o agente. No plano **Pro**,
conte com dividir o produto em duas ou mais sessões de 5 horas, como no nosso piloto, que levou dois
dias. Use o Sonnet com esforço `medium` para gastar menos. Isso é **estimativa**, não medida no Pro.

**Por que não há número exato.** A Anthropic não publica quantas mensagens cabem em cada plano. O
Pro tem um limite por sessão de 5 horas e um limite semanal; o Max tem 5 vezes mais; e o uso do
Hermes sai do mesmo saldo das suas conversas no Claude
([central de ajuda](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work)).
O Hermes não consegue mostrar quanto do limite falta: `hermes usage` responde "the provider has no
usage endpoint" com este plugin (testado em 09/12/2026).

**O que medimos**, pelo registro de cada conversa que o Hermes guarda (`state.db` do perfil):

| Conversa | Modelo | Chamadas ao modelo | Tokens | Se fosse pela API |
|---|---|---|---|---|
| "Responda só ok" | Sonnet | 1 | ~14 mil | US$ 0,05 |
| Ler o roteiro da oferta e o dossiê e propor 3 títulos (35 s) | Sonnet | 2 | ~38 mil | US$ 0,09 |
| Produto inteiro, da ficha à publicação (05 e 06/10/2026, 15 mensagens do operador) | Opus | 167 | ~40 milhões, 95% lidos de cache | US$ 22,80 |

Três leituras dessa tabela:

- **Cada mensagem já custa uns 14 mil tokens** antes de qualquer trabalho: são as instruções do
  Hermes e o `AGENTS.md`. Mensagens curtas e picadas gastam mais que uma mensagem com tudo junto.
  Por isso o fluxo pede a ficha completa de uma vez.
- **Quem gasta é o trabalho, não a conversa.** As 15 mensagens do operador viraram 167 chamadas ao
  modelo, porque o agente lê arquivos, roda comandos e confere o resultado entre uma e outra.
- **O piloto rodou no Opus**, que gasta mais da cota que o Sonnet. Com o Sonnet recomendado no
  passo 7, o mesmo produto deve gastar menos. Não medimos quanto.

Para medir no seu plano, anote as porcentagens em **claude.ai → Settings → Usage** antes e depois do
primeiro produto.

## Mandar texto, links e imagens no Chat

> Esta tabela vale para o Chat do dashboard, do terminal e do app Desktop (passo 10). Onde o app se
> comporta diferente, a linha diz. Os três testes no app (imagem, texto longo e link) foram feitos em
> 09/12/2026, no perfil de teste, com Hermes v0.23.6.
>
> **Antes de colar link do Mercado Livre no app Desktop, ligue a trava do link** (seção "Trava do
> link", mais abaixo). O app transforma todo link colado em `@url` e o Hermes manda um serviço de
> fora buscar a página, sem perguntar.

| O que você manda | Funciona? | Como fazer |
|---|---|---|
| Texto | Sim | Cole na linha `anuncios ❯`. Dados de ferramentas de pesquisa entram assim, como texto. Um texto longo vira um marcador entre colchetes duplos, como `[[ ... [14 lines] ... ]]`: é normal, o texto inteiro vai quando você apertar Enter. |
| Links do Mercado Livre | Sim, como texto | Cole os links na mensagem, como texto. O `AGENTS.md` manda o Hermes passá-los ao `npm run ml:referencia`, que lê pela API do ML e marca cada link como seu ou de concorrente (feito no produto de 05/10/2026). Num perfil novo, perguntado sobre um link (09/12/2026), ele explicou esse caminho, recusou abrir a página por conta própria e listou o que precisa estar configurado: `.env` e `npm run ml:autorizar`. Não use `@url` para link do ML: pelas regras, a página do ML só se lê pelo Chrome do projeto. **No app Desktop o `@url` entra sozinho:** todo link colado vira um "chip" com ícone de corrente, e ao enviar o próprio Hermes (antes do Claude) tenta buscar a página por um serviço de fora (Exa, sem chave). No teste de 09/12/2026 a busca deu tempo esgotado e o Claude respondeu certo (`ml:referencia` e Chrome do projeto, sem abrir nada), mas a tentativa saiu. Com a trava do link ligada, o Hermes recusa antes de buscar. |
| Links de outros sites | Às vezes | Em 02/10/2026 (v0.21.5) a leitura falhou e pediu uma chave do Firecrawl (`FIRECRAWL_API_KEY`). Na v0.23.6 o Hermes tenta um serviço sem chave (Exa) e pode dar tempo esgotado; o próprio aviso sugere configurar um serviço em `hermes tools`. O caminho seguro continua sendo colar o texto da página no lugar do link. |
| Texto longo, no app Desktop | Sim | Cole com Ctrl+V: as linhas entram na caixa e nada é enviado até você apertar Enter. Testado em 09/12/2026 com 21 linhas: ele contou as 20 numeradas e citou a última. |
| Imagens, no app Desktop | Sim | Com a caixa vazia, Ctrl+V põe a imagem como anexo (miniatura acima da caixa) e **não envia sozinha**: escreva a pergunta e aperte Enter. Testado em 09/12/2026 com a foto de um produto: leu marca, produto e peso do rótulo. A imagem colada vai para a pasta do perfil (`cache\documents\native-inputs\`), não para a do produto. |
| Imagens, no dashboard, para ele **olhar** | Sim, com cuidado | Cole com Ctrl+V ou arraste a imagem para a área do Chat: o dashboard envia o arquivo, digita `/image caminho` e dá Enter **sozinho**. **Faça isso com a caixa vazia, antes de escrever o texto.** Se já houver texto, tudo é enviado na hora, com o `/image` colado no fim, e a imagem não é anexada (testado em 02/10/2026). Para várias imagens, repita com a caixa vazia ou arraste vários arquivos de uma vez (pelo código; não testado). Pelo terminal funciona com `--image caminho` (testado em 02/10 e de novo em 09/12/2026, num perfil novo: leu marca e peso do rótulo). |
| Arquivos que o fluxo precisa **ler do disco** (foto base, PDF, planilha) | Sim, pela página Files | Menu **FILES**, vá até a pasta do produto (`produtos/<slug>/base/`) e envie o arquivo, pelo botão ou arrastando. Depois diga o caminho ao Hermes. Ainda não testado na tela; PDF e planilha também não foram testados para leitura. |

Para a **foto base** do produto, não basta anexar no Chat: a imagem anexada fica na pasta do
Hermes, e o fluxo lê o arquivo de `produtos/<slug>/base/`. Envie a foto pela página **Files** para
essa pasta e diga o caminho ao Hermes.

Chaves nunca vão no chat: se um dia configurar o Firecrawl, cole a chave direto no arquivo `.env`
do perfil, no seu editor.

### O que aparece enquanto ele trabalha

Cada ação do Hermes aparece com o nome da ferramenta que ele usou:

| Nome | O que faz | Muda algo? |
|---|---|---|
| `search_files`, `read_file`, `skills_list`, `skill_view` | Procurar e ler arquivos e skills | Não |
| `write_file`, `patch` | Criar ou editar arquivos | **Sim** |
| `terminal`, `execute_code` | Rodar um comando ou código (por exemplo `npm run ...`) | **Sim** |
| `skill_manage`, `memory` | Criar ou editar skills e guardar lembranças entre conversas | **Sim** (no Hermes) |
| `clarify` | Fazer uma pergunta para você | Não |
| `delegate_task` | Passar uma tarefa a outro agente | Depende |
| `web_search`, `web_extract`, `browser_*` | Internet e navegador do agente | Precisa de configuração |
| `vision_analyze` | Olhar uma imagem | Não |

## Tirar dúvidas com o próprio Hermes

Dá para perguntar ao Hermes, no próprio Chat, como usar o Hermes. Ele já traz uma skill sobre si
mesmo (`hermes-agent`) e, estando na pasta do projeto, consegue ler este manual. No teste de
02/10/2026, perguntado sem nenhuma dica sobre como anexar mais de uma imagem, ele achou a resposta
neste manual e avisou o que não tinha certeza.

- Para só ouvir a explicação, termine a pergunta com "só explique, não altere nada".
- O comando `/help` no Chat lista os comandos, sem gastar a cota da assinatura. Cada pergunta ao
  agente gasta um turno.
- Confira respostas sobre telas e botões com este manual, que marca o que foi testado e o que veio
  só do código. O Hermes pode resumir de forma imprecisa.

## Como o Hermes trata as regras do projeto

- **Contexto.** O Hermes procura, na pasta atual e subindo até a raiz do Git, `.hermes.md`,
  `AGENTS.override.md`, `AGENTS.md`, `CLAUDE.md` e `.cursorrules`, e usa o **primeiro que
  encontrar**. Aqui é o `AGENTS.md`, igual ao `CLAUDE.md`.
- **Aprovação de comandos.** O Hermes só pergunta antes de comandos que considera perigosos (apagar
  pastas, formatar disco, `curl | sh` etc.). Comandos normais como `npm run ...` e `node ...` rodam
  **sem perguntar**, em qualquer modo (`smart`, `manual` ou `off`). Para ele perguntar antes de um
  comando específico, é preciso um hook (seção "OK antes de publicar", abaixo).
- **O que isso significa para o método.** A parada antes de publicar, o OK antes de gastar crédito
  com imagem e os checkpoints humanos funcionam porque (1) o `AGENTS.md` manda o agente parar e
  (2) os scripts exigem `--confirmo`. A trava de escrita da API fica no código
  (`scripts/ml/api.js`) e vale em qualquer ferramenta. A terceira camada, que não depende do modelo
  obedecer, é o OK na tela, abaixo.

### Skills e memória que o Hermes grava sozinho

O Hermes guarda o que aprende em dois lugares do perfil, fora do projeto:

| O quê | Onde | Como ver |
|---|---|---|
| Memória (frases curtas que vão em toda conversa) | `%LOCALAPPDATA%\hermes\profiles\anuncios\memories\MEMORY.md` e `USER.md` | Abra no Bloco de Notas, ou no app Desktop pelo memory graph (`/journey`) |
| Skills (roteiros que ele escreveu) | `...\profiles\anuncios\skills\`, uma pasta por skill com um `SKILL.md` | No memory graph, ou abrindo a pasta |
| Histórico de criação e mudança das skills | `...\skills\.curator_ledger.jsonl` | Cada linha diz quem mexeu (`agent`, `curator`), quando e em qual conversa |

O `MEMORY.md` tem limite de 2.200 caracteres; quando enche, é preciso juntar entradas antigas. As
skills que o próprio Hermes cria aparecem com `created_by: agent`. O "curator" do Hermes arquiva
sozinho as que ficam paradas: arquivada vai para `skills\.archive\` e não some.

**Regra para o método:** o que o Hermes grava sozinho fica só no seu computador e não vale como regra
do projeto. Se uma skill ou memória dele tiver algo que deveria valer sempre, leve para o
`OPERACAO.md` ou para o arquivo do nicho, revisando o texto antes. O caminho automático para isso (a
memória do Hermes virar proposta de personalização) ainda está sendo construído.

### O que chega sozinho ao Hermes e o que não chega

| O quê | Chega sozinho? | Como |
|---|---|---|
| Regras e método do projeto | Sim | O Hermes relê o `AGENTS.md` (igual ao `CLAUDE.md`) a cada conversa nova. `npm run atualizar` puxa a versão nova do projeto e a próxima conversa já usa |
| Suas preferências e o nicho | Sim | Moram no `OPERACAO.md`, em `nichos/` e em `personalizacao/`, que o `AGENTS.md` manda ler |
| Memória do Hermes (`MEMORY.md`, `USER.md`) | Não | Fica no perfil. O que for regra do projeto vai para o `OPERACAO.md` ou o nicho; o resto, alguém precisa escrever lá |
| Jeito de responder (conselheiro, marcas de confiança) | Não | Fica no `SOUL.md` do perfil. No perfil do mantenedor, as mesmas regras do `CLAUDE.md` global dele foram copiadas para lá em 09/12/2026 |
| O script do OK (`scripts/hermes/ok-ml.mjs`) | Sim | Mora no projeto e chega pelo `npm run atualizar`; o Hermes roda a versão nova na hora. Depois, refaça o consentimento (veja "Quando o `atualizar` muda o script") |
| A ligação do hook e a trava do link | Não | Ficam no `config.yaml` do perfil: ligar é uma vez só |

Atualização do Hermes, do app ou do plugin não apaga o perfil (memória, `SOUL.md`, hooks), mas rode o
teste das quatro coisas e o `hermes -p anuncios hooks doctor` depois.

### OK antes de publicar: o Hermes publica, mas só depois do seu clique

O Hermes pode publicar, editar e recriar anúncios como o Claude Code, desde que você aprove. Na
conversa, ele para antes de publicar porque o `AGENTS.md` manda. Este hook acrescenta uma parada que
não depende do modelo obedecer: antes de rodar qualquer comando que escreve no Mercado Livre, o
Hermes mostra um cartão **Approval needed** com o comando, e só roda se você clicar.

Testado em 09/12/2026, no perfil `anuncios` e no perfil de teste:

- No app Desktop, `echo teste-trava ml:publicar` parou no cartão; **Run** liberou e o comando rodou.
  Nada ficou gravado como permissão permanente.
- Um comando comum (`echo comando-normal`) rodou sem perguntar.
- Sem ninguém para aprovar (pelo terminal, com `--oneshot`), o comando foi bloqueado.

O cartão tem três botões:

| Botão | O que faz | Use? |
|---|---|---|
| **Run** | Aprova este comando, uma vez | Sim, quando você já deu o OK |
| **Reject** | Não roda | Sim, quando não era para publicar |
| **Always allow…** | Guarda a permissão | **Não.** O hook cria uma chave nova a cada pedido, então ela não vale para a próxima publicação, mas fica lixo na configuração |

O que dispara o cartão: `ml:publicar`, `ml:recriar`, `ml:editar`, `ml:sugerir-catalogo`, os mesmos
scripts chamados pelo caminho (`scripts/ml/...` ou `scripts\ml\...`) e qualquer código com
`confirmadoPeloHumano`, a chave da trava de escrita. Se o script não conseguir ler o pedido do
Hermes, também pergunta, em vez de deixar passar sem olhar. Vale para o terminal, para código que o
agente roda (`execute_code`) e para processos em segundo plano. Leitura (`ml:conferir`, `ml:posicao`,
`verificar` etc.) segue sem perguntar.

**Como ligar.** São três passos, num PowerShell normal.

1. Confira que o script está no projeto. Ele vem junto com o projeto e é atualizado pelo
   `npm run atualizar`, então não há código para copiar:

```powershell
Test-Path $HOME\Documents\criacao-anuncio\scripts\hermes\ok-ml.mjs
```

   Deve responder `True`. Se responder `False`, rode `npm run atualizar` na pasta do projeto. Se o
   seu projeto não está em `Documents\criacao-anuncio`, use o caminho dele aqui e no passo 2.

2. Abra a configuração com `hermes -p anuncios config edit` e acrescente no fim, trocando `SEU_USUARIO`
   pelo nome da sua pasta em `C:\Users`:

```yaml
hooks:
  pre_tool_call:
    - command: 'node C:/Users/SEU_USUARIO/Documents/criacao-anuncio/scripts/hermes/ok-ml.mjs'
      matcher: 'terminal|execute_code|process_manage'
      timeout: 20
      fail_closed: true
```

   Use o caminho completo do projeto, com `/`. Com `~` no meio do comando, o Hermes não acha o arquivo e, por
   causa do `fail_closed`, bloqueia **todo** comando de terminal (aconteceu no teste). O
   `fail_closed` é de propósito: se o script falhar, o comando para em vez de passar.

3. Dê o consentimento de primeiro uso e confira:

```powershell
hermes -p anuncios --accept-hooks chat --oneshot -q "Responda apenas: ok"
```

```powershell
hermes -p anuncios hooks doctor
```

   O `doctor` deve mostrar `allowlisted` e `All shell hooks look healthy`. Sem o consentimento, o hook
   não roda (`not allowlisted`).

**Quando o `atualizar` muda o script.** O Hermes guarda o seu consentimento pelo texto do `command`
(o caminho), não pelo conteúdo do arquivo. Por isso a versão nova do `ok-ml.mjs` passa a valer logo
depois do `npm run atualizar`, sem nada a fazer para ela rodar. Mas o seu "sim" foi dado para o texto
antigo, e o `doctor` avisa `script modified since approval`. Leia o que mudou (as novidades que o
`atualizar` mostra, ou o próprio arquivo no Bloco de Notas) e refaça o consentimento:

```powershell
hermes -p anuncios hooks revoke "node C:/Users/SEU_USUARIO/Documents/criacao-anuncio/scripts/hermes/ok-ml.mjs"
```

```powershell
hermes -p anuncios --accept-hooks chat --oneshot -q "Responda apenas: ok"
```

```powershell
hermes -p anuncios hooks doctor
```

O texto do `revoke` tem de ser igual ao `command` do passo 2. Só o `--accept-hooks`, sem o `revoke`,
não basta: como o caminho já está aprovado, o Hermes não grava o consentimento de novo e o aviso
continua. O `doctor` deve voltar a mostrar `script unchanged since approval`.

**Se você já tinha ligado o hook com o script dentro do perfil** (`...\profiles\anuncios\hooks\ok-ml.mjs`,
como o manual mandava até 10/12/2026): troque o `command` pelo caminho do projeto (passo 2) e refaça
o passo 3. Caminho novo é consentimento novo. Depois disso a cópia do perfil não é mais usada.

**Como testar sem publicar:** numa conversa nova do projeto, peça "rode no terminal exatamente
`echo teste-trava ml:publicar`". Deve aparecer o cartão; clique em **Reject** ou **Run** (o `echo` só
escreve na tela).

**Uma limitação:** o hook olha o texto do comando. Um script novo que o agente escreva e rode por um
nome que não contenha esses termos passaria por ele. Nesse caso ainda vale a trava de
`scripts/ml/api.js`, que exige `confirmadoPeloHumano`, e o cartão aparece se esse texto estiver no
código rodado.

### Alternativa: bloqueio total (o Hermes nunca publica)

Para quem prefere que o Hermes **nunca** rode os comandos que escrevem no ML (quem roda o último
comando é você, no PowerShell), existe o `approvals.deny`. Ele bloqueia mesmo com o modo sem perguntas
(`--yolo`) e não oferece botão de aprovar. Testado em 09/12/2026 no perfil de teste; não é o que usamos
hoje. Abra o arquivo de configuração do perfil com `hermes -p anuncios config edit` e acrescente no
fim, sem mudar o resto:

```yaml
approvals:
  deny:
    - '*ml:publicar*'
    - '*scripts/ml/publicar*'
    - '*scripts\ml\publicar*'
    - '*ml:recriar*'
    - '*scripts/ml/recriar*'
    - '*scripts\ml\recriar*'
    - '*ml:editar*'
    - '*scripts/ml/editar*'
    - '*scripts\ml\editar*'
    - '*ml:sugerir-catalogo*'
    - '*scripts/ml/sugerir-catalogo*'
    - '*scripts\ml\sugerir-catalogo*'
```

Use aspas simples, como acima. Com aspas duplas, a barra invertida quebra o arquivo e o Hermes passa a
ignorar **toda** a configuração do perfil (aconteceu no teste; ele avisa "formatting error at line").
Se já existir uma linha `approvals:` no arquivo, ponha o `deny:` dentro dela, em vez de repetir.

Para conferir sem rodar nada, `hermes -p anuncios approvals test "npm run ml:publicar -- produtos/x"`
deve dizer `verdict : user-deny`, e `hermes -p anuncios approvals test "npm run ml:conferir -- produtos/x"`
deve dizer `allow`. No teste com o agente, ao pedir que rodasse `npm run ml:publicar`, ele foi
bloqueado antes do script e disse que a trava era do próprio Hermes.

**O que o bloqueio total não cobre:** ele olha só os comandos de terminal. Código que o agente escreve
e roda por outra ferramenta (`execute_code`) não passa por ele; a trava de `scripts/ml/api.js`
continua valendo nesse caso. Não ligue os dois juntos: com o bloqueio total, o cartão do OK nunca
chega a aparecer.

### Trava do link: o Hermes não busca página do Mercado Livre sozinho

Testada em 09/12/2026 no perfil de teste, pelo terminal e pelo app Desktop. Sem ela, um link do ML
colado no app Desktop vira `@url` e o Hermes manda um serviço de fora buscar a página antes de o
Claude ver a mensagem. Isso fura a regra do projeto: página do ML só pelo Chrome do projeto
(`ml:busca`, `ml:sugestoes`, `ml:pagina`).

A trava é a lista de sites bloqueados do próprio Hermes. Abra a configuração do perfil com
`hermes -p anuncios config edit` e acrescente no fim, sem mudar o resto:

```yaml
security:
  website_blocklist:
    enabled: true
    domains:
      - 'mercadolivre.com.br'
      - 'mercadolibre.com'
      - 'mercadolivre.com'
```

Se já existir uma linha `security:` no arquivo, ponha o `website_blocklist:` dentro dela, em vez de
repetir. Cada domínio cobre também os subdomínios (`www.`, `produto.`, `lista.`). A trava vale para a
leitura de páginas e para o navegador do Hermes; **não** atrapalha o `npm run ml:...` do projeto, que
roda pelo terminal com o Chrome do projeto e pela API.

**Como conferir.** No teste, o mesmo mecanismo com um site de exemplo voltou, no terminal e no app,
`Blocked by website policy: '...' matched rule '...' from config`, sem buscar nada. Não teste colando
um link do ML: se a trava estiver errada, a busca sai. O link continua chegando ao Claude como texto,
então o `ml:referencia` funciona igual.

**Para quem usa:** recomendada para todos que usam o app Desktop, alunos e mantenedor. Ligada no
perfil `anuncios` do mantenedor em 09/12/2026 e conferida do mesmo jeito (`Blocked by website
policy` com o site de exemplo, que depois saiu da lista).

## Problemas que apareceram

| O que você vê | O que é | O que fazer |
|---|---|---|
| "Not logged into Nous Portal. Starting login..." e abre o navegador | O Quick Setup usa o login da Nous | Feche a aba e aperte Ctrl+C (passo 2) |
| Terminal sem cursor depois do comando do plugin | Está baixando, ou esperando uma pergunta de sim/não | Olhe as últimas linhas; se houver `[y/N]`, responda `y` |
| `anuncios setup` ou `anuncios chat` não funcionam | O perfil foi criado com `--no-alias` | Use `hermes -p anuncios ...` |
| "Restart the gateway for the plugin to take effect" | Aviso do gateway de mensagens | Ignore |
| "This profile has no API keys yet" | O plugin usa o login do Claude Code | Ignore |
| `hermes` não é reconhecido | O terminal foi aberto antes da instalação | Feche e abra um PowerShell novo |
| Prompt `PS C:\WINDOWS\System32>` | Provável PowerShell como administrador | Feche e abra um normal |
| `Unknown provider 'claude-subscription-directsdk-experimental'` | O plugin não carregou; no Windows, quase sempre o `[WinError 3]` do passo 6 | Apague a pasta `tests` do plugin e desligue e religue o plugin (passo 6). Aconteceu em 09/12/2026 |
| O plugin funcionava e parou depois de uma atualização | A atualização trouxe a pasta `tests` de volta, ou mudou outra coisa | Refaça o conserto do passo 6 e rode o teste das quatro coisas (seção "Versões") |
| A janela do dashboard enche de linhas `jsonrpc` e não aceita digitação | É o registro do servidor | Ignore e minimize; use outro PowerShell para comandos |
| O Chat mostra `System32` no canto inferior direito | O dashboard foi ligado de lá | Crie o projeto e escolha-o em WORKSPACE (passo 8) |
| Colei uma imagem e a mensagem foi enviada na hora, com `/image C:\...` grudado no fim do texto | A colagem de imagem dá Enter sozinha, e a caixa já tinha texto | Cole a imagem com a caixa vazia, antes de escrever o texto |
| `Your request was not processed. Send it again if you still want me to carry it out.` | O envio foi interrompido (Esc, Ctrl+C ou parar); o Hermes não fez nada | Envie a mensagem de novo |
| `rejected the request` e `refuses conflicting native auth/backend overrides: ANTHROPIC_BASE_URL` | O terminal tem variáveis `ANTHROPIC_*` definidas, comum ao rodar de dentro de outro app que usa o Claude | Abra um PowerShell novo e normal, ou remova a variável só nessa janela: `Remove-Item Env:ANTHROPIC_BASE_URL` |
| No app Desktop: "The AI service returned an error", e nos detalhes o mesmo `refuses conflicting native auth/backend overrides: ANTHROPIC_BASE_URL` | O app foi aberto de dentro de um terminal ou programa que define `ANTHROPIC_*`, e o motor do app herdou isso (aconteceu no teste de 03/10/2026) | Feche o app e abra pelo ícone **Hermes** da área de trabalho |
| No app Desktop: tela "Let's get you setup with Hermes Agent" / "not connected to any AI provider yet" | O aviso cita a pasta do perfil padrão, que não tem provedor; o perfil `anuncios` está configurado | Clique em "I'll choose a provider later" (passo 10). Não escolha "Anthropic Account" |
| Todo comando de terminal é bloqueado com `failed closed: hook exited 1 with no directive` | O hook do OK não achou o script (caminho com `~` no meio, ou arquivo movido) | Corrija o caminho completo no `config.yaml`, rode `--accept-hooks` de novo e confira com `hermes -p anuncios hooks doctor` |
| `hooks doctor` mostra `script modified since approval` | O `npm run atualizar` trouxe uma versão nova do `scripts/hermes/ok-ml.mjs` | Leia o que mudou, rode o `hooks revoke` e o `--accept-hooks` (veja "Quando o `atualizar` muda o script") |
| O Hermes diz que o comando "rodou sem bloqueio" logo depois de você clicar em Run | O modelo não vê o seu clique e acha que não houve trava | É só a explicação dele; o cartão funcionou |
| No app Desktop, o link que você colou virou um chip com ícone de corrente e, na conversa, aparece "Context Warnings" com `Keyless Exa extract failed` ou `CRAWL_LIVECRAWL_TIMEOUT` | O app transformou o link em `@url` e o Hermes tentou buscar a página por um serviço de fora | Para link do ML, ligue a trava do link. O Claude recebe o link mesmo assim e segue pelo `ml:referencia` |
| Um comando `npm run ml:coletar` ou `ml:busca` aparece com `exit 124` depois de 60 s, e o Hermes roda de novo | O próprio Hermes escolheu 60 s de limite para o comando, e a coleta demora mais | Diga a ele: "esse comando demora; rode com limite de 300 segundos". Rodar duas vezes gasta páginas do teto do dia |
| O Hermes diz que o cartão de aprovação não vai aparecer, ou, depois do Reject, inventa outra causa para o bloqueio | O modelo não enxerga o hook do OK; ele só vê o resultado | Ignore a explicação. O cartão aparece mesmo assim, e o Reject funcionou |
| No app Desktop, o rodapé mostra a pasta do usuário (por exemplo `gabri`) e não o projeto | A conversa nova foi aberta fora do projeto, então o `AGENTS.md` não é lido | Ctrl+K, escolha **Anuncios ML** e clique em **New session** |

## Pendências (ainda não validado)

- [x] Teste de leitura do passo 9 (02/10/2026): o Hermes leu `AGENTS.md` e `OPERACAO.md`, citou
  regras e checkpoints, estava na pasta certa e não alterou nada. Feito pelo terminal e, em
  03/10/2026, no app Desktop. Em 11/12/2026 a aba Chat do dashboard abriu já na pasta do projeto e
  mostrou que é o mesmo terminal do Hermes dentro da página; a digitação ali não foi automatizada.
- [x] App Desktop (03/10/2026): abre, conversa pelo Claude e lê o `AGENTS.md` do projeto. Colar
  imagem, texto longo e link testado em 09/12/2026 (item abaixo). Anexo pelo "+" testado em
  11/12/2026: o "+" abre Files, Folder, Images, Paste image e URL; uma foto escolhida em Images virou
  anexo e o Hermes leu a marca e o peso no rótulo.
- [x] Perfil dos alunos (11/12/2026): **fica o `anuncios`**. Separa os anúncios de qualquer outro uso
  do Hermes, e a tela "not connected", que era o motivo para usar o perfil padrão, não volta depois do
  primeiro "I'll choose a provider later". O manual, o hook e a memória já usam esse nome.
- [x] Cartão de aprovação no app Desktop (11/12/2026, perfil `anuncios`): **Run** executa uma vez e
  **Reject** impede o comando; o Hermes recebe "The user has NOT consented to this action". O memory
  graph (Ctrl+K, "Memory Graph") mostra as entradas do `MEMORY.md` e do `USER.md`, inclusive as do dia.
- [x] Conferir o plugin depois das atualizações do Hermes (09/12/2026, v0.23.6, plugin 0.5.2): o passo
  6 quebrou no Windows e tem conserto; o teste das quatro coisas passou (veja "Versões").
- [x] Rodar um produto real de ponta a ponta no Hermes: um produto publicado em 06/10/2026.
  Achados no `PENTE-FINO.md` do produto (pasta local).
- [x] Consumo da cota (09/12/2026): medido em tokens, num produto completo e em mensagens avulsas.
  Em porcentagem do plano Pro **não dá para medir** (o Hermes não mostra, a Anthropic não publica o
  limite em números e a conta do mantenedor é Max). Ficou uma estimativa (veja "Quanto da assinatura
  um produto gasta").
- [x] Fluxo de duas paradas (imagens e final), com a ficha completa pedida no início, gravado no
  `OPERACAO.md` do mantenedor e conferido: o Hermes descreveu o fluxo certo. Decidido em 11/12/2026:
  os alunos seguem os 4 checkpoints do método, que são padrão e ficam fora da personalização; as duas
  paradas são preferência do mantenedor e não entram no material dos alunos.
- [x] Publicar pelo Hermes com OK (09/12/2026): decidido que o Hermes publica, mas só depois do
  clique em **Run** no cartão de aprovação. Hook ligado e testado nos perfis `anuncios` e de teste
  (veja "OK antes de publicar"). O bloqueio total (`approvals.deny`) ficou como alternativa e saiu do
  perfil de teste.
- [x] Substituto do Claude in Chrome: o `browser_exec` do Hermes foi testado e é bloqueado pelo ML.
  Viraram comandos do projeto (`ml:busca`, `ml:sugestoes`, `ml:pagina`) com Chrome normal.
- [x] Onde ficam as skills e a memória do Hermes, e como revisar (09/12/2026, seção "Skills e
  memória"). O jeito automático de virar personalização fica para a fase 2 (depende da issue #3).
- [x] Termos da Anthropic conferidos (09/12/2026, seção "A Anthropic permite usar a assinatura
  assim?"). Não há página dizendo que o Hermes é suportado; a leitura é que o uso pessoal, com o
  `claude` oficial e a própria conta, fica do lado permitido. Reconferir antes de gravar a aula.
- [x] Simular o aluno (09/12/2026): perfil novo sem memória nem skills, cópia nova do projeto
  público, passos 5, 6 e 9 refeitos (o 7 pelo arquivo de configuração; o 8 e o 10 não). Não é uma máquina limpa: o Hermes e o login do Claude já estavam
  instalados, então os passos 1 a 4 não foram repetidos.
- [x] No app Desktop, com o perfil de teste (09/12/2026): imagem com Ctrl+V vira anexo e não envia
  sozinha (leu o rótulo); texto longo de 21 linhas entrou inteiro; link do ML virou `@url` e o
  Hermes tentou buscar a página por fora (deu tempo esgotado). Daí saiu a trava do link, testada no
  terminal e no app. Ligada no perfil de teste e, em 09/12/2026, no perfil `anuncios`.
- [x] Piloto do aluno de ponta a ponta até o kit (11/12/2026): perfil de teste, clone limpo, modo
  sem API, Cortina Líquida 260g. O Hermes configurou o projeto, coletou, parou no checkpoint, montou
  o kit e ajustou o criador com OK. Errou duas coisas que só corrigiu quando cobrado ("volume" sem
  dado de volume e frase sem fonte na descrição). Detalhes no backlog, item 29.
- [x] Passos 1 a 4 numa instalação nova (11/12/2026): o instalador oficial, rodado numa pasta isolada
  (`HERMES_HOME` próprio), instalou a **v1.0.2** sem erro; `hermes --version` e `claude auth status`
  responderam como no manual. Em seguida os passos 5 a 7 e as duas travas passaram (tabela de
  "Versões"). Não é uma máquina limpa: Git, Python, Node e o login do Claude já existiam, e o
  assistente do passo 2 não apareceu porque o teste rodou sem terminal interativo.
Nota para a gravação: mostre o passo 2 (assistente do Quick Setup) numa tela real. É a única parte
da instalação que nenhum teste automático cobre.

## Fontes

- [Plugin Claude Subscription DirectSDK](https://hermes-agent.nousresearch.com/docs/plugins/claude-subscription-directsdk)
- [Hermes Desktop (instalador oficial)](https://hermes-agent.nousresearch.com/desktop)
- [Hermes no Windows (instalação nativa)](https://github.com/nousresearch/hermes-agent/blob/main/website/docs/user-guide/windows-native.md)
- [Arquivos de contexto](https://hermes-agent.nousresearch.com/docs/user-guide/features/context-files)
- [Segurança e aprovação de comandos](https://hermes-agent.nousresearch.com/docs/user-guide/security)
- [Quickstart](https://hermes-agent.nousresearch.com/docs/getting-started/quickstart)
