# dsh-score

**给任意仓库或 npm 包打一张带证据链接的五维质量评分卡——安装、维护、文档、安全、合规，每一分都能追溯。**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-score?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-score) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-score/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-score/actions/workflows/ci.yml) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-score?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-score?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-score)

> 工具链收敛提示：本工具能力已并入统一开发 CLI `dsh-dev`（新项目推荐直接使用 `npx dsh-dev score`）；本仓库保留为历史兼容入口。

![dsh-score 在 DeepSeek Harness 中的真实工具结果卡片截图](docs/assets/dsh-score-tool-card-2026-12-13.png)

*真实截图（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：Web UI 中 `score` 工具返回的五维评分卡（总分 88/100、等第 B、verdict healthy，`install` 如实记 `no-evidence` 不参与加权）。*


### 装完后第一句试试

> 输入 `/score PerryLink/dsh-local-ai` 或调用 `score` 工具，为指定 GitHub 仓库或 npm 包生成带证据来源链接的五维评分卡。

## 简介

`dsh-score` 是面向 DeepSeek Harness 的本地五维质量评分器：输入任意 GitHub 仓库或 npm 包名，仅通过只读 `gh api`、`npm view` 与可选 `test_drive` 域采证，输出带时间戳与来源链接的结构化评分卡（`schema: "dsh-score/v1"`）或 JSON + Markdown 排行榜。证据缺失的维度如实标记 `no-evidence`（0 分且剔出加权分母），绝不估算填空。

## 快速上手

1. 在 DeepSeek Harness 中安装 `dsh-score`：

```sh
dsh plugin --profile web add dsh-score
```

2. 重启 profile 并确认挂载生效：

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: score' -Context 0,2
```

3. 在对话中调用单目标评分或批量排行榜命令：

```text
/score owner/repo
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **五维可追溯评分**：默认权重为安装成功率 `25`、维护 `20`、文档 `20`、安全 `20`、合规 `15`（总计 `100`，支持自定义）。
- **严格证据纪律**：每条证据记录 `source`、脱敏后的 `detail` 与 `observedAt`；无证据维度记 `no-evidence` 并自动按有效权重重新归一。
- **批量排行榜作业**：`/score <targets...>` 通过 `ctx.jobs` 启动 `score-batch` 串行任务，产出 JSON 与 Markdown 排行榜快照（`lb_...`）。
- **可嵌入徽章与五维 JSON**：`score_badge` 输出 shields.io endpoint、离线 SVG、Markdown 片段及 `dsh-score/badge/v1` JSON 信封。

## 工作原理

![dsh-score 采证与五维加权计分流程图](docs/assets/dsh-score-flow-v5-light.svg)

`dsh-score` 按目标类型路由至 `gh api`、`npm view --json` 与可选 `test_drive` 存储域采集只读证据，汇总至五维计分台计算加权总分与等第（`A`≥90、`B`≥75、`C`≥60、`D`≥40，其余 `F`，全无证据为 `N/A`），并将评分卡（`sc_...`）与排行榜（`lb_...`）写入 `score` 存储域（缺少 `storageDomain` 时自动降级为内存返回）。

## 命令、工具与界面

| 入口 | 类型 | 说明 |
| :--- | :--- | :--- |
| `score` | 模型工具 | 对单个 GitHub 仓库或 npm 包执行五维评分；支持 `refresh: true` 与 `background: true` |
| `/score <targets...>` | 斜杠命令 | 批量评分目标列表并输出排行榜 ID（`lb_...`） |
| `score_report` | 模型工具 | 按 ID 读取评分卡（`sc_...`）或排行榜（`lb_...`），不传 ID 返回最新排行榜 |
| `score_badge` | 模型工具 | 为目标或已存评分卡生成 shields.io 徽章与五维 JSON |
| `score-batch` | 后台任务 | 在 `ctx.jobs` 上串行执行批量评分并落盘排行榜 |

## 配置

完整 10 项配置键及校验规则见 [docs/configuration.md](docs/configuration.md)。

| 键 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | 单条 `gh` / `npm` 探测命令超时（毫秒） |
| `outputTailBytes` | `8000` | 每条探测记录的脱敏输出尾部上限（字节） |
| `cacheMaxAgeMs` | `86400000` | 评分卡缓存复用时长（毫秒，`0` 关闭缓存） |
| `staleCommitWarnDays` | `90` | 提交/发布年龄超过该值时维护维度降为 `warn` |
| `staleCommitFailDays` | `365` | 提交/发布年龄超过该值时维护维度降为 `fail` |
| `maxBatchTargets` | `20` | `/score` 单批最大目标数 |
| `batchConcurrency` | `1` | 批量并发度（默认串行避免 API 限流） |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | 五维权重对象（每项 `0`–`100`） |

## 安全边界、权限与已知限制

- **只读采证、不执行目标代码**：仅运行只读 `gh api` 与 `npm view`，不安装、不构建、不运行被评插件。
- **权限声明**：`fs:read`、`subprocess:spawn`、`network:inherit`、`native-code:none`。
- **不自带 storage 栈**：若宿主 profile 未挂载 `storageDomain`，工具照常返回评分结果，持久化自动禁用并记录原因。

## 兼容性

<!-- automd:compat -->
DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`（已对齐 `0.4.1-alpha.1` 与 PTC 默认模式）· Node `^24.22.3 || >=26.13.1` · 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**14,141**（2026-08-17 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-score)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

| 运行面 | 兼容范围 |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0`（含 `0.4.1-alpha.1`） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |

## 扩展与进阶

- 与 `dsh-test-drive` 共享同一宿主存储时，安装维度会自动读取真实试驾记录，消除 `install` 维度的 `no-evidence`。
- 公开证据层索引见 [`dsh-attention-index`](https://github.com/PerryLink/dsh-attention-index)。

## FAQ

- **没有 `storageDomain` 会报错吗？** 不会，单次 `score` 照常返回结果，仅关闭历史持久化与 `score_report` 回查。
- **采不到证据会默认给及格分吗？** 不会，缺失维度固定记 `no-evidence`（0 分且不计入加权分母）。
- **如何跳过 24 小时缓存重新评分？** 调用 `score({ target, refresh: true })` 或将 `cacheMaxAgeMs` 设为 `0`。

## 生态与互操作

`dsh-score` 属于 PerryLink DSH 插件家族，与 `dsh-test-drive`、`dsh-clinic` 组成「静态检查 → 隔离试驾 → 五维评分」质量闭环；全家族 99 款插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check
```

许可证：[Apache-2.0](LICENSE)。

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-score) · [Gitee](https://gitee.com/perrylink/dsh-score) · [npm](https://www.npmjs.com/package/dsh-score)
<!-- /automd:footer -->
