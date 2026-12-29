# dsh-score

**Turn any repository or npm package into a five-dimension quality scorecard with evidence links—install, maintenance, docs, security, and compliance, every point traceable.**

[简体中文](README.md) · [English](README-en.md) · [Quick Start](#quick-start) · [Configuration](#configuration) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-score?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-score) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-score/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-score/actions/workflows/ci.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-score?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-score?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-score)

> Toolchain consolidation notice: this capability is consolidated into the unified developer CLI `dsh-dev` (prefer `npx dsh-dev score` for new workflows); this repository remains available for backward compatibility.

![dsh-score real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-score-tool-card-2026-12-13.png)

*Real screenshot (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `score` tool card displaying a five-dimension scorecard (88/100, Grade B, verdict healthy, `install` honestly recorded as `no-evidence`).*

## Overview

`dsh-score` is a local five-dimension quality scorer for DeepSeek Harness plugins. Given a GitHub repository or npm package, it collects read-only evidence via `gh api`, `npm view`, and optional `test_drive` storage records, emitting structured scorecards (`schema: "dsh-score/v1"`) or JSON + Markdown leaderboards. Unmeasured dimensions are recorded honestly as `no-evidence` (0 points, excluded from weighted normalization) rather than estimated.

## Quick Start

1. Install `dsh-score` into your DeepSeek Harness profile:

```sh
dsh plugin --profile web add dsh-score
```

2. Reload the profile and verify the plugin mounted:

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: score' -Context 0,2
```

3. Score a repository or batch of packages:

```text
/score owner/repo
```

## Core Capabilities

- **Five-dimension traceable scoring**: Default weights cover install (`25`), maintenance (`20`), documentation (`20`), security (`20`), and protocol compliance (`15`).
- **Strict evidence discipline**: Every dimension logs `source`, redacted `detail`, and `observedAt`; missing evidence stays `no-evidence` and re-normalizes remaining weights.
- **Batch leaderboard jobs**: `/score <targets...>` runs a serial `score-batch` job on `ctx.jobs` and stores JSON + Markdown leaderboards (`lb_...`).
- **Embeddable badges & JSON envelope**: `score_badge` generates shields.io endpoints, standalone SVGs, Markdown snippets, and `dsh-score/badge/v1` JSON.

## How It Works

![dsh-score evidence collection and five-dimension scoring flow](docs/assets/dsh-score-flow-v5-light.svg)

Targets are routed through read-only `gh api`, `npm view --json`, and optional `test_drive` storage lookups into the five-dimension scorer (`A`≥90, `B`≥75, `C`≥60, `D`≥40, else `F`, or `N/A` if no evidence). Scorecards (`sc_...`) and leaderboards (`lb_...`) persist in the `score` storage domain when `storageDomain` is present.

## Commands, Tools & UI

| Entry | Kind | Description |
| :--- | :--- | :--- |
| `score` | Model tool | Score one GitHub repo or npm package; supports `refresh: true` and `background: true` |
| `/score <targets...>` | Slash command | Batch-score targets and return a leaderboard ID (`lb_...`) |
| `score_report` | Model tool | Retrieve a stored scorecard (`sc_...`), leaderboard (`lb_...`), or latest leaderboard |
| `score_badge` | Model tool | Generate shields.io badges and five-dimension JSON for a target or scorecard |
| `score-batch` | Background job | Runs serial batch scoring on `ctx.jobs` |

## Configuration

Full 10-key configuration reference is in [docs/configuration.md](docs/configuration.md).

| Key | Default | Description |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | Per-command timeout for `gh` / `npm` probes (ms) |
| `outputTailBytes` | `8000` | Redacted output tail cap per probe (bytes) |
| `cacheMaxAgeMs` | `86400000` | Scorecard cache TTL in ms (`0` disables caching) |
| `staleCommitWarnDays` | `90` | Days since last commit/release before maintenance warns |
| `staleCommitFailDays` | `365` | Days since last commit/release before maintenance fails |
| `maxBatchTargets` | `20` | Maximum targets allowed per `/score` batch |
| `batchConcurrency` | `1` | Batch concurrency (serial by default to avoid rate limits) |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | Per-dimension weight map (`0`–`100` each) |

## Security Boundaries, Permissions & Known Limitations

- **Read-only inspection only**: Invokes read-only `gh api` and `npm view`; never installs, builds, or executes target packages.
- **Declared permissions**: `fs:read`, `subprocess:spawn`, `network:inherit`, `native-code:none`.
- **Optional persistence**: Without `storageDomain` in the host profile, scoring still works in memory while persistence is disabled with an explicit reason.

## Compatibility

<!-- automd:compat -->
DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Last verified on `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

On Cordis 4.3.0, the plugin uses `Fiber.task` callbacks to locate `gh` and `npm` at startup. On earlier versions without this method, it starts the lookups directly.

<!-- automd:npm-downloads -->
> npm total downloads: **14,141** (2026-08-17 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-score); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

| Surface | Supported Range |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |

## Extensions & Advanced Usage

- Pair with `dsh-test-drive` in the same profile so the `install` dimension automatically consumes real isolated install-smoke records.
- Public evidence index lives in [`dsh-attention-index`](https://github.com/PerryLink/dsh-attention-index).

## FAQ

- **Does it fail without `storageDomain`?** No; `score` still runs and returns results, with persistence cleanly disabled.
- **Does it fabricate scores when evidence is missing?** Never; unmeasured dimensions stay `no-evidence` and are excluded from the denominator.
- **How do I bypass the 24-hour cache?** Pass `refresh: true` to `score` or set `cacheMaxAgeMs: 0`.

## Ecosystem & Interoperability

`dsh-score` is part of the PerryLink DSH plugin family and composes with `dsh-test-drive` and `dsh-clinic` for end-to-end plugin quality verification. See [docs/family.md](docs/family.md) for the full 99-plugin catalog.

## Development & License

```sh
pnpm install
pnpm run check
```

License: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-score) · [Gitee](https://gitee.com/perrylink/dsh-score) · [npm](https://www.npmjs.com/package/dsh-score)
<!-- /automd:footer -->
