---
name: orca-113-archive-completed-changes
description: "現在のチェックアウトで完了済みの OpenSpec change を検出し、仕様を同期してアーカイブする。「完了した change を archive」「tasks.md が完了している change を opsx:archive」など、完了済み change をまとめてアーカイブするときに使う。"
---

# 完了済み OpenSpec change のアーカイブ

Orca での実行を指定された場合は `orchestration` スキルの運用に従う。

1. `openspec/changes/` から `archive/` を除き、対象候補を調べる。`openspec:openspec-archive-change` の「task の完了状態を確認する」に従って同梱の `scripts/task-status.py` を使う。終了コードが 0 で `eligible` が true の change を対象にする。archive 自体の除外が必要なら、同スキルの手順に沿って行と理由を記録する。候補がなければ、その旨を報告する。
2. 同じ capability を更新する change はデルタの依存を確認する。新設する capability はそれを変更する前に同期し、同じ requirement を更新する後続のデルタは先行変更を取り込む。
3. `openspec:openspec-archive-change` に対象 change を指定して実行する。移動直前にも同じスクリプトで完了条件を検査し、デルタがある場合はメイン仕様を同期してから移動する。現在のチェックアウトを使い、worktree の作成、ブランチ操作、stash、コミットは行わない。
4. change ごとに実際の移動先と仕様同期の結果を確認する。中断やスキップがあれば、理由を含めて報告する。
