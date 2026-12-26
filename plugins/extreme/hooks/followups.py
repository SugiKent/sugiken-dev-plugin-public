#!/usr/bin/env python3
import hashlib
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import sys
from tempfile import NamedTemporaryFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "skills/develop/scripts"))
sys.dont_write_bytecode = True
from lint_followups import lint


SKILL = "extreme:develop"
DEFAULT_CSV = "docs/decision-followups.csv"


def git(cwd, *args):
    result = subprocess.run(
        ["git", *args], cwd=cwd, capture_output=True, text=True, timeout=3, check=False,
    )
    return result.stdout.strip() if result.returncode == 0 else ""


def csv_path(root, name):
    path = (Path(root) / name).resolve()
    if not path.is_relative_to(root) or path.suffix.lower() != ".csv":
        raise ValueError("リポジトリ内の CSV のパスを指定してください。")
    return path


def stamp(path):
    if not path.is_file():
        return None
    info = path.stat()
    return [info.st_ino, info.st_mtime_ns, info.st_ctime_ns, info.st_size]


def read_state(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return None


def save_state(path, state):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as file:
        temp = Path(file.name)
        try:
            json.dump(state, file)
            file.close()
            temp.replace(path)
        finally:
            temp.unlink(missing_ok=True)


def context(event, message):
    return {"hookSpecificOutput": {"hookEventName": event, "additionalContext": message}}


def start(state_path, event, cwd, state):
    if state and not state["checked"]:
        return {}
    root = git(cwd, "rev-parse", "--show-toplevel")
    if not root:
        return {}
    root = str(Path(root).resolve())
    initial = stamp(csv_path(root, DEFAULT_CSV))
    save_state(state_path, {
        "root": root, "head": git(root, "rev-parse", "--verify", "HEAD"),
        "name": DEFAULT_CSV, "initial": initial, "last": initial,
        "ready": False, "checked": False,
    })
    command = shlex.join(["python3", str(Path(__file__).resolve()), str(state_path)])
    return context(event, (
        f"申し送り CSV の置き場にリポジトリ固有の指定があれば、編集前に `{command} track '<CSV のパス>'` "
        f"を実行してください。作業を終えて結果を報告する直前に `{command} ready` を実行してください。"
        "設計の質問や作業途中の報告で応答を止めるときは ready を実行せず、回答を待ってください。"
    ))


def review(state_path, state, path):
    state["checked"] = True
    save_state(state_path, state)
    current = stamp(path)
    if current is None:
        status = f"{path} はまだありません。"
    elif current == state["initial"]:
        status = f"{path} は作業開始時から更新されていません。"
    else:
        status = f"{path} は更新されています。"
    return {"decision": "block", "reason": (
        f"{status} 今回の設計で、実施時期が決まった将来の作業に申し送り漏れがないか一度確認してください。"
        "漏れがあれば CSV に追記して lint を通し、追記分をコミットしてください。"
        "該当する作業がなければ、CSV を編集せず最終報告に進んでください。"
    )}


def handle(payload, data_dir):
    event = payload["hook_event_name"]
    if payload.get("agent_id") and event != "PostToolUse":
        return {}
    session_key = hashlib.sha256(payload["session_id"].encode()).hexdigest()
    state_path = data_dir / "followups" / f"{session_key}.json"
    state = read_state(state_path)
    tool = payload.get("tool_name")
    skill_invoked = (
        (event == "UserPromptExpansion" and payload.get("command_name") == SKILL)
        or (event == "PostToolUse" and tool == "Skill"
            and payload.get("tool_input", {}).get("skill") == SKILL)
    )
    if skill_invoked and not payload.get("agent_id"):
        return start(state_path, event, payload["cwd"], state)
    if event == "SessionEnd" or (event == "UserPromptSubmit" and state and state["checked"]):
        state_path.unlink(missing_ok=True)
        return {}
    if not state:
        return {}

    path = csv_path(state["root"], state["name"])
    if event == "PostToolUse":
        current = stamp(path)
        changed = current != state["last"]
        command = payload.get("tool_input", {}).get("command", "")
        committed = False
        if (tool in {"Bash", "PowerShell"} and not payload.get("agent_id")
                and not state["ready"] and re.search(r"(?:^|[;&|\n])\s*git\s+commit\b", command)):
            head = git(state["root"], "rev-parse", "--verify", "HEAD")
            committed = bool(head and head != state["head"])
        if changed or committed:
            state["ready"] = state["ready"] or committed
            state["last"] = current
            save_state(state_path, state)
        if changed and current is not None:
            errors = lint(path)
            if errors:
                details = "\n".join(f"{path}:{line}: {message}" for line, message in errors)
                return {"decision": "block", "reason": f"申し送り CSV を修正してください。\n{details}"}
    if event == "Stop" and not state["checked"] and not payload.get("stop_hook_active"):
        if state["ready"]:
            return review(state_path, state, path)
    return {}


def update(argv):
    state_path = Path(argv[0])
    state = read_state(state_path)
    if not state:
        return
    if argv[1:] == ["ready"]:
        state["ready"] = True
    elif len(argv) == 3 and argv[1] == "track":
        path = csv_path(state["root"], argv[2])
        state["name"] = str(path.relative_to(state["root"]))
        state["initial"] = state["last"] = stamp(path)
    else:
        raise ValueError("ready または track <CSV のパス> を指定してください。")
    save_state(state_path, state)


def main():
    try:
        if len(sys.argv) > 1:
            update(sys.argv[1:])
        else:
            data = os.environ.get("CLAUDE_PLUGIN_DATA")
            print(json.dumps(handle(json.load(sys.stdin), Path(data)) if data else {}, ensure_ascii=False))
    except (OSError, KeyError, ValueError, subprocess.TimeoutExpired) as error:
        print(f"extreme の申し送りを確認できませんでした。{error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
