# TypeScript の測定

Git ルートで Node.js と既設の TypeScript 6.0.x を使う。別の場所にある場合は環境変数 `TS_COMPILER` に typescript パッケージの絶対パスを指定する。7 系のコンパイラ API や他言語には適用しない。

```sh
node "$skill/scripts/primitive-rate.cjs"
node "$skill/scripts/primitive-rate.cjs" 49/100
```

`skill` はこのスキルのディレクトリ。2 回目の引数は初回の `primitive/fields` に置き換える。`percent` は現在の率、`deltaPoints` は丸める前の差。

* Git 管理下と未追跡（無視対象を除く）の src 配下を読む。対象拡張子、除外パス、生成コメント、入出力型の名前は [スクリプト](../scripts/primitive-rate.cjs) で確認する。命名による推定なので、生入力の混入や内部型の除外を差分で確認する。
* interface と type の直下（共用体・交差型の各枝を含む）の型付きプロパティ宣言を各 1 件とする。計算名・__brand で始まる識別子・関数型を直接書いたものは除く。継承で増える項目、配列の要素や匿名の入れ子は展開しない。
* string、number、boolean、bigint、symbol のいずれか全体を代入できれば数える。単純な別名や nullable も含む。any・unknown・解決失敗で any になった型は保守的に分子に含め、opaque にも示す。
* 共通の strict 設定で比較するため、個別の tsconfig のパス解決や型推論とは異なり得る。opaque の増減や並行編集で結果が変わる場合は原因を調べる。生成経路の安全性や関数の引数・戻り値は差分で確認する。
