# sugiken-dev-plugin-public

SugiKent の個人開発用 Claude Code plugin 集（公開版）。
この repo を Claude Code の plugin marketplace として各マシン・各プロジェクトに配布する。

個人開発（MVP 構想 → 仕様の確定 → 実装 → E2E → リリース）を一貫して支える skill 群を、カテゴリごとの plugin にまとめている。

## インストール

```bash
# marketplace を登録
claude plugin marketplace add SugiKent/sugiken-dev-plugin-public

# 必要な plugin を install (user scope = 全プロジェクト共通)
claude plugin install mvp-workflow@sugiken-dev-public
claude plugin install architect@sugiken-dev-public

# プロジェクト単位で入れたい場合
claude plugin install mobile-store@sugiken-dev-public --scope project
```

または対話 UI: `/plugin` → sugiken-dev-public から選択。

plugin 化された skill の呼び出しは namespace 付きになる: `/mvp-workflow:01-write-mvp` など。
description による自動呼び出しは従来どおり機能する。

## 収録 plugin

| plugin | カテゴリ | 概要 |
| --- | --- | --- |
| `mvp-workflow` | workflow | 個人開発 MVP の構想から仕様確定・実装順序の整理までのワークフロー |
| `openspec` | workflow | OpenSpec の change ワークフローと、全 change の横断整合性レビューを行う日本語化スキル集。propose は達成したい目的と確かめ方を決め、作り方は apply が決める。propose・apply が手順の中で grill-me・architect・retro の各 skill を呼び、試作で分岐を決め、実物で確かめ、多モデルでレビューする |
| `orchestration` | workflow | フロントエンド・バックエンドの実装、リポジトリの品質点検、開発構成の比較 |
| `extreme` | workflow | `/extreme:develop` で設計の対話から実装・検証までを同じセッションで進める。Claude Code では申し送り CSV の更新時に lint を実行し、作業の終了時に追記漏れを確認する |
| `architect` | quality | 設計原則 (SOLID/KISS/YAGNI/DRY と作業の原則 24 本) / 設計スケッチ (構造の異なる案の競作と統合) / 設計・計画レビュー / コードレビュー（単独・複数モデル） / 重大バグ検出 / DB 設計 / セキュリティ / 依存監査 / テスト監査 |
| `mobile-store` | workflow | モバイルアプリのストアメタデータ運用 (実装とストア文言のドリフト解消) |
| `marketing` | workflow | 公開済みプロダクトのマーケティング運用 (現状分析・打ち手の優先順位付け) |
| `e2e` | quality | 網羅的 E2E の 4 フェーズ分解。Web=Playwright, モバイル=Maestro |
| `design` | quality | デザインの入口 (design) / UI/UX 設計・ユーザビリティ評価・UI から説明文を削る (stop-describing-ui) 系スキル |
| `llm-eval` | quality | LLM-as-a-Judge 評価基盤のセットアップ (BINEVAL 手法準拠) |
| `dev-utils` | utility | ローカル開発・検証を支える汎用ユーティリティ (env vars / port / feature flag / CLI / dev ログイン / コミットからのカスタムリンター生成 / テスト高速化 / エージェント向けテキストの実験による削減) |
| `dev-tool-bootstrap` | utility | 運用ツールのスキャフォールド (mini-sentry / READ-only admin ダッシュボード) |
| `basic` | utility | 徹底質問 (grill-me) / 10歳向け図解説明 (eli5) / 表現思考 / 日本語の推敲 (yomiyasu) / retro / スケジュール抑制 / 業務フロー図 (draw.io) の汎用スキル / 長いセッションを Haiku で図にまとめる右ペイン mod (session-digest) |
| `analytics` | utility | 業務データの分析の進め方 (検証・再現性・成果物管理・数値の説明) |
| `analytics-tools` | infra | プロダクト分析ツール導入 (Amplitude: Web / モバイル / サーバ) |
| `aws` | infra | private subnet の RDS に Prisma migration を流すマイグレーション用 Lambda 構築 |
| `fastify` | infra | Fastify + pino の dev エラーログ基盤 |
| `railway` | infra | Railway のデプロイ・運用ガイドとログからのエラー調査 |
| `workshop` | utility | 勉強会資料の構成・壁打ち・デザインレビューから PPTX／Google Slides 作成まで |
| `routines` | utility | Claude Code Routines の検索・作成・更新・起動確認 |

他の plugin の skill を呼ぶものがある。使うときは呼ばれる側も入れる。

* `openspec` → `architect` / `basic` / `design` / `orchestration`（既存の E2E 基盤で一括実装する場合は `e2e` も使う）
* `extreme` → `architect` / `design`
* `orchestration` → `architect` / `basic` / `design`

2026-12-05　retro などのスキルは `.claude/rules/` にファイルを新規作成せず、既存ファイルにも追記しない。既存ファイルは読んで従う。

### OpenSpec の一括作業

* [`openspec:100-write-openspec-for-mvp-tasks`](plugins/openspec/skills/100-write-openspec-for-mvp-tasks/SKILL.md) は、MVP の実装タスク一覧から change を作る。
* [`openspec:110-implement-all-openspec-changes`](plugins/openspec/skills/110-implement-all-openspec-changes/SKILL.md) は、承認済み change の一括実装を統括する。
* [`openspec:orca-113-archive-completed-changes`](plugins/openspec/skills/orca-113-archive-completed-changes/SKILL.md) は、完了済み change を検出してアーカイブする。

## 更新の反映

- skill の編集はこの repo で行い、commit → push する
- `plugin.json` に `version` を書いていない plugin は、**commit ごとに新バージョン扱い** (git SHA) になる
- `openspec` だけは `plugin.json` に `version` を固定している。変更したら `version` を上げないと各マシンに反映されない
- 各マシンでは `claude plugin update <plugin>@sugiken-dev-public` か marketplace の自動更新で反映される

## 運用ルール

* MVP 開発のスキルでは、数字の接頭辞が作業の順序を示す。
* skill を追加するときは、どの plugin (カテゴリ) に属するかを決めて `plugins/<name>/skills/` に置く
* 使わなくなった plugin は `archive/` に移し、marketplace から外す（一覧は [archive/README.md](archive/README.md)）
* plugin の変更は同じコミットで [CHANGELOG.md](CHANGELOG.md) にも書く

### CHANGELOG

`plugins/` か `.claude-plugin/` を変えたのに `CHANGELOG.md` を変えていないコミットは、フック `.githooks/commit-msg` が止める。clone しただけでは動かないので、clone ごとに 1 回だけ有効にする。

```bash
git config core.hooksPath .githooks
```

書き方は次のとおり。

* 読み手は plugin を使う人。コミットの件名を写さず、使う人にとって何が変わったかを書く。
* コミットする日の `## YYYY-MM-DD` の下に書く。無ければ一番上に足す。
* 「使い方が変わる変更」「追加」「変更」「修正」の順に `###` の見出しを置き、当てはまるものだけを使う。呼び方や既定の動作が変わるもの、削除、改名は「使い方が変わる変更」に入れ、代わりの方法も書く。
* 項目は `* **plugin 名**: 変更の内容` の形で書く。`openspec` は上げた後の `version` を付けて `* **openspec 0.13.0**: …` とする。
* 同じ日に同じものを直したら、項目を増やさず、その日の項目を書き直す。
* 公開リポジトリなので、社内のプロジェクト名、個人名、手元のパス、セッションの内容を書かない。

使う人に影響しない変更は `CHANGELOG.md` に書かず、コミットメッセージに理由の行を足す。この行があれば、フックはコミットを止めない。

```text
No-Changelog: テストだけの変更
```

merge・revert・cherry-pick・rebase はフックが止めない。revert で使い方が元に戻るときは、`CHANGELOG.md` にも書く。

## Third-party notices

`openspec` plugin には、OpenSpec 由来の翻訳・改変済み instruction files が含まれる。`architect` plugin の `35-architect-test-audit` には、OpenClaw 由来の翻訳・改変済み instruction files が含まれる。`design` plugin の `stop-describing-ui` は artouc/stop-describing-ui 由来の翻訳版である。`architect` plugin の `35-architect-sketch`・`35-architect-plan-review`・`35-architect-code-review`・`35-architect-principle/references/principles/`、`openspec` plugin の `openspec-apply-change/references/` などには、cursor/plugins 由来の翻訳・改変済み instruction files が含まれる。対象ファイル、上流リポジトリ、ライセンスは [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を参照。
