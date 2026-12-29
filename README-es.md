# dsh-score

**Convierte cualquier repositorio o paquete npm en una tarjeta de puntuación de calidad en cinco dimensiones con enlaces de evidencia: instalación, mantenimiento, documentación, seguridad y cumplimiento, cada punto trazable.**

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-score?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-score) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-score/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-score/actions/workflows/ci.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-score?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-score?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-score)

> Aviso de consolidación de herramientas: esta capacidad está integrada en la CLI unificada `dsh-dev` (se recomienda `npx dsh-dev score` para nuevos flujos); este repositorio sigue disponible por compatibilidad retroativa.

![Tarjeta real de resultado de herramienta dsh-score en la interfaz web de DeepSeek Harness](docs/assets/dsh-score-tool-card-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): tarjeta `score` mostrando una puntuación de cinco dimensiones (88/100, Grado B, veredicto healthy, con `install` registrado honestamente como `no-evidence`).*

## Descripción general

`dsh-score` es un evaluador local de calidad en cinco dimensiones para plugins de DeepSeek Harness. Dado un repositorio de GitHub o paquete npm, recopila evidencia de solo lectura mediante `gh api`, `npm view` y registros opcionales de `test_drive`, emitiendo tarjetas estructuradas (`schema: "dsh-score/v1"`) o clasificaciones JSON + Markdown. Las dimensiones no medidas se registran como `no-evidence` (0 puntos, excluidas de la normalización ponderada) en lugar de estimarse.

## Inicio rápido

1. Instala `dsh-score` en tu perfil de DeepSeek Harness:

```sh
dsh plugin --profile web add dsh-score
```

2. Recarga el perfil y verifica que el plugin se montó:

```sh
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: score'
```

3. Evalúa un repositorio o un lote de paquetes:

```text
/score owner/repo
```

## Capacidades principales

- **Puntuación trazable en cinco dimensiones**: pesos predeterminados para instalación (`25`), mantenimiento (`20`), documentación (`20`), seguridad (`20`) y cumplimiento de protocolo (`15`).
- **Disciplina estricta de evidencia**: cada dimensión registra `source`, `detail` censurado y `observedAt`; la evidencia faltante queda en `no-evidence` y renormaliza los pesos restantes.
- **Trabajos de clasificación por lotes**: `/score <targets...>` ejecuta un trabajo serial `score-batch` en `ctx.jobs` y almacena clasificaciones JSON + Markdown (`lb_...`).
- **Insignias integrables y sobre JSON**: `score_badge` genera endpoints de shields.io, SVGs independientes, fragmentos Markdown y JSON `dsh-score/badge/v1`.

## Cómo funciona

![Flujo de recopilación de evidencia y puntuación en cinco dimensiones de dsh-score](docs/assets/dsh-score-flow-v5-light.svg)

Los objetivos pasan por consultas de solo lectura `gh api`, `npm view --json` y lecturas opcionales de `test_drive` hacia el puntuador de cinco dimensiones (`A`≥90, `B`≥75, `C`≥60, `D`≥40, resto `F`, o `N/A` sin evidencia). Las tarjetas (`sc_...`) y clasificaciones (`lb_...`) se guardan en el dominio `score` cuando `storageDomain` está presente.

## Comandos, herramientas e interfaz

| Entrada | Tipo | Descripción |
| :--- | :--- | :--- |
| `score` | Herramienta del modelo | Evalúa un repositorio de GitHub o paquete npm; admite `refresh: true` y `background: true` |
| `/score <targets...>` | Comando slash | Evalúa objetivos por lotes y devuelve un ID de clasificación (`lb_...`) |
| `score_report` | Herramienta del modelo | Recupera una tarjeta guardada (`sc_...`), clasificación (`lb_...`) o la más reciente |
| `score_badge` | Herramienta del modelo | Genera insignias shields.io y JSON de cinco dimensiones para un objetivo o tarjeta |
| `score-batch` | Trabajo en segundo plano | Ejecuta evaluación por lotes serial en `ctx.jobs` |

## Configuración

La referencia completa de las 10 claves de configuración está en [docs/configuration.md](docs/configuration.md).

| Clave | Valor predeterminado | Descripción |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | Tiempo límite por comando para sondas `gh` / `npm` (ms) |
| `outputTailBytes` | `8000` | Límite de cola de salida censurada por sonda (bytes) |
| `cacheMaxAgeMs` | `86400000` | TTL de caché de tarjetas en ms (`0` desactiva el caché) |
| `staleCommitWarnDays` | `90` | Días desde el último commit/lanzamiento antes de advertir mantenimiento |
| `staleCommitFailDays` | `365` | Días desde el último commit/lanzamiento antes de fallar mantenimiento |
| `maxBatchTargets` | `20` | Máximo de objetivos permitidos por lote `/score` |
| `batchConcurrency` | `1` | Concurrencia por lote (serial por defecto para evitar límites de tasa) |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | Mapa de pesos por dimensión (`0`–`100` cada uno) |

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo inspección de lectura**: invoca `gh api` y `npm view` de solo lectura; nunca instala, compila ni ejecuta paquetes objetivo.
- **Permisos declarados**: `fs:read`, `subprocess:spawn`, `network:inherit`, `native-code:none`.
- **Persistencia opcional**: sin `storageDomain` en el perfil del host, la evaluación funciona en memoria con la persistencia desactivada explícitamente.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Última verificación en `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

En Cordis 4.3.0, el complemento usa funciones de retorno de `Fiber.task` para localizar `gh` y `npm` al iniciarse. En versiones anteriores sin este método, inicia las búsquedas directamente.

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **14,141** (2026-08-17 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-score); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

| Superficie | Rango compatible |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |

## Extensiones y uso avanzado

- Combínalo con `dsh-test-drive` en el mismo perfil para que la dimensión `install` consuma automáticamente registros reales de pruebas de humo aisladas.
- El índice público de evidencia está en [`dsh-attention-index`](https://github.com/PerryLink/dsh-attention-index).

## Preguntas frecuentes

- **¿Falla sin `storageDomain`?** No; `score` se ejecuta y devuelve resultados con la persistencia desactivada limpiamente.
- **¿Inventa puntuaciones cuando falta evidencia?** Nunca; las dimensiones no medidas quedan en `no-evidence` y se excluyen del denominador.
- **¿Cómo omito el caché de 24 horas?** Pasa `refresh: true` a `score` o configura `cacheMaxAgeMs: 0`.

## Ecosistema e interoperabilidad

`dsh-score` forma parte de la familia de plugins PerryLink DSH y se integra con `dsh-test-drive` y `dsh-clinic` para verificación integral de calidad de plugins. Consulta [docs/family.md](docs/family.md) para el catálogo completo de 99 plugins.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Licencia: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-score) · [Gitee](https://gitee.com/perrylink/dsh-score) · [npm](https://www.npmjs.com/package/dsh-score)
<!-- /automd:footer -->
