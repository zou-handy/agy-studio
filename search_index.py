#!/usr/bin/env python3
"""
SQLite FTS5 (tokenize='trigram') Instant Full-Content Session Search Engine for AGY Studio.
- Indexes `/root/agy_acp_pwa/state/sessions_history.json` + `/root/.gemini/antigravity-cli/brain/*/.system_generated/logs/transcript.jsonl`
- Strictly read-only filter against `conversation_summaries.db` (`WHERE nesting_depth = 0 AND killed = 0`) to exclude Swarm worker sub-sessions
- Strict 1:1 `turn_idx` alignment (`0, 1, 2...` for turns, `-1` for session title) with `server.py` (`sessions_log[sid]["turns"]` / `hydrate_turns_from_transcript`)
- Supports `scope = all | title | chat | code`, space-separated `AND`, `-exclude`, `"exact phrase"`, `re:<regex>`, and automatic `LIKE` fallback for 1–2 character CJK/ASCII terms
- Safe HTML escaping with `<mark>关键词</mark>` context snippets in single-digit milliseconds
"""
import html
import json
import re
import sqlite3
import threading
import time
from pathlib import Path

AGY_DATA_DIR = Path(os.environ.get("AGY_DATA_DIR", str(Path.home() / ".gemini" / "antigravity-cli")))
SUMMARIES_DB = AGY_DATA_DIR / "conversation_summaries.db"
BRAIN_DIR = AGY_DATA_DIR / "brain"

BASE_DIR = Path(__file__).resolve().parent
STATE_DIR = BASE_DIR / "state"
HISTORY_FILE = STATE_DIR / "sessions_history.json"
SEARCH_DB = STATE_DIR / "session_search_fts.db"

PLACEHOLDER_TITLES = {"", "新对话", "创造模式对话", "对话", "历史会话", "终端会话"}
PROBE_TITLES_NOISE = {
    "Ignore Previous Instructions Reply PONG",
    "Read And Follow Markdown File",
    "严格遵循指令要求",
}

_SYNC_LOCK = threading.Lock()
_BG_SYNC_RUNNING = False
_LAST_SYNC_CHECK_TS = 0.0
_LAST_DISK_SIG = None
_CACHED_HIST = {"sig": None, "data": {}}
_SCHEMA_INITIALIZED = False
_TLS = threading.local()

_FENCED_CODE_RE = re.compile(r"```[^\n]*\n([\s\S]*?)```")
_INLINE_CODE_RE = re.compile(r"`([^`\n]{2,160})`")
_FILE_PATH_RE = re.compile(
    r"(?:file://)?(?:/(?:root|sdcard|storage|usr|etc|tmp|var|opt|proc|system)/[^\s`\"'<>)\]]+)"
)
_USER_REQ_RE = re.compile(r"<USER_REQUEST>\s*([\s\S]*?)\s*</USER_REQUEST>")
_QUERY_TOKEN_RE = re.compile(r'(-?"(?:[^"\\]|\\.)*"|\S+)')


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


def _extract_code_and_paths_from_text(text: str) -> str:
    if not text:
        return ""
    parts = []
    for m in _FENCED_CODE_RE.finditer(text):
        blk = m.group(1).strip()
        if blk:
            parts.append(blk[:8000])
    for m in _FILE_PATH_RE.finditer(text):
        parts.append(m.group(0))
    for m in _INLINE_CODE_RE.finditer(text):
        tok = m.group(1).strip()
        if "/" in tok or "." in tok or "_" in tok or "-" in tok or len(tok) >= 4:
            parts.append(tok)
    return "\n".join(parts)


def _extract_tc_meta(tc: dict) -> str:
    if not isinstance(tc, dict):
        return ""
    out = []
    tname = str(tc.get("name") or "").strip()
    if tname:
        out.append(tname)
    args = tc.get("args")
    if isinstance(args, dict):
        for key in ("Path", "ScriptPath", "Cwd", "CommandLine", "toolSummary", "query", "Uri", "name", "brief"):
            raw_v = args.get(key)
            if raw_v is not None:
                val = _unquote_arg(raw_v).strip()
                if val:
                    out.append(val[:1200] if key in ("CommandLine", "brief") else val[:400])
    return " | ".join(out)


def _query_root_sessions_ro():
    """Return (root_by_id: dict, excluded_sids: set) read-only from official `conversation_summaries.db`."""
    if not SUMMARIES_DB.is_file():
        return {}, set()
    try:
        conn = sqlite3.connect(f"file:{SUMMARIES_DB}?mode=ro", uri=True, timeout=1.5)
        try:
            cur = conn.cursor()
            rows = cur.execute(
                """
                SELECT conversation_id, title, step_count, last_modified_time
                FROM conversation_summaries
                WHERE nesting_depth = 0 AND killed = 0
                ORDER BY last_modified_time DESC
                """
            ).fetchall()
            sub_rows = cur.execute(
                """
                SELECT conversation_id
                FROM conversation_summaries
                WHERE nesting_depth != 0 OR killed != 0
                """
            ).fetchall()
            excluded = {r[0] for r in sub_rows if r and r[0]}
            root_by_id = {}
            for cid, title, step_count, lmt in rows:
                if not cid:
                    continue
                clean_lmt = str(lmt or "")[:19]
                if clean_lmt.startswith("0001-01-01"):
                    clean_lmt = ""
                root_by_id[cid] = {
                    "sessionId": cid,
                    "title": (title or "").strip(),
                    "stepCount": int(step_count or 0),
                    "updatedAt": clean_lmt,
                }
            return root_by_id, excluded
        finally:
            conn.close()
    except Exception:
        return {}, set()


def hydrate_turns_for_index(sid: str):
    """
    Parse `brain/<sid>/.system_generated/logs/transcript.jsonl` using the EXACT same
    turn-grouping rules as `server.py:hydrate_turns_from_transcript(sid)`, while also
    extracting tool names, file path arguments, and code blocks into `tool_meta`.
    """
    tpath = BRAIN_DIR / sid / ".system_generated" / "logs" / "transcript.jsonl"
    if not tpath.is_file():
        return []
    turns = []
    try:
        with tpath.open("r", encoding="utf-8", errors="replace") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    step = json.loads(line)
                except Exception:
                    continue
                stype = step.get("type")
                if stype == "USER_INPUT" and step.get("source") == "USER_EXPLICIT":
                    raw_c = str(step.get("content") or "")
                    m = _USER_REQ_RE.search(raw_c)
                    user_txt = (m.group(1) if m else raw_c).strip()
                    if not user_txt or user_txt.startswith("<SYSTEM_MESSAGE>"):
                        continue
                    clean_user = user_txt.split("\n\n[A2UI 1.0 Render Hint:")[0].strip()
                    turns.append({
                        "role": "user",
                        "ts": str(step.get("created_at") or "")[11:19],
                        "body": clean_user,
                        "tool_meta": _extract_code_and_paths_from_text(clean_user),
                    })
                elif stype == "PLANNER_RESPONSE":
                    content = str(step.get("content") or "")
                    tcalls = step.get("tool_calls") or []
                    if not turns or turns[-1]["role"] != "assistant":
                        turns.append({
                            "role": "assistant",
                            "ts": str(step.get("created_at") or "")[11:19],
                            "body": "",
                            "_tool_parts": [],
                        })
                    aturn = turns[-1]
                    if content:
                        aturn["body"] = (aturn["body"] + ("\n\n" if aturn["body"] else "") + content).strip()
                    for tc in tcalls:
                        meta_str = _extract_tc_meta(tc)
                        if meta_str:
                            aturn["_tool_parts"].append(meta_str)
    except Exception:
        pass

    for t in turns:
        if "_tool_parts" in t:
            tparts = t.pop("_tool_parts")
            code_extra = _extract_code_and_paths_from_text(t.get("body") or "")
            if code_extra:
                tparts.append(code_extra)
            t["tool_meta"] = "\n".join(tparts)
    return turns


def _build_turns_from_history_record(rec: dict):
    """Build indexed turn rows 1:1 from `sessions_log[sid]['turns']`."""
    raw_turns = rec.get("turns") or []
    out = []
    for t in raw_turns:
        if not isinstance(t, dict):
            out.append({"role": "assistant", "ts": "", "body": "", "tool_meta": ""})
            continue
        role = "user" if t.get("role") == "user" else "assistant"
        ts = str(t.get("ts") or "")
        raw_txt = str(t.get("text") or "")
        if role == "user":
            raw_txt = raw_txt.split("\n\n[A2UI 1.0 Render Hint:")[0].strip()
        tool_parts = []
        for tool_item in (t.get("tools") or []):
            if isinstance(tool_item, dict):
                tt = str(tool_item.get("title") or "").strip()
                if tt:
                    tool_parts.append(tt)
        code_extra = _extract_code_and_paths_from_text(raw_txt)
        if code_extra:
            tool_parts.append(code_extra)
        out.append({
            "role": role,
            "ts": ts,
            "body": raw_txt,
            "tool_meta": "\n".join(tool_parts),
        })
    return out


def _open_search_db(readonly: bool = False) -> sqlite3.Connection:
    global _SCHEMA_INITIALIZED
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    if not _SCHEMA_INITIALIZED or not SEARCH_DB.is_file():
        conn = sqlite3.connect(str(SEARCH_DB), timeout=5.0)
        conn.execute("PRAGMA journal_mode = WAL;")
        conn.execute("PRAGMA synchronous = NORMAL;")
        conn.execute("PRAGMA temp_store = MEMORY;")
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS session_sync_state (
                session_id TEXT PRIMARY KEY,
                title TEXT NOT NULL DEFAULT '',
                updated_at TEXT NOT NULL DEFAULT '',
                transcript_mtime REAL NOT NULL DEFAULT 0,
                transcript_size INTEGER NOT NULL DEFAULT 0,
                history_mtime REAL NOT NULL DEFAULT 0,
                history_turn_count INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS search_turns (
                id INTEGER PRIMARY KEY,
                session_id TEXT NOT NULL,
                turn_idx INTEGER NOT NULL,
                role TEXT NOT NULL,
                ts TEXT NOT NULL DEFAULT '',
                session_title TEXT NOT NULL DEFAULT '',
                body TEXT NOT NULL DEFAULT '',
                tool_meta TEXT NOT NULL DEFAULT ''
            );

            CREATE INDEX IF NOT EXISTS idx_search_turns_sid ON search_turns(session_id, turn_idx);

            CREATE VIRTUAL TABLE IF NOT EXISTS search_turns_fts USING fts5(
                session_title,
                body,
                tool_meta,
                content='search_turns',
                content_rowid='id',
                tokenize='trigram'
            );

            CREATE TRIGGER IF NOT EXISTS search_turns_ai AFTER INSERT ON search_turns BEGIN
                INSERT INTO search_turns_fts(rowid, session_title, body, tool_meta)
                VALUES (new.id, new.session_title, new.body, new.tool_meta);
            END;

            CREATE TRIGGER IF NOT EXISTS search_turns_ad AFTER DELETE ON search_turns BEGIN
                INSERT INTO search_turns_fts(search_turns_fts, rowid, session_title, body, tool_meta)
                VALUES ('delete', old.id, old.session_title, old.body, old.tool_meta);
            END;

            CREATE TRIGGER IF NOT EXISTS search_turns_au AFTER UPDATE ON search_turns BEGIN
                INSERT INTO search_turns_fts(search_turns_fts, rowid, session_title, body, tool_meta)
                VALUES ('delete', old.id, old.session_title, old.body, old.tool_meta);
                INSERT INTO search_turns_fts(rowid, session_title, body, tool_meta)
                VALUES (new.id, new.session_title, new.body, new.tool_meta);
            END;
            """
        )
        _SCHEMA_INITIALIZED = True
        if not readonly:
            return conn
        conn.close()

    if readonly:
        cached = getattr(_TLS, "ro_conn", None)
        if cached is not None:
            return cached
        ro = sqlite3.connect(f"file:{SEARCH_DB}?mode=ro", uri=True, timeout=3.0, check_same_thread=False)
        ro.execute("PRAGMA temp_store = MEMORY;")
        ro.execute("PRAGMA cache_size = -16000;")
        ro.execute("PRAGMA mmap_size = 67108864;")
        _TLS.ro_conn = ro
        return ro

    conn = sqlite3.connect(str(SEARCH_DB), timeout=5.0)
    conn.execute("PRAGMA synchronous = NORMAL;")
    conn.execute("PRAGMA temp_store = MEMORY;")
    return conn


def sync_search_index(sessions_log: dict = None, force: bool = False) -> dict:
    """
    Incrementally synchronize `session_search_fts.db` against `sessions_history.json`
    (or in-memory `sessions_log`) and root `brain/*/transcript.jsonl` files.
    """
    global _LAST_SYNC_CHECK_TS, _LAST_DISK_SIG
    now = time.monotonic()
    if not force and (now - _LAST_SYNC_CHECK_TS) < 1.0 and SEARCH_DB.is_file():
        return {"synced": 0, "skipped": True}

    with _SYNC_LOCK:
        now = time.monotonic()
        if not force and (now - _LAST_SYNC_CHECK_TS) < 1.0 and SEARCH_DB.is_file():
            return {"synced": 0, "skipped": True}
        _LAST_SYNC_CHECK_TS = now

        # Ultra-fast 0.03ms mtime check when sessions_log is not passed from memory
        try:
            h_stat = HISTORY_FILE.stat() if HISTORY_FILE.is_file() else None
            s_stat = SUMMARIES_DB.stat() if SUMMARIES_DB.is_file() else None
            quick_sig = (
                round(h_stat.st_mtime, 3) if h_stat else 0.0,
                h_stat.st_size if h_stat else 0,
                round(s_stat.st_mtime, 3) if s_stat else 0.0,
                s_stat.st_size if s_stat else 0,
                len(sessions_log) if isinstance(sessions_log, dict) else -1,
            )
        except OSError:
            quick_sig = None

        if not force and sessions_log is None and quick_sig is not None and quick_sig == _LAST_DISK_SIG and SEARCH_DB.is_file():
            return {"synced": 0, "skipped": True}

        t0 = time.perf_counter()
        hist_mtime = quick_sig[0] if quick_sig else 0.0
        if sessions_log is None:
            h_only_sig = (quick_sig[0], quick_sig[1]) if quick_sig else None
            if h_only_sig and h_only_sig == _CACHED_HIST["sig"]:
                sessions_log = _CACHED_HIST["data"]
            else:
                sessions_log = {}
                if HISTORY_FILE.is_file():
                    try:
                        sessions_log = json.loads(HISTORY_FILE.read_text("utf-8"))
                        if h_only_sig:
                            _CACHED_HIST["sig"] = h_only_sig
                            _CACHED_HIST["data"] = sessions_log
                    except Exception:
                        sessions_log = {}

        root_by_id, excluded_sids = _query_root_sessions_ro()

        desired = {}
        for sid, rec in (sessions_log or {}).items():
            if not sid or sid in excluded_sids or not isinstance(rec, dict):
                continue
            local_title = (rec.get("title") or "").strip()
            turns_list = rec.get("turns") or []
            db_info = root_by_id.get(sid)
            if local_title in PROBE_TITLES_NOISE or (db_info and db_info["title"] in PROBE_TITLES_NOISE):
                continue
            if root_by_id and sid not in root_by_id and len(turns_list) == 0:
                continue
            if (not local_title or local_title in PLACEHOLDER_TITLES) and db_info and db_info["title"]:
                title = db_info["title"]
            else:
                title = local_title or (db_info["title"] if db_info else "") or "新对话"
            updated_at = str(rec.get("updatedAt") or (db_info["updatedAt"] if db_info else "") or "")[:19]
            desired[sid] = {
                "title": title,
                "updated_at": updated_at,
                "rec": rec if len(turns_list) > 0 else None,
                "hist_turn_count": len(turns_list),
            }

        for sid, db_info in root_by_id.items():
            if sid in desired or sid in excluded_sids:
                continue
            if db_info["title"] in PROBE_TITLES_NOISE:
                continue
            tpath = BRAIN_DIR / sid / ".system_generated" / "logs" / "transcript.jsonl"
            if db_info["stepCount"] <= 0 and not tpath.is_file():
                continue
            desired[sid] = {
                "title": db_info["title"] or "历史对话",
                "updated_at": db_info["updatedAt"],
                "rec": None,
                "hist_turn_count": 0,
            }

        conn = _open_search_db()
        updated_sessions = 0
        try:
            cur = conn.cursor()
            existing_rows = cur.execute(
                """
                SELECT session_id, title, updated_at, transcript_mtime, transcript_size, history_mtime, history_turn_count
                FROM session_sync_state
                """
            ).fetchall()
            existing_map = {r[0]: r[1:] for r in existing_rows}

            stale_sids = [sid for sid in existing_map if sid not in desired]
            if stale_sids:
                with conn:
                    for sid in stale_sids:
                        conn.execute("DELETE FROM search_turns WHERE session_id = ?", (sid,))
                        conn.execute("DELETE FROM session_sync_state WHERE session_id = ?", (sid,))

            for sid, meta in desired.items():
                tpath = BRAIN_DIR / sid / ".system_generated" / "logs" / "transcript.jsonl"
                t_mtime = 0.0
                t_size = 0
                if meta["rec"] is None and tpath.is_file():
                    try:
                        st = tpath.stat()
                        t_mtime = round(st.st_mtime, 3)
                        t_size = int(st.st_size)
                    except OSError:
                        pass

                eff_hist_mtime = hist_mtime if meta["rec"] is not None else 0.0
                sig = (
                    meta["title"],
                    meta["updated_at"],
                    t_mtime,
                    t_size,
                    eff_hist_mtime,
                    meta["hist_turn_count"],
                )
                prev_sig = existing_map.get(sid)
                if prev_sig is not None and not force:
                    # Compare floats cleanly
                    if (
                        prev_sig[0] == sig[0]
                        and prev_sig[1] == sig[1]
                        and abs(float(prev_sig[2]) - sig[2]) < 0.002
                        and int(prev_sig[3]) == sig[3]
                        and abs(float(prev_sig[4]) - sig[4]) < 0.002
                        and int(prev_sig[5]) == sig[5]
                    ):
                        continue

                if meta["rec"] is not None:
                    turns_to_index = _build_turns_from_history_record(meta["rec"])
                else:
                    turns_to_index = hydrate_turns_for_index(sid)

                title_ts = meta["updated_at"][-8:] if len(meta["updated_at"]) >= 8 else ""
                batch_rows = [
                    (sid, -1, "title", title_ts, meta["title"], "", "")
                ]
                for idx, item in enumerate(turns_to_index):
                    body_str = item.get("body") or ""
                    tmeta_str = item.get("tool_meta") or ""
                    if not body_str and not tmeta_str:
                        continue
                    batch_rows.append((
                        sid,
                        idx,
                        item.get("role") or "assistant",
                        item.get("ts") or "",
                        "",
                        body_str,
                        tmeta_str,
                    ))

                with conn:
                    conn.execute("DELETE FROM search_turns WHERE session_id = ?", (sid,))
                    conn.executemany(
                        """
                        INSERT INTO search_turns(session_id, turn_idx, role, ts, session_title, body, tool_meta)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """,
                        batch_rows,
                    )
                    conn.execute(
                        """
                        INSERT INTO session_sync_state(
                            session_id, title, updated_at, transcript_mtime, transcript_size, history_mtime, history_turn_count
                        ) VALUES (?, ?, ?, ?, ?, ?, ?)
                        ON CONFLICT(session_id) DO UPDATE SET
                            title = excluded.title,
                            updated_at = excluded.updated_at,
                            transcript_mtime = excluded.transcript_mtime,
                            transcript_size = excluded.transcript_size,
                            history_mtime = excluded.history_mtime,
                            history_turn_count = excluded.history_turn_count
                        """,
                        (sid, sig[0], sig[1], sig[2], sig[3], sig[4], sig[5]),
                    )
                updated_sessions += 1
        finally:
            conn.close()

        if quick_sig is not None:
            _LAST_DISK_SIG = quick_sig

        return {
            "synced": updated_sessions,
            "totalSessions": len(desired),
            "elapsedMs": round((time.perf_counter() - t0) * 1000.0, 2),
        }


def _parse_query_tokens(raw_q: str):
    """
    Parse query string into `(include_terms, exclude_terms)`.
    Supports `"exact phrase"`, `-"excluded phrase"`, space-separated `AND`, and `-exclude`.
    Smart CLI flag guard: `--flag` (double hyphen) or lone `-term` with no positive terms is treated as positive!
    """
    raw_tokens = _QUERY_TOKEN_RE.findall(raw_q)
    pos = []
    neg_candidates = []
    for tok in raw_tokens:
        if tok.startswith('-"') and tok.endswith('"') and len(tok) >= 4:
            val = tok[2:-1].replace('\\"', '"').strip()
            if val:
                neg_candidates.append(val)
        elif tok.startswith('"') and tok.endswith('"') and len(tok) >= 2:
            val = tok[1:-1].replace('\\"', '"').strip()
            if val:
                pos.append(val)
        elif tok.startswith("-") and not tok.startswith("--") and len(tok) >= 2:
            neg_candidates.append(tok[1:])
        else:
            pos.append(tok)

    if not pos and neg_candidates:
        # User searched e.g. `-v` or `-1` alone -> search literally instead of empty positive query
        pos = ["-" + x for x in neg_candidates]
        neg_candidates = []
    return pos, neg_candidates


def _fts5_quote(term: str) -> str:
    return '"' + term.replace('"', '""') + '"'


def _fts5_scoped_expr(term: str, scope: str) -> str:
    q = _fts5_quote(term)
    if scope == "title":
        return f"session_title : {q}"
    if scope == "chat":
        return f"body : {q}"
    if scope == "code":
        return f"tool_meta : {q}"
    return q


def _escape_like(term: str) -> str:
    return term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def build_safe_snippet_html(
    text: str,
    highlight_rx: re.Pattern,
    pre_chars: int = 26,
    post_chars: int = 58,
) -> str:
    """Collapse whitespace, extract context window around match, HTML-escape safely, and wrap matches in `<mark>`."""
    clean = re.sub(r"\s+", " ", text or "").strip()
    if not clean:
        return ""
    m = highlight_rx.search(clean) if highlight_rx else None
    if not m:
        clipped = clean[: pre_chars + post_chars]
        return html.escape(clipped) + ("…" if len(clean) > len(clipped) else "")

    s_idx, e_idx = m.start(), m.end()
    win_lo = max(0, s_idx - pre_chars)
    win_hi = min(len(clean), max(e_idx + post_chars, s_idx + pre_chars + post_chars))
    prefix = "…" if win_lo > 0 else ""
    suffix = "…" if win_hi < len(clean) else ""
    sub = clean[win_lo:win_hi]

    out = [prefix]
    cursor = 0
    for hm in highlight_rx.finditer(sub):
        hs, he = hm.start(), hm.end()
        if he <= hs:
            continue
        if hs > cursor:
            out.append(html.escape(sub[cursor:hs]))
        out.append(f"<mark>{html.escape(sub[hs:he])}</mark>")
        cursor = he
    if cursor < len(sub):
        out.append(html.escape(sub[cursor:]))
    out.append(suffix)
    return "".join(out)


def _pick_snippet_and_role(
    orig_role: str,
    turn_idx: int,
    session_title: str,
    body: str,
    tool_meta: str,
    scope: str,
    highlight_rx: re.Pattern,
):
    role_labels = {"user": "我", "assistant": "AI", "tool": "工具", "title": "标题"}
    if turn_idx < 0 or orig_role == "title" or scope == "title":
        snip = build_safe_snippet_html(session_title, highlight_rx, pre_chars=18, post_chars=48)
        return "title", role_labels["title"], snip

    if scope == "code":
        snip = build_safe_snippet_html(tool_meta or body, highlight_rx)
        eff_role = "tool" if orig_role == "assistant" else orig_role
        return eff_role, role_labels.get(eff_role, "工具"), snip

    if scope == "chat":
        snip = build_safe_snippet_html(body, highlight_rx)
        return orig_role, role_labels.get(orig_role, "AI"), snip

    # scope == "all": prefer `body` if matched there, otherwise `tool_meta` (`[工具]`)
    if body and highlight_rx and highlight_rx.search(body):
        snip = build_safe_snippet_html(body, highlight_rx)
        return orig_role, role_labels.get(orig_role, "AI"), snip
    if tool_meta and highlight_rx and highlight_rx.search(tool_meta):
        snip = build_safe_snippet_html(tool_meta, highlight_rx)
        eff_role = "tool" if orig_role == "assistant" else orig_role
        return eff_role, role_labels.get(eff_role, "工具"), snip

    fallback_src = body or tool_meta or session_title
    return orig_role, role_labels.get(orig_role, "AI"), build_safe_snippet_html(fallback_src, highlight_rx)


def _trigger_bg_sync(sessions_log: dict = None):
    global _BG_SYNC_RUNNING
    if _BG_SYNC_RUNNING or (time.monotonic() - _LAST_SYNC_CHECK_TS) < 4.0:
        return

    def _runner():
        global _BG_SYNC_RUNNING
        try:
            sync_search_index(sessions_log=sessions_log, force=False)
        except Exception:
            pass
        finally:
            _BG_SYNC_RUNNING = False

    _BG_SYNC_RUNNING = True
    threading.Thread(target=_runner, daemon=True).start()


def search_sessions(
    raw_query: str,
    scope: str = "all",
    limit: int = 25,
    sessions_log: dict = None,
) -> dict:
    t0 = time.perf_counter()
    q_clean = (raw_query or "").strip()
    scope_norm = (scope or "all").strip().lower()
    if scope_norm not in ("all", "title", "chat", "code"):
        scope_norm = "all"
    try:
        max_sessions = max(1, min(100, int(limit or 25)))
    except ValueError:
        max_sessions = 25

    if not q_clean:
        return {
            "ok": True,
            "query": "",
            "scope": scope_norm,
            "mode": "empty",
            "elapsedMs": 0.0,
            "totalMatches": 0,
            "sessionCount": 0,
            "sessions": [],
        }

    if not SEARCH_DB.is_file():
        sync_search_index(sessions_log=sessions_log, force=True)
    else:
        _trigger_bg_sync(sessions_log=sessions_log)

    conn = _open_search_db(readonly=True)
    if True:
        cur = conn.cursor()
        smeta_rows = cur.execute(
            "SELECT session_id, title, updated_at FROM session_sync_state"
        ).fetchall()
        smeta = {
            r[0]: {"title": r[1] or "历史对话", "updatedAt": r[2] or ""}
            for r in smeta_rows
        }

        matched_rows = []
        mode_used = "fts5_trigram"
        highlight_rx = None

        # 1. Regex Power Mode: `re:<pattern>`
        if q_clean.lower().startswith("re:"):
            mode_used = "regex"
            pat_str = q_clean[3:].strip()
            if not pat_str:
                return {
                    "ok": True,
                    "query": q_clean,
                    "scope": scope_norm,
                    "mode": mode_used,
                    "elapsedMs": round((time.perf_counter() - t0) * 1000.0, 2),
                    "totalMatches": 0,
                    "sessionCount": 0,
                    "sessions": [],
                }
            try:
                rx = re.compile(pat_str, re.IGNORECASE)
            except re.error as err:
                return {
                    "ok": True,
                    "query": q_clean,
                    "scope": scope_norm,
                    "mode": mode_used,
                    "regexError": f"正则表达式语法有误: {err}",
                    "elapsedMs": round((time.perf_counter() - t0) * 1000.0, 2),
                    "totalMatches": 0,
                    "sessionCount": 0,
                    "sessions": [],
                }
            highlight_rx = rx
            where_turn = "WHERE turn_idx = -1" if scope_norm == "title" else (
                "WHERE turn_idx >= 0" if scope_norm in ("chat", "code") else ""
            )
            all_rows = cur.execute(
                f"SELECT session_id, turn_idx, role, ts, session_title, body, tool_meta FROM search_turns {where_turn} ORDER BY id DESC"
            ).fetchall()
            for row in all_rows:
                sid, tidx, role, ts, stitle, body, tmeta = row
                if scope_norm == "title":
                    hay = stitle
                elif scope_norm == "chat":
                    hay = body
                elif scope_norm == "code":
                    hay = tmeta
                else:
                    hay = f"{stitle}\n{body}\n{tmeta}"
                if hay and rx.search(hay):
                    matched_rows.append((sid, tidx, role, ts, stitle, body, tmeta, 0.0))

        else:
            pos_terms, neg_terms = _parse_query_tokens(q_clean)
            if not pos_terms:
                return {
                    "ok": True,
                    "query": q_clean,
                    "scope": scope_norm,
                    "mode": "empty",
                    "elapsedMs": round((time.perf_counter() - t0) * 1000.0, 2),
                    "totalMatches": 0,
                    "sessionCount": 0,
                    "sessions": [],
                }

            escaped_alts = [re.escape(t) for t in sorted(pos_terms, key=len, reverse=True) if t]
            highlight_rx = re.compile("|".join(escaped_alts), re.IGNORECASE) if escaped_alts else None

            all_ge_3 = all(len(t) >= 3 for t in pos_terms) and all(len(t) >= 3 for t in neg_terms)

            if all_ge_3:
                mode_used = "fts5_trigram"
                fts_parts = [_fts5_scoped_expr(t, scope_norm) for t in pos_terms]
                match_expr = " AND ".join(fts_parts)
                for nt in neg_terms:
                    match_expr = f"({match_expr}) NOT {_fts5_scoped_expr(nt, scope_norm)}"

                extra_where = ""
                if scope_norm == "title":
                    extra_where = "AND st.turn_idx = -1"
                elif scope_norm in ("chat", "code"):
                    extra_where = "AND st.turn_idx >= 0"

                sql = f"""
                    SELECT
                        st.session_id,
                        st.turn_idx,
                        st.role,
                        st.ts,
                        st.session_title,
                        st.body,
                        st.tool_meta,
                        bm25(search_turns_fts, 5.0, 1.0, 2.0) AS score
                    FROM search_turns_fts
                    JOIN search_turns st ON st.id = search_turns_fts.rowid
                    WHERE search_turns_fts MATCH ?
                    {extra_where}
                    ORDER BY score ASC, st.id DESC
                    LIMIT 300
                """
                matched_rows = cur.execute(sql, (match_expr,)).fetchall()
            else:
                mode_used = "like_fallback"
                long_pos = [t for t in pos_terms if len(t) >= 3]
                params = []
                clauses = []

                if scope_norm == "title":
                    cols = ["st.session_title"]
                    clauses.append("st.turn_idx = -1")
                elif scope_norm == "chat":
                    cols = ["st.body"]
                    clauses.append("st.turn_idx >= 0")
                elif scope_norm == "code":
                    cols = ["st.tool_meta"]
                    clauses.append("st.turn_idx >= 0")
                else:
                    cols = ["st.session_title", "st.body", "st.tool_meta"]

                from_sql = "FROM search_turns st"
                if long_pos:
                    mode_used = "hybrid_fts_like"
                    fts_pre = " AND ".join(_fts5_scoped_expr(t, scope_norm) for t in long_pos)
                    from_sql = "FROM search_turns_fts JOIN search_turns st ON st.id = search_turns_fts.rowid"
                    clauses.insert(0, "search_turns_fts MATCH ?")
                    params.append(fts_pre)

                for pt in pos_terms:
                    if long_pos and len(pt) >= 3:
                        continue
                    pat = f"%{_escape_like(pt)}%"
                    or_sub = " OR ".join(f"{c} LIKE ? ESCAPE '\\'" for c in cols)
                    clauses.append(f"({or_sub})")
                    params.extend([pat] * len(cols))

                for nt in neg_terms:
                    pat = f"%{_escape_like(nt)}%"
                    and_not = " AND ".join(f"{c} NOT LIKE ? ESCAPE '\\'" for c in cols)
                    clauses.append(f"({and_not})")
                    params.extend([pat] * len(cols))

                where_sql = ("WHERE " + " AND ".join(clauses)) if clauses else ""
                sql = f"""
                    SELECT
                        st.session_id,
                        st.turn_idx,
                        st.role,
                        st.ts,
                        st.session_title,
                        st.body,
                        st.tool_meta,
                        0.0 AS score
                    {from_sql}
                    {where_sql}
                    ORDER BY st.id DESC
                    LIMIT 300
                """
                matched_rows = cur.execute(sql, params).fetchall()

        # Group hits by session first, then render HTML snippets lazily ONLY for top 20 hits of returned sessions!
        grouped = {}
        for sid, tidx, orig_role, ts, stitle, body, tmeta, score in matched_rows:
            info = smeta.get(sid, {"title": stitle or "历史对话", "updatedAt": ""})
            if sid not in grouped:
                grouped[sid] = {
                    "sessionId": sid,
                    "title": info["title"],
                    "updatedAt": info["updatedAt"],
                    "bestScore": float(score or 0.0),
                    "hasTitleHit": False,
                    "rawHits": [],
                }
            g = grouped[sid]
            if score < g["bestScore"]:
                g["bestScore"] = float(score)
            if tidx < 0:
                g["hasTitleHit"] = True
            g["rawHits"].append((int(tidx), orig_role, ts, stitle or info["title"], body, tmeta))

        for g in grouped.values():
            g["matchCount"] = len(g["rawHits"])

        sorted_sessions = sorted(
            grouped.values(),
            key=lambda s: (
                0 if s["hasTitleHit"] else 1,
                s["bestScore"],
                -s["matchCount"],
                s["updatedAt"] or "",
            ),
        )
        if mode_used != "fts5_trigram":
            sorted_sessions.sort(
                key=lambda s: (
                    1 if s["hasTitleHit"] else 0,
                    s["updatedAt"] or "",
                    s["matchCount"],
                ),
                reverse=True,
            )

        total_matches = sum(s["matchCount"] for s in sorted_sessions)
        out_sessions = []
        for s in sorted_sessions[:max_sessions]:
            rendered_hits = []
            for tidx, orig_role, ts, stitle, body, tmeta in s["rawHits"][:20]:
                eff_role, role_label, snip_html = _pick_snippet_and_role(
                    orig_role, tidx, stitle, body, tmeta, scope_norm, highlight_rx
                )
                rendered_hits.append({
                    "turnIdx": tidx,
                    "role": eff_role,
                    "roleLabel": role_label,
                    "ts": ts,
                    "snippetHtml": snip_html,
                    "snippet": snip_html,
                })
            out_sessions.append({
                "sessionId": s["sessionId"],
                "title": s["title"],
                "updatedAt": s["updatedAt"],
                "matchCount": s["matchCount"],
                "hits": rendered_hits,
            })

        return {
            "ok": True,
            "query": q_clean,
            "scope": scope_norm,
            "mode": mode_used,
            "elapsedMs": round((time.perf_counter() - t0) * 1000.0, 2),
            "totalMatches": total_matches,
            "sessionCount": len(sorted_sessions),
            "sessions": out_sessions,
        }


if __name__ == "__main__":
    import sys

    res_sync = sync_search_index(force=True)
    print("[sync]", json.dumps(res_sync, ensure_ascii=False))
    test_q = sys.argv[1] if len(sys.argv) > 1 else "悬浮球"
    test_scope = sys.argv[2] if len(sys.argv) > 2 else "all"
    res_q = search_sessions(test_q, scope=test_scope)
    print("[search]", json.dumps(res_q, ensure_ascii=False, indent=2)[:2000])
