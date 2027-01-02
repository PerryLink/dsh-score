# 插件评分（dsh-score）

给任意 GitHub 仓库或 npm 包打一张带证据链接的五维质量评分卡——安装、维护、文档、安全、合规，每一分都能追溯。

## 为什么值得装

- **五维可追溯评分**：默认权重覆盖安装成功率（25）、维护（20）、文档（20）、安全（20）、合规（15），支持自定义权重。
- **严格证据纪律**：每条证据附带来源、脱敏细节与观测时间戳；缺失维度如实记 `no-evidence`（0 分且剔出加权分母），绝不估算填空。
- **批量排行榜与徽章**：支持 `/score <targets...>` 后台串行生成 JSON + Markdown 排行榜，并可用 `score_badge` 输出 shields.io 端点、离线 SVG 与 `dsh-score/badge/v1` JSON。
- **只读采证零侵入**：仅执行只读 `gh api`、`npm view` 与可选 `test_drive` 域读取，不安装、不构建、不执行被评代码。

## 装完立刻试

```text
/score PerryLink/dsh-local-ai
```

或调用 `score` 工具对单个 GitHub 仓库 / npm 包生成五维评分卡，并通过 `score_report` 回查历史评分卡与排行榜。

## 推荐搭配

与 `dsh-test-drive` 共用同一 profile 存储域时，`install` 维度会自动读取隔离试驾实测记录，形成「静态检查 → 隔离试驾 → 五维评分」闭环。

完整文档与配置见 `README.md` 与 `docs/configuration.md`。
