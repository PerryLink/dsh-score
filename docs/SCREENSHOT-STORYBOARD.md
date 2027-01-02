# dsh-score Screenshot Storyboard

用于指导市场卡片与多语种 README 真实截图复拍，保留既有 `docs/assets/dsh-score-tool-card-2026-12-13.png` 与 `docs/assets/dsh-score-flow-v5-light.svg`。

## 画面 1：单目标五维评分卡（主图）
- **画幅**：1440×900，DSH Web UI 浅色主题。
- **触发动作**：对话输入 `/score PerryLink/dsh-local-ai` 或调用 `score({ target: "PerryLink/dsh-local-ai" })`。
- **关键元素**：总分、等第（A–F）、verdict、五维细分条与 `no-evidence` 诚实标注、证据时间戳。
- **脱敏检查**：屏蔽本地路径与个人 token。

## 画面 2：批量排行榜回查
- **画幅**：1440×900。
- **触发动作**：`/score PerryLink/dsh-score PerryLink/dsh-test-drive` 后调用 `score_report`。
- **关键元素**：排行榜 ID（`lb_...`）、多目标排序对比表与各维度得分。

## 画面 3：可嵌入徽章与 JSON 信封
- **画幅**：1440×900。
- **触发动作**：调用 `score_badge({ target: "PerryLink/dsh-score" })`。
- **关键元素**：shields.io 徽章片段、离线 SVG 预览与 `dsh-score/badge/v1` 结构化输出。
