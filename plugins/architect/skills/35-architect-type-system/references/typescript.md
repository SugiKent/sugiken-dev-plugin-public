# TypeScript の測定

Git ルートから Node.js とプロジェクトに導入済みの TypeScript を使う。
`skill` はこのスキルのディレクトリ。サブディレクトリに TypeScript がある場合は `TS_ROOT` にそのプロジェクトのパスを指定する。

```sh
node "$skill/scripts/primitive-rate.cjs"
node "$skill/scripts/primitive-rate.cjs" 49/100 12
```

2 回目の引数は初回の `primitive/fields` と `outside` に置き換える。
`percent` は現在の率、`deltaPoints` は丸め前の差、`deltaOutside` は境界外件数の差。

## 対象範囲

* [スクリプト](../scripts/primitive-rate.cjs) は TypeScript 6 の Compiler API と 7 の sync・ast API を使い分ける。後者には同期 API と実行可能なネイティブ処理系が必要。型の代入可否と構文木を使うため他言語には適用しない。
* Git 追跡中と無視されていない未追跡の src 配下を読む。対象拡張子、除外パス、生成コメント、入出力型名はスクリプトを参照する。名前から推定するため内部型の除外や通信型の混入を点検する。
* 共用体と交差型は枝ごとに調べる。クラス、計算名、`__brand` で始まる識別子、直接の関数型を除く。
* 共通の strict 設定を使い、個別の tsconfig は読まない。any・unknown と解決できず any になった型は保守的に分子に含め、`opaque` にも示す。パス解決の違いや件数の変化を確認する。

## 強制の内訳

`assertions` は as 式、`angleCasts` は山括弧の型表明、`nonNull` は非 null 表明。const 表明を除く。
二重の表明は 2 件。手書きの型述語や検査抑制コメントは自動判定しないので差分を読む。

関数本体の直前に `/* @boundaryParse */` がある場合だけ、その本体内を `boundary` とする。
入れ子の関数は独立に判定する。引数の既定値や無印の関数内は `outside` に入る。

```ts
function parseMinutes(value: unknown): Minutes | Error /* @boundaryParse */ {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    return new Error("視聴分数が不正です")
  }
  return value as Minutes
}
```

この例では非負の安全な整数だけを許すブランド型を想定する。
印は検査の正しさを保証しない。印の追加時は本体と呼び出し元を読み、分類変更による減少と強制の削除を分けて報告する。
未指定の境界も境界外として数えるため、結果は要確認箇所の数として使う。
