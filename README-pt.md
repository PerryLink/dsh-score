# dsh-score

**Transforme qualquer repositório ou pacote npm em um scorecard de qualidade em cinco dimensões com links de evidência — instalação, manutenção, documentação, segurança e conformidade, cada ponto rastreável.**

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-score?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-score) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-score/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-score/actions/workflows/ci.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-score?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-score?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-score)

> Aviso de consolidação da cadeia de ferramentas: esta capacidade foi consolidada na CLI unificada `dsh-dev` (prefira `npx dsh-dev score` para novos fluxos); este repositório permanece disponível para compatibilidade retroativa.

![Cartão real de resultado da ferramenta dsh-score na interface web do DeepSeek Harness](docs/assets/dsh-score-tool-card-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): cartão `score` exibindo um scorecard em cinco dimensões (88/100, Nota B, veredicto healthy, `install` registrado honestamente como `no-evidence`).*

## Visão geral

`dsh-score` é um avaliador local de qualidade em cinco dimensões para plugins do DeepSeek Harness. Dado um repositório GitHub ou pacote npm, ele coleta evidências somente leitura via `gh api`, `npm view` e registros opcionais de `test_drive`, emitindo scorecards estruturados (`schema: "dsh-score/v1"`) ou rankings JSON + Markdown. Dimensões não medidas são registradas como `no-evidence` (0 pontos, excluídas da normalização ponderada) em vez de estimadas.

## Início rápido

1. Instale `dsh-score` no seu perfil do DeepSeek Harness:

```sh
dsh plugin --profile web add dsh-score
```

2. Recarregue o perfil e verifique se o plugin foi montado:

```sh
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: score'
```

3. Avalie um repositório ou lote de pacotes:

```text
/score owner/repo
```

## Capacidades principais

- **Pontuação rastreável em cinco dimensões**: pesos padrão cobrem instalação (`25`), manutenção (`20`), documentação (`20`), segurança (`20`) e conformidade de protocolo (`15`).
- **Disciplina estrita de evidências**: cada dimensão registra `source`, `detail` redigido e `observedAt`; evidência ausente permanece `no-evidence` e renormaliza os pesos restantes.
- **Jobs de ranking em lote**: `/score <targets...>` executa um job serial `score-batch` em `ctx.jobs` e armazena rankings JSON + Markdown (`lb_...`).
- **Badges incorporáveis e envelope JSON**: `score_badge` gera endpoints shields.io, SVGs autônomos, trechos Markdown e JSON `dsh-score/badge/v1`.

## Como funciona

![Fluxo de coleta de evidências e pontuação em cinco dimensões do dsh-score](docs/assets/dsh-score-flow-v5-light.svg)

Os alvos passam por consultas somente leitura `gh api`, `npm view --json` e leituras opcionais de `test_drive` para o avaliador em cinco dimensões (`A`≥90, `B`≥75, `C`≥60, `D`≥40, senão `F`, ou `N/A` sem evidência). Scorecards (`sc_...`) e rankings (`lb_...`) persistem no domínio `score` quando `storageDomain` está presente.

## Comandos, ferramentas e interface

| Entrada | Tipo | Descrição |
| :--- | :--- | :--- |
| `score` | Ferramenta do modelo | Avalia um repositório GitHub ou pacote npm; suporta `refresh: true` e `background: true` |
| `/score <targets...>` | Comando slash | Avalia alvos em lote e retorna um ID de ranking (`lb_...`) |
| `score_report` | Ferramenta do modelo | Recupera um scorecard salvo (`sc_...`), ranking (`lb_...`) ou o ranking mais recente |
| `score_badge` | Ferramenta do modelo | Gera badges shields.io e JSON de cinco dimensões para um alvo ou scorecard |
| `score-batch` | Job em segundo plano | Executa avaliação em lote serial em `ctx.jobs` |

## Configuração

A referência completa das 10 chaves de configuração está em [docs/configuration.md](docs/configuration.md).

| Chave | Padrão | Descrição |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | Timeout por comando para sondas `gh` / `npm` (ms) |
| `outputTailBytes` | `8000` | Limite de cauda de saída redigida por sonda (bytes) |
| `cacheMaxAgeMs` | `86400000` | TTL do cache de scorecard em ms (`0` desativa cache) |
| `staleCommitWarnDays` | `90` | Dias desde o último commit/release antes de alertar manutenção |
| `staleCommitFailDays` | `365` | Dias desde o último commit/release antes de falhar manutenção |
| `maxBatchTargets` | `20` | Máximo de alvos permitidos por lote `/score` |
| `batchConcurrency` | `1` | Concorrência do lote (serial por padrão para evitar rate limits) |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | Mapa de pesos por dimensão (`0`–`100` cada) |

## Limites de segurança, permissões e limitações conhecidas

- **Inspeção somente leitura**: invoca `gh api` e `npm view` somente leitura; nunca instala, compila ou executa pacotes alvo.
- **Permissões declaradas**: `fs:read`, `subprocess:spawn`, `network:inherit`, `native-code:none`.
- **Persistência opcional**: sem `storageDomain` no perfil do host, a pontuação funciona em memória com a persistência desativada explicitamente.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Última verificação em `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

No Cordis 4.3.0, o plugin usa callbacks de `Fiber.task` para localizar `gh` e `npm` na inicialização. Nas versões anteriores sem esse método, inicia as buscas diretamente.

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **14,141** (2026-08-17 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-score); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

| Superfície | Faixa suportada |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |

## Extensões e uso avançado

- Combine com `dsh-test-drive` no mesmo perfil para que a dimensão `install` consuma automaticamente registros reais de smoke test isolado.
- O índice público de evidências está em [`dsh-attention-index`](https://github.com/PerryLink/dsh-attention-index).

## Perguntas frequentes

- **Falha sem `storageDomain`?** Não; `score` executa normalmente e retorna resultados com persistência desativada.
- **Inventa notas quando faltam evidências?** Nunca; dimensões não medidas ficam como `no-evidence` e são excluídas do denominador.
- **Como ignorar o cache de 24 horas?** Passe `refresh: true` para `score` ou defina `cacheMaxAgeMs: 0`.

## Ecossistema e interoperabilidade

`dsh-score` faz parte da família de plugins PerryLink DSH e compõe com `dsh-test-drive` e `dsh-clinic` para verificação completa de qualidade de plugins. Veja [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licença: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-score) · [Gitee](https://gitee.com/perrylink/dsh-score) · [npm](https://www.npmjs.com/package/dsh-score)
<!-- /automd:footer -->
