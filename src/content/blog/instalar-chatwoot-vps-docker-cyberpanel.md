---
title: "Como instalar o Chatwoot na VPS com Docker e CyberPanel: central de atendimento própria para WhatsApp, Instagram e site"
description: "Passo a passo para instalar o Chatwoot numa VPS com Docker: requisitos, docker-compose, SSL pelo CyberPanel, WhatsApp via Evolution API, e-mail, backup e atualização."
pubDate: 2026-12-03
category: automacao
tags: ["chatwoot", "vps", "cyberpanel", "docker", "atendimento", "tutorial"]
socialTitle: "Instalar o Chatwoot na VPS com Docker"
imageAlt: "Tela do Chatwoot com conversas de WhatsApp, Instagram e chat do site numa caixa de entrada única"
affiliate: false
---

Quando mais de uma pessoa responde o WhatsApp da empresa pelo mesmo celular, a bagunça aparece rápido: cliente sem resposta, dois atendentes falando com a mesma pessoa, ninguém sabe o que foi combinado. As plataformas de multiatendimento resolvem isso, mas cobram **por atendente por mês**, e a conta de 5 pessoas passa fácil de R$ 500 mensais.

O **Chatwoot** é a alternativa open source mais madura para isso. Ele junta WhatsApp, Instagram, Facebook, chat do site e e-mail numa caixa de entrada só, com atendentes ilimitados, etiquetas, respostas prontas, relatórios e espaço para um assistente de IA. Instalado na sua própria VPS, o custo é só o do servidor.

Este tutorial instala o Chatwoot com Docker numa VPS que já tem CyberPanel, igual às dos guias de [configuração da VPS](/como-configurar-vps-hostinger-cyberpanel/) e de [instalação do n8n](/como-instalar-n8n-vps-hostinger/). Ao final você terá `chat.seudominio.com.br` com SSL, WhatsApp conectado e backup diário.

## O que você precisa

| Item | Mínimo | Recomendado |
|---|---|---|
| VPS | 2 vCPU, 4 GB RAM, 40 GB SSD | 2 vCPU, 8 GB RAM se dividir com n8n e Evolution |
| Sistema | Ubuntu 22.04 ou 24.04 | idem |
| Docker | Docker Engine + Compose v2 | idem |
| Domínio | um subdomínio apontando para o IP da VPS | `chat.seudominio.com.br` |
| Portas | 80 e 443 abertas | idem |

O Chatwoot roda em Ruby on Rails com PostgreSQL e Redis, e consome mais memória do que o n8n: em repouso, os quatro containers usam cerca de 1,5 GB. Numa VPS de 2 GB ele até sobe, mas trava nos picos. Se o seu plano é de 2 GB, crie ao menos 2 GB de swap antes de continuar (`fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile`).

Se ainda não tem Docker na máquina:

```bash
curl -fsSL https://get.docker.com | sh
docker compose version
```

## Passo 1: DNS e site no CyberPanel

1. No seu DNS (Cloudflare, Registro.br ou o painel da Hostinger), crie um registro **A** `chat` apontando para o IP da VPS. Se usa Cloudflare, deixe a nuvem **cinza** (DNS only) até o SSL ser emitido.
2. No CyberPanel, **Websites → Create Website**, domínio `chat.seudominio.com.br`, PHP qualquer (não será usado).
3. **SSL → Manage SSL**, selecione o site e emita o certificado Let's Encrypt.

Vamos usar esse site só como porta de entrada: o OpenLiteSpeed recebe o tráfego com SSL e repassa para o container.

## Passo 2: Arquivos do Chatwoot

```bash
mkdir -p /opt/chatwoot && cd /opt/chatwoot
curl -fsSL -o docker-compose.yaml https://raw.githubusercontent.com/chatwoot/chatwoot/develop/docker-compose.production.yaml
curl -fsSL -o .env https://raw.githubusercontent.com/chatwoot/chatwoot/develop/.env.example
```

O arquivo `docker-compose.production.yaml` oficial já traz os quatro serviços: `rails` (a aplicação), `sidekiq` (tarefas em segundo plano), `postgres` e `redis`. Edite duas coisas nele:

- No serviço `rails`, troque a linha de portas para `- "127.0.0.1:3000:3000"`. Assim o Chatwoot só aceita conexão vinda do próprio servidor, e quem fala com a internet é o OpenLiteSpeed com SSL.
- Confira a imagem do Postgres. As versões atuais do Chatwoot pedem a extensão **pgvector**; o compose oficial já usa `pgvector/pgvector:pg16`. Se o seu arquivo mostrar `postgres:12` ou similar, você baixou uma versão antiga do compose.

Agora o `.env`. Gere uma chave secreta:

```bash
openssl rand -hex 64
```

E preencha estas variáveis (as demais podem ficar como estão):

```env
SECRET_KEY_BASE=cole_aqui_a_chave_gerada
FRONTEND_URL=https://chat.seudominio.com.br
FORCE_SSL=true
ENABLE_ACCOUNT_SIGNUP=false
DEFAULT_LOCALE=pt_BR

POSTGRES_HOST=postgres
POSTGRES_USERNAME=postgres
POSTGRES_PASSWORD=uma_senha_forte_para_o_banco
POSTGRES_DATABASE=chatwoot_production

REDIS_URL=redis://redis:6379
REDIS_PASSWORD=outra_senha_forte

RAILS_ENV=production
ACTIVE_STORAGE_SERVICE=local
```

Dois detalhes que costumam dar erro depois: a senha do `.env` e a do serviço `postgres` no compose (`POSTGRES_PASSWORD`) precisam ser **a mesma**, e `ENABLE_ACCOUNT_SIGNUP=false` impede que qualquer pessoa crie conta no seu Chatwoot. Você cria a primeira conta no próximo passo e, depois, só por convite.

## Passo 3: Preparar o banco e subir

```bash
cd /opt/chatwoot
docker compose run --rm rails bundle exec rails db:chatwoot_prepare
docker compose up -d
docker compose logs -f rails
```

O primeiro comando cria o banco, roda as migrações e instala a extensão pgvector. Leva de 1 a 3 minutos. Quando os logs do `rails` mostrarem `Listening on http://0.0.0.0:3000`, saia com `Ctrl+C`. Teste local:

```bash
curl -I http://127.0.0.1:3000
```

Resposta `HTTP/1.1 200 OK` ou `302 Found` significa que o Chatwoot está no ar dentro do servidor.

## Passo 4: Proxy no CyberPanel (com WebSocket)

No CyberPanel, abra **Websites → List Websites → Manage** do site `chat.seudominio.com.br` e em **Rewrite Rules** cole:

```apache
RewriteEngine On
RewriteRule ^(.*)$ http://127.0.0.1:3000/$1 [P,L]
```

O Chatwoot usa **WebSocket** (a rota `/cable`) para atualizar as conversas em tempo real. O rewrite acima cuida das páginas, mas o WebSocket precisa de um bloco próprio. Ainda em Manage, clique em **vHost Conf** e adicione, antes da última linha, o bloco:

```
websocket /cable {
  address                 127.0.0.1:3000
}
```

Salve e reinicie o LiteSpeed. Como esse CyberPanel não tem botão de reiniciar o servidor web, use o terminal como root:

```bash
systemctl restart lsws
```

Abra `https://chat.seudominio.com.br`. Se a tela de login do Chatwoot aparecer com o cadeado do SSL, o proxy está certo. Se as conversas não atualizarem sozinhas depois do login, o WebSocket não passou: confira o bloco acima e veja o console do navegador (F12) procurando erros em `/cable`.

## Passo 5: Primeira conta e configurações básicas

Como desligamos o cadastro público, crie a conta de administrador pelo terminal:

```bash
docker compose exec rails bundle exec rails c
```

Dentro do console Ruby:

```ruby
user = User.create!(name: 'Seu Nome', email: 'voce@suaempresa.com.br', password: 'SenhaForte123!', confirmed_at: Time.now)
account = Account.create!(name: 'Sua Empresa')
AccountUser.create!(account: account, user: user, role: :administrator)
exit
```

Entre em `https://chat.seudominio.com.br` com esse e-mail e senha. Primeiras coisas a configurar em **Configurações**:

- **Agentes**: convide a equipe (eles recebem o convite por e-mail, então configure o SMTP do passo 7 antes, ou crie os usuários pelo mesmo console).
- **Times**: Vendas, Suporte, Financeiro. A conversa pode ser atribuída a um time e qualquer membro pega.
- **Respostas prontas**: atalhos com `/` para as mensagens repetidas (horário, endereço, Pix, tabela de preços).
- **Etiquetas**: `orcamento`, `pos-venda`, `reclamacao`. É o que vai alimentar os relatórios depois.
- **Horário de atendimento**: por caixa de entrada, com mensagem automática fora do horário.

## Passo 6: Conectar o WhatsApp

Existem dois caminhos, e eles servem a empresas diferentes.

**Caminho A: WhatsApp Cloud API (oficial, Meta).** Em **Caixas de entrada → Adicionar → WhatsApp → WhatsApp Cloud**, informe o número, o ID do número e o token permanente do seu app na Meta for Developers. É o canal oficial, não corre risco de bloqueio, aceita templates de mensagem para iniciar conversa e cobra por conversa iniciada pela empresa (as respostas dentro de 24 horas são gratuitas). Exige empresa verificada na Meta e um número que **não** esteja em uso no app WhatsApp.

**Caminho B: Evolution API (não oficial).** Se você já tem a Evolution API instalada, como mostrado no guia de [WhatsApp com n8n e Evolution API](/automatizar-whatsapp-com-n8n-evolution-api/), ela tem integração nativa com o Chatwoot. No painel da Evolution, abra a instância do número e, em **Chatwoot**, preencha:

- URL: `https://chat.seudominio.com.br`
- Account ID: o número que aparece na URL depois de `/app/accounts/` quando você está logado
- Token: em **Configurações do perfil → Token de acesso** no Chatwoot
- Marque "Criar caixa de entrada automaticamente" e "Importar mensagens"

Em um minuto a caixa de entrada aparece no Chatwoot e as conversas do número começam a cair lá. A vantagem é usar um número comum, inclusive o que já está no celular, sem custo por conversa. A desvantagem é que a Meta não homologa esse uso, então evite disparos em massa e mantenha o número aquecido com conversas normais.

Para a maioria dos pequenos negócios, o caminho B resolve o atendimento do dia a dia. Quem faz campanhas de mensagens ou é uma empresa maior deve ir para o A.

## Passo 7: E-mail de saída (SMTP)

Sem SMTP o Chatwoot não envia convites, redefinição de senha nem transcrições. Se você seguiu o guia de [e-mail profissional no CyberPanel](/email-profissional-dominio-proprio-cyberpanel/), use a conta que criou lá no `.env`:

```env
MAILER_SENDER_EMAIL=Atendimento <atendimento@seudominio.com.br>
SMTP_DOMAIN=seudominio.com.br
SMTP_ADDRESS=mail.seudominio.com.br
SMTP_PORT=587
SMTP_USERNAME=atendimento@seudominio.com.br
SMTP_PASSWORD=senha_da_conta
SMTP_AUTHENTICATION=plain
SMTP_ENABLE_STARTTLS_AUTO=true
```

Depois de qualquer mudança no `.env`: `docker compose up -d` (recria só os containers afetados).

## Passo 8: Chat do site, Instagram e Facebook

- **Chat do site**: **Caixas de entrada → Adicionar → Website**. O Chatwoot gera um `<script>` para colar antes do `</body>` do site. Funciona em WordPress, Astro, loja virtual, qualquer página.
- **Instagram e Facebook**: exigem um app na Meta for Developers com as permissões de mensagens aprovadas e a página conectada. É burocrático na primeira vez (verificação da empresa e revisão do app), mas depois funciona sem custo.
- **E-mail**: uma caixa de entrada de e-mail (IMAP + SMTP) transforma `contato@` em tickets dentro do Chatwoot.

## Passo 9: Backup e atualização

Os dados ficam em dois lugares: o banco Postgres e a pasta de anexos (`storage`). Script de backup diário em `/opt/chatwoot/backup.sh`:

```bash
#!/bin/bash
set -e
DEST=/opt/backups/chatwoot
mkdir -p $DEST
cd /opt/chatwoot
docker compose exec -T postgres pg_dump -U postgres chatwoot_production | gzip > $DEST/db-$(date +%F).sql.gz
docker run --rm -v chatwoot_storage_data:/data -v $DEST:/backup alpine tar czf /backup/storage-$(date +%F).tar.gz -C /data .
find $DEST -mtime +14 -delete
```

Confira o nome exato do volume com `docker volume ls | grep storage` e ajuste. Agende às 3h (`crontab -e` → `0 3 * * * /opt/chatwoot/backup.sh`) e envie a pasta para fora do servidor com o rclone, como no guia de [backup automático da VPS](/backup-automatico-vps-cyberpanel/). Backup que fica na mesma máquina não é backup.

Para atualizar o Chatwoot:

```bash
cd /opt/chatwoot
docker compose pull
docker compose run --rm rails bundle exec rails db:chatwoot_prepare
docker compose up -d
```

Leia as notas da versão antes de grandes saltos (por exemplo, de 3.x para 4.x), porque às vezes há passo manual no banco. Faça o backup antes, sempre.

## Problemas comuns

**Tela branca ou erro 502 depois do proxy.** O container `rails` ainda está iniciando (leva até 1 minuto) ou caiu por falta de memória. Veja `docker compose ps` e `docker compose logs rails --tail 50`. "Killed" nos logs é falta de RAM: aumente o swap ou o plano.

**Login funciona, mas as mensagens só aparecem ao recarregar.** WebSocket bloqueado. Confira o bloco `websocket /cable` no vHost Conf e, se usar Cloudflare com proxy laranja, ative WebSockets em Network.

**`PG::ConnectionBad` ou `password authentication failed`.** Senha do Postgres diferente entre `.env` e `docker-compose.yaml`. Alinhe as duas e, se o banco já foi criado com a senha errada, apague o volume do Postgres (`docker compose down -v`, só em instalação nova) e rode o `db:chatwoot_prepare` de novo.

**Convites não chegam.** SMTP não configurado ou porta 587 bloqueada pelo provedor da VPS. Teste com `docker compose exec rails bundle exec rails c` e `ActionMailer::Base.mail(to: 'voce@gmail.com', from: 'atendimento@seudominio.com.br', subject: 'teste', body: 'ok').deliver_now`.

**Evolution conecta, mas as mensagens não entram no Chatwoot.** Confira se a URL do Chatwoot na Evolution está com `https` e sem barra final, e se o token é de um usuário administrador.

## Quanto custa manter

Considerando uma VPS de 8 GB dividida com n8n e Evolution API, os valores aproximados em 2026 ficam assim:

| Item | Custo aproximado |
|---|---|
| VPS 8 GB | R$ 80 a R$ 130/mês |
| Domínio | R$ 40/ano |
| Chatwoot, Evolution, n8n | R$ 0 (open source) |
| WhatsApp Cloud API (se usar) | por conversa iniciada pela empresa, de acordo com a tabela da Meta |
| **Total para a equipe inteira** | **de R$ 85 a R$ 135/mês**, qualquer número de atendentes |

A mesma equipe de 5 atendentes numa plataforma paga por assento custa, em geral, de R$ 400 a R$ 900 por mês. Em um ano, a diferença paga a VPS por vários anos.

## Na prática, na WebMedula

Na [WebMedula](/servicos/), o Chatwoot é um dos [sistemas instalados](/sistemas-instalados/) que entregamos prontos: instalação por R$ 497 e hospedagem gerenciada por R$ 129/mês, com SSL, backup diário fora do servidor, atualizações e suporte por WhatsApp. O cliente recebe o painel com os canais já conectados (WhatsApp pela Evolution ou pela API oficial, chat do site, Instagram e e-mail), a equipe cadastrada e as respostas prontas configuradas a partir das perguntas mais comuns do negócio.

Quem quer atendimento com IA fecha o [combo de atendimento completo](/sistemas-instalados/): Chatwoot + Evolution API + n8n com um assistente que responde as dúvidas frequentes, qualifica o cliente e passa para a equipe quando precisa. Para quem só quer o servidor pronto e prefere instalar por conta, a [VPS com CyberPanel configurada](/servicos/) sai com Docker, firewall e backup já montados.

## Perguntas frequentes

**O Chatwoot é realmente gratuito?** Sim. A versão auto-hospedada é open source (licença MIT) e não tem limite de atendentes, caixas de entrada ou conversas. A versão em nuvem do próprio Chatwoot e alguns recursos "enterprise" são pagos, mas o atendimento completo está na versão livre.

**Posso usar o número de WhatsApp que já está no meu celular?** Com a Evolution API, sim: você escaneia o QR code como no WhatsApp Web e o número continua funcionando no celular. Com a API oficial da Meta, não: o número precisa ser dedicado.

**Chatwoot ou um sistema de multiatendimento pronto (tipo Whaticket)?** O Chatwoot é mais completo em canais (Instagram, site, e-mail) e relatórios, e tem suporte oficial à API da Meta. Os sistemas baseados em Whaticket são mais simples e focados só em WhatsApp. Para equipes pequenas que só usam WhatsApp, os dois resolvem; para quem atende por vários canais, Chatwoot.

**Dá para colocar IA para responder sozinha?** Sim. O caminho mais flexível é ligar o Chatwoot ao n8n por webhook: a mensagem chega, o n8n consulta a IA com o contexto do negócio e responde pela API do Chatwoot, marcando a conversa para um humano quando necessário. O Chatwoot também tem um módulo próprio de assistente (Captain) nas versões recentes.

**Quanto de RAM eu preciso?** Para o Chatwoot sozinho, 4 GB confortáveis. Com n8n e Evolution API na mesma VPS, 8 GB. Com 2 GB funciona para testar, com swap, mas não para a equipe trabalhar o dia todo.

**Perco as conversas se o servidor cair?** Só se não tiver backup fora da máquina. Com o script do passo 9 e a cópia para um bucket externo, você restaura o banco e os anexos numa VPS nova em menos de uma hora.
