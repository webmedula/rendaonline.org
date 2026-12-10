---
title: "Site lento: como medir no PageSpeed e corrigir em 2026 (Core Web Vitals, imagens, cache, LiteSpeed e WordPress)"
description: "Descubra por que o site está lento e corrija: PageSpeed Insights, LCP, INP e CLS, imagens, cache LiteSpeed, fontes, plugins e servidor. Com checklist final."
pubDate: 2026-12-10
category: automacao
tags: ["pagespeed", "velocidade do site", "adsense", "seo", "tutorial"]
socialTitle: "Site lento: como medir e corrigir"
imageAlt: "Relatório do PageSpeed Insights em verde ao lado de um gráfico de velocidade de carregamento"
affiliate: false
---

Site lento perde cliente antes de mostrar o produto: metade dos visitantes abandona uma página que demora mais de 3 segundos no celular. Perde também posição no Google, que usa a experiência de página como critério, e dinheiro de **AdSense**, porque anúncio que carrega tarde não é visto nem clicado.

A boa notícia é que a maioria dos sites lentos sofre dos **mesmos cinco problemas**, todos corrigíveis em uma tarde: imagens pesadas, falta de cache, scripts demais, fontes mal carregadas e um servidor fraco ou mal configurado. Este tutorial mostra como **medir** com as ferramentas gratuitas do Google, como **ler** o relatório sem se perder e como **corrigir** cada item, com atenção especial a WordPress e a servidores com LiteSpeed/CyberPanel.

## Passo 1: medir do jeito certo

Use o **PageSpeed Insights** (pagespeed.web.dev). Cole a URL e espere o relatório. Ele mostra duas coisas diferentes, e confundir as duas é o erro mais comum:

| Bloco | O que é | O que importa |
|---|---|---|
| **Descubra o que seus usuários reais estão enfrentando** (dados do Chrome, CrUX) | Medições de visitantes reais nos últimos 28 dias | É o que o Google usa no ranking. Só aparece em sites com tráfego razoável |
| **Diagnosticar problemas de desempenho** (Lighthouse) | Um teste de laboratório, feito na hora, num celular simulado lento | Serve para achar os problemas, mas a nota de 0 a 100 varia a cada rodada |

Regras para medir:

- Teste **a página inicial e as 2 ou 3 páginas mais visitadas** (produto, artigo, contato). A home costuma ser a mais otimizada e a menos representativa.
- Olhe primeiro a aba **Celular**. Mais de 70% das visitas no Brasil vêm do celular e é lá que o site sofre.
- Rode **3 vezes** e considere a média. Uma nota 68 e outra 74 na mesma página é variação normal do teste.
- Anote os três números que importam, na seção de **Core Web Vitals**:

| Métrica | O que mede | Bom | Ruim |
|---|---|---|---|
| **LCP** (Largest Contentful Paint) | Tempo até o maior elemento visível aparecer (banner, foto, título) | até 2,5 s | acima de 4 s |
| **INP** (Interaction to Next Paint) | Demora para o site reagir a um toque ou clique | até 200 ms | acima de 500 ms |
| **CLS** (Cumulative Layout Shift) | Quanto o conteúdo "pula" enquanto carrega | até 0,1 | acima de 0,25 |

A nota de 0 a 100 é um resumo; os três números acima são o que o Google avalia. Um site com nota 65 e os três no verde está melhor posicionado que um com nota 80 e LCP de 5 segundos.

Complemento útil: o **Search Console**, em **Experiência → Core Web Vitals**, lista quais URLs do seu site estão "ruins" ou "precisam melhorar" segundo os usuários reais. É por lá que você sabe se o problema é geral ou de um tipo de página.

## Passo 2: ler o relatório e achar o culpado

Role até **Diagnóstico**. Os itens em vermelho e laranja dizem o que fazer. Traduzindo os mais frequentes:

| Aviso do PageSpeed | Causa provável | Correção (passos abaixo) |
|---|---|---|
| "Exiba imagens em formatos modernos" / "Dimensione imagens corretamente" | Fotos em JPG/PNG pesadas ou maiores que o espaço onde aparecem | Passo 3 |
| "Elimine recursos que bloqueiam a renderização" | CSS e JavaScript carregados antes do conteúdo | Passo 5 |
| "Reduza o JavaScript não utilizado" | Plugins, pixel, chat, mapas, sliders carregados em todas as páginas | Passo 5 |
| "Reduza o tempo de resposta inicial do servidor" (TTFB acima de 0,8 s) | Sem cache de página, hospedagem fraca, banco de dados lento | Passo 4 e 7 |
| "Garanta que o texto permaneça visível durante o carregamento da fonte" | Fontes do Google ou personalizadas sem `font-display: swap` | Passo 6 |
| "Evite grandes mudanças de layout" | Imagens sem largura e altura, anúncios e banners que empurram o conteúdo | Passo 3 e 8 |
| "Reduza o impacto do código de terceiros" | Scripts de AdSense, Facebook, Analytics, chat, YouTube | Passo 8 |

Clique no item para ver **quais arquivos** estão causando. Se os maiores forem imagens, comece pelo passo 3; se forem arquivos `.js` de plugins, pelo passo 5; se o próprio tempo de resposta do servidor passar de 0,8 s, nada do resto resolve antes do passo 4.

## Passo 3: imagens (onde está 60% do peso)

1. **Redimensione** antes de subir: uma foto de produto exibida em 600 px de largura não precisa ter 4.000 px. Para a maioria dos sites, 1.600 px de largura é o máximo útil, mesmo para banner.
2. **Converta para WebP ou AVIF**. Uma foto de 800 KB em JPG vira 120 KB em WebP com a mesma aparência. Ferramentas gratuitas: Squoosh (squoosh.app) para poucas imagens; no WordPress, plugins como Converter for Media, ShortPixel ou EWWW fazem em lote. No LiteSpeed Cache (passo 4), a otimização de imagens e a conversão para WebP já estão incluídas.
3. **Lazy loading** em tudo que está abaixo da primeira tela: o atributo `loading="lazy"` (o WordPress já coloca por padrão desde a versão 5.5). Mas **nunca** na imagem principal da primeira tela, que deve carregar antes de tudo; nela, use `fetchpriority="high"`.
4. **Largura e altura declaradas** em toda imagem (`width` e `height` no HTML). Isso reserva o espaço e elimina boa parte do CLS.
5. **Logo e ícones em SVG**, não em PNG.

Esses cinco passos sozinhos costumam tirar 2 a 3 segundos do LCP em sites de pequenas empresas.

## Passo 4: cache (o que faz o servidor responder rápido)

Sem cache, cada visita faz o servidor montar a página do zero (PHP + banco de dados). Com cache, a página pronta é entregue em milissegundos.

**Se o site está em LiteSpeed/CyberPanel** (como os que montamos no guia de [configuração da VPS com CyberPanel](/como-configurar-vps-hostinger-cyberpanel/)), instale o plugin **LiteSpeed Cache** no WordPress. Ele conversa direto com o servidor e é o mais rápido que existe para esse ambiente. Configuração mínima que funciona:

- **Cache → Ativar cache**: ON. Deixe "Cache de usuário logado" OFF.
- **Cache → TTL**: 1 semana para páginas públicas (604800 segundos).
- **Otimização de página → CSS**: minificar ON, combinar OFF (combinar costuma quebrar o layout). **CSS crítico assíncrono**: teste ON; se o site piscar sem estilo ao abrir, volte para OFF.
- **Otimização de página → JS**: minificar ON, **adiar JS (defer)** ON. Se algum botão ou formulário parar de funcionar, adicione o arquivo dele à lista de exclusão.
- **Otimização de imagem**: ativar otimização automática e **substituição por WebP**.
- **Otimização de página → Mídia**: lazy load de imagens ON, com a imagem principal excluída.
- Depois de qualquer mudança: **Purgar tudo** e testar de novo.

**Se o site está em hospedagem compartilhada com Apache/Nginx**, use WP Rocket (pago) ou WP Super Cache / W3 Total Cache (gratuitos), com cache de página, minificação e lazy load. O ganho é menor que no LiteSpeed, mas real.

**Site estático** (HTML puro, Astro, Hugo) já é cache por natureza: o problema, se existir, está nas imagens e nos scripts.

Em todos os casos, confirme o **cache do navegador** (cabeçalho `Cache-Control` com pelo menos 30 dias para imagens, CSS, JS e fontes). No CyberPanel, o LiteSpeed já envia isso para arquivos estáticos; em Apache, o plugin de cache adiciona as regras no `.htaccess`.

## Passo 5: menos JavaScript e CSS

Cada plugin do WordPress que adiciona um script faz **todas** as páginas carregarem esse script, mesmo onde ele não é usado. Um site com 30 plugins ativos quase sempre está lento por isso.

1. **Lista de plugins**: desative o que não é usado há meses. Sliders, construtores de página antigos, "otimizadores" duplicados e plugins de ícones sociais são os campeões de peso.
2. **Carregue scripts só onde precisa**: o plugin **Asset CleanUp** ou o **Perfmatters** (pago) mostram, página a página, quais arquivos CSS/JS são carregados e permitem desligar os desnecessários (por exemplo, o CSS do formulário de contato em todas as páginas menos a de contato).
3. **Construtor de página** (Elementor, Divi, WPBakery): são pesados por natureza. Se o site é simples, um tema leve com blocos nativos do WordPress (GeneratePress, Astra, Kadence) corta metade do peso. Se não dá para trocar, ative as opções de "carregamento otimizado" do próprio construtor e evite widgets de terceiros.
4. **Adiar e minificar** pelo plugin de cache (passo 4).
5. **Vídeo**: nunca o arquivo direto na página. Use a miniatura com um botão de play que só carrega o YouTube ao clicar (o LiteSpeed Cache e o WP Rocket fazem isso automaticamente).

## Passo 6: fontes

Fonte do Google carregada do jeito padrão bloqueia o texto por até 1 segundo em conexão lenta.

- Use **no máximo 2 famílias** e **3 pesos** no total (por exemplo, regular, semibold e bold).
- **Hospede a fonte no próprio servidor** (arquivo `.woff2` na sua pasta) em vez de puxar do Google. O LiteSpeed Cache tem a opção "Carregar fontes do Google localmente"; o plugin OMGF faz o mesmo.
- Declare `font-display: swap` no CSS para que o texto apareça com a fonte do sistema enquanto a sua carrega.
- Adicione `<link rel="preload">` para o arquivo da fonte principal.

Se o site não precisa de personalidade tipográfica forte, a **fonte do sistema** (`system-ui`) carrega em zero segundos e é o que muitos sites grandes usam.

## Passo 7: servidor e hospedagem

Se o **tempo de resposta do servidor** (TTFB) passa de 0,8 s **mesmo com cache ligado**, o problema é a hospedagem:

- Hospedagem compartilhada barata com centenas de sites na mesma máquina.
- PHP antigo (7.4 ou menor). Atualize para **PHP 8.2 ou 8.3**: só isso costuma dar 20% a 30% de ganho em WordPress.
- Banco de dados inchado: tabelas de revisões, transientes e logs de plugins com milhões de linhas. O WP-Optimize ou o próprio LiteSpeed Cache (**Banco de dados → Otimizar**) limpam.
- Servidor em outro continente: um site brasileiro hospedado nos EUA soma 150 ms a cada requisição. Prefira **São Paulo**.
- Falta de HTTP/2 ou HTTP/3: confira em `tools.keycdn.com/http2-test`. Servidores LiteSpeed têm HTTP/3 nativo.

A migração para uma VPS própria com LiteSpeed resolve a maioria desses pontos de uma vez; o passo a passo está em [migrar o site WordPress para VPS com CyberPanel](/migrar-site-wordpress-para-vps-cyberpanel/). Um CDN gratuito (Cloudflare no plano Free) ajuda principalmente com imagens e proteção, mas **não substitui** o cache de página no servidor.

## Passo 8: scripts de terceiros e anúncios

Pixel do Facebook, Google Analytics, Tag Manager, chat do WhatsApp, mapa do Google, YouTube embutido e **AdSense**: cada um pesa, e eles se somam.

- Carregue Analytics e Pixel pelo **Tag Manager**, e o Tag Manager com `defer`. Ou troque o Analytics por uma ferramenta leve se não usa os relatórios avançados.
- Chat flutuante: carregue só depois da primeira interação do usuário (rolagem ou toque); o LiteSpeed Cache tem "Carregar JS atrasado" exatamente para isso.
- Mapa do Google: troque o iframe por uma imagem estática com link para o mapa.
- **AdSense**: use os anúncios **automáticos** com o script carregado de forma assíncrona (padrão atual) e **reserve o espaço** dos blocos fixos com altura mínima no CSS, para não gerar CLS. Não coloque anúncio na primeira tela do celular acima do conteúdo principal; além de piorar o LCP, viola a política de "conteúdo acima da dobra". Se o problema é anúncio não aparecendo, veja o guia sobre [ads.txt não encontrado no AdSense](/ads-txt-nao-encontrado-adsense-como-resolver/).

## Checklist final

Depois das correções, rode o PageSpeed de novo nas mesmas páginas e compare. Metas realistas para um site de pequena empresa ou blog em 2026:

| Métrica | Meta |
|---|---|
| LCP (celular) | abaixo de 2,5 s |
| INP | abaixo de 200 ms |
| CLS | abaixo de 0,1 |
| Tempo de resposta do servidor | abaixo de 0,5 s |
| Peso total da página inicial | abaixo de 1,5 MB |
| Nota Lighthouse (celular) | 80 ou mais, mas os três itens acima importam mais |

Repita o teste **uma vez por mês** e sempre que instalar um plugin ou trocar o tema. No Search Console, a seção de Core Web Vitals leva cerca de 28 dias para refletir as melhorias, porque usa dados de visitantes reais.

## Na prática, na WebMedula

Na [WebMedula](/servicos/) esse processo é o serviço de **[diagnóstico e correção de site](/servicos/)**, por R$ 197: medimos as páginas principais no PageSpeed e no Search Console, entregamos um relatório com o que está pesando e aplicamos as correções de imagens, cache, scripts e fontes, com antes e depois documentados. Em sites WordPress com LiteSpeed/CyberPanel, a configuração do LiteSpeed Cache já vai incluída.

Quando o problema é a hospedagem, a saída é a [migração para VPS com CyberPanel](/servicos/) ou a [hospedagem gerenciada](/servicos/) em servidor em São Paulo com LiteSpeed, HTTP/3 e cache configurado, onde o tempo de resposta cai para a casa dos 200 ms. Para blogs que vivem de AdSense, o diagnóstico também cobre posicionamento dos anúncios e CLS, que são o que mais derruba a receita em site lento.

## Perguntas frequentes

**Qual é a nota boa no PageSpeed?** Acima de 90 é excelente, 50 a 89 precisa melhorar, abaixo de 50 é ruim. Mas o Google usa os Core Web Vitals (LCP, INP, CLS) de usuários reais no ranking, não a nota. Priorize os três no verde.

**Por que meu site está lento só no celular?** O teste de celular simula um aparelho intermediário em rede 4G lenta. Imagens grandes, JavaScript pesado e fontes externas pesam muito mais nessa condição. Resolver imagens e scripts resolve o celular.

**Cloudflare deixa o site mais rápido?** Ajuda nas imagens, nos arquivos estáticos e na proteção, principalmente para visitantes longe do servidor. Mas não resolve servidor lento sem cache nem página pesada. É complemento, não solução.

**Preciso trocar de hospedagem?** Só se o tempo de resposta do servidor continuar acima de 0,8 s depois de ativar cache e atualizar o PHP. Antes disso, o problema quase sempre está no site, não no servidor.

**Site lento afeta o AdSense?** Sim, de dois jeitos: menos visitas (ranking pior, mais abandono) e menos anúncios vistos (o anúncio carrega depois que o visitante já saiu). Em sites lentos a receita por mil visitas costuma ser bem menor.

**Quanto tempo leva para o Google perceber a melhoria?** O relatório de laboratório muda na hora. Os dados de usuários reais (Search Console e CrUX) consideram 28 dias, então a mudança completa aparece em cerca de um mês.

**Elementor deixa o site lento?** Pesa mais que um tema de blocos, mas um site em Elementor bem configurado (poucos widgets de terceiros, imagens otimizadas, LiteSpeed Cache) passa dos 80 no celular. O problema costuma ser o acúmulo de add-ons.
