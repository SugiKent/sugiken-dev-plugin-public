---
name: openspec-archive-change
description: 実験的ワークフローで完了した change を archive する。実装が完了した後に change を確定・archive したいときに使う。
license: MIT
compatibility: Requires openspec CLI and Python 3.
metadata:
  author: openspec
  version: "1.0"
  generatedBy: "1.5.0"
---

実験的ワークフローで完了した change を archive する。

**ストアの選択:** ユーザーがストア（このマシンに登録された単体の OpenSpec リポジトリ）を指定した場合、または作業がストア内にある場合は、`openspec store list --json` を実行して登録済みストアの id を調べ、specs や changes を読み書きするコマンド（`new change`、`status`、`instructions`、`list`、`show`、`validate`、`archive`、`doctor`、`context`）に `--store <id>` を渡す。他のコマンドはこのフラグを取らない。コマンドが出力するヒントには既にフラグが含まれているので、後続でもそれを維持する。ストアがなければ、コマンドは最も近いローカルの `openspec/` ルートに対して作用する。

**入力**: 任意で change 名を指定できる。省略された場合は、会話のコンテキストから推測できるか確認する。曖昧・不明瞭なら、利用可能な changes を必ず提示して選ばせる。

**手順**

1. **change 名が与えられていなければ、選択を促す**

   `openspec list --json` で利用可能な changes を取得する。**AskUserQuestion ツール**でユーザーに選ばせる。

   アクティブな changes のみ表示する（既に archive 済みのものは除く）。
   利用可能なら各 change のスキーマも含める。

   **重要**: change を推測・自動選択しない。必ずユーザーに選ばせる。

2. **成果物の完了状態を確認する**

   `openspec status --change "<name>" --json` を実行して成果物の完了を確認する。

   JSON をパースして次を理解する:
   - `schemaName`: 使われているワークフロー
   - `planningHome`、`changeRoot`、`artifactPaths`、`actionContext`: パスとスコープのコンテキスト
   - `artifacts`: 成果物とその状態（`done` かそれ以外）のリスト

   **`done` でない成果物がある場合:**
   - 未完了の成果物を列挙した警告を表示する
   - **AskUserQuestion ツール**で続行の意思を確認する
   - ユーザーが確認したら続行する

3. **task の完了状態を確認する**

   tasks ファイル（通常 `tasks.md`）を読み、未完了の task を確認する。

   この SKILL.md と同じディレクトリの `scripts/task-status.py` を `python3` で実行して数える。字下げ・`-` / `*` / `+`・`[x]` / `[X]` を扱い、backtick / tilde のコードフェンス内を除外し、未知の状態は未完了にする。JSON の `eligible` が true のときだけ全件完了である（終了コード 0）。終了コード 1 は未完了等、2 は読込・記法・除外指定のエラー。ファイル不在の扱いは下記に従い、それ以外のエラーは解消するまで archive しない。

   archive とそのコミット自体を指す task だけは本文を読んで特定し、`--exclude "行番号:その行の全文"` を指定できる。単語だけで自動除外しない。除外理由と行を記録し、再検査時は本文が変わっていないか読み直す。

   deploy 後か本番でしか確かめられない確認だけが残る task も、同じ `--exclude` で除ける。除く前に、task の行へ「（archive 後に確認: 何を・今できない理由・担当）」と書き（担当が分からなければ「未定」と書いて呼び出し元に知らせる）、要約に一覧で載せる。実装、push・deploy・migration の段階、承認待ちの作業、手元で流せるテストや評価、チェックの付け忘れは除かない。確認ではなく作業が残ったまま main spec が進み、完了に見えるため。

   ```bash
   python3 "<この SKILL.md のディレクトリ>/scripts/task-status.py" "<tasks ファイル>"
   ```

   呼び出し元が task 全件完了を要求する場合は、未完了 task・tasks ファイル不在・チェック項目なしで停止する。続行確認は出さず、不足を報告する。archive の移動直前にも再検査する。以下の警告後の続行とファイル不在時の続行は、全件完了の要求がない場合だけに適用する。

   **未完了の task が見つかった場合:**
   - 未完了 task の件数を示す警告を表示する
   - **AskUserQuestion ツール**で続行の意思を確認する
   - ユーザーが確認したら続行する

   **tasks ファイルが存在しない場合:** task 関連の警告なしで続行する。

4. **実装が未コミットで残っていないか確認する**

   tasks には目的だけが書かれるので、実装のパスはこの change の apply のコミット（メッセージの change 名で探す）、proposal の影響範囲、design から求める。`git status --short` の一覧と照らし、この change のものと思われる未コミットの変更を探す。実装が作業ツリーにしかないまま archive すると、main spec だけが新しい仕様へ進み、spec からは完了に見えるのに本番とずれるため。

   **未コミットの変更が見つかった場合:**
   - 該当のパスを列挙した警告を表示する（別のセッションの差分と区別できなくても列挙する）
   - **AskUserQuestion ツール**で続行の意思を確認する
   - 呼び出し元が archive の後にコミットすると決めている流れ（orchestration の `110-implement-all-openspec-changes` など）では、確認せずに続行し、要約に載せる

5. **archive 先の重複を確認してからデルタ仕様の同期状態を評価する**

   現在の日付と change 名から移動先 `<planningHome.changesDir>/archive/YYYY-MM-DD-<name>` を一度だけ決める。そこにファイル・ディレクトリ・シンボリックリンクがあれば、衝突したパスを報告し、仕様を同期する前に停止する。

   status JSON の `artifactPaths.specs.existingOutputPaths` を使ってデルタ仕様を確認する。存在しなければ、同期の確認なしで続行する。

   **デルタ仕様が存在する場合:**
   - 各デルタ仕様を、ストアまたはローカルの planning context が解決する対応メイン仕様と比較する
   - 適用される変更（追加・変更・削除・リネーム）を判定する
   - 同期前のログとして、まとめた要約を表示する

   **同期方針:**
   - デルタ仕様が存在する場合は、同期内容の要約を表示したうえで、ユーザーへの確認なしに必ず同期する。
   * `openspec:openspec-sync-specs` スキルの手順でメイン仕様へ適用し、同スキルの手順 5 の検証を通してから archive を進める。通らないか未検証なら移動せず同期途中として報告する。同期をスキップする選択肢は設けない。
   - デルタ仕様が存在しない場合は、同期なしで続行する。

6. **archive を実行する**

   `planningHome.changesDir` の下に `archive` ディレクトリがなければ作成する:
   ```bash
   mkdir -p "<planningHome.changesDir>/archive"
   ```

   **移動直前に、手順 5 で決めた同じパスの重複を再確認する:**
   - 存在する場合: 移動せずに停止し、衝突したパスと仕様の同期状況を報告する。既存 archive のリネームか別の日付の使用を提案する
   - 存在しない場合: `changeRoot` を archive ディレクトリへ移動する

   ```bash
   mv "<changeRoot>" "<手順 5 で決めた移動先>"
   ```

7. **要約を表示する**

   archive の完了要約を表示する。次を含める:
   - change 名
   - 使われたスキーマ
   - archive の場所
   - specs が同期されたか（該当する場合）。同期で新しく落ちたほかの change があれば、その名前と要件
   - 未完了の成果物・tasks・未コミットの実装の警告が出ていれば、その内容

**成功時の出力**

```
## Archive Complete

**Change:** <change-name>
**Schema:** <schema-name>
**Archived to:** `<planningHome.changesDir>/archive/YYYY-MM-DD-<name>/`（実際の移動先パス）
**Specs:** ✓ Synced to main specs (or "No delta specs")
**Artifacts:** <完了数/総数。未完了なら対象と続行承認を記載>
**Tasks:** <完了数/総数・除外数。除外した task があれば行・理由・archive 後に確認すること・担当を列挙。未完了なら件数と続行承認、不在なら「tasks ファイルなし」と記載>

Archiveへの移動完了。実装・成果物の完了状態は上記の確認結果に従う。
```

**ガードレール**
- 与えられていなければ、必ず change の選択を促す
- 完了確認には成果物グラフ（openspec status --json）を使う
* 通常の警告は通知して確認する。ただし、全件完了を要求された task 判定の失敗と同期で増えた検証の失敗・検証の未実行では archive を止める
- archive へ移動するとき .openspec.yaml を保持する（ディレクトリと一緒に移動する）
- 何が起きたかの明確な要約を表示する
- archive 先が空いていてデルタ仕様が存在する場合は、ユーザーに確認せず必ず `openspec:openspec-sync-specs` の手順で同期する
- デルタ仕様が存在する場合は、必ず同期の評価を行い、まとめた要約を（プロンプトの前に）表示する
