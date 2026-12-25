---
name: openspec-sync-specs
description: change のデルタ仕様をメイン仕様へ同期する。change を archive せずに、デルタ仕様の変更でメイン仕様を更新したいときに使う。
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
  generatedBy: "1.5.0"
---

change のデルタ仕様をメイン仕様へ同期する。

これは **エージェント駆動** の操作である - デルタ仕様を読み、メイン仕様を直接編集して変更を適用する。これにより賢いマージができる（例: 要件全体をコピーせずにシナリオだけを追加する）。

**ストアの選択:** ユーザーがストア（このマシンに登録された単体の OpenSpec リポジトリ）を指定した場合、または作業がストア内にある場合は、`openspec store list --json` を実行して登録済みストアの id を調べ、specs や changes を読み書きするコマンド（`new change`、`status`、`instructions`、`list`、`show`、`validate`、`archive`、`doctor`、`context`）に `--store <id>` を渡す。他のコマンドはこのフラグを取らない。コマンドが出力するヒントには既にフラグが含まれているので、後続でもそれを維持する。ストアがなければ、コマンドは最も近いローカルの `openspec/` ルートに対して作用する。

**入力**: 任意で change 名を指定できる。省略された場合は、会話のコンテキストから推測できるか確認する。曖昧・不明瞭なら、利用可能な changes を必ず提示して選ばせる。

**手順**

1. **change 名が与えられていなければ、選択を促す**

   `openspec list --json` で利用可能な changes を取得する。**AskUserQuestion ツール**でユーザーに選ばせる。

   デルタ仕様（`specs/` ディレクトリ配下）を持つ changes を表示する。

   **重要**: change を推測・自動選択しない。必ずユーザーに選ばせる。

2. **change のコンテキストを解決する**

   実行する:
   ```bash
   openspec status --change "<name>" --json
   ```

3. **デルタ仕様を見つける**

   status JSON の `artifactPaths.specs.existingOutputPaths` をデルタ仕様ファイルのリストとして使う。

   各デルタ仕様ファイルには次のようなセクションが含まれる:
   - `## ADDED Requirements` - 追加する新しい要件
   - `## MODIFIED Requirements` - 既存要件への変更
   - `## REMOVED Requirements` - 削除する要件
   - `## RENAMED Requirements` - リネームする要件（FROM:/TO: 形式）

   デルタ仕様が見つからなければ、ユーザーに通知して止める。

4. **各デルタ仕様について、メイン仕様へ変更を適用する**

   書き換える前に、手順 5 の 2 つの検証コマンドを流し、失敗の一覧を控える。

   CLI が返すリポジトリローカルの capability デルタ仕様パスごとに:

   a. **デルタ仕様を読み**、意図された変更を理解する

   b. **メイン仕様を読む**（status と store/local context が解決する capability の仕様。まだ存在しないこともある）

   c. **賢く変更を適用する**:

      **ADDED Requirements:**
      - メイン仕様に要件が存在しなければ → 追加する
      - 要件が既に存在すれば → 一致するよう更新する（暗黙の MODIFIED として扱う）

      **MODIFIED Requirements:**
      - メイン仕様の中で要件を見つける
      - 変更を適用する - これは次のいずれか:
        - 新しいシナリオの追加
        - 既存シナリオの変更
        - 要件の説明の変更
      - デルタに触れられていないシナリオ／内容は保持する

      **REMOVED Requirements:**
      - メイン仕様から要件ブロック全体を削除する

      **RENAMED Requirements:**
      - FROM の要件を見つけ、TO へリネームする

   d. **capability がまだ存在しなければ、新しいメイン仕様を作成する**:
      - 解決された specs root に capability のメイン仕様を作成する
      - Purpose セクションを追加する（簡潔でよい、TBD と記してよい）
      - ADDED の要件を含む Requirements セクションを追加する

5. **同期結果を検証する**

   適用前後の差分を読み、依存順に適用した要件・条件・Scenario が保持され、削除が意図どおりか確認する。そのうえで、CI が固定した CLI（固定がなければ利用中の CLI）で `openspec validate --specs --strict --no-interactive` を実行する。ストア指定を維持し、バージョン・コマンド・結果を残す。控えた一覧に無い失敗が残るか、未実行なら「同期途中」として報告し、成功を返さず archive へ進めない。前からある失敗は止める理由にせず、件数を報告に書く。strict 成功は意味上の差分確認の代わりにはならない。

   同じ CLI で `openspec validate --changes --strict --no-interactive` も実行する。メイン仕様が変わると、同じ要件を MODIFIED で持つほかの change のデルタが古くなるため。新しく落ちたほかの change は、写し直しが要る要件の名前と一緒に報告する。頼まれていなければ直さず、これを理由に同期や archive を止めない。

6. **要約を表示する**

   全変更を適用した後、次を要約する:
   - どの capability が更新されたか
   - どんな変更がなされたか（要件の追加／変更／削除／リネーム）
   * 前からある検証の失敗の件数と、新しく落ちたほかの change（あれば）

**デルタ仕様のフォーマット参照**

```markdown
## ADDED Requirements

### Requirement: New Feature
The system SHALL do something new.

#### Scenario: Basic case
- **WHEN** user does X
- **THEN** system does Y

## MODIFIED Requirements

### Requirement: Existing Feature
#### Scenario: New scenario to add
- **WHEN** user does A
- **THEN** system does B

## REMOVED Requirements

### Requirement: Deprecated Feature

## RENAMED Requirements

- FROM: `### Requirement: Old Name`
- TO: `### Requirement: New Name`
```

**核心原則: 賢いマージ**

- change に保存する MODIFIED のデルタは、要件の全文（変更しないシナリオも含む）で書く。CLI の `openspec archive` は要件ごと置き換えるため、全文でないと呼び出し経路で結果が変わる。
- このスキルで適用するときは、全文になっていない既存のデルタも読める。シナリオだけのデルタは追加として扱い、触れられていない内容を保持する。
- 変更を筋の通る形でマージするために自分の判断を使う

**成功時の出力**

```
## Specs Synced: <change-name>

Updated main specs:

**<capability-1>**:
- Added requirement: "New Feature"
- Modified requirement: "Existing Feature" (added 1 scenario)

**<capability-2>**:
- Created new spec file
- Added requirement: "Another Feature"

Main specs are now updated. The change remains active - archive when implementation is complete.
```

**ガードレール**
- 変更する前に、デルタとメインの両方の仕様を読む
- デルタに触れられていない既存の内容は保持する
- 何かが不明瞭なら、明確化を求める
- 進めながら、何を変更しているかを表示する
- 操作は冪等であるべき - 2 回実行しても同じ結果になる
