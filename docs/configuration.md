# dsh-score 完整配置参考

所有配置键均可选，非法值在加载期显式失败。在 profile patch 的 `config` 对象中按需覆盖即可。

| 键 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | 单条 `gh` / `npm` 探测命令的超时时间（毫秒） |
| `outputTailBytes` | `8000` | 每条探测记录的脱敏输出尾部上限（字节） |
| `cacheMaxAgeMs` | `86400000` | 缓存评分卡复用时长（毫秒，`0` 关闭缓存） |
| `staleCommitWarnDays` | `90` | 提交或发布年龄超过该天数时，维护维度降为 `warn` |
| `staleCommitFailDays` | `365` | 提交或发布年龄超过该天数时，维护维度降为 `fail` |
| `staleIssueWarnDays` | `30` | 最久未关闭 issue 年龄超过该天数时，维护维度降为 `warn` |
| `staleIssueFailDays` | `180` | 最久未关闭 issue 年龄超过该天数时，维护维度降为 `fail` |
| `maxBatchTargets` | `20` | `/score` 批量目标上限 |
| `batchConcurrency` | `1` | 批量并发度（默认串行以避免 API 限流竞争） |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | 各维度权重（每项 `0`–`100`，至少一项大于 `0`） |
