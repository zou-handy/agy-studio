#!/usr/bin/env python3
"""
Shared Native Swarm Telemetry Parser for Antigravity Local ACP Cockpit.
Reads `/root/.gemini/antigravity-cli/brain/<sid>/.system_generated/swarm/`
(`swarm.json`, `members.json`, `board.jsonl`) + each active worker's `transcript.jsonl`
heartbeat mtime, `lastTool`, Chinese `lastToolSummary`, `dutyTitle`, and `stalledWarn` in <2ms.
"""
import json
import os
import re
import sqlite3
import time
from pathlib import Path

AGY_DATA_DIR = Path.home() / ".gemini" / "antigravity-cli"
BRAIN_DIR = AGY_DATA_DIR / "brain"
SUMMARIES_DB = AGY_DATA_DIR / "conversation_summaries.db"
HISTORY_FILE = Path(__file__).resolve().parent / "state" / "sessions_history.json"

_DUTY_BRACKET_RE = re.compile(r"【(?:职责|任务)[：:]\s*([^】\n]+)】")
_HAS_CJK_RE = re.compile(r"[\u4e00-\u9fff]")
_DEFAULT_SID_CACHE = {"ts": 0.0, "sid": ""}
_BOARD_CACHE = {"sig": None, "items": [], "head": 0, "briefs": {}}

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


def _pretty_model(raw_model: str) -> str:
    m = (raw_model or "").strip()
    if not m:
        return "Default"
    m = m.replace("gemini-4-", "").replace("gemini-", "")
    return " ".join(part.capitalize() for part in m.split("-"))


def _unquote_arg(val) -> str:
    if val is None:
        return ""
    if not isinstance(val, str):
        return str(val)
    s = val.strip()
    if len(s) >= 2 and s[0] == '"' and s[-1] == '"':
        try:
            parsed = json.loads(s)
            if isinstance(parsed, str):
                return parsed
        except Exception:
            return s[1:-1]
    return s


def _localize_summary_phrase(phrase: str) -> str:
    p = " ".join((phrase or "").split()).strip()
    if not p:
        return ""
    if _HAS_CJK_RE.search(p):
        return p[:56]
    low = p.lower()
    for prefix, zh_prefix in _EN_ACTION_MAP:
        if low.startswith(prefix):
            return (zh_prefix + p[len(prefix):].strip())[:56]
    return p[:56]


def _format_tool_call_summary(tc: dict) -> str:
    if not isinstance(tc, dict):
        return ""
    tname = str(tc.get("name") or "").strip()
    args = tc.get("args") if isinstance(tc.get("args"), dict) else {}

    if tname == "run_command":
        tsum = _localize_summary_phrase(_unquote_arg(args.get("toolSummary")))
        if tsum:
            return f"终端：{tsum}"
        cmd = _unquote_arg(args.get("CommandLine")).strip().splitlines()
        first_cmd = (cmd[0].strip() if cmd else "")[:42]
        return f"执行命令：{first_cmd}" if first_cmd else "执行终端命令"

    if tname == "read_file":
        raw_p = _unquote_arg(args.get("Path"))
        bname = Path(raw_p).name if raw_p else "文件"
        s_line = _unquote_arg(args.get("StartLine"))
        e_line = _unquote_arg(args.get("EndLine"))
        rng = f" (L{s_line}-{e_line})" if s_line and e_line else ""
        return f"读取文件：{bname}{rng}"

    if tname == "edit_file":
        raw_p = _unquote_arg(args.get("Path"))
        bname = Path(raw_p).name if raw_p else "文件"
        return f"修改文件：{bname}"

    if tname == "write_file":
        raw_p = _unquote_arg(args.get("Path"))
        bname = Path(raw_p).name if raw_p else "文件"
        return f"写入文件：{bname}"

    if tname == "read_board":
        return "查阅蜂群看板消息"

    if tname == "post_message":
        txt = _unquote_arg(args.get("text"))
        if "[done]" in txt:
            return "提交完成汇报 [done]"
        first_ln = " ".join(txt.splitlines()[:1]).strip()[:40]
        return f"看板发言：{first_ln}" if first_ln else "在看板发布协作消息"

    if tname == "swarm_wait":
        return "待命休眠（等待看板唤醒）"

    if tname == "swarm":
        act = _unquote_arg(args.get("action")).lower()
        target = _unquote_arg(args.get("name"))
        if act == "add":
            brief = _unquote_arg(args.get("brief"))
            m = _DUTY_BRACKET_RE.search(brief)
            duty = f"（{m.group(1)[:24]}）" if m else ""
            return f"派工唤醒 @{target}{duty}" if target else "唤醒新工蜂"
        if act == "kill":
            return f"回收工蜂 @{target}" if target else "回收工蜂"
        if act == "status":
            return "检查蜂群成员状态"
        return f"蜂群调度 ({act or 'status'})"

    if tname == "search_web":
        q = _unquote_arg(args.get("query"))[:34]
        return f"联网检索：{q}" if q else "联网搜索资料"

    if tname == "schedule":
        return "设定定时唤醒巡检"

    if tname == "manage_task":
        act = _unquote_arg(args.get("Action"))
        return f"管理后台任务 ({act})" if act else "管理后台任务"

    return f"调用工具：{tname}" if tname else ""


def _extract_duty_from_brief(brief_text: str, worker_name: str = "") -> str:
    low = (worker_name or "").lower()
    txt = (brief_text or "").strip()
    if txt:
        m = _DUTY_BRACKET_RE.search(txt)
        if m and m.group(1).strip():
            return m.group(1).strip()[:48]
        if low.startswith("monitor"):
            return "蜂群防卡死巡检哨兵"
        # Fallback to first non-empty line stripped of `@name`
        for ln in txt.splitlines():
            clean = re.sub(r"^@\S+\s*", "", ln.strip())
            clean = re.sub(r"^You own\s+", "", clean, flags=re.I).strip(" ：:-—*")
            if clean and clean.lower() not in ("resume", "continue", "ping"):
                return clean[:48]
    if low.startswith("monitor"):
        return "蜂群防卡死巡检哨兵"
    if low.startswith("verifier"):
        return "自动化自测验收与归档官"
    if "ui" in low:
        return "前端交互与视觉打磨工蜂"
    if "search" in low:
        return "全文检索引擎与索引工蜂"
    if "chrome" in low or "xray" in low or "probe" in low:
        return "底层取证与逆向拆解工蜂"
    return ""


def _inspect_worker_transcript(conv_id: str, now_ts: float, killed: bool = False):
    """
    Return `(last_active_sec_ago, last_tool_name, last_tool_summary)` from tail of worker's `transcript.jsonl`.
    Skips all PRoot filesystem syscalls for `killed` workers so telemetry stays <10ms even with 25 historical bees.
    """
    if killed:
        return None, "", "已回收下线"
    if not conv_id:
        return None, "", ""
    tpath = BRAIN_DIR / conv_id / ".system_generated" / "logs" / "transcript.jsonl"
    try:
        st = tpath.stat()
    except OSError:
        return None, "", ""

    sec_ago = max(0, int(round(now_ts - st.st_mtime)))

    last_tool = ""
    last_summary = ""
    try:
        size = st.st_size
        read_len = min(size, 28672)
        with tpath.open("rb") as f:
            if size > read_len:
                f.seek(size - read_len)
            chunk = f.read().decode("utf-8", errors="replace")
        lines = chunk.splitlines()
        if size > read_len and lines:
            lines = lines[1:]
        for raw_ln in reversed(lines):
            raw_ln = raw_ln.strip()
            if not raw_ln:
                continue
            try:
                obj = json.loads(raw_ln)
            except Exception:
                continue
            tcalls = obj.get("tool_calls")
            if isinstance(tcalls, list) and tcalls:
                valid_tcs = [tc for tc in tcalls if isinstance(tc, dict) and tc.get("name")]
                if valid_tcs:
                    non_wait = [tc for tc in valid_tcs if tc.get("name") != "swarm_wait"]
                    chosen_tc = non_wait[-1] if non_wait else valid_tcs[-1]
                    last_tool = str(chosen_tc.get("name") or "")
                    last_summary = _format_tool_call_summary(chosen_tc)
                    break
    except Exception:
        pass
    return sec_ago, last_tool, last_summary


def _read_board_tail_and_briefs(board_path: Path, max_items: int = 35):
    try:
        bst = board_path.stat()
    except OSError:
        return [], 0, {}
    sig = (str(board_path), bst.st_mtime, bst.st_size, max_items)
    if _BOARD_CACHE["sig"] == sig:
        return _BOARD_CACHE["items"], _BOARD_CACHE["head"], _BOARD_CACHE["briefs"]

    items = []
    head_seq = 0
    brief_by_worker = {}
    try:
        size = bst.st_size
        read_len = min(size, 196608)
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
            items.append({
                "seq": seq,
                "agent": ag,
                "time": str(msg.get("time") or ""),
                "kind": kind,
                "text": txt if len(txt) <= 2400 else (txt[:2400] + "\n… [已截断长消息]"),
            })
    except Exception:
        pass
    sliced = items[-max_items:]
    _BOARD_CACHE["sig"] = sig
    _BOARD_CACHE["items"] = sliced
    _BOARD_CACHE["head"] = head_seq
    _BOARD_CACHE["briefs"] = brief_by_worker
    return sliced, head_seq, brief_by_worker


def resolve_default_swarm_session_id() -> str:
    """Resolve current root session ID from `sessions_history.json` or `conversation_summaries.db` when omitted."""
    now = time.monotonic()
    if _DEFAULT_SID_CACHE["sid"] and (now - _DEFAULT_SID_CACHE["ts"]) < 3.0:
        return _DEFAULT_SID_CACHE["sid"]

    resolved = ""
    # 1. Check `conversation_summaries.db` freshest root session first (<0.5ms indexed SQLite lookup!)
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

    # 2. Fallback to `sessions_history.json`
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
        return (sid, False, 0.0, 0.0)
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

    plan_data = None
    ppath = sdir / "plan.json"
    if ppath.is_file():
        try:
            raw_plan = json.loads(ppath.read_text("utf-8"))
            if isinstance(raw_plan, dict):
                goal = raw_plan.get("goal") if isinstance(raw_plan.get("goal"), dict) else {}
                threads = raw_plan.get("threads") if isinstance(raw_plan.get("threads"), list) else []
                tasks = raw_plan.get("tasks") if isinstance(raw_plan.get("tasks"), dict) else {}
                plan_data = {
                    "goal": {
                        "title": str(goal.get("title") or "").strip(),
                        "line": str(goal.get("line") or "").strip(),
                    },
                    "tasks": {str(k): str(v) for k, v in tasks.items()},
                    "threads": [
                        {
                            "id": str(th.get("id") or ""),
                            "title": str(th.get("title") or ""),
                            "goal": str(th.get("goal") or ""),
                            "tasks": [str(x) for x in (th.get("tasks") or []) if x],
                        }
                        for th in threads[:6]
                        if isinstance(th, dict)
                    ],
                }
        except Exception:
            plan_data = None

    board_tail, head_seq, brief_by_worker = _read_board_tail_and_briefs(sdir / "board.jsonl", max_items=35)
    last_post_by_agent = {}
    for b in board_tail:
        ag = b.get("agent")
        if ag:
            last_post_by_agent[ag] = b

    members_raw = mdata.get("members") or {}
    workers = []
    coordinator_info = None

    for name, info in members_raw.items():
        if not isinstance(info, dict):
            continue
        conv_id = str(info.get("conversation_id") or "")
        role = str(info.get("role") or "worker")
        killed = bool(info.get("killed")) or str(info.get("phase") or "").upper() == "KILLED"
        wake_mode = str(info.get("wake_mode") or "")
        sec_ago, last_tool, last_tool_summary = _inspect_worker_transcript(conv_id, now_ts, killed=killed)

        if killed:
            state = "killed"
        elif wake_mode == "working":
            state = "working"
        elif sec_ago is not None and sec_ago < 8 and last_tool and last_tool != "swarm_wait":
            state = "working"
        else:
            state = "waiting"

        lpost = last_post_by_agent.get(name)
        done_posted = bool(lpost and "[done]" in lpost.get("text", ""))
        duty_title = _extract_duty_from_brief(brief_by_worker.get(name, ""), worker_name=name)

        if not killed:
            if state == "waiting":
                if done_posted:
                    last_tool_summary = f"已完成交卷 (#{lpost['seq']})"
                elif not last_tool_summary or last_tool == "swarm_wait":
                    last_tool_summary = "待命休眠（等待唤醒）"
            elif not last_tool_summary:
                last_tool_summary = f"正在处理：{duty_title}" if duty_title else "正在思考分析中…"

        stalled_warn = bool(state == "working" and sec_ago is not None and sec_ago > 90)

        entry = {
            "name": name,
            "role": role,
            "dutyTitle": duty_title,
            "conversationId": conv_id,
            "state": state,
            "wakeMode": wake_mode,
            "model": _pretty_model(info.get("applied_model") or info.get("model") or ""),
            "lastReadSeq": int(info.get("last_read_seq") or 0),
            "lastActiveSecAgo": sec_ago,
            "lastTool": last_tool,
            "lastToolSummary": last_tool_summary,
            "stalledWarn": stalled_warn,
            "lastPostSeq": lpost["seq"] if lpost else 0,
            "donePosted": done_posted,
        }
        if role == "coordinator":
            coordinator_info = entry
        else:
            workers.append(entry)

    # Sort: working first (freshest first), then waiting (freshest first), then killed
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

    if c_total == 0:
        progress_pct = 0
    elif c_working == 0:
        progress_pct = 100
    else:
        settled = c_killed + c_waiting
        progress_pct = max(10, min(94, int(round((settled / c_total) * 100))))

    ticker = ""
    if c_working > 0:
        freshest = workers[0]
        summary_label = freshest.get("lastToolSummary") or freshest.get("lastTool") or ""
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
        "board": list(reversed(board_tail)),  # Newest-first for instant inspection
    })
    return base
