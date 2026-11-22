#!/usr/bin/env python3
"""
Shared Native Swarm Telemetry & Worker Trajectory Parser for Antigravity Local ACP Cockpit.
Reads `~/.gemini/antigravity-cli/brain/<sid>/.system_generated/swarm/`
(`swarm.json`, `members.json`, `plan.json`, `board.jsonl`) + each worker's `transcript.jsonl`
(64KB tail for live overview, 256KB tail for on-demand trajectory), providing:
- Clean `dutyTitle` (priority: `plan.tasks[name]`, fallback strips `"你是 @xxx..."` boilerplate)
- Full readable model names (`Gemini 4 Carbon · High`, `Gemini 4 Neon · Ultra`, `Claude Opus 5.5 · High`)
- Exact `stepCount` (`step_index + 1`), `latestThinking`, `turnEnded`, `recentSteps` (last 8 steps)
- `get_worker_trajectory(session_id, worker_name, limit=30)` for `/api/swarm/worker`
"""
import json
import os
import re
import sqlite3
import time
from datetime import datetime
from pathlib import Path

AGY_DATA_DIR = Path(os.environ.get("ACP_AGY_DATA_DIR") or os.environ.get("AGY_DATA_DIR") or str(Path.home() / ".gemini" / "antigravity-cli"))
BRAIN_DIR = AGY_DATA_DIR / "brain"
SUMMARIES_DB = AGY_DATA_DIR / "conversation_summaries.db"
HISTORY_FILE = Path(os.environ.get("ACP_STATE_DIR") or str(Path(__file__).resolve().parent / "state")) / "sessions_history.json"

_DUTY_BRACKET_RE = re.compile(r"【(?:职责|任务)[：:]\s*([^】\n]+)】")
_DONE_POST_RE = re.compile(r"^(?:\s*@[A-Za-z0-9_-]+)+\s*\[done\]|^\s*\[done\]", re.I)
_NUMBERED_BOLD_TASK_RE = re.compile(r"(?:^|\n)\s*1[\.、]\s*\*\*([^*\n]{4,96})\*\*")
_QUOTED_ACTION_RE = re.compile(r"(?:做[^「\n]{0,10})?「([^」\n]{4,56})」([^（(\n，,。]{0,20})")
_HAS_CJK_RE = re.compile(r"[\u4e00-\u9fff]")
_THINKING_BOLD_HEADING_RE = re.compile(r"(?:^|\n)\s*(?:#{1,4}\s*)?\*\*([^*\n]{3,96})\*\*\s*(?=\n|$)")
_THINKING_INLINE_BOLD_RE = re.compile(r"(?:^|\n)\s*(?:[-*]\s*)?\*\*([^*\n]{4,88})\*\*")

_DEFAULT_SID_CACHE = {"ts": 0.0, "sid": ""}
_BOARD_CACHE = {"sig": None, "items": [], "head": 0, "briefs": {}, "post_counts": {}, "last_posts": {}}
_TRANSCRIPT_PARSE_CACHE = {}
_KILLED_FAST_CACHE = {}

_EFFORT_DISPLAY_MAP = {
    "xhigh": "Ultra",
    "ultra": "Ultra",
    "high": "High",
    "medium": "Medium",
    "med": "Medium",
    "low": "Low",
    "minimal": "Minimal",
    "thinking": "Thinking",
}

_MODEL_TOKEN_MAP = {
    "gemini": "Gemini",
    "claude": "Claude",
    "gpt": "GPT",
    "carbon": "Carbon",
    "neon": "Neon",
    "opus": "Opus",
    "sonnet": "Sonnet",
    "haiku": "Haiku",
    "flash": "Flash",
    "pro": "Pro",
    "lite": "Lite",
    "worker": "Worker",
    "o1": "o1",
    "o3": "o3",
    "o4": "o4",
}

_EN_ACTION_MAP = (
    ("verify ", "校验 "),
    ("check ", "检查 "),
    ("inspect ", "排查 "),
    ("read ", "读取 "),
    ("test ", "实测 "),
    ("benchmark ", "压测 "),
    ("list ", "列举 "),
    ("search ", "搜索 "),
    ("run ", "运行 "),
    ("start ", "启动 "),
    ("restart ", "重启 "),
    ("build ", "构建 "),
    ("update ", "更新 "),
)

_RAW_TOOL_NAMES = {
    "run_command",
    "read_file",
    "edit_file",
    "write_file",
    "read_board",
    "post_message",
    "swarm_wait",
    "swarm",
    "search_web",
    "schedule",
    "manage_task",
    "grep_search",
    "find_by_name",
    "code_search",
    "list_dir",
}


def _pretty_model(raw_model: str) -> str:
    """Format raw model slug into full display name + tier, e.g. `Gemini 4 Carbon · High`."""
    m = (raw_model or "").strip()
    if not m:
        return "Default"
    if "·" in m:
        return m

    parts = [p for p in re.split(r"[-_\s]+", m) if p]
    if not parts:
        return "Default"

    # Strip internal `-agy` suffix if present (e.g. `gemini-flash-worker-agy`)
    if len(parts) > 1 and parts[-1].lower() == "agy":
        parts = parts[:-1]

    effort = ""
    if len(parts) > 1 and parts[-1].lower() in _EFFORT_DISPLAY_MAP:
        effort = _EFFORT_DISPLAY_MAP[parts[-1].lower()]
        parts = parts[:-1]

    # Merge split version digits like `claude-opus-5-5` -> `5.5` or `claude-4-5-sonnet` -> `4.5`
    merged = []
    i = 0
    while i < len(parts):
        cur = parts[i]
        nxt = parts[i + 1] if (i + 1) < len(parts) else ""
        prev_low = merged[-1].lower() if merged else ""
        if (
            cur.isdigit()
            and nxt.isdigit()
            and len(cur) == 1
            and len(nxt) <= 2
            and prev_low in ("opus", "sonnet", "haiku", "claude", "gemini", "gpt")
        ):
            merged.append(f"{cur}.{nxt}")
            i += 2
            continue
        merged.append(cur)
        i += 1

    pretty_parts = []
    for tok in merged:
        low = tok.lower()
        if low in _MODEL_TOKEN_MAP:
            pretty_parts.append(_MODEL_TOKEN_MAP[low])
        elif re.match(r"^\d+(?:\.\d+)?[a-z]?$", low):
            pretty_parts.append(tok)
        else:
            pretty_parts.append(tok.capitalize())

    # Join `GPT` + numeric with hyphen (`GPT-5`), others with space (`Gemini 4 Carbon`)
    base = " ".join(pretty_parts)
    base = re.sub(r"\bGPT\s+(\d)", r"GPT-\1", base)
    return f"{base} · {effort}" if effort else base


def _unquote_arg(val) -> str:
    if val is None:
        return ""
    if not isinstance(val, str):
        if isinstance(val, (list, dict)):
            try:
                return json.dumps(val, ensure_ascii=False)
            except Exception:
                return str(val)
        return str(val)
    s = val.strip()
    if len(s) >= 2 and s[0] == '"' and s[-1] == '"':
        try:
            parsed = json.loads(s)
            if isinstance(parsed, str):
                return parsed
            return json.dumps(parsed, ensure_ascii=False)
        except Exception:
            return s[1:-1]
    if s.startswith('"'):
        # Handle truncated JSON-quoted strings in compact `transcript.jsonl`
        body = re.sub(r"\n?<truncated\b[^>]*>[\s\S]*$", "", s[1:])
        return body.replace('\\"', '"').replace("\\n", "\n").replace("\\t", "\t").replace("\\\\", "\\")
    return s


def _short_display_path(raw_path: str) -> str:
    p_str = (raw_path or "").strip()
    if not p_str:
        return "文件"
    p = Path(p_str)
    parts = [x for x in p.parts if x not in ("/", "root")]
    if len(parts) >= 2:
        cand = f"{parts[-2]}/{parts[-1]}"
        if len(cand) <= 42:
            return cand
    return p.name or p_str[-36:]


def _localize_summary_phrase(phrase: str, max_len: int = 56) -> str:
    p = " ".join((phrase or "").split()).strip()
    if not p:
        return ""
    if _HAS_CJK_RE.search(p):
        return p[:max_len]
    low = p.lower()
    for prefix, zh_prefix in _EN_ACTION_MAP:
        if low.startswith(prefix):
            return (zh_prefix + p[len(prefix):].strip())[:max_len]
    return p[:max_len]


def _format_tool_call_rich(tc: dict, max_summary: int = 72) -> tuple[str, str]:
    """Return `(summary, detail)` for a transcript `tool_calls` item with readable command/path."""
    if not isinstance(tc, dict):
        return "", ""
    tname = str(tc.get("name") or "").strip()
    args = tc.get("args") if isinstance(tc.get("args"), dict) else {}

    if tname == "run_command":
        tsum = _localize_summary_phrase(_unquote_arg(args.get("toolSummary")), max_len=56)
        raw_cmd = _unquote_arg(args.get("CommandLine")).strip()
        cmd_lines = [ln.strip() for ln in raw_cmd.splitlines() if ln.strip()]
        first_cmd = cmd_lines[0] if cmd_lines else ""
        detail = first_cmd[:160]
        if tsum and first_cmd:
            short_cmd = first_cmd[:38] + ("…" if len(first_cmd) > 38 else "")
            summary = f"终端：{tsum}"
            if len(summary) + len(short_cmd) + 3 <= max_summary + 16:
                detail = first_cmd[:160]
            return summary[:max_summary], detail
        if tsum:
            return f"终端：{tsum}"[:max_summary], detail
        return (f"执行命令：{first_cmd[:48]}" if first_cmd else "执行终端命令")[:max_summary], detail

    if tname in ("read_file", "edit_file", "write_file"):
        raw_p = _unquote_arg(args.get("Path") or args.get("TargetFile") or args.get("AbsolutePath"))
        disp_p = _short_display_path(raw_p)
        s_line = _unquote_arg(args.get("StartLine"))
        e_line = _unquote_arg(args.get("EndLine"))
        rng = f" (L{s_line}-{e_line})" if s_line and e_line else (f" (L{s_line}+)" if s_line else "")
        verb = {"read_file": "读取文件", "edit_file": "修改文件", "write_file": "写入文件"}[tname]
        return f"{verb}：{disp_p}{rng}"[:max_summary], (f"{raw_p}{rng}" if raw_p else "")[:160]

    if tname in ("grep_search", "code_search", "find_by_name"):
        q = _unquote_arg(args.get("Query") or args.get("Pattern"))
        sp = _short_display_path(_unquote_arg(args.get("SearchPath") or args.get("SearchDirectory")))
        label = f"搜索代码：{q[:36]}" if q else f"搜索目录：{sp}"
        detail = f"{q} in {sp}" if q and sp != "文件" else q
        return label[:max_summary], detail[:160]

    if tname == "read_board":
        seqs = _unquote_arg(args.get("seqs"))
        since = _unquote_arg(args.get("since"))
        if seqs:
            return f"查阅看板消息 {seqs}"[:max_summary], f"seqs={seqs}"
        if since:
            return f"查阅看板消息 (since #{since})"[:max_summary], f"since={since}"
        return "查阅蜂群看板消息", ""

    if tname == "post_message":
        txt = _unquote_arg(args.get("text")).strip()
        first_ln = " ".join(txt.splitlines()[:1]).strip()
        if "[done]" in txt:
            target_m = re.match(r"^(@[A-Za-z0-9_-]+(?:\s+@[A-Za-z0-9_-]+)*)", first_ln)
            who = f" → {target_m.group(1)}" if target_m else ""
            return f"提交完成汇报 [done]{who}"[:max_summary], first_ln[:160]
        return (f"看板发言：{first_ln[:42]}" if first_ln else "在看板发布协作消息")[:max_summary], first_ln[:160]

    if tname == "swarm_wait":
        since = _unquote_arg(args.get("since"))
        detail = f"since #{since}" if since else ""
        return "待命休眠（等待看板唤醒）", detail

    if tname == "swarm":
        act = _unquote_arg(args.get("action")).lower()
        target = _unquote_arg(args.get("name"))
        mod = _unquote_arg(args.get("model"))
        if act == "add":
            brief = _unquote_arg(args.get("brief"))
            duty = _extract_duty_from_brief(brief, worker_name=target)
            duty_part = f"（{duty[:22]}）" if duty else ""
            return (f"派工唤醒 @{target}{duty_part}" if target else "唤醒新工蜂")[:max_summary], _pretty_model(mod) if mod else ""
        if act == "kill":
            return (f"回收工蜂 @{target}" if target else "回收工蜂")[:max_summary], ""
        if act == "status":
            return "检查蜂群成员状态", ""
        if act == "title":
            t_val = _unquote_arg(args.get("title"))
            return (f"设置蜂群标题：{t_val[:28]}" if t_val else "设置蜂群标题")[:max_summary], t_val[:120]
        return f"蜂群调度 ({act or 'status'})", target

    if tname == "search_web":
        q = _unquote_arg(args.get("query"))
        return (f"联网检索：{q[:38]}" if q else "联网搜索资料")[:max_summary], q[:160]

    if tname == "schedule":
        dur = _unquote_arg(args.get("DurationSeconds") or args.get("CronExpression"))
        return "设定定时唤醒巡检", (f"{dur}s" if dur.isdigit() else dur)[:80]

    if tname == "manage_task":
        act = _unquote_arg(args.get("Action"))
        return (f"管理后台任务 ({act})" if act else "管理后台任务"), act

    return (f"调用工具：{tname}" if tname else ""), ""


def _format_tool_call_summary(tc: dict) -> str:
    summary, _ = _format_tool_call_rich(tc, max_summary=64)
    return summary


format_tool_call_summary = _format_tool_call_summary


def _clean_markdown_inline(s: str) -> str:
    out = re.sub(r"`([^`]+)`", r"\1", s or "")
    out = re.sub(r"\*\*([^*]+)\*\*", r"\1", out)
    out = re.sub(r"\s+", " ", out).strip()
    return out


def _strip_role_opening(line: str) -> str:
    """Strip `@worker` and opening role boilerplate like `你是 @xxx（模型固定 Carbon）。`."""
    s = (line or "").strip()
    s = re.sub(r"^@[A-Za-z0-9_-]+\s*", "", s)
    # Repeatedly strip `你是 xxx（...）。` / `You are xxx (...).`
    s = re.sub(
        r"^(?:你是|你作为)\s*[@`'\"“”]?[A-Za-z0-9_-]+[`'\"“”]?\s*(?:[（(][^）)\n]{0,60}[）)])?\s*[。，,！!；;：:\s]*",
        "",
        s,
    )
    s = re.sub(
        r"^You\s+are\s+(?:this\s+swarm's\s+)?[@`'\"]?[A-Za-z0-9_ -]{1,36}[`'\"]?(?:\s*\([^)\n]{0,60}\))?[.,:;!\s]*",
        "",
        s,
        flags=re.I,
    )
    s = re.sub(r"^You\s+own\s+", "", s, flags=re.I)
    return s.strip()


def _trim_prohibition_tails(s: str) -> str:
    out = _clean_markdown_inline(s)
    # Remove parenthetical redline/prohibition clauses like `（严禁...）` / `（红线：...）`
    out = re.sub(r"[（(]\s*(?:严禁|禁止|切勿|红线|注意)[^）)]*[）)]?", "", out)
    # Remove trailing completion instructions like `，完成后发帖...`
    out = re.sub(r"[，,。；;]\s*(?:完成后|压测完|最后|请先)[^。]*$", "", out)
    return out.strip(" ：:-—*，,。；;")


def _extract_duty_from_brief(brief_text: str, worker_name: str = "") -> str:
    low = (worker_name or "").lower()
    if low == "coordinator":
        return "蜂群总指挥 · 任务拆解与调度"
    if low.startswith("monitor"):
        return "蜂群防卡死巡检哨兵"

    txt = (brief_text or "").strip()
    if txt:
        m = _DUTY_BRACKET_RE.search(txt)
        if m and m.group(1).strip():
            return _trim_prohibition_tails(m.group(1).strip())[:56]

        # Check if there is a clean `1. **Task Heading**` and whether line 1 is context/boilerplate
        m_num = _NUMBERED_BOLD_TASK_RE.search(txt)
        numbered_heading = _trim_prohibition_tails(m_num.group(1)) if m_num else ""

        candidates = []
        for raw_ln in txt.splitlines():
            ln = raw_ln.strip()
            if not ln or ln.startswith(">") or ln.startswith("```") or ln.startswith("---"):
                continue
            cleaned = _strip_role_opening(ln)
            if not cleaned:
                continue
            if cleaned.lower() in ("resume", "continue", "ping"):
                continue
            # Skip pure board-reading preamble lines
            if re.match(r"^请先\s*`?read_board`?", cleaned):
                continue
            # If line starts with context like `当前 xxx 正在...，因此你严禁...，只做...`, extract the positive clause
            m_only_do = re.search(r"(?:只做|严格只负责|只负责|负责|请对|执行)([^。；;\n]+)", cleaned)
            if cleaned.startswith(("当前", "用户追问")) and not m_only_do:
                continue
            if m_only_do and cleaned.startswith("当前"):
                cleaned = m_only_do.group(0)
            mq = _QUOTED_ACTION_RE.search(cleaned)
            if mq and cleaned.startswith("请对"):
                cleaned = f"{mq.group(1)}{mq.group(2)}".strip()
            cleaned = _trim_prohibition_tails(cleaned)
            if cleaned and not cleaned.startswith(("你是", "You are")):
                candidates.append(cleaned)
                break

        if numbered_heading and (
            not candidates
            or candidates[0].startswith(("严格只负责修改两个后端文件", "严格只负责修改前端静态文件"))
            or len(candidates[0]) < 8
        ):
            return numbered_heading[:56]
        if candidates:
            return candidates[0][:56]
        if numbered_heading:
            return numbered_heading[:56]

    if "verifier" in low:
        return "独立真机验收与仓库同步官"
    if "ui" in low or "frontend" in low:
        return "前端交互与视觉打磨工蜂"
    if "backend" in low:
        return "后端遥测与状态机升级工蜂"
    if "search" in low:
        return "全文检索引擎与索引工蜂"
    if "chrome" in low or "xray" in low or "probe" in low or "scout" in low:
        return "底层取证与架构调研工蜂"
    return ""


def _extract_thinking_summary(thinking: str, max_len: int = 110) -> str:
    """Extract latest Markdown `**Bold Heading**` or cleaned final paragraph summary from `thinking`."""
    if not thinking or not isinstance(thinking, str):
        return ""
    raw = thinking.strip()
    if not raw:
        return ""

    # 1. Prefer standalone Markdown bold heading lines (`**Heading**`), taking the last one
    headings = _THINKING_BOLD_HEADING_RE.findall(raw)
    if headings:
        h = _clean_markdown_inline(headings[-1]).strip(" :：-—")
        if len(h) >= 3:
            return (h[: max_len - 1].rstrip() + "…") if len(h) > max_len else h

    # 2. Check inline lead-in bold in the last 2 paragraphs
    paras = [p.strip() for p in re.split(r"\n\s*\n", raw) if p.strip()]
    tail_block = "\n".join(paras[-2:]) if paras else raw
    inline_bolds = _THINKING_INLINE_BOLD_RE.findall(tail_block)
    if inline_bolds:
        ib = _clean_markdown_inline(inline_bolds[-1]).strip(" :：-—")
        if len(ib) >= 4:
            return (ib[: max_len - 1].rstrip() + "…") if len(ib) > max_len else ib

    # 3. Fallback: last meaningful paragraph / line summary
    for p in reversed(paras):
        lines = [
            ln.strip().lstrip("-*#>0123456789. ")
            for ln in p.splitlines()
            if ln.strip() and not ln.strip().startswith("```")
        ]
        if not lines:
            continue
        cand = _clean_markdown_inline(" ".join(lines))
        if len(cand) >= 4:
            return (cand[: max_len - 1].rstrip() + "…") if len(cand) > max_len else cand
    return ""


def _format_iso_hms(iso_str: str) -> str:
    if not iso_str:
        return ""
    try:
        dt = datetime.fromisoformat(iso_str.replace("Z", "+00:00")).astimezone()
        return dt.strftime("%H:%M:%S")
    except Exception:
        return iso_str[11:19] if len(iso_str) >= 19 else ""


def _compute_turn_ended(objs: list[dict]) -> bool:
    """
    Port of official Antigravity `swarm_board/main.mjs:turnEnded`:
    Returns True if the member's newest run has stopped:
    - Final `PLANNER_RESPONSE` with 0 `tool_calls` and 0 trailing `GENERIC` results, OR
    - `PLANNER_RESPONSE` batch containing `swarm_wait` whose corresponding `GENERIC` result is `DONE`
      with no newer non-GENERIC steps (`SYSTEM_MESSAGE`, `USER_INPUT`, etc.) after it.
    """
    results = []
    for obj in reversed(objs):
        tp = obj.get("type")
        if tp == "GENERIC":
            results.insert(0, obj)
            continue
        if tp != "PLANNER_RESPONSE":
            return False
        calls = [c for c in (obj.get("tool_calls") or []) if isinstance(c, dict)]
        if not calls:
            return len(results) == 0
        wait_idx = next((idx for idx, c in enumerate(calls) if c.get("name") == "swarm_wait"), -1)
        return (
            wait_idx >= 0
            and len(results) >= len(calls)
            and str(results[wait_idx].get("status") or "").upper() == "DONE"
        )
    return False


def _parse_transcript_window(
    tpath: Path,
    st_size: int,
    read_bytes: int = 65536,
    step_limit: int = 8,
    max_thinking_chars: int = 520,
) -> dict:
    read_len = min(st_size, read_bytes)
    with tpath.open("rb") as f:
        if st_size > read_len:
            f.seek(st_size - read_len)
        chunk = f.read().decode("utf-8", errors="replace")

    lines = chunk.splitlines()
    if st_size > read_len and lines:
        lines = lines[1:]

    objs = []
    for raw_ln in lines:
        s = raw_ln.strip()
        if not s:
            continue
        try:
            obj = json.loads(s)
            if isinstance(obj, dict):
                objs.append(obj)
        except Exception:
            continue

    if not objs:
        return {
            "stepCount": 0,
            "turnEnded": False,
            "lastTool": "",
            "lastToolSummary": "",
            "latestThinking": "",
            "recentSteps": [],
        }

    # O(1) exact total step count from latest `step_index`
    step_count = len(objs)
    for idx in range(len(objs) - 1, -1, -1):
        si = objs[idx].get("step_index")
        if isinstance(si, int) and si >= 0:
            step_count = max(step_count, si + 1 + (len(objs) - 1 - idx))
            break

    turn_ended = _compute_turn_ended(objs)

    #Locate last PLANNER_RESPONSE index to know whether incomplete tool batches are still running
    last_planner_pos = -1
    for idx in range(len(objs) - 1, -1, -1):
        if objs[idx].get("type") == "PLANNER_RESPONSE":
            last_planner_pos = idx
            break

    planner_steps = []
    n_objs = len(objs)
    i = 0
    while i < n_objs:
        obj = objs[i]
        if obj.get("type") != "PLANNER_RESPONSE":
            i += 1
            continue
        is_newest_planner = (i == last_planner_pos)
        gen_results = []
        j = i + 1
        while j < n_objs and objs[j].get("type") == "GENERIC":
            gen_results.append(objs[j])
            j += 1

        raw_tcs = [tc for tc in (obj.get("tool_calls") or []) if isinstance(tc, dict) and tc.get("name")]
        step_tools = []
        for k, tc in enumerate(raw_tcs):
            tname = str(tc.get("name") or "")
            summary, detail = _format_tool_call_rich(tc, max_summary=84)
            if k < len(gen_results):
                g_status = str(gen_results[k].get("status") or "DONE").upper()
                if "ERR" in g_status or "FAIL" in g_status:
                    st_norm = "error"
                elif g_status == "RUNNING" and is_newest_planner and not turn_ended:
                    st_norm = "running"
                else:
                    st_norm = "completed"
            else:
                st_norm = "running" if (is_newest_planner and not turn_ended) else "completed"

            tool_entry = {
                "name": tname,
                "summary": summary or tname,
                "status": st_norm,
            }
            if detail:
                tool_entry["detail"] = detail
            step_tools.append(tool_entry)

        raw_thinking = str(obj.get("thinking") or "").strip()
        th_summary = _extract_thinking_summary(raw_thinking)
        trimmed_thinking = (
            raw_thinking[:max_thinking_chars].rstrip() + "…"
            if len(raw_thinking) > max_thinking_chars
            else raw_thinking
        )
        raw_reply = str(obj.get("content") or "").strip()

        if raw_thinking or step_tools or raw_reply:
            s_entry = {
                "stepIndex": int(obj.get("step_index") if isinstance(obj.get("step_index"), int) else i),
                "ts": _format_iso_hms(str(obj.get("created_at") or "")),
                "thinking": trimmed_thinking,
                "thinkingSummary": th_summary,
                "tools": step_tools,
            }
            if raw_reply and not step_tools:
                s_entry["reply"] = raw_reply[:360] + ("…" if len(raw_reply) > 360 else "")
            planner_steps.append(s_entry)

        i = j if j > i + 1 else i + 1

    # Extract current-turn `latestThinking` & `lastTool` (bounded by USER_INPUT or prior swarm_wait)
    latest_thinking = ""
    last_tool = ""
    last_summary = ""
    seen_newer_wake = False

    for idx in range(len(objs) - 1, -1, -1):
        st = objs[idx]
        tp = st.get("type")
        if tp == "USER_INPUT":
            break
        if tp == "SYSTEM_MESSAGE":
            seen_newer_wake = True
            continue
        if tp != "PLANNER_RESPONSE":
            continue
        calls = [tc for tc in (st.get("tool_calls") or []) if isinstance(tc, dict) and tc.get("name")]
        has_wait = any(tc.get("name") == "swarm_wait" for tc in calls)
        if has_wait and seen_newer_wake:
            # Crossed back into previous parked turn before the latest wakeup; stop current-turn scan
            break
        if not latest_thinking:
            th_s = _extract_thinking_summary(str(st.get("thinking") or ""))
            if th_s:
                latest_thinking = th_s
        if not last_tool and calls:
            non_wait = [tc for tc in calls if tc.get("name") != "swarm_wait"]
            chosen = non_wait[-1] if non_wait else calls[-1]
            last_tool = str(chosen.get("name") or "")
            last_summary = _format_tool_call_summary(chosen)
        if latest_thinking and last_tool:
            break

    # Fallback to last step overall if waiting/completed and current-turn scan had no non-wait tool
    if not latest_thinking and planner_steps:
        for ps in reversed(planner_steps):
            if ps.get("thinkingSummary"):
                latest_thinking = ps["thinkingSummary"]
                break
    if not last_tool and planner_steps:
        for ps in reversed(planner_steps):
            tlist = ps.get("tools") or []
            if tlist:
                non_w = [t for t in tlist if t.get("name") != "swarm_wait"]
                chosen_t = non_w[-1] if non_w else tlist[-1]
                last_tool = chosen_t.get("name") or ""
                last_summary = chosen_t.get("summary") or ""
                break

    return {
        "stepCount": step_count,
        "turnEnded": turn_ended,
        "lastTool": last_tool,
        "lastToolSummary": last_summary,
        "latestThinking": latest_thinking,
        "recentSteps": planner_steps[-step_limit:] if step_limit > 0 else [],
    }


def _inspect_worker_transcript(
    conv_id: str,
    now_ts: float,
    killed: bool = False,
    step_limit: int = 8,
    read_bytes: int = 65536,
    max_thinking_chars: int = 520,
    force_for_killed: bool = False,
) -> dict:
    """
    Inspect tail (default 64KB) of worker's `transcript.jsonl` and return rich telemetry dict:
    `{hasTranscript, secAgo, stepCount, turnEnded, lastTool, lastToolSummary, latestThinking, recentSteps}`.
    Uses `(mtime, size)` RAM caching for active workers and permanent O(1) caching for killed workers.
    """
    empty = {
        "hasTranscript": False,
        "secAgo": None,
        "stepCount": 0,
        "turnEnded": True if killed else False,
        "lastTool": "",
        "lastToolSummary": "已回收下线" if killed else "",
        "latestThinking": "",
        "recentSteps": [],
    }
    if not conv_id:
        return empty

    if killed and not force_for_killed:
        cached_k = _KILLED_FAST_CACHE.get(conv_id)
        if cached_k is not None:
            return dict(cached_k)
        tpath = BRAIN_DIR / conv_id / ".system_generated" / "logs" / "transcript.jsonl"
        step_cnt = 0
        try:
            st = tpath.stat()
            parsed_k = _parse_transcript_window(tpath, st.st_size, read_bytes=4096, step_limit=0, max_thinking_chars=0)
            step_cnt = parsed_k.get("stepCount", 0)
        except OSError:
            pass
        except Exception:
            pass
        res_k = {
            "hasTranscript": step_cnt > 0,
            "secAgo": None,
            "stepCount": step_cnt,
            "turnEnded": True,
            "lastTool": "",
            "lastToolSummary": "已回收下线",
            "latestThinking": "",
            "recentSteps": [],
        }
        _KILLED_FAST_CACHE[conv_id] = res_k
        return dict(res_k)

    tpath = BRAIN_DIR / conv_id / ".system_generated" / "logs" / "transcript.jsonl"
    try:
        st = tpath.stat()
    except OSError:
        return empty

    sec_ago = max(0, int(round(now_ts - st.st_mtime)))
    cache_key = (conv_id, step_limit, read_bytes, max_thinking_chars)
    sig = (st.st_mtime, st.st_size)
    cached = _TRANSCRIPT_PARSE_CACHE.get(cache_key)
    if cached and cached[0] == sig:
        out = dict(cached[1])
        out["secAgo"] = sec_ago
        out["hasTranscript"] = True
        return out

    try:
        parsed = _parse_transcript_window(
            tpath,
            st.st_size,
            read_bytes=read_bytes,
            step_limit=step_limit,
            max_thinking_chars=max_thinking_chars,
        )
    except Exception:
        parsed = {
            "stepCount": 0,
            "turnEnded": False,
            "lastTool": "",
            "lastToolSummary": "",
            "latestThinking": "",
            "recentSteps": [],
        }

    _TRANSCRIPT_PARSE_CACHE[cache_key] = (sig, parsed)
    out = dict(parsed)
    out["secAgo"] = sec_ago
    out["hasTranscript"] = True
    return out


def _read_board_tail_and_briefs(board_path: Path, max_items: int = 45):
    try:
        bst = board_path.stat()
    except OSError:
        return [], 0, {}, {}, {}
    sig = (str(board_path), bst.st_mtime, bst.st_size, max_items)
    if _BOARD_CACHE["sig"] == sig:
        return (
            _BOARD_CACHE["items"],
            _BOARD_CACHE["head"],
            _BOARD_CACHE["briefs"],
            _BOARD_CACHE["post_counts"],
            _BOARD_CACHE["last_posts"],
        )

    items = []
    head_seq = 0
    brief_by_worker = {}
    post_counts = {}
    last_posts = {}
    try:
        size = bst.st_size
        read_len = min(size, 262144)
        with board_path.open("rb") as f:
            if size > read_len:
                f.seek(size - read_len)
            chunk = f.read().decode("utf-8", errors="replace")
        lines = chunk.splitlines()
        if size > read_len and lines:
            lines = lines[1:]
        for ln in lines:
            ln = ln.strip()
            if not ln:
                continue
            try:
                msg = json.loads(ln)
            except Exception:
                continue
            seq = int(msg.get("seq") or 0)
            if seq > head_seq:
                head_seq = seq
            txt = str(msg.get("text") or "")
            kind = str(msg.get("kind") or "post")
            ag = str(msg.get("agent") or "")
            if kind == "brief" or (ag == "coordinator" and txt.startswith("@")):
                m_target = re.match(r"^@([A-Za-z0-9_-]+)\s+([\s\S]*)", txt)
                if m_target:
                    w_key = m_target.group(1)
                    if kind == "brief" or w_key not in brief_by_worker:
                        brief_by_worker[w_key] = txt
            rec_item = {
                "seq": seq,
                "agent": ag,
                "time": str(msg.get("time") or ""),
                "kind": kind,
                "text": txt if len(txt) <= 2400 else (txt[:2400] + "\n… [已截断长消息]"),
            }
            if ag and kind != "brief":
                post_counts[ag] = post_counts.get(ag, 0) + 1
                last_posts[ag] = rec_item
            elif ag and ag not in last_posts:
                last_posts[ag] = rec_item
            items.append(rec_item)
    except Exception:
        pass
    sliced = items[-max_items:]
    _BOARD_CACHE["sig"] = sig
    _BOARD_CACHE["items"] = sliced
    _BOARD_CACHE["head"] = head_seq
    _BOARD_CACHE["briefs"] = brief_by_worker
    _BOARD_CACHE["post_counts"] = post_counts
    _BOARD_CACHE["last_posts"] = last_posts
    return sliced, head_seq, brief_by_worker, post_counts, last_posts


def _load_plan_data(sdir: Path):
    ppath = sdir / "plan.json"
    if not ppath.is_file():
        return None
    try:
        raw_plan = json.loads(ppath.read_text("utf-8"))
        if not isinstance(raw_plan, dict):
            return None
        goal = raw_plan.get("goal") if isinstance(raw_plan.get("goal"), dict) else {}
        threads = raw_plan.get("threads") if isinstance(raw_plan.get("threads"), list) else []
        tasks = raw_plan.get("tasks") if isinstance(raw_plan.get("tasks"), dict) else {}
        return {
            "goal": {
                "title": str(goal.get("title") or "").strip(),
                "line": str(goal.get("line") or "").strip(),
            },
            "tasks": {str(k): str(v).strip() for k, v in tasks.items() if str(v).strip()},
            "threads": [
                {
                    "id": str(th.get("id") or ""),
                    "title": str(th.get("title") or ""),
                    "goal": str(th.get("goal") or ""),
                    "tasks": [str(x) for x in (th.get("tasks") or []) if x],
                }
                for th in threads[:8]
                if isinstance(th, dict)
            ],
        }
    except Exception:
        return None


def resolve_default_swarm_session_id() -> str:
    """Resolve current root session ID from `conversation_summaries.db` or `sessions_history.json` when omitted."""
    now = time.monotonic()
    if _DEFAULT_SID_CACHE["sid"] and (now - _DEFAULT_SID_CACHE["ts"]) < 3.0:
        return _DEFAULT_SID_CACHE["sid"]

    resolved = ""
    if SUMMARIES_DB.is_file():
        try:
            conn = sqlite3.connect(f"file:{SUMMARIES_DB}?mode=ro", uri=True, timeout=1.0)
            try:
                rows = conn.execute(
                    """
                    SELECT conversation_id FROM conversation_summaries
                    WHERE nesting_depth = 0 AND killed = 0
                    ORDER BY last_modified_time DESC LIMIT 5
                    """
                ).fetchall()
                for (cid,) in rows:
                    if cid and (BRAIN_DIR / cid / ".system_generated" / "swarm" / "members.json").is_file():
                        resolved = cid
                        break
                if not resolved and rows and rows[0][0]:
                    resolved = rows[0][0]
            finally:
                conn.close()
        except Exception:
            pass

    if not resolved and HISTORY_FILE.is_file():
        try:
            hist = json.loads(HISTORY_FILE.read_text("utf-8"))
            if isinstance(hist, dict) and hist:
                keys = list(reversed(list(hist.keys())))
                for sid in keys:
                    if (BRAIN_DIR / sid / ".system_generated" / "swarm" / "members.json").is_file():
                        resolved = sid
                        break
                if not resolved:
                    resolved = keys[0]
        except Exception:
            pass

    if resolved:
        _DEFAULT_SID_CACHE["sid"] = resolved
        _DEFAULT_SID_CACHE["ts"] = now
    return resolved


def swarm_dir_signature(sid: str):
    """Fast mtime tuple for change detection without parsing JSON."""
    if not sid:
        return None
    sdir = BRAIN_DIR / sid / ".system_generated" / "swarm"
    mpath = sdir / "members.json"
    if not mpath.is_file():
        return (sid, False, 0.0, 0.0, 0.0)
    try:
        m_mt = mpath.stat().st_mtime
    except OSError:
        m_mt = 0.0
    bpath = sdir / "board.jsonl"
    try:
        b_mt = bpath.stat().st_mtime if bpath.exists() else 0.0
    except OSError:
        b_mt = 0.0
    ppath = sdir / "plan.json"
    try:
        p_mt = ppath.stat().st_mtime if ppath.exists() else 0.0
    except OSError:
        p_mt = 0.0
    return (sid, True, m_mt, b_mt, p_mt)


def _resolve_member_state(killed: bool, wake_mode: str, tr: dict) -> str:
    if killed:
        return "killed"
    if tr.get("hasTranscript"):
        if tr.get("turnEnded"):
            return "waiting"
        sec_ago = tr.get("secAgo")
        if wake_mode in ("mentions", "anything") and sec_ago is not None and sec_ago > 120:
            return "waiting"
        return "working"
    if wake_mode == "working":
        return "working"
    return "waiting"


def _batch_prefetch_killed_steps(conv_ids: list[str]) -> None:
    missing = [cid for cid in conv_ids if cid and cid not in _KILLED_FAST_CACHE]
    if not missing:
        return
    db_counts = {}
    if SUMMARIES_DB.is_file():
        try:
            conn = sqlite3.connect(f"file:{SUMMARIES_DB}?mode=ro", uri=True, timeout=0.8)
            try:
                qmarks = ",".join("?" for _ in missing)
                rows = conn.execute(
                    f"SELECT conversation_id, step_count FROM conversation_summaries WHERE conversation_id IN ({qmarks})",
                    missing,
                ).fetchall()
                for cid, sc in rows:
                    if cid:
                        db_counts[str(cid)] = int(sc or 0)
            finally:
                conn.close()
        except Exception:
            pass
    for cid in missing:
        sc = db_counts.get(cid, 0)
        _KILLED_FAST_CACHE[cid] = {
            "hasTranscript": sc > 0,
            "secAgo": None,
            "stepCount": sc,
            "turnEnded": True,
            "lastTool": "",
            "lastToolSummary": "已回收下线",
            "latestThinking": "",
            "recentSteps": [],
        }


def _is_done_post(post: dict | None) -> bool:
    if not post:
        return False
    return bool(_DONE_POST_RE.search(str(post.get("text") or "")))


def _resolve_duty_title(name: str, plan_tasks: dict, brief_by_worker: dict) -> str:
    if plan_tasks and name in plan_tasks and plan_tasks[name].strip():
        return plan_tasks[name].strip()[:72]
    return _extract_duty_from_brief(brief_by_worker.get(name, ""), worker_name=name)


def build_swarm_telemetry(sid: str, acp_alive: bool = True, ws_clients: int = 1) -> dict:
    now_ts = time.time()
    eff_sid = (sid or "").strip() or resolve_default_swarm_session_id()
    base = {
        "type": "swarm_state",
        "ok": True,
        "sessionId": eff_sid,
        "hasSwarm": False,
        "acpAlive": bool(acp_alive),
        "wsClients": int(ws_clients),
        "updatedAt": time.strftime("%H:%M:%S"),
        "updatedTs": round(now_ts, 2),
    }
    if not eff_sid:
        return base

    sdir = BRAIN_DIR / eff_sid / ".system_generated" / "swarm"
    mpath = sdir / "members.json"
    if not mpath.is_file():
        return base

    try:
        mdata = json.loads(mpath.read_text("utf-8"))
    except Exception:
        return base

    smeta = {}
    spath = sdir / "swarm.json"
    if spath.is_file():
        try:
            smeta = json.loads(spath.read_text("utf-8"))
        except Exception:
            pass

    plan_data = _load_plan_data(sdir)
    plan_tasks = (plan_data or {}).get("tasks") or {}

    board_tail, head_seq, brief_by_worker, post_counts, last_post_by_agent = _read_board_tail_and_briefs(
        sdir / "board.jsonl",
        max_items=45,
    )

    members_raw = mdata.get("members") or {}
    killed_cids = [
        str(info.get("conversation_id") or "")
        for info in members_raw.values()
        if isinstance(info, dict) and (bool(info.get("killed")) or str(info.get("phase") or "").upper() == "KILLED")
    ]
    if killed_cids:
        _batch_prefetch_killed_steps(killed_cids)
    workers = []
    coordinator_info = None

    for name, info in members_raw.items():
        if not isinstance(info, dict):
            continue
        conv_id = str(info.get("conversation_id") or "")
        role = str(info.get("role") or "worker")
        killed = bool(info.get("killed")) or str(info.get("phase") or "").upper() == "KILLED"
        wake_mode = str(info.get("wake_mode") or "")
        raw_model = str(info.get("applied_model") or info.get("model") or info.get("desired_model") or "")
        workspace_mode = str(info.get("workspace_mode") or "inherit")

        tr = _inspect_worker_transcript(
            conv_id,
            now_ts,
            killed=killed,
            step_limit=8,
            read_bytes=65536,
            max_thinking_chars=480,
        )
        sec_ago = tr["secAgo"]
        last_tool = tr["lastTool"]
        last_tool_summary = tr["lastToolSummary"]
        latest_thinking = tr["latestThinking"]
        step_count = tr["stepCount"]
        turn_ended = tr["turnEnded"]
        recent_steps = tr["recentSteps"]

        state = _resolve_member_state(killed, wake_mode, tr)

        lpost = last_post_by_agent.get(name)
        done_posted = _is_done_post(lpost)
        duty_title = _resolve_duty_title(name, plan_tasks, brief_by_worker)

        if not killed:
            if state == "waiting":
                if done_posted:
                    last_tool_summary = f"已完成交卷 (#{lpost['seq']})"
                elif not last_tool_summary or last_tool == "swarm_wait":
                    last_tool_summary = "待命休眠（等待唤醒）"
            elif not last_tool_summary:
                if latest_thinking:
                    last_tool_summary = f"思考中：{latest_thinking[:56]}"
                else:
                    last_tool_summary = "正在深度思考与规划…"

        stalled_warn = bool(state == "working" and sec_ago is not None and sec_ago > 90)

        entry = {
            "name": name,
            "role": role,
            "dutyTitle": duty_title,
            "conversationId": conv_id,
            "state": state,
            "wakeMode": wake_mode,
            "workspaceMode": workspace_mode,
            "model": _pretty_model(raw_model),
            "rawModel": raw_model,
            "stepCount": step_count,
            "turnEnded": turn_ended,
            "latestThinking": latest_thinking,
            "recentSteps": recent_steps,
            "lastReadSeq": int(info.get("last_read_seq") or 0),
            "lastActiveSecAgo": sec_ago,
            "lastTool": last_tool,
            "lastToolSummary": last_tool_summary,
            "stalledWarn": stalled_warn,
            "lastPostSeq": lpost["seq"] if lpost else 0,
            "postCount": int(post_counts.get(name, 0)),
            "donePosted": done_posted,
        }
        if role == "coordinator":
            coordinator_info = entry
        else:
            workers.append(entry)

    state_rank = {"working": 0, "waiting": 1, "killed": 2}
    workers.sort(
        key=lambda w: (
            state_rank.get(w["state"], 3),
            w["lastActiveSecAgo"] if w["lastActiveSecAgo"] is not None else 999999,
            w["name"],
        )
    )

    c_working = sum(1 for w in workers if w["state"] == "working")
    c_waiting = sum(1 for w in workers if w["state"] == "waiting")
    c_killed = sum(1 for w in workers if w["state"] == "killed")
    c_total = len(workers)
    c_stalled = sum(1 for w in workers if w.get("stalledWarn"))

    # Compute progress accurately: prefer `plan.tasks` completion when available, else active/settled workers
    if plan_tasks:
        p_names = [k for k in plan_tasks.keys() if k in members_raw]
        if p_names:
            w_by_name = {w["name"]: w for w in workers}
            p_done = sum(
                1
                for k in p_names
                if k in w_by_name and (w_by_name[k]["state"] == "killed" or w_by_name[k]["donePosted"])
            )
            if c_working == 0 and p_done == len(p_names):
                progress_pct = 100
            else:
                progress_pct = max(8 if c_working > 0 else 0, min(96 if c_working > 0 else 100, int(round((p_done / len(p_names)) * 100))))
        elif c_total == 0:
            progress_pct = 0
        elif c_working == 0:
            progress_pct = 100
        else:
            progress_pct = max(10, min(94, int(round(((c_killed + c_waiting) / c_total) * 100))))
    elif c_total == 0:
        progress_pct = 0
    elif c_working == 0:
        progress_pct = 100
    else:
        settled = c_killed + c_waiting
        progress_pct = max(10, min(94, int(round((settled / c_total) * 100))))

    ticker = ""
    if c_working > 0:
        freshest = workers[0]
        summary_label = freshest.get("lastToolSummary") or freshest.get("latestThinking") or freshest.get("lastTool") or ""
        t_part = f" · {summary_label}" if summary_label else ""
        s_part = f" · {freshest['lastActiveSecAgo']}s前" if freshest.get("lastActiveSecAgo") is not None else ""
        ticker = f"@{freshest['name']}{t_part}{s_part}"
    elif board_tail:
        last_b = board_tail[-1]
        ticker = f"#{last_b['seq']} @{last_b['agent']}"

    base.update({
        "hasSwarm": c_total > 0 or head_seq > 0,
        "title": str(mdata.get("title") or "Swarm 协同任务").strip(),
        "createdAt": str(smeta.get("created_at") or ""),
        "headSeq": head_seq,
        "counts": {
            "working": c_working,
            "waiting": c_waiting,
            "killed": c_killed,
            "stalled": c_stalled,
            "total": c_total,
        },
        "progressPct": progress_pct,
        "ticker": ticker,
        "coordinator": coordinator_info,
        "workers": workers,
        "plan": plan_data,
        "board": list(reversed(board_tail)),
    })
    return base


def get_worker_trajectory(session_id: str, worker_name: str, limit: int = 30) -> dict:
    """
    On-demand full trajectory reader for `GET /api/swarm/worker?sessionId=...&name=...`.
    Reads up to 256KB+ tail of `<workerConv>/transcript.jsonl` (including retired/killed workers & coordinator).
    """
    now_ts = time.time()
    eff_sid = (session_id or "").strip() or resolve_default_swarm_session_id()
    wname = (worker_name or "").strip().lstrip("@")
    try:
        eff_limit = max(1, min(100, int(limit or 30)))
    except (TypeError, ValueError):
        eff_limit = 30

    if not eff_sid or not wname:
        return {"ok": False, "error": "Missing `sessionId` or `name`", "sessionId": eff_sid, "name": wname}

    sdir = BRAIN_DIR / eff_sid / ".system_generated" / "swarm"
    mpath = sdir / "members.json"
    if not mpath.is_file():
        return {"ok": False, "error": "Swarm roster not found for session", "sessionId": eff_sid, "name": wname}

    try:
        mdata = json.loads(mpath.read_text("utf-8"))
    except Exception as e:
        return {"ok": False, "error": f"Failed to read members.json: {e}", "sessionId": eff_sid, "name": wname}

    members_raw = mdata.get("members") or {}
    info = members_raw.get(wname)
    if not isinstance(info, dict):
        return {"ok": False, "error": f"Member `{wname}` not found in swarm", "sessionId": eff_sid, "name": wname}

    plan_data = _load_plan_data(sdir)
    plan_tasks = (plan_data or {}).get("tasks") or {}
    board_tail, _, brief_by_worker, post_counts, last_post_by_agent = _read_board_tail_and_briefs(
        sdir / "board.jsonl",
        max_items=80,
    )

    conv_id = str(info.get("conversation_id") or "")
    role = str(info.get("role") or "worker")
    killed = bool(info.get("killed")) or str(info.get("phase") or "").upper() == "KILLED"
    wake_mode = str(info.get("wake_mode") or "")
    raw_model = str(info.get("applied_model") or info.get("model") or info.get("desired_model") or "")
    workspace_mode = str(info.get("workspace_mode") or "inherit")

    read_bytes = 262144 if eff_limit <= 40 else 524288
    tr = _inspect_worker_transcript(
        conv_id,
        now_ts,
        killed=killed,
        step_limit=eff_limit,
        read_bytes=read_bytes,
        max_thinking_chars=2000,
        force_for_killed=True,
    )

    state = _resolve_member_state(killed, wake_mode, tr)
    lpost = last_post_by_agent.get(wname)
    done_posted = _is_done_post(lpost)
    duty_title = _resolve_duty_title(wname, plan_tasks, brief_by_worker)

    last_summary = tr["lastToolSummary"]
    if killed:
        last_summary = last_summary or "已回收下线"
    elif state == "waiting":
        if done_posted:
            last_summary = f"已完成交卷 (#{lpost['seq']})"
        elif not last_summary or tr["lastTool"] == "swarm_wait":
            last_summary = "待命休眠（等待唤醒）"
    elif not last_summary:
        last_summary = f"思考中：{tr['latestThinking'][:56]}" if tr["latestThinking"] else "正在深度思考与规划…"

    mention_pat = re.compile(rf"(?:^|\s)@{re.escape(wname)}(?:\b|\s|$)")
    related_posts = [
        b for b in reversed(board_tail)
        if b.get("agent") == wname or mention_pat.search(b.get("text") or "")
    ][:12]

    steps = tr["recentSteps"]
    return {
        "ok": True,
        "sessionId": eff_sid,
        "name": wname,
        "workerName": wname,
        "role": role,
        "conversationId": conv_id,
        "state": state,
        "killed": killed,
        "turnEnded": tr["turnEnded"],
        "wakeMode": wake_mode,
        "workspaceMode": workspace_mode,
        "model": _pretty_model(raw_model),
        "rawModel": raw_model,
        "dutyTitle": duty_title,
        "stepCount": tr["stepCount"],
        "latestThinking": tr["latestThinking"],
        "lastTool": tr["lastTool"],
        "lastToolSummary": last_summary,
        "lastActiveSecAgo": tr["secAgo"],
        "lastPostSeq": lpost["seq"] if lpost else 0,
        "postCount": int(post_counts.get(wname, 0)),
        "donePosted": done_posted,
        "steps": steps,
        "recentSteps": steps,
        "trajectory": steps,
        "posts": related_posts,
        "updatedAt": time.strftime("%H:%M:%S"),
    }
