---
title: "Como saber se o seu site caiu antes do cliente: monitoramento com Uptime Kuma na VPS (CyberPanel) e alerta no WhatsApp, Telegram ou e-mail"
description: "Instale o Uptime Kuma com Docker na VPS com CyberPanel, monitore site, loja, n8n e WhatsApp, receba alerta em 1 minuto e publique uma página de status."
pubDate: 2026-12-17
category: automacao
tags: ["uptime kuma", "monitoramento", "vps", "cyberpanel", "docker", "tutorial"]
socialTitle: "Monitore seu site e receba alerta quando ele cair"
imageAlt: "Painel do Uptime Kuma mostrando sites e serviços online com gráficos de tempo de resposta"
affiliate: false
---

Quase todo dono de site descobre que ele caiu do pior jeito: um cliente avisa pelo WhatsApp, horas depois. Nesse meio tempo o anúncio continuou rodando, o Google viu erro na página e as vendas pararam. A solução custa zero em software: o **Uptime Kuma**, um monitor de código aberto que você instala na própria VPS em 10 minutos, testa cada site e serviço a cada 60 segundos e manda alerta no WhatsApp, Telegram, e-mail ou Discord assim que algo falha, e de novo quando volta.

Este tutorial mostra a instalação com Docker numa VPS com CyberPanel (a mesma configuração dos nossos guias de [VPS Hostinger com CyberPanel](/como-configurar-vps-hostinger-cyberpanel/) e de [backup automático](/backup-automatico-vps-cyberpanel/)), o que monitorar além da página inicial, como configurar os alertas e como publicar uma página de status para os clientes. Funciona também em qualquer VPS Ubuntu sem painel; só muda a parte do proxy.

## O que você vai precisar

- Uma **VPS** com Ubuntu 22.04 ou 24.04 e acesso root por SSH (1 vCPU e 1 GB de RAM sobram para o Uptime Kuma).
- **Docker** instalado. Se ainda não tiver: `curl -fsSL https://get.docker.com | sh`.
- Um **subdomínio** para o painel, por exemplo `status.seudominio.com.br`, apontando para o IP da VPS (registro A no seu DNS).
- 10 minutos.

Importante: se você monitora o seu site **a partir da mesma VPS onde ele roda**, um problema no servidor derruba os dois e nenhum alerta sai. O ideal é instalar o monitor em outra máquina (uma segunda VPS barata, ou a VPS de um cliente que monitora a sua e vice-versa). Se só tem uma, instale assim mesmo: ele ainda avisa dos problemas mais comuns (site quebrado, SSL vencido, banco fora, processo parado, disco cheio) e você complementa com um monitor externo gratuito para o "servidor inteiro caiu", explicado no fim.

## Passo 1: subir o Uptime Kuma com Docker

Conectado por SSH como root:

```bash
mkdir -p /opt/uptime-kuma && cd /opt/uptime-kuma
cat > docker-compose.yml <<'YML'
services:
  uptime-kuma:
    image: louislam/uptime-kuma:1
    container_name: uptime-kuma
    restart: unless-stopped
    ports:
      - "127.0.0.1:3001:3001"
    volumes:
      - ./data:/app/data
      - /var/run/docker.sock:/var/run/docker.sock:ro
YML
docker compose up -d
docker compose logs -f --tail=20
```

Dois detalhes do arquivo:

- `127.0.0.1:3001:3001` deixa a porta aberta **só para o próprio servidor**. O acesso de fora vai passar pelo CyberPanel com SSL, no próximo passo. Nunca exponha o 3001 direto na internet.
- O volume do `docker.sock` em modo leitura permite monitorar outros containers (n8n, Chatwoot, Evolution API) pelo nome, sem precisar de porta. Se não usar Docker para mais nada, pode remover essa linha.

Quando o log mostrar `Listening on 3001`, pressione `Ctrl+C`.

## Passo 2: subdomínio com SSL no CyberPanel

1. No CyberPanel, **Websites → Create Website**: domínio `status.seudominio.com.br`, PHP qualquer (não será usado).
2. **SSL → Manage SSL**: selecione o site e clique em **Issue SSL** para emitir o certificado Let's Encrypt.
3. **Websites → List Websites → Manage** do subdomínio e, em **Rewrite Rules**, cole:

```apache
RewriteEngine On
RewriteRule ^(.*)$ http://127.0.0.1:3001/$1 [P,L]
```

4. O painel do Uptime Kuma atualiza em tempo real por **WebSocket**. Ainda em Manage, abra **vHost Conf** e adicione antes da última linha:

```
websocket /socket.io {
  address                 127.0.0.1:3001
}
```

5. Salve e reinicie o LiteSpeed pelo terminal (`systemctl restart lsws`).

Abra `https://status.seudominio.com.br`. A tela de criação do administrador deve aparecer com cadeado. Crie um usuário com **senha forte**: esse painel vai ter os endereços de todos os seus serviços.

Sem CyberPanel? Use o Nginx ou o Caddy como proxy reverso, com `proxy_set_header Upgrade $http_upgrade;` para o WebSocket, e emita o SSL com Certbot.

## Passo 3: o que monitorar (não só a home)

A home no ar não significa que a loja vende ou que o WhatsApp responde. Um conjunto mínimo para um pequeno negócio:

| Monitor | Tipo no Uptime Kuma | Como configurar | Por quê |
| --- | --- | --- | --- |
| Site principal | HTTP(s) | URL da home, intervalo 60 s, esperar código 200 | O básico |
| Página que vende | HTTP(s) - Keyword | URL da página de contato/checkout, palavra-chave um texto que só aparece quando ela carrega certo (ex.: "Pedir orçamento") | Pega página em branco, erro de PHP e tema quebrado, que ainda devolvem 200 |
| Formulário / API | HTTP(s) - JSON Query ou Keyword | Endpoint que responde `{"ok":true}` ou a página de obrigado | Garante que o pedido chega |
| Certificado SSL | Ativado no monitor HTTP | "Certificate Expiry Notification" com aviso a 14 e 7 dias | SSL vencido = aviso vermelho no navegador e venda zero |
| Domínio | Ativado no monitor HTTP (versão 2) | Aviso de vencimento do domínio | Domínio expirado derruba e-mail e site |
| n8n, Chatwoot, Evolution | Docker Container ou HTTP(s) | Nome do container, ou a URL `/healthz` de cada um | Automação parada passa dias sem ninguém notar |
| WhatsApp conectado | HTTP(s) - JSON Query | `GET https://api.seudominio.com.br/instance/connectionState/NOME` com header `apikey`, esperar `instance.state == "open"` | Avisa quando a instância da Evolution API desconecta |
| Banco de dados | TCP Port ou Docker | Porta 3306/5432 local, ou o container do Postgres | Banco fora com site "no ar" |
| Disco e servidor | Push | Um cron manda um ping a cada 5 min; se parar, alerta | Pega servidor travado ou disco cheio |

Para o monitor **Push** do disco, crie-o no painel (tipo Push, intervalo 300 s), copie a URL gerada e coloque no cron do servidor:

```bash
crontab -e
# a cada 5 minutos: só avisa se houver menos de 90% de uso
*/5 * * * * [ "$(df / --output=pcent | tail -1 | tr -dc 0-9)" -lt 90 ] && curl -fsS -m 10 "https://status.seudominio.com.br/api/push/SUA_CHAVE?status=up&msg=OK" >/dev/null
```

Se o disco passar de 90% ou o servidor travar, o ping para e o Uptime Kuma dispara o alerta.

Configurações que evitam alarme falso: **Retries = 2** (só alerta depois de 2 falhas seguidas, ou seja, 2 a 3 minutos fora), **Heartbeat Retry Interval = 30 s** e, para sites em CDN ou com proteção contra bots, um **User-Agent** customizado nos cabeçalhos e o método `GET` em vez de `HEAD`.

## Passo 4: alertas que chegam onde você está

Em **Settings → Notifications → Setup Notification** você cadastra os canais e marca **"Default enabled"** e **"Apply on all existing monitors"**. Os mais úteis:

**Telegram (o mais simples, grátis e instantâneo).** Crie um bot com o @BotFather, copie o token, mande uma mensagem para o bot e use o botão do próprio Uptime Kuma para descobrir o Chat ID. Funciona para grupos também, bom para avisar a equipe.

**E-mail (SMTP).** Use o e-mail do seu domínio no CyberPanel (host `mail.seudominio.com.br`, porta 465, SSL) ou um serviço como Brevo. É o canal que fica registrado; combine com um canal instantâneo.

**WhatsApp.** Três caminhos:

1. Se você já tem a **Evolution API** rodando (veja [como automatizar o WhatsApp com n8n e Evolution API](/automatizar-whatsapp-com-n8n-evolution-api/)), use a notificação tipo **Webhook** apontando para `https://api.seudominio.com.br/message/sendText/NOME_DA_INSTANCIA`, com o header `apikey` e o corpo em JSON personalizado:

```json
{
  "number": "5562999999999",
  "text": "{{msg}}"
}
```

   Nas versões mais novas do Uptime Kuma há um tipo de notificação específico para **Evolution** e para **WAHA**, que dispensa o webhook manual; se aparecer na sua lista, use-o.

2. Webhook para um fluxo no **n8n**, que formata a mensagem, decide quem avisar conforme o horário e manda pelo WhatsApp. Útil quando há plantão.
3. Serviços pagos de SMS/WhatsApp (Twilio, Zenvia) para quem quer a API oficial. Custa por mensagem.

Marque também **"Resend notification every N times"** com valor 10 para receber um lembrete se o problema persistir, e deixe a notificação de **volta ao ar** ligada: ela diz quanto tempo ficou fora.

## Passo 5: página de status para os clientes

Em **Status Pages → New Status Page** você monta uma página pública com os monitores que quiser mostrar (sem expor endereços internos), logo, cor e domínio próprio. Para publicar em `status.seudominio.com.br` mesmo, basta marcar o subdomínio em "Domain Names" na página de status. Dois usos:

- **Para a sua agência ou SaaS**: clientes conferem sozinhos se o problema é no sistema ou no Wi-Fi deles. Reduz chamados.
- **Para quem vende hospedagem ou manutenção**: a página mostra 99,9% de disponibilidade dos últimos 90 dias e vira argumento de venda. Em **Maintenance** você agenda janelas de atualização, que aparecem avisadas na página e não contam como queda.

## Passo 6: backup e atualização

Tudo do Uptime Kuma fica em `/opt/uptime-kuma/data` (um banco SQLite). Inclua essa pasta na rotina do seu [backup automático da VPS](/backup-automatico-vps-cyberpanel/). Para atualizar:

```bash
cd /opt/uptime-kuma && docker compose pull && docker compose up -d
```

Antes de atualizar para uma versão maior (1.x para 2.x), faça backup da pasta e leia as notas da versão: a 2.0 muda o banco e tem exigências novas de memória.

## Complemento: monitor externo gratuito

Como dito no início, o Uptime Kuma na mesma VPS não vê o servidor inteiro cair. Resolva com um dos dois:

- **Segunda VPS mínima** (as menores custam poucos dólares por mês) só com o Uptime Kuma, monitorando a principal. Se você tem clientes com VPS, um monitora o outro.
- **Serviço externo com plano gratuito** (UptimeRobot, Better Stack, Hetrix) monitorando só a home e o painel `status.`, a cada 5 minutos. Se a VPS inteira sumir, ele avisa.

Com os dois, você cobre tanto "o servidor caiu" quanto "o site está no ar mas a página de pagamento não carrega", que é o problema mais caro e o que ninguém percebe.

## Problemas comuns

- **Painel abre mas não atualiza / "Cannot connect to the socket server"**: o bloco `websocket /socket.io` não foi aplicado ou o LiteSpeed não foi reiniciado.
- **Monitor HTTP falha com 403 e o site está no ar**: proteção contra bots (Cloudflare, firewall do LiteSpeed). Adicione um User-Agent normal nos cabeçalhos ou libere o IP da VPS.
- **Alertas em falso de madrugada**: a VPS está no limite de memória e o container demora a responder. Suba o `Retries`, aumente o intervalo para 120 s ou dê mais RAM.
- **Telegram não envia**: o bot precisa receber pelo menos uma mensagem sua antes, e em grupos o Chat ID é negativo.
- **Monitor de container diz "down" sempre**: falta o volume do `docker.sock` ou o nome do container está errado (`docker ps` mostra o nome certo).

## Quanto custa manter

| Item | Custo aproximado |
| --- | --- |
| Uptime Kuma | Gratuito (código aberto) |
| Segunda VPS para monitor externo | US$ 4 a 6 por mês, opcional |
| Telegram e e-mail | Gratuitos |
| WhatsApp via Evolution API | Custo da própria Evolution (grátis) e da VPS |
| Seu tempo | 10 minutos de instalação e 1 minuto por alerta real |

Comparado com descobrir pelo cliente, a conta é fácil: uma loja que fatura R$ 300 por dia e fica 8 horas fora num sábado perde R$ 100 em venda e muito mais em anúncio pago indo para uma página de erro.

## Na prática, na WebMedula

Monitoramento é a primeira coisa que ativamos em qualquer servidor que cuidamos: todos os sites, painéis e automações dos clientes ficam num Uptime Kuma externo, com alerta no WhatsApp da nossa equipe e página de status para quem quiser acompanhar. Quando um site da [hospedagem gerenciada](/servicos/) ou um n8n da [manutenção mensal](/servicos/) cai, o aviso chega em até 2 minutos e na maioria das vezes resolvemos antes de o cliente perceber. Se você prefere não administrar servidor, a manutenção mensal a partir de R$ 97 já inclui esse monitoramento, atualizações e backup; e se quer o painel só seu, instalamos o Uptime Kuma junto com os [sistemas que colocamos na sua VPS](/sistemas-instalados/). Antes de qualquer coisa, vale rodar o [diagnóstico gratuito de velocidade e erros do site](/site-lento-como-medir-e-corrigir-pagespeed/): muito site que "cai" na verdade está lento demais e o monitor é só o começo.

## Perguntas frequentes

**O Uptime Kuma é gratuito mesmo?**
Sim, é software livre (licença MIT), sem limite de monitores ou de alertas. O único custo é o servidor onde ele roda.

**Qual o intervalo ideal de verificação?**
60 segundos para o que gera dinheiro (site, checkout, WhatsApp) e 300 segundos para o resto. Intervalos menores que 20 segundos só geram carga e alarme falso.

**Posso monitorar sites de clientes no mesmo painel?**
Sim, sem limite. Use grupos e etiquetas por cliente e crie uma página de status por cliente, cada uma mostrando só os monitores dele.

**Ele avisa quando o certificado SSL está vencendo?**
Sim. No monitor HTTP ative "Certificate Expiry Notification" e escolha os dias de antecedência (7, 14, 21...). Com o Let's Encrypt renovando sozinho, o aviso é a rede de segurança caso a renovação falhe.

**Preciso de Docker? Dá para instalar direto?**
Dá, com Node.js 18+ e `npm`, mas o Docker é o caminho recomendado pelo projeto: atualizar e fazer backup fica trivial e nada se mistura com o resto do servidor.

**Funciona em hospedagem compartilhada?**
O Uptime Kuma não roda em hospedagem compartilhada (precisa de processo contínuo). Mas ele pode **monitorar** um site em hospedagem compartilhada a partir de qualquer VPS, ou você usa um serviço externo gratuito só para esse caso.
