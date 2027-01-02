# Score (dsh-score)

Turn any GitHub repository or npm package into a five-dimension quality scorecard with traceable evidence links across install, maintenance, documentation, security, and compliance.

## Why Install

- **Five-dimension traceable scoring**: Default weights cover install success (25), maintenance (20), documentation (20), security (20), and compliance (15), all customizable.
- **Strict evidence discipline**: Every dimension records `source`, redacted `detail`, and `observedAt`; unmeasured dimensions stay `no-evidence` (0 points, excluded from weighted normalization) rather than estimated.
- **Batch leaderboards & badges**: Run `/score <targets...>` for serial background JSON + Markdown leaderboards (`lb_...`) and `score_badge` for shields.io endpoints, standalone SVGs, and `dsh-score/badge/v1` JSON.
- **Read-only by design**: Uses only read-only `gh api`, `npm view`, and optional `test_drive` storage reads; never installs, builds, or executes target packages.

## Try Immediately

```text
/score PerryLink/dsh-local-ai
```

Or invoke the `score` tool on any GitHub repository or npm package and inspect stored results via `score_report`.

## Works Great With

Pair with `dsh-test-drive` in the same profile so the `install` dimension automatically consumes real isolated install-smoke evidence.

See `README-en.md` and `docs/configuration.md` for full documentation and configuration keys.
