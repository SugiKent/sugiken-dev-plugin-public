#!/usr/bin/env python3
import argparse
import csv
from datetime import datetime
from pathlib import Path
import re
import sys


HEADER = ["ts", "phase", "decision", "why", "evidence", "result"]
TIMESTAMP_EXAMPLE = "2026-12-27T09:00:00+09:00"
TIMESTAMP = re.compile(
    r"[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}"
    r"(?::[0-9]{2}(?:[.,][0-9]+)?)?(?:Z|[+-](?:[01][0-9]|2[0-3]):?[0-5][0-9])?"
)


def is_timestamp(value):
    if not TIMESTAMP.fullmatch(value):
        return False
    try:
        datetime.fromisoformat(value.replace(",", ".").replace("Z", "+00:00"))
    except ValueError:
        return False
    return True


def lint(path):
    errors = []
    line = 1
    try:
        with path.open(encoding="utf-8-sig", newline="") as handle:
            rows = csv.reader(handle, strict=True)
            if next(rows, None) != HEADER:
                return [(1, "ヘッダーを " + ",".join(HEADER) + " に直してください。")]

            line = rows.line_num + 1
            for row in rows:
                if len(row) != len(HEADER):
                    errors.append((line, f"列が {len(row)} 個あります。{len(HEADER)} 列にそろえてください。"))
                else:
                    for name, value in zip(HEADER, row):
                        if not value.strip():
                            errors.append((line, f"{name} に値を記入してください。"))
                    if row[0].strip() and not is_timestamp(row[0]):
                        errors.append((line, f"ts を ISO 8601 の日時（例 {TIMESTAMP_EXAMPLE}）に直してください。"))
                if any("\r" in value or "\n" in value for value in row):
                    errors.append((line, "セル内の改行を取り除き、1 件を 1 行に収めてください。"))
                line = rows.line_num + 1
    except csv.Error:
        errors.append((line, 'カンマや引用符を含む値を " で囲み、値の中の " は "" と書いてください。'))
    except UnicodeError:
        errors.append((line, "ファイルを UTF-8 で保存し直してください。"))
    except OSError as error:
        errors.append((line, f"パスと読み取り権限を確認してください（{error.strerror}）。"))
    return errors


def main():
    parser = argparse.ArgumentParser(
        description="申し送り CSV を検査する。",
        epilog=(
            f"ヘッダーは {','.join(HEADER)}。"
            f"ts は記録日時（例 {TIMESTAMP_EXAMPLE}）、phase は判断した段階、"
            "decision は決めたことと実施時期、why は理由、"
            "evidence は根拠を参照するためのコミット SHA やファイル名と行番号、"
            "result は確認した結果を記す。"
        ),
    )
    parser.add_argument("csv", type=Path)
    path = parser.parse_args().csv
    errors = lint(path)
    for line, message in errors:
        print(f"{path}:{line}: {message}", file=sys.stderr)
    return bool(errors)


if __name__ == "__main__":
    sys.exit(main())
