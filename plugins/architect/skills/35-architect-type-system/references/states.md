# 状態と遷移

## 任意項目から業務上の状態を復元する

申請に状態名、任意の提出日時、任意の承認者があるとする。
まず「下書きに承認者を設定できる」「承認済みに提出日時がない」という例を作ってみる。
作れてしまうなら、仕様を基に状態と値の対応を整理する。

|状態|提出日時|承認者|この例で許す次の操作|
|---|---|---|---|
|下書き|持たない|持たない|提出|
|提出済み|必須|持たない|承認|
|承認済み|必須|必須|なし|

ある状態で本当に任意の値は、その状態の中で任意にする。
たとえば承認時のコメントを省略できる場合でも、承認者まで任意にする理由はない。

## 状態を分けてから操作を定義する

Python の例では、申請の共通項目を省き、状態で変わる項目だけを示す。
`UserId` は検査済みの値とする。

```python
from dataclasses import dataclass
from datetime import datetime
from typing import assert_never

@dataclass(frozen=True)
class Draft: ...

@dataclass(frozen=True)
class Submitted:
    submitted_at: datetime

@dataclass(frozen=True)
class Approved:
    submitted_at: datetime
    approved_by: UserId

Application = Draft | Submitted | Approved

def submit(draft: Draft, at: datetime) -> Submitted:
    return Submitted(at)

def approve(app: Submitted, by: UserId) -> Approved:
    return Approved(app.submitted_at, by)
```

`approve(Draft(), by)` は型検査で通らない。承認操作は提出日時を提出済みの値から引き継ぐ。
承認時に新しい提出日時を受け取る設計では、時刻のすり替えが可能になる。

この宣言だけでは `Approved` を直接作れる。
承認操作を通ったことも要求するなら、承認済みの生成とコピーをモジュール内に絞り、外部には読み取りと操作だけを公開する。
また、提出済みの値を保持した呼び出し元が二度操作できる場合、二重承認を防ぐには保存時の現在状態も確認する。

## 分岐の漏れを見つける

```python
def describe(app: Application) -> str:
    match app:
        case Draft():
            return "下書き"
        case Submitted(submitted_at=at):
            return f"提出日 {at}"
        case Approved(approved_by=by):
            return f"承認者 {by}"
        case _:
            assert_never(app)
```

状態を定義する仕組みと、使う側で状態を絞り込む仕組みを区別する。
上の例で承認者を読めるのは、承認済みと判明した枝だけになる。

「却下済み」を追加すると仮定して、表示、保存、次の操作の選択を調べる。
残りを一律に「承認済み」とする分岐があると、却下済みも承認済みと表示される。
網羅性検査を使えるなら全状態を列挙し、残りの値が存在しないことを型検査器に確認させる。
検査がない場合は状態の一覧と各処理の対応をテストする。

## 読み込み中と失敗も状態として扱う

`読み込み中, 結果?, エラー?` を独立に更新すると、失敗したのに前回の成功結果が残り得る。
まず、前回の値を表示し続けることが仕様に含まれるかを確認する。

```text
初回取得 = 読み込み中 | 成功(利用者) | 失敗(取得エラー)
再取得   = 更新中(前回の利用者) | 更新成功(利用者) | 更新失敗(前回の利用者, 取得エラー)
```

結果とエラーが同時に必要な場合は、どの時点の結果かをその状態に明記する。
すべての状態で両方の欠損を扱う必要がなくなる。

## 保存形式と内部状態を分ける

古い行に承認者が欠ける場合、内部の承認済み型を緩める前に復元方針を決める。
根拠のある別の記録から補えるか、不整合として扱うかを確認する。
不明な承認者を現在の利用者で埋めると、実際の履歴とは違う申請が成立する。
読み取り時の失敗を扱う側に、どの項目がどの状態と矛盾しているかを返す。
