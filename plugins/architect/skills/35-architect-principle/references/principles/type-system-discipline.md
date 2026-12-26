# Type System Discipline（型の規律）

型を設計するとき、関数のシグネチャをレビューするとき、静的型付きの言語でコードを書くときに当てる。ありえない状態、取り違えた primitive、扱っていない変種を、コンパイラに拒否させる。エラー処理を増やすより、その場合が定義上ありえない形を選ぶ。

* **意味のある primitive に印を付ける。** `UserId` と `OrderId` は中身が文字列でも別の型にする（TypeScript なら brand、ほかの言語なら newtype）。作るときに一度だけ検証し、その先は型を信頼する。同じ primitive 型で意味の違う引数が 2 つあるなら、印を付ける。
* **外部データは、パースするまで型がない。** RPC、JSON、CLI 引数、設定、環境変数、DB の行は、境界で型付きのモデルに変える。検証の置き場は [Boundary Discipline](boundary-discipline.md) が決める。
* **変種を網羅する。** 扱っていない変種が残れば、コンパイルが落ちるようにする。
* **正本のスキーマから型を導出する。** protocol buffer、OpenAPI、GraphQL、DB の migration、デザイントークンなどがあるなら、並行して手書きの型を作らない。

業務ルールを型で守る具体的な手順は `architect:35-architect-type-system` にある。
