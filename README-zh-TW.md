# dsh-score

**為任意倉庫或 npm 套件打出一張帶證據連結的五維品質評分卡——安裝、維護、文件、安全、合規，每一分皆可追溯。**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 工具鏈收斂提示：本工具能力已併入統一開發 CLI `dsh-dev`（新專案推薦直接使用 `npx dsh-dev score`）；本倉庫保留作為相容入口。

![dsh-score 在 DeepSeek Harness 中的真實工具結果卡片截圖](docs/assets/dsh-score-tool-card-2026-12-13.png)

*真實截圖（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：Web UI 中 `score` 工具回傳的五維評分卡（總分 88/100、等第 B、verdict healthy，`install` 如實記 `no-evidence` 不計入加權）。*

## 簡介

`dsh-score` 是面向 DeepSeek Harness 的本地五維品質評分器：輸入任意 GitHub 倉庫或 npm 套件名稱，僅透過唯讀 `gh api`、`npm view` 與可選 `test_drive` 儲存域採證，輸出帶時間戳與來源連結的結構化評分卡（`schema: "dsh-score/v1"`）或 JSON + Markdown 排行榜。證據缺失的維度如實標記 `no-evidence`（0 分且剔除加權分母），絕不估算填空。

## 快速上手

1. 在 DeepSeek Harness 中安裝 `dsh-score`：

```sh
dsh plugin --profile web add dsh-score
```

2. 重啟 profile 並確認掛載生效：

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: score' -Context 0,2
```

3. 在對話中呼叫單目標評分或批次排行榜命令：

```text
/score owner/repo
```

## 核心能力

- **五維可追溯評分**：預設權重為安裝成功率 `25`、維護 `20`、文件 `20`、安全 `20`、合規 `15`（總計 `100`，支援自訂）。
- **嚴格證據紀律**：每條證據記錄 `source`、脫敏後的 `detail` 與 `observedAt`；無證據維度記 `no-evidence` 並自動按有效權重重新歸一。
- **批次排行榜作業**：`/score <targets...>` 透過 `ctx.jobs` 啟動 `score-batch` 序列任務，產出 JSON 與 Markdown 排行榜快照（`lb_...`）。
- **可嵌入徽章與五維 JSON**：`score_badge` 輸出 shields.io endpoint、離線 SVG、Markdown 片段與 `dsh-score/badge/v1` JSON 信封。

## 工作原理

![dsh-score 採證與五維加權計分流程圖](docs/assets/dsh-score-flow-v5-light.svg)

`dsh-score` 按目標類型路由至 `gh api`、`npm view --json` 與可選 `test_drive` 儲存域採集唯讀證據，彙總至五維計分台計算加權總分與等第（`A`≥90、`B`≥75、`C`≥60、`D`≥40，其餘 `F`，全無證據為 `N/A`），並將評分卡（`sc_...`）與排行榜（`lb_...`）寫入 `score` 儲存域（缺少 `storageDomain` 時自動降級為記憶體回傳）。

## 命令、工具與介面

| 入口 | 類型 | 說明 |
| :--- | :--- | :--- |
| `score` | 模型工具 | 對單個 GitHub 倉庫或 npm 套件執行五維評分；支援 `refresh: true` 與 `background: true` |
| `/score <targets...>` | 斜線命令 | 批次評分目標清單並輸出排行榜 ID（`lb_...`） |
| `score_report` | 模型工具 | 按 ID 讀取評分卡（`sc_...`）或排行榜（`lb_...`），不傳 ID 回傳最新排行榜 |
| `score_badge` | 模型工具 | 為目標或已存評分卡產生 shields.io 徽章與五維 JSON |
| `score-batch` | 背景任務 | 在 `ctx.jobs` 上序列執行批次評分並落盤排行榜 |

## 配置

完整 10 項配置鍵與校驗規則見 [docs/configuration.md](docs/configuration.md)。

| 鍵 | 預設值 | 說明 |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | 單條 `gh` / `npm` 探測命令逾時（毫秒） |
| `outputTailBytes` | `8000` | 每條探測記錄的脫敏輸出尾部上限（位元組） |
| `cacheMaxAgeMs` | `86400000` | 評分卡快取重用時長（毫秒，`0` 關閉快取） |
| `staleCommitWarnDays` | `90` | 提交/發佈年齡超過該值時維護維度降為 `warn` |
| `staleCommitFailDays` | `365` | 提交/發佈年齡超過該值時維護維度降為 `fail` |
| `maxBatchTargets` | `20` | `/score` 單批最大目標數 |
| `batchConcurrency` | `1` | 批次並行度（預設序列執行以避免 API 限流） |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | 五維權重物件（每項 `0`–`100`） |

## 安全邊界、權限與已知限制

- **唯讀採證、不執行目標程式碼**：僅執行唯讀 `gh api` 與 `npm view`，不安裝、不建置、不執行被評插件。
- **權限聲明**：`fs:read`、`subprocess:spawn`、`network:inherit`、`native-code:none`。
- **不自帶 storage 堆疊**：若宿主 profile 未掛載 `storageDomain`，工具照常回傳評分結果，持久化自動停用並記錄原因。

## 相容性

| 運行面 | 相容範圍 |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |

## 擴展與進階

- 與 `dsh-test-drive` 共用同一宿主儲存時，安裝維度會自動讀取真實試駕記錄，消除 `install` 維度的 `no-evidence`。
- 公開證據層索引可配合 `PerryLink/dsh-attention-index` 使用。

## FAQ

- **沒有 `storageDomain` 會報錯嗎？** 不會，單次 `score` 照常回傳結果，僅關閉歷史持久化與 `score_report` 回查。
- **採不到證據會預設給及格分嗎？** 不會，缺失維度固定記 `no-evidence`（0 分且不計入加權分母）。
- **如何略過 24 小時快取重新評分？** 呼叫 `score({ target, refresh: true })` 或將 `cacheMaxAgeMs` 設為 `0`。

## 生態與互操作

`dsh-score` 屬於 PerryLink DSH 插件家族，與 `dsh-test-drive`、`dsh-clinic` 組成「靜態檢查 → 隔離試駕 → 五維評分」品質閉環；全家族插件目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run check
```

授權條款：[Apache-2.0](LICENSE)。
