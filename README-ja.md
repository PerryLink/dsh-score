# dsh-score

**任意の GitHub リポジトリまたは npm パッケージに対し、根拠リンク付きの 5 次元品質スコアカードを生成します——インストール・保守・ドキュメント・セキュリティ・準拠性の全スコアを追跡可能。**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> ツールチェーン統合のお知らせ：本機能は統合開発 CLI `dsh-dev` に統合されています（新規利用は `npx dsh-dev score` を推奨）。本リポジトリは後方互換入口として維持されています。

![DeepSeek Harness Web UI における dsh-score の実ツールカード画面](docs/assets/dsh-score-tool-card-2026-12-13.png)

*実画面（2026-12-13、DSH `dsh-v0.3.0-rc.1`）：`score` ツールが返した 5 次元スコアカード（総合 88/100、グレード B、verdict healthy、`install` は `no-evidence` として加重対象外）。*

## 概要

`dsh-score` は DeepSeek Harness 向けのローカル 5 次元品質スコアラーです。GitHub リポジトリまたは npm パッケージを指定すると、読み取り専用の `gh api`、`npm view`、および任意の `test_drive` ストレージ記録から根拠を収集し、タイムスタンプと出典リンク付きの構造化スコアカード（`schema: "dsh-score/v1"`）または JSON + Markdown リーダーボードを出力します。根拠が欠落した次元は推定せず `no-evidence`（0 点・加重分母から除外）として記録します。

## クイックスタート

1. DeepSeek Harness に `dsh-score` をインストールします：

```sh
dsh plugin --profile web add dsh-score
```

2. プロファイルを再読み込みし、マウントを確認します：

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: score' -Context 0,2
```

3. チャットで単体評価またはバッチランキングを実行します：

```text
/score owner/repo
```

## 主な機能

- **追跡可能な 5 次元スコアリング**：既定の重みはインストール成功率 `25`・保守 `20`・ドキュメント `20`・セキュリティ `20`・準拠性 `15`（合計 `100`、変更可）。
- **厳格な根拠規律**：各次元に `source`、マスク済み `detail`、`observedAt` を記録。根拠なしの次元は `no-evidence` とし有効重みで再正規化します。
- **バッチリーダーボード**：`/score <targets...>` で `ctx.jobs` 上に `score-batch` 直列ジョブを起動し、JSON + Markdown ランキング（`lb_...`）を保存します。
- **埋め込みバッジと 5 次元 JSON**：`score_badge` で shields.io エンドポイント、オフライン SVG、Markdown スニペット、`dsh-score/badge/v1` JSON を生成します。

## 仕組み

![dsh-score の根拠収集と 5 次元加重スコアリングフロー](docs/assets/dsh-score-flow-v5-light.svg)

対象種別に応じて読み取り専用の `gh api`、`npm view --json`、任意の `test_drive` ストレージへルーティングし、5 次元スコアラーで加重総合点とグレード（`A`≥90、`B`≥75、`C`≥60、`D`≥40、それ以外は `F`、全根拠なしは `N/A`）を算出します。`storageDomain` がある場合はスコアカード（`sc_...`）とランキング（`lb_...`）を永続化します。

## コマンド・ツール・UI

| エントリ | 種別 | 説明 |
| :--- | :--- | :--- |
| `score` | モデルツール | 単一の GitHub リポジトリまたは npm パッケージを 5 次元評価（`refresh: true`・`background: true` 対応） |
| `/score <targets...>` | スラッシュコマンド | 複数対象を一括評価しランキング ID（`lb_...`）を返す |
| `score_report` | モデルツール | 保存済みスコアカード（`sc_...`）またはランキング（`lb_...`）を取得（省略時は最新ランキング） |
| `score_badge` | モデルツール | 対象または保存済みスコアカード向けの shields.io バッジと 5 次元 JSON を生成 |
| `score-batch` | バックグラウンドジョブ | `ctx.jobs` 上で一括評価を直列実行しランキングを保存 |

## 設定

全 10 項目の設定キーと検証ルールは [docs/configuration.md](docs/configuration.md) を参照してください。

| キー | 既定値 | 説明 |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | 単一 `gh` / `npm` プローブのタイムアウト（ミリ秒） |
| `outputTailBytes` | `8000` | 各プローブのマスク済み出力末尾上限（バイト） |
| `cacheMaxAgeMs` | `86400000` | スコアカードキャッシュ有効期間（ミリ秒、`0` で無効） |
| `staleCommitWarnDays` | `90` | 最終コミット／公開経過日数がこの値を超えると保守を `warn` 扱い |
| `staleCommitFailDays` | `365` | 最終コミット／公開経過日数がこの値を超えると保守を `fail` 扱い |
| `maxBatchTargets` | `20` | `/score` 1 バッチあたりの最大対象数 |
| `batchConcurrency` | `1` | バッチ並列度（レート制限回避のため既定は直列 `1`） |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | 5 次元の重みマップ（各 `0`–`100`） |

## セキュリティ境界・権限・既知の制限

- **読み取り専用・対象コード不実行**：読み取り専用の `gh api` と `npm view` のみ実行し、対象パッケージのインストール・ビルド・実行は行いません。
- **宣言権限**：`fs:read`、`subprocess:spawn`、`network:inherit`、`native-code:none`。
- **任意永続化**：ホストに `storageDomain` が無い場合でも評価はメモリ上で完了し、永続化のみ理由付きで無効化されます。

## 互換性

| 対象 | 対応範囲 |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |

## 拡張と応用

- 同一プロファイルで `dsh-test-drive` と併用すると、`install` 次元が実測の隔離試運転レコードを自動参照し `no-evidence` を解消できます。
- 公開根拠インデックスとして `PerryLink/dsh-attention-index` と連携可能です。

## FAQ

- **`storageDomain` が無くても動作しますか？** はい。単体 `score` は通常どおり結果を返し、履歴保存と `score_report` 参照のみ無効になります。
- **根拠が取得できない次元に仮点は付きますか？** いいえ。常に `no-evidence`（0 点・加重分母除外）となります。
- **24 時間キャッシュを無視して再評価するには？** `score({ target, refresh: true })` を渡すか `cacheMaxAgeMs` を `0` に設定してください。

## エコシステムと相互運用

`dsh-score` は PerryLink DSH プラグインファミリーの一員であり、`dsh-test-drive`・`dsh-clinic` と連携して品質検証ループを構成します。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
```

ライセンス：[Apache-2.0](LICENSE)。
