---
name: 35-architect-principle
description: "設計の判断を、変更容易性を軸に設計原則（KISS / YAGNI / DRY / SOLID / 関心の分離 / 契約による設計 / フェイルファスト）で下すスキル。クラス・モジュール・レイヤーの設計、リファクタリング、抽象や共通化を入れるかの判断、設計レビュー、「過剰設計では」「疎結合にしたい」等の発話で使う。作業の原則（Prove It Works、Fix Root Causes、Model the Domain など 24 本）の名前が出たときと、openspec-propose / openspec-apply-change から原則を引くときにも使う。"
---

# 設計原則（Design Principles）

よい設計でいちばん大事な品質は**変更容易性**である。実際に来る変更の影響を、小さく、安全に、理解できる範囲に保てる構造を選ぶ。KISS・YAGNI・DRY・SOLID などの原則はそのための道具で、守ること自体は目的にしない。原則同士は衝突するので、機械的に当てず、事業・期間・チームに照らしてどちらを取るかを選ぶ。

1 行の明快な変更、機械的な操作、既存パターンへの単純な追従、まず動くものを作るべき探索段階には使わない。ただし、単純に保つ判断（KISS / YAGNI）は探索段階でも当てる。

## 判断の順序

1. **変更容易性。** 変更履歴やロードマップを根拠に、どんな変更が実際に来そうか、そのとき何か所を触るかを問う。来るかもしれないだけの変更に先回りしても、変更容易性は上がらない。
2. **シンプルさ（KISS / YAGNI）。** そもそも作るべきか、抽象化すべきかをここで決める。原則を当てて複雑になるなら、たいていここで負ける。
3. **重複と凝集（DRY / 関心の分離）。** 同じ知識が 1 か所に集まり、別々の理由で変わるものが混ざっていないかを見る。
4. **結合と拡張（SOLID）。** 変更理由が 1 つに絞れているか、業務ロジックが具体的な実装に依存していないかを見る。
5. **安全性（契約による設計 / フェイルファスト）。** 壊れたときに早く気づけるかを見る。
6. **トレードオフ。** 衝突した原則と、どちらを取ったかを明示する。

## 判断の基準

### 抽象を入れる時機

抽象は、読み手が覚える概念を増やす。その負担が、減らす重複や複雑さより安いときだけ入れる。1 回目はそのまま書き、2 回目は差異が本質か偶然かを見極め、3 回目で形が固まってから抽象化するのを目安にする（Rule of Three）。OCP や DIP のための抽象も、差し替えやテストの必要が実在するときだけ入れる。逆に、実際に繰り返し来ている変更にまで抽象化を拒むのは YAGNI の誤用になる。

### 共通化してよい重複

DRY の対象は、コードの見た目ではなく知識（意図・ルール・決定）である。「この 2 つは同じ 1 つの決定から来ているか、独立に変わりうるか」を問う。独立に変わりうるなら重複を許す。共通関数に呼び出し元ごとの分岐が増え始めたら、誤った共通化なので戻す。

**ドメインの規則の置き場は、クエリの層でも使える形で決める。** 規則がアプリの関数だけでなく ORM の where や生 SQL の中でも要るなら、アプリの関数に置いてもクエリの層に写しができ、写しの 1 つだけがずれる。規則が要るすべての層で使える形（where のビルダー、ビュー、生成列など）を置き場に選ぶ。アプリの関数に置くと決めたら、本番の呼び出し元がその関数を通るかを grep で確かめる。テストだけが呼ぶ関数は、規則の正本になっていない。

### 分割の粒度

責任は行数や操作の数ではなく、変更を要求する理由の数で数える。1 つのモジュールを理解するのに、ほかの多くを同時に頭へ入れる必要があるなら、分割に失敗している。薄い機能に厚い層を積むと、変更容易性は上がらず、追う対象だけが増える。どの程度の分割が読みやすいかは、チームの読み方にも合わせる。

### 継承とインターフェース

振る舞いの約束を破る継承は委譲に変える。使わないメソッドの実装を強いるインターフェースは、利用側の関心ごとに分ける。

### 壊れ方

事前条件・事後条件・不変条件を明示し、破る入力はその場で拒む。ドメインオブジェクトは不正な状態で生成できない形にする。想定外を `null` や既定値でごまかすと、離れた場所で壊れて原因を追えなくなる。

## トレードオフ

| 衝突 | 判断の目安 |
|---|---|
| KISS / YAGNI と OCP / DIP | 変更の軸が実在し、繰り返し来るなら抽象化する。予測だけなら単純に保つ |
| DRY と独立に変更できること | 今は同じでも独立に変わりうるなら、重複を許す |
| 層を分けることと全体の把握しやすさ | 層が減らす影響範囲と、増やす追跡の手間を比べる |
| 原則の徹底と出荷の速さ | 短命なコードでは緩め、長命・多人数・失敗の影響が大きいコードでは締める |

## 判断を終える前に

* 下した判断ごとに、変更容易性をどう上げるかを一言で説明できるか。
* 足した抽象・分割・共通化は、消した複雑さが増やした概念に見合い、共通化したものは同じ知識か。
* 要件が求めない拡張点を「将来のため」に足していないか。
* 想定外の入力や状態を握りつぶさず、早く表に出すか。
* 衝突した原則のどちらを取ったかを書いたか。

## 作業の原則

`openspec-propose` の設計と `openspec-apply-change` の各手順が、当てどころで名指しして読む。原則を当てるときは `references/principles/<名前>.md` を最後まで読む。名前は英語のまま持ち、軌道修正に使う（「Prove It Works を当てて、実物の出力を見せて」のように一言で直せる）。報告では、判断を形作った原則と、それで変わった選択を書く。

**中核**

* **Laziness Protocol**（`laziness-protocol`）: リファクタリングするとき、差分の大きさを見極めるとき、抽象・層・引数の受け渡しを足したくなったとき。
* **Foundational Thinking**（`foundational-thinking`）: ロジックを書く前。中心の型とデータ構造、足場と機能の順序、並行に動く主体が共有するものを決める。
* **Redesign from First Principles**（`redesign-from-first-principles`）: 新しい要求を既存の設計へ組み込むとき。
* **Attack the Premise**（`attack-the-premise`）: 同じ前提に立つ修正が、同じ関門で失敗し続けるとき。
* **Subtract Before You Add**（`subtract-before-you-add`）: 追加・リファクタリング・書き直しの順序を決めるとき。
* **Minimize Reader Load**（`minimize-reader-load`）: 追いにくいコードをレビュー・整形するとき。
* **Outcome-Oriented Execution**（`outcome-oriented-execution`）: 段階の区切りを決めた書き直しや移行。
* **Experience First**（`experience-first`）: 製品・UX・機能範囲のトレードオフ。
* **Exhaust the Design Space**（`exhaust-the-design-space`）: 前例のない操作や設計判断。
* **Build the Lever**（`build-the-lever`）: 自明でない作業すべて。作業をする・証明する道具を作る。

**構造**

* **Model the Domain**（`model-the-domain`）: 状態を持つロジック、分岐が多いコード、同じ形の前提を複数ファイルで繰り返すコード。
* **Boundary Discipline**（`boundary-discipline`）: 検証・エラー処理・フレームワークのアダプタをつなぐとき。
* **Type System Discipline**（`type-system-discipline`）: 型付き言語で型やシグネチャを設計するとき。
* **Make Operations Idempotent**（`make-operations-idempotent`）: クラッシュや再試行の中で動くコマンド・ライフサイクル処理・ループを設計するとき。
* **Migrate Callers Then Delete Legacy APIs**（`migrate-callers-then-delete-legacy-apis`）: 古い呼び出し元が残る中で、新しい内部 API を入れるとき。
* **Separate Before Serializing Shared State**（`separate-before-serializing-shared-state`）: 並行に動く主体が、同じファイル・ブランチ・キー・オブジェクトへ書き込みうるとき。

**検証**

* **Prove It Works**（`prove-it-works`）: 作業の後、完了を宣言する前。
* **Fix Root Causes**（`fix-root-causes`）: デバッグ。
* **Sequence Work into Verifiable Units**（`sequence-verifiable-units`）: 複数手順の作業と、コミットや PR の積み方。
* **Test Behavior, Not Implementation**（`test-behavior-not-implementation`）: テストを書く・変える・残すとき。
* **Explain the Number**（`explain-the-number`）: 計測した数字を信じる・報告する・行動に使う前。

**委任とメタ**

* **Guard the Context Window**（`guard-the-context-window`）: 大きな出力、長いファイル、繰り返しの読み込みでコンテキストが埋まってきたとき。
* **Never Block on the Human**（`never-block-on-the-human`）: 可逆な作業で「X してよいか」と聞きたくなったとき。
* **Encode Lessons in Structure**（`encode-lessons-in-structure`）: 同じ指示を 2 回書いている自分に気付いたとき。

## 他スキルとの関係

* 関数の境界をまたぐ設計で案を並べて比べるなら `35-architect-sketch` を使う。浅いモジュールや情報の漏れなどの赤旗は、その `references/design-red-flags.md` にある。
* データモデルはコードより長く残るので、`35-architect-db-design` に従い、より慎重に決める。
* 自明でない結論は `35-architect-doubt-driven-development` で反証する。
