# Changelog

このマーケットプレイスで配っているプラグインの、利用者に関わる変更を新しい順に記録する。

形式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) を元にしている。リポジトリ全体のバージョン番号は無いので、日付を見出しにする。`openspec` だけは `plugin.json` でバージョンを固定しているため、項目にその番号も書く。ほかのプラグインはコミットごとに新しいバージョンとして配られる。

記録は 2026-10-23 から始まる。書き方の決まりは [README の「CHANGELOG」](README.md#changelog) にある。

## 2026-12-27

### 使い方が変わる変更

* **architect**, **extreme**, **openspec 0.15.1**: 設計・計画の前提を確かめる手順を `architect:35-architect-plan-review` に、実装差分の単独・複数モデルレビューを `architect:35-architect-code-review` にまとめた。設定や自作スキルの `architect:35-architect-doubt-driven-development` は `architect:35-architect-plan-review` に直す。`architect:35-architect-interrogate` は、計画を読む呼び出しを `architect:35-architect-plan-review` に、差分を読む呼び出しを `architect:35-architect-code-review` に直す。単独レビューは引き続き「単独レビュー」を指定する。`/extreme:develop` では未決の判断を一問ずつ詰め、変更に応じたレビューを行い、修正後の差分を再レビューする。

* **openspec 0.15.0**: `orchestration` から一括実装と完了分のアーカイブ、`mvp-workflow` から MVP のタスク一覧を change にするスキルを移した。利用者は `openspec@sugiken-dev-public` を有効にし、設定や自作スキルの呼び出しを次の名前に直す。
  * `openspec:110-implement-all-openspec-changes`
  * `openspec:orca-113-archive-completed-changes`
  * `openspec:100-write-openspec-for-mvp-tasks`

* **architect**, **dev-utils**, **extreme**, **orchestration**: `35-architect-code-review` を `35-architect-interrogate` に統合した。旧スキルを呼んでいる設定や自作スキルは `architect:35-architect-interrogate` の「単独レビュー」を使うように直す。複数モデルでレビューする手順も引き続き同じスキルから使える。
* **extreme**: プラグイン名を `exteme` から `extreme` に修正した。スキルは `/extreme:develop` で呼び出す。`exteme@sugiken-dev-public` を有効にしている設定は `extreme@sugiken-dev-public` に直す。

### 追加

* **extreme**: 申し送り CSV の lint を追加した。Claude Code では CSV の追加・更新時に lint を実行し、作業の終了時に追記漏れを一度確認する。

### 変更

* **openspec 0.14.1**: `openspec-apply-change` の横断レビューで、設計品質の評価に `35-architect-interrogate` の共通の観点を使う。レビュアーの人数は各手順の規定どおり。

## 2026-12-26

### 使い方が変わる変更

* **basic**: `yomiyasu` をセッションの開始時に全文読み込ませるのをやめた。会話の返答には、開始時のフックが渡す短い要点だけを当てる。文書、PR の本文、頼まれた文面を書くときは、これまでどおり全文を読み込んで検査まで行う。会話の返答にも全文の決まりを当てたいときは、`/basic:yomiyasu` を呼ぶ。
* **architect**: `35-architect-interrogate` は、指摘を全部は検証役に回さない。リードがコードで成立・不成立を確かめ、決めきれない指摘だけを検証役に回す。直した後の再レビューの決まりを足し、3 周目以降は、直前の周で重大な指摘を直したときだけ回す。`openspec-propose`、`openspec-apply-change`、`orchestration` の `110-implement-all-openspec-changes` のレビューもこれに従う。
* **architect**: 11 個のスキルの文書を、判断の基準と理由を中心に書き直し、全体の分量を約 6 割にした。文脈に載り続ける量を減らすため。レビューの手順、しきい値、出力の形、ほかのスキルとの分担は変えていない。ただし `35-architect-principle` で 2 回目と 3 回目に食い違っていた抽象化の時機は、3 回目にそろえた。一般的なコード例と、本文と重なる一覧は消した。`35-architect-principle` の `references/principles-catalog.md`、`35-architect-security` の `references/security-checklist.md`、`35-architect-db-design` の `references/db-design-checklist.md` はなくなり、要点を各 `SKILL.md` に移した。これらのファイルを直接読んでいる設定や自作のスキルは、`SKILL.md` を読むように直す。
* **openspec 0.14.0**: `openspec-apply-change` に、小さい change の軽い手順を足した。差分が 200 行以下で、DB・認証・外部への送信・公開 API などに触れない change は、レビュアーを 1 つにし、コメント掃除と振り返りを省く。重大な指摘が出たら通常の手順に戻る。

### 追加

* **exteme**: `/exteme:develop` を追加した。設計の対話から実装・検証までを同じセッションで進められる。設計の意図はコミットメッセージに、実施時期の決まった申し送りは CSV に残す。

## 2026-12-25

### 変更

* **basic**: `yomiyasu` を常に使う設定で、検査が読めない場所（作業フォルダの外と、点で始まる名前のファイル・フォルダ）にある原稿は標準入力で渡すよう、セッションの開始時に伝える。
* **openspec 0.13.2**: `openspec-sync-specs` と `openspec-archive-change` は、同期の前から出ている strict の失敗では止まらず、同期で増えた失敗だけで判定する。同期で検証に落ちるようになったほかの change は、直さずに報告する。`openspec-apply-change` は、画面やサーバーの実装スキル（`orchestration` の `frontend-implementation`・`backend-implementation`）を Skill ツールで読み込む。

## 2026-12-23

### 使い方が変わる変更

* **openspec 0.13.0**: `tasks` に書く内容を、達成したい目的と確かめ方だけにした。実装の手順は `openspec-apply-change` がコードを読んで決める。`openspec-propose` は、利用者に見える振る舞いと、出荷後にコードを直すだけでは戻せない決定を受け持つ。以前の書き方の `tasks` もそのまま使え、書かれた手順は参考として読まれる。
* **openspec 0.13.0**: 未決の判断を語句で探す `check-undecided.sh` を削除した。

### 変更

* **architect**, **orchestration**, **mvp-workflow**, **basic**, **e2e**: `tasks` に細かい手順がある前提の指示を外し、`openspec` 0.13.0 の分担に合わせた。`orchestration` のバックエンドの実装担当は、既存データを失う変更が design で認められていなければ、実行せずに親へ返す。
* **openspec 0.13.1**: `openspec-propose` は、対象の範囲を言葉で限る要件に当たる例と当たらない例を求め、今の画面の記述は変更前のアプリで開いて確かめる。既定値を変えるときは、それを前提にした Scenario も読み直す。`openspec-apply-change` は、判断の要る同じ形の変更を広げる前に最初の数か所をレビューに通す。E2E の skipped や、変更前と比べていない失敗は「未確認」として扱い、合格や無関係に数えない。不具合を直した後は、途中で入れた不要な変更を外す。答えの前提が後で崩れたら聞き直し、レビューで判断がつかなかった指摘は、安全に試せるなら試して決める。
* **architect**: `35-architect-interrogate` は、検証役が新しく見つけた問題もリードが確かめて仕分け、再現の付いた指摘は本番と同じ条件で起きるかを確かめる。`35-architect-security` に権限の範囲を変えるときの洗い出しを、`35-architect-db-design` に複数行のロックの順をそろえる決まりを足した。
* **orchestration**: `backend-implementation` に共有キャッシュで古い値が残る経路を、`frontend-implementation` に blur が出ずに入力が送られない場合を足した。
* **e2e**: `30-implement-e2e` の Playwright の手引きに、隠れた要素を数えない検査、遷移が終わるのを待つこと、`fill()` の後の欄の離れ方を足した。
* **basic**: `20-commit-meaningful-diffs` は、ファイルの一部だけをコミットしたときに、コミットの中身も確かめる。

## 2026-12-21

### 使い方が変わる変更

* **architect**, **orchestration**, **openspec 0.12.36**: 専用のエージェント 11 本を削除した。スキルを汎用のエージェントに読ませる形に変わったので、次の名前を `subagent_type` に指定している場合は書き換えが必要になる。
  * `architect:architect-code-review`・`architect-db-design`・`architect-doubt-driven-development`・`architect-principle`・`architect-security` の代わりに、同じ名前の `architect:35-architect-*` スキルを使う。`architect-interrogate-reviewer` と `architect-interrogate-verifier` の役割は `architect:35-architect-interrogate` に含まれる。
  * `orchestration:apply-archive`・`apply-commit`・`apply-review` の役割は `orchestration:110-implement-all-openspec-changes` に含まれる。
  * `openspec:comment-sicko` の役割は `openspec:openspec-apply-change` のコメント掃除の手順に含まれる。

### 追加

* **architect**: 型で業務ルールを守る設計のスキル `35-architect-type-system` を追加した。ID の取り違えや不正な状態を型で防ぐ方法を TypeScript・Rust・Python の例で示し、素の型をどれだけ使っているかを実装の前後で測る。
* **openspec 0.12.35**: 型のある言語で業務ルールを扱うときは、propose と apply から `architect:35-architect-type-system` を使うようにした。

### 変更

* **basic**: `yomiyasu` を常に使う設定で、すべての手順を行う対象を、ドキュメント・PR の本文・アーティファクト・依頼を受けて書く本文に絞った。会話の返答、作業の報告、コミットの本文には基本の決まりだけを当てる。

### 修正

* **architect**, **openspec 0.12.37**: 複数モデルのレビューで、実行中のテストを「結果が無い」と指摘しないようにした。リードが結果を回収して判定する。
* **openspec 0.12.35**: 12 月 18 日と 20 日の変更が、バージョンを上げていなかったために各マシンへ届いていなかった。0.12.35 以降に更新すると反映される。

## 2026-12-20

### 使い方が変わる変更

* **basic**: 日本語の推敲を `yomiyasu` に替え、`01-humanizer-ja` スキルと、書いた後に文章を検査する `ja-writing-lint` フックを削除した。`/basic:01-humanizer-ja` の代わりに `/basic:yomiyasu` を使う。
* **basic**: セッションの開始時に `yomiyasu` を読み込ませるフックを追加した。`basic` を入れていると、日本語の文章に自動で当たる。

## 2026-12-18

### 変更

* **design**: 読み込み中も、決まっている見出しと操作を先に表示する方針にした。保存や送信の成功は、応答が返ってから示す。

### 修正

* **openspec**（0.12.35 で配布）: apply で、フロントエンドとバックエンドの実装スキルを最初の編集の前に読み、委任先にも渡すようにした。
* **openspec**（0.12.35 で配布）, **orchestration**: デプロイ後か本番でしか確かめられない確認だけが残る change を、残りを注記したうえで archive できるようにした。

## 2026-12-14

### 使い方が変わる変更

* **orchestration**: `apply-backend` と `apply-frontend` のエージェントを削除した。代わりに `orchestration:backend-implementation` と `orchestration:frontend-implementation` のスキルを使う。
* **orchestration**: `orca-113-archive-completed-changes` が Orca のペインを分けて並行に archive するのをやめ、現在のチェックアウトで順に処理するようにした。明示的に呼ばなくても、依頼の内容から起動する。
* **basic**, **openspec 0.12.33**: `grill-me` が 1 問ずつ聞くのをやめ、前提が決まっている質問をまとめて聞くようにした。ユーザーに聞けない実行でも、ユーザーにしか決められない判断は推奨案で進めず、回答待ちとして報告する。

### 変更

* **analytics**, **architect**, **basic**, **design**, **e2e**, **llm-eval**, **mvp-workflow**, **openspec 0.12.34**, **orchestration**: サブエージェントを並列に起動させる指示を外した。

## 2026-12-11

### 使い方が変わる変更

* **basic**: `plugin-audit` が点検するスキルを、期間内に実際に呼び出されたものだけに絞った。
* **railway**: 2 つのスキルが、Railway を使っていないプロジェクトの「500 系を調べて」や「GitHub と接続」のような依頼では起動しないようにした。
* **openspec 0.12.30**: 呼び出し元がサブエージェントを禁じていても、propose と apply のレビューを省かないようにした。レビューを起動できなければ、完了とせずに報告する。

### 変更

* **openspec 0.12.28**: propose で、前提にした既存の事実に `file:line` を添え、既存の仕様と衝突する要件を探すようにした。
* **openspec 0.12.31**: propose で、既存の制約と静的検査に反しないか、要件が同時に当たるときにどれを優先するかも確かめるようにした。
* **openspec 0.12.32**: apply で、テストの結果が示す範囲だけを根拠にするようにした。レビューの指摘は、挙がった例だけでなく、失敗の仕組みと呼び出し元まで見て直す。
* **architect**: `35-architect-db-design` に、時刻の比較、多段の書き込みでの競合の検出、ロックの強さ、保持期間の起点の決め方を追加した。
* **architect**: `35-architect-security` のレビュー結果の形を決めた。レビューを頼まれたときは、対象のファイルを編集しない。
* **orchestration**: `frontend-implementation` に、古い応答で新しい表示を上書きしないための原則と、画面の変更に E2E のロケーターを合わせる手順を追加した。
* **orchestration**: `backend-implementation` に、既存の業務判断をすべての経路で使う原則と、外部への呼び出しの原則を追加した。

### 修正

* **e2e**: 全件を流したときだけ失敗するテストを「不安定」で済ませず、原因を特定するようにした。並行して流すときは Playwright の出力先を分ける。
* **architect**: `35-architect-interrogate` が、利用者を行き止まりにする問題の指摘を軽く扱わないようにした。

## 2026-12-06

### 変更

* **orchestration**: `frontend-implementation` を Sonnet で動かすようにした。

## 2026-12-05

### 使い方が変わる変更

* **basic**, **openspec 0.12.27**: `01-retro` と、apply の最後の振り返りが、学びを `.claude/rules/` に書かないようにした。学びはプロジェクトのスキル・docs・カスタムリンターに書く。既存のルールは今までどおり読んで従う。

### 追加

* **dev-utils**: `CLAUDE.md` やスキルなどエージェント向けの文章を、抜いて比べる実験で測って削る `89-prune-agent-text` スキルを追加した。`/dev-utils:89-prune-agent-text` で呼んだときだけ動く。

## 2026-12-03

### 変更

* **architect**: Orca のワーカーとして動いているとき、`35-architect-interrogate` が 2 人目のレビューを右ペインの Codex に渡すようにした。
* **openspec 0.12.26**: Orca のワーカーへの依頼で右ペインの Codex が指定されていれば、apply が実装とレビューをそこに渡すようにした。

## 2026-12-02

### 変更

* **architect**: エージェントの `architect-code-review` と `architect-doubt-driven-development` が、レビュー対象を編集せずに指摘だけを返すようにした。
* **design**: 画面を組む前に、デザインシステムと既存の共通部品・トークンを読むようにした。

## 2026-11-30

### 使い方が変わる変更

* **basic**: `01-docs-management` が、文書を読むだけの作業と文言を直すだけの作業では起動しないようにした。プロジェクト独自の docs の構成があれば、そちらを優先する。

### 変更

* **basic**, **openspec 0.12.25**: 複数のセッションで同じチェックアウトを使うときのコミットについて、専用の index を使う手順を外した。自分の変更だけをコミットする決まりは残り、方法はエージェントが選ぶ。

## 2026-11-27

### 変更

* **e2e**: `40-run-and-report-e2e` が、環境や他の作業が原因と見た失敗について、変更前でも再現するかを確かめたかどうかを報告するようにした。

### 修正

* **openspec**（0.12.25 で配布）: 同じ名前のユーザースキルと取り違えないよう、他のスキルを `openspec:` 付きの名前で呼ぶようにした。

## 2026-11-25

### 変更

* **orchestration**: `120-repository-audit` が、ユーザーの似た選択を 3 回以上見つけたら、決まりにする候補として報告するようにした。

### 修正

* **openspec 0.12.24**: archive 先に同じ名前があるときは、メインの仕様を書き換える前に止まるようにした。

## 2026-11-24

### 使い方が変わる変更

* 導入、工程の開始、一括実行のためのスキル 17 本を、`/プラグイン名:スキル名` で呼んだときだけ動くようにした。依頼の文からは自動で起動しない。
  * **mvp-workflow**: `00-setup-claude-md`・`01-write-mvp`・`10-final-doc-brushup-before-impl`・`30-plan-actual-mvp`・`80-plan-mvp-impl-tasks`・`100-write-openspec-for-mvp-tasks`
  * **orchestration**: `110-implement-all-openspec-changes`・`120-repository-audit`・`130-tune-dev-setup`・`orca-113-archive-completed-changes`
  * **dev-tool-bootstrap**: `01-mini-sentry-setup`・`40-admin-readonly-dashboard-setup`
  * **analytics-tools**: `01-amplitude-setup`
  * **aws**: `prisma-migration-lambda`
  * **basic**: `plugin-audit`
  * **dev-utils**: `88-speed-up-tests`
  * **mobile-store**: `99-refresh-store-metadata`

## 2026-11-20

### 使い方が変わる変更

* **design**: `design` の起動条件を、UI を作る・直す・レビューするときに絞った。`stop-describing-ui` は毎回ではなく、文言を決めるときに使う。どちらも本文を短くし、例文とチェックリストを外した。
* **mvp-workflow**: `100-write-openspec-for-mvp-tasks` が、各 change を `openspec:openspec-propose` で作るようにした。使うには `openspec` と、それが呼ぶ `architect`・`basic`・`design` が要る。

### 変更

* **design**: 配置を決める前に、利用者の仕事の流れと、同じ対象を扱う既存の画面を見比べるようにした。操作した直後に見える位置と、待ち時間中の状態も実画面で確かめる。
* **openspec 0.12.23**: archive の完了報告に、実際の移動先と、成果物・`tasks` の完了数を出すようにした。

### 修正

* **dev-tool-bootstrap**: mini-sentry の見本で、エラーをまとめるキーをスタックの最初のフレームから作り、配列の中の秘密の値も伏せるようにした。
* **architect**: `35-architect-db-design` の列を移す手順を、データの移し替えと検証が済むまで古い列を読む順に直した。
* **aws**: アプリとマイグレーション用 Lambda を同時に切り替えてよい条件に、新しいコードが古いスキーマでも動くことを加えた。
* **analytics**: オッズ比を「確率が何倍か」と説明しないようにした。
* **e2e**: Maestro の見本で、保存されるかを確かめる途中の再起動では状態を消さないようにした。
* **dev-utils**: `41-feature-flag-setup` の見本で、更新が重なったときに古い値で上書きされないようにした。

## 2026-11-18

### 使い方が変わる変更

* **openspec 0.12.22**, **orchestration**: archive に Python 3 が必要になった。`tasks` が終わっているかを、同梱のスクリプト `task-status.py` で判定する。
* **openspec 0.12.22**: メインの仕様へ同期した後の検証に通らなければ、archive しないようにした。

### 変更

* **e2e**: `20-enumerate-e2e-cases` に複数の change と出力先をまとめて渡せるようにした。`30-implement-e2e` は、指定されたケースを優先度の低いものも含めてすべて通す。
* **e2e**: `40-run-and-report-e2e` が、テスト環境を他の作業と取り合わないよう、実行の前にロックを取るようにした。

### 修正

* **fastify**: エラーログの見本が URL のパラメーターとクエリに入った秘密の値を記録しないようにした。
* **analytics-tools**: Amplitude の導入手順のイベント名を、スキルの命名規約にそろえた。
* **aws**: マイグレーション用 Lambda の応答を JSON として検証し、失敗を成功と取り違えないようにした。
* **mobile-store**: archive 済みというだけで機能を公開済みとみなさず、対象のリリースで使えることを確かめてからストアの文言に書くようにした。

## 2026-11-17

### 使い方が変わる変更

* **issue-label-driven**: 使っていないためマーケットプレイスから外し、`archive/` に移した。代わりのプラグインは無い。
* **orchestration**: `apply-archive` が、呼び出し元が必須と伝えたときだけレビューの承認を確かめるようにした。
* **openspec 0.12.21**, **design**, **orchestration**: UI の配置や見た目を、propose ではなく apply で決めるようにした。propose は UX の論点と守る条件だけを決め、モックは頼まれたときだけ作る。

### 追加

* **basic**: スキルの中身とマーケットプレイスの構成を読んで点検し、会話履歴を裏付けに使って改善まで行う `plugin-audit` スキルを追加した。
* **orchestration**: リポジトリの品質をまとめて点検し、修正と再発防止まで進める `120-repository-audit` スキルを追加した。
* **orchestration**: `CLAUDE.md` やスキルの構成を変えて同じ課題を解かせ、使っているモデルに合う開発構成を見つける `130-tune-dev-setup` スキルを追加した。

### 変更

* **analytics**: 会話の返答で数値や比率を示すときにも `analytics-human-explanation` を使い、分母や単位を添えるようにした。
* **analytics**: 納品物を更新するときに、前回の列順や書式を保つようにした。分析を渡した後も、セッションを勝手に終わらせない。
* **design**, **openspec 0.12.19**: プロダクト全体で使う用語の指定を記録し、次の画面にも引き継ぐようにした。
* **design**: `concept-synthesis` が、根拠のない差や追加を数合わせで作らないようにした。`ux-heuristics` の点数は、最も重い問題で上限が決まる。
* **basic**: 同じチェックアウトを他のセッションと使うときのコミットの決まりを、`20-commit-meaningful-diffs` にまとめた。
* **dev-tool-bootstrap**: 管理画面の導入で、手元でできる動作確認をユーザーに頼まず、自分で済ませるようにした。

### 修正

* **orchestration**: archive のときの検証で、以前からある失敗では止まらず、今回の change が持ち込んだ失敗だけで止まるようにした。
* **openspec 0.12.16**: archive 自体を指す task を、未完了に数えないようにした。
* **openspec 0.12.17**: 設計スケッチを省いた change も、従う既存の契約が書かれていれば apply に進めるようにした。
* **openspec 0.12.20**, **orchestration**: `* [ ]` で書いた未完了の task を見落として archive しないようにした。
* **railway**: ログの取得に失敗したときに、エラー 0 件と報告しないようにした。
* **llm-eval**: BINEVAL の見本で、正解と判定の方針が採点役に渡っていなかったのを直した。GEPA では確認用のデータを最後の 1 回だけ使う。
* **aws**: マイグレーション用 Lambda の更新とアプリの公開を分け、新しいアプリが列の追加より先に動かないようにした。
* **e2e**: テストケースの期待結果を、既存のコードの動作ではなく change の仕様から取るようにした。
* **basic**: `01-humanizer-ja` が、元の文に無い事実・数値・体験を書き足さないようにした。

## 2026-11-16

### 変更

* **design**: ボタンの名前を実際の結果に合わせる、内部の ID を表示名にしない、などの指針を追加した。

### 修正

* **openspec 0.12.15**: 検証に使う OpenSpec CLI のバージョンを、CI が固定しているバージョンにそろえるようにした。成果物どうしが食い違うときは、apply で検査を緩めずに propose へ戻す。
* **architect**: `35-architect-security` で、認可した対象と実際に取得する対象が同じかを確かめるようにした。

## 2026-11-14

### 使い方が変わる変更

* **openspec 0.12.14**: propose と apply は、終わったときに次の段階へ進むかを聞かなくなった。成果をコミットして終わるので、apply や archive は自分で呼ぶ。

### 修正

* **openspec 0.12.14**: apply のコメント掃除が、リポジトリの規約で求められている許可理由のコメントを消さないようにした。
* **architect**: `35-architect-interrogate` が、指摘を欠陥・選択・保守性に分けて判定するようにした。

## 2026-11-09

### 使い方が変わる変更

* **openspec 0.12.13**, **e2e**: apply の最後に流す E2E を、既定では関係するケースだけにした。全件を流すには明示的に頼む。

## 2026-11-05

### 変更

* **openspec**（0.12.13 で配布）: Web 画面がある対象では、apply の最後に Playwright で実画面を操作し、動作と使いやすさを確かめるようにした。
* **orchestration**: `backend-implementation` が、プロジェクトの既存の層の分け方に従うようにした。自動で実行するマイグレーションは、手元のデータベースに限る。

## 2026-11-04

### 変更

* **openspec**（0.12.13 で配布）: propose と apply の最終報告を、進捗・検証内容・AI が判断したこと・人に確認してほしいことの 4 つの表に固定した。

## 2026-11-02

### 変更

* **openspec 0.12.10**: apply で、仕様の Scenario を実物で再現して確かめるようにした。本番へ出す作業は、レビューなどの確認が済んでから行う。
* **openspec 0.12.11**: propose で、認証・認可・トークン発行の新しい経路を作るときは、脅威の洗い出しを必須にした。
* **openspec 0.12.12**: archive の前に、実装が未コミットで残っていれば警告するようにした。
* **architect**: `35-architect-interrogate` が、読んだファイルの一覧が無い「指摘なし」を、レビューの結果として数えないようにした。
* **architect**: `35-architect-security` のチェックリストに、セキュリティヘッダーを実際の応答で確かめる項目を追加した。

### 修正

* **openspec 0.12.9**: apply のコメント掃除が文を途中で切ったり、lint が落ちる消し方をしたりしないようにした。
* **basic**, **openspec 0.12.8**: `01-retro` がプラグインのリポジトリに Issue を作るとき、元のプロジェクトの名前や設計を書かないようにした。

## 2026-10-31

### 変更

* **basic**: `01-retro` が、学びの反映先を、使ったスキルだけでなくすべてのスキルから選ぶようにした。

## 2026-10-29

### 変更

* **openspec 0.12.1**: propose で、データベースの行を引く値が主キーか索引に当たるかを確かめるようにした。
* **openspec 0.12.7**: apply で、一括処理が送る要求の最大数を見積もるようにした。複数の画面にまたがる修正の後は、E2E を全件流し直す。
* **architect**, **openspec 0.12.4**: 複数モデルのレビューで、Codex プラグインが無いときは `codex exec`、それも無ければ Sonnet を使うようにした。
* **architect**: `35-architect-interrogate` で、レビュアーに渡す意図には目標だけを書き、手段は疑ってよい対象として渡すようにした。

### 修正

* **openspec 0.12.2**: apply のコメント掃除が、リポジトリの規約で求められている履歴コメントを消さないようにした。
* **openspec 0.12.3**: `check-undecided.sh` が、レビューの記録を未決の判断と誤って検出しないようにした。
* **openspec 0.12.5**: サブエージェントが動いている間に、apply が実装をわざと壊してテストの失敗を確かめないようにした。
* **openspec 0.12.6**: apply のコメント掃除を、E2E を含む検証が通った後に行うようにした。

## 2026-10-26

### 使い方が変わる変更

* **basic**: `session-digest` のペインがセッションの開始時に自動で開かなくなった。使うときは `/session-digest on` で開く。

### 変更

* **architect**, **openspec 0.12.0**: 複数モデルのレビューに、指摘を確かめる検証役を加えた。検証役 3 つのうち 2 つ以上が認めた指摘だけを判定に回す。2 人目のレビュアーは、Codex MCP から Codex プラグインに替えた。

## 2026-10-23

### 追加

* **design**: UI を作る・直す・レビューするときの入口になる `design` スキルを追加した。必要に応じて `stop-describing-ui`・`ux-heuristics`・`concept-synthesis` を呼び分ける。「デザインして」のような依頼では、`ux-heuristics` に代わって `design` が起動する。
* **dev-utils**: GitHub Actions での実行時間を基準にテストを速くする `88-speed-up-tests` スキルを追加した。
