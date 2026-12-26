# パフォーマンスチェックリスト

`35-architect-interrogate` のパフォーマンス軸で、Web の表示や API の遅さを扱うときに読む。最適化の前に計測し、効果を同じ計測で確かめる。

## 目標値

| 指標 | Good | Poor |
|------|------|------|
| LCP | ≤ 2.5s | > 4.0s |
| INP | ≤ 200ms | > 500ms |
| CLS | ≤ 0.1 | > 0.25 |

ほかの目安は TTFB 800ms 以下、API の応答 200ms 未満（p95）、初期ロードの JavaScript が gzip 後 200KB 未満、メインスレッドの 1 タスク 50ms 以下。

## 計測

* INP はまず実ユーザーのデータ（CrUX や RUM）を見てから、DevTools の Performance パネルで遅い操作を探す。遅い端末でだけ現れることが多いので、CPU を 4〜6 倍遅くして試す。原因の内訳は `web-vitals/attribution` の `onINP` で取る。
* TTFB が遅いときは、Network のウォーターフォールで DNS、TCP/TLS、サーバ処理のどれが占めるかを分ける。
* ページ全体は Lighthouse、バンドルは bundle analyzer、クエリは実行計画と遅いクエリのログで見る。

## 見落としやすい所

* **画像。** LCP 画像を遅延ロードせず `fetchpriority="high"` を付ける。それ以外の画面外の画像は遅延ロードする。`<source>` にも `width` / `height` を付け、レイアウトのずれを防ぐ。
* **JavaScript。** 長い処理は `scheduler.yield()` などで分割し、analytics のような緊急でない処理はイベントハンドラの外へ出す。`useMemo` / `useCallback` は、プロファイルで効果が出た箇所だけに使う。重いサードパーティは、操作されるまで読み込まない。
* **フォント。** WOFF2 を自前で配り、LCP に関わるものだけプリロードする。代替フォントの寸法を `size-adjust` などで合わせ、切り替え時のずれを減らす。
* **描画。** DOM の読み取りと書き込みを混ぜない。長いリストは仮想化し、画面外の区画には `content-visibility: auto` を使う。`unload` ハンドラと HTML の `Cache-Control: no-store` は bfcache を無効にする。
* **サーバ。** 一覧にはページネーション、ループ内の呼び出しには一括操作、ハンドラ内の重い同期処理には非同期化を当てる。静的アセットはコンテンツハッシュと長い `max-age` で配る。
