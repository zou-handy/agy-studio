#!/usr/bin/env python3
"""
Antigravity Local ACP Cockpit Server — Pocket ChromeOS Flagship Edition
- 100% official `agy acp` stdio JSON-RPC bridge (zero reverse-proxy, zero prompt bloat)
- Listens strictly on 127.0.0.1:8765 (zero cloud relay latency, <1ms local WebSocket)
- Persistent turn & history buffer + Async Reactive Wakeup support (Swarm/Subagent)
- SQLite root-session filtering (`conversation_summaries.db` WHERE nesting_depth = 0 AND killed = 0)
- Native HTML5 Mini-Apps host (`/api/apps`), Self-Reflexive Edge 9222 sniffer (`/api/edge_tabs`), & Share Bridge (`/api/share`)
- Full `STATIC_DIR` mtime hot-update watcher & Last-Known-Good directory snapshot/rollback
"""
import asyncio
import base64
import hashlib
import json
import mimetypes
import os
import re
import shutil
import signal
import socket
import sqlite3
import struct
import subprocess
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse

BASE_DIR_EARLY = Path(__file__).resolve().parent
if str(BASE_DIR_EARLY) not in sys.path:
    sys.path.insert(0, str(BASE_DIR_EARLY))
from swarm_telemetry import build_swarm_telemetry, swarm_dir_signature  # noqa: E402
from file_bridge import handle_local_file_routes  # noqa: E402
from search_index import search_sessions, sync_search_index  # noqa: E402
from translate_sidecar import ensure_translate_sidecar_daemon, handle_translate_payload  # noqa: E402

HOST = os.environ.get("ACP_HOST", "127.0.0.1")
PORT = int(os.environ.get("ACP_PORT", "8765"))
LAN_KEY = os.environ.get("ACP_LAN_KEY", "").strip()
AGY_BIN = os.environ.get("AGY_BIN") or shutil.which("agy") or str(Path.home() / ".local" / "bin" / "agy")
AGY_DATA_DIR = Path(os.environ.get("AGY_DATA_DIR", str(Path.home() / ".gemini" / "antigravity-cli")))
SUMMARIES_DB = AGY_DATA_DIR / "conversation_summaries.db"
BRAIN_DIR = AGY_DATA_DIR / "brain"

BASE_DIR = Path(__file__).resolve().parent
WORKSPACE_CWD = os.environ.get("AGY_WORKSPACE_CWD", str(Path.home()))
STATIC_DIR = BASE_DIR / "static"
APPS_DIR = STATIC_DIR / "apps"
APPS_REGISTRY = APPS_DIR / "registry.json"
STATE_DIR = BASE_DIR / "state"
HISTORY_FILE = STATE_DIR / "sessions_history.json"
LKG_DIR = STATE_DIR / "lkg_backup"
LKG_STATIC_DIR = LKG_DIR / "static"
INDEX_HTML = STATIC_DIR / "index.html"
INDEX_LKG = STATIC_DIR / "index.html.lkg"

STATE_DIR.mkdir(parents=True, exist_ok=True)
STATIC_DIR.mkdir(parents=True, exist_ok=True)
APPS_DIR.mkdir(parents=True, exist_ok=True)

PLACEHOLDER_TITLES = {"", "新对话", "创造模式对话", "对话", "历史会话", "终端会话"}
BUILTIN_APP_IDS = {"edge-tabs", "canvas-lab"}
RETIRED_APP_IDS = {"swarm-monitor", "arsenal-launchpad"}
DYNAMIC_SNAP_NAMES = {"swarm_live.json", "edge_tabs_snapshot.json"}

STUDIO_UI_VERSION = "v34"
BACKEND_WATCH_FILES = (
    BASE_DIR / "server.py",
    BASE_DIR / "file_bridge.py",
    BASE_DIR / "search_index.py",
    BASE_DIR / "swarm_telemetry.py",
)
SERVER_BOOT_TIME = time.time()


def snapshot_backend_mtime() -> float:
    latest = 0.0
    for p in BACKEND_WATCH_FILES:
        try:
            if p.is_file():
                mt = p.stat().st_mtime
                if mt > latest:
                    latest = mt
        except OSError:
            continue
    return latest


def get_agy_disk_version() -> str:
    try:
        r = subprocess.run([AGY_BIN, "--version"], capture_output=True, text=True, timeout=5)
        out = (r.stdout or r.stderr or "").strip().splitlines()
        return out[0].strip() if out else ""
    except Exception:
        return ""


SERVER_BOOT_BACKEND_MTIME = snapshot_backend_mtime()
SERVER_BOOT_AGY_VERSION = get_agy_disk_version()

_AGY_REMOTE_CACHE = {"ts": 0.0, "latest": "", "bullets": [], "error": ""}
_AGY_UPDATE_LOCK = asyncio.Lock()


def _parse_ver_tuple(v: str):
    parts = re.findall(r"\d+", str(v or ""))
    return tuple(int(x) for x in parts[:4]) if parts else ()


def _sync_check_latest_agy(force: bool = False) -> dict:
    now = time.time()
    if not force and _AGY_REMOTE_CACHE["latest"] and (now - _AGY_REMOTE_CACHE["ts"]) < 300:
        return dict(_AGY_REMOTE_CACHE)
    url = "https://raw.githubusercontent.com/google-antigravity/antigravity-cli/refs/heads/main/CHANGELOG.md"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "agy-studio/1.0"})
        with urllib.request.urlopen(req, timeout=7) as resp:
            raw = resp.read(14000).decode("utf-8", errors="replace")
        m = re.search(r"^##\s+(\d+\.\d+\.\d+[^\s]*)\s*$", raw, re.M)
        if not m:
            raise ValueError("未在官方 CHANGELOG 解析到版本号")
        latest = m.group(1).strip()
        tail = raw[m.end():]
        next_h = re.search(r"^##\s+\d+\.", tail, re.M)
        sec = tail[: next_h.start()] if next_h else tail[:4000]
        bullets = []
        for ln in sec.splitlines():
            s = ln.strip()
            if s.startswith("- "):
                bullets.append(s[2:].strip()[:180])
                if len(bullets) >= 6:
                    break
        _AGY_REMOTE_CACHE.update({"ts": now, "latest": latest, "bullets": bullets, "error": ""})
    except Exception as e:
        _AGY_REMOTE_CACHE.update({"ts": now, "error": str(e)[:160]})
    return dict(_AGY_REMOTE_CACHE)


def _sync_build_system_info(check_remote: bool = False, force_remote: bool = False, busy: bool = False, acp_alive: bool = True) -> dict:
    disk_ver = get_agy_disk_version()
    cur_backend_mt = snapshot_backend_mtime()
    backend_stale = cur_backend_mt > (SERVER_BOOT_BACKEND_MTIME + 0.5)
    agy_stale = bool(disk_ver and SERVER_BOOT_AGY_VERSION and disk_ver != SERVER_BOOT_AGY_VERSION)
    restart_needed = backend_stale or agy_stale
    if backend_stale and agy_stale:
        reason = "后端代码与 agy 新版均待重启生效"
    elif agy_stale:
        reason = f"agy 已更新至 {disk_ver}，待重启切换"
    elif backend_stale:
        reason = "后端代码已更新，待重启生效"
    else:
        reason = ""

    remote = _sync_check_latest_agy(force=force_remote) if check_remote else dict(_AGY_REMOTE_CACHE)
    latest_ver = remote.get("latest") or ""
    effective_ver = disk_ver or SERVER_BOOT_AGY_VERSION
    update_avail = bool(
        latest_ver
        and effective_ver
        and _parse_ver_tuple(latest_ver) > _parse_ver_tuple(effective_ver)
    )
    return {
        "ok": True,
        "studioVersion": STUDIO_UI_VERSION,
        "serverPid": os.getpid(),
        "uptimeSec": int(max(0, time.time() - SERVER_BOOT_TIME)),
        "bootAgyVersion": SERVER_BOOT_AGY_VERSION,
        "diskAgyVersion": disk_ver,
        "backendStale": backend_stale,
        "agyStale": agy_stale,
        "restartNeeded": restart_needed,
        "restartReason": reason,
        "busy": busy,
        "acpAlive": acp_alive,
        "latestAgyVersion": latest_ver,
        "updateAvailable": update_avail,
        "changelogBullets": remote.get("bullets") or [],
        "remoteError": remote.get("error") or "",
    }


def _sync_run_agy_update() -> dict:
    before = get_agy_disk_version()
    env = os.environ.copy()
    env["HOME"] = str(Path.home())
    env["PATH"] = f"{Path.home()}/.gemini/antigravity-cli/bin:{Path.home()}/.local/bin:" + env.get("PATH", "/usr/local/bin:/usr/bin:/bin")
    try:
        r = subprocess.run([AGY_BIN, "update"], capture_output=True, text=True, timeout=120, env=env)
        out = ((r.stdout or "") + "\n" + (r.stderr or "")).strip()
        after = get_agy_disk_version()
        ok = (r.returncode == 0)
        updated = bool(after and before and after != before)
        if updated:
            _AGY_REMOTE_CACHE["ts"] = 0.0
        return {
            "ok": ok,
            "beforeVersion": before,
            "afterVersion": after,
            "updated": updated,
            "restartNeeded": bool(after and SERVER_BOOT_AGY_VERSION and after != SERVER_BOOT_AGY_VERSION),
            "output": out[-1200:],
        }
    except Exception as e:
        return {"ok": False, "beforeVersion": before, "afterVersion": before, "updated": False, "error": str(e)}


def snapshot_static_mtime() -> float:
    latest = 0.0
    if not STATIC_DIR.exists():
        return latest
    for p in STATIC_DIR.rglob("*"):
        try:
            if (
                p.is_file()
                and not p.name.endswith(".lkg")
                and not p.name.endswith(".tmp")
                and p.name not in DYNAMIC_SNAP_NAMES
            ):
                mt = p.stat().st_mtime
                if mt > latest:
                    latest = mt
        except OSError:
            continue
    return latest


def backup_static_lkg() -> None:
    LKG_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = LKG_DIR / "static.tmp"
    shutil.rmtree(tmp_dir, ignore_errors=True)
    shutil.copytree(
        STATIC_DIR,
        tmp_dir,
        ignore=shutil.ignore_patterns("*.lkg", "*.tmp", "swarm_live.json", "edge_tabs_snapshot.json"),
    )
    shutil.rmtree(LKG_STATIC_DIR, ignore_errors=True)
    tmp_dir.replace(LKG_STATIC_DIR)
    if INDEX_HTML.exists():
        shutil.copy2(INDEX_HTML, INDEX_LKG)


def restore_static_lkg() -> bool:
    if LKG_STATIC_DIR.is_dir():
        for src in LKG_STATIC_DIR.rglob("*"):
            if src.is_file():
                rel = src.relative_to(LKG_STATIC_DIR)
                dst = STATIC_DIR / rel
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src, dst)
        return True
    if INDEX_LKG.exists():
        shutil.copy2(INDEX_LKG, INDEX_HTML)
        return True
    return False


def list_mini_apps():
    """Return merged list of Mini-Apps from `static/apps/registry.json` + any `static/apps/*.html`."""
    APPS_DIR.mkdir(parents=True, exist_ok=True)
    apps = []
    seen_urls = set()
    if APPS_REGISTRY.is_file():
        try:
            reg = json.loads(APPS_REGISTRY.read_text("utf-8"))
            for item in reg.get("apps", []):
                if isinstance(item, dict) and item.get("url"):
                    rel_u = item["url"].lstrip("/")
                    if (STATIC_DIR / rel_u).is_file():
                        apps.append(item)
                        seen_urls.add(item["url"])
        except Exception as e:
            print(f"[warn] registry.json parse error: {e}", flush=True)

    for html_file in sorted(APPS_DIR.glob("*.html")):
        if html_file.stem in RETIRED_APP_IDS:
            continue
        url = f"/apps/{html_file.name}"
        if url in seen_urls:
            continue
        title = html_file.stem
        try:
            head_chunk = html_file.read_text("utf-8", errors="replace")[:2048]
            m = re.search(r"<title[^>]*>([^<]+)</title>", head_chunk, re.IGNORECASE)
            if m and m.group(1).strip():
                title = m.group(1).strip()
        except Exception:
            pass
        apps.append({
            "id": html_file.stem,
            "title": title,
            "icon": "🧩",
            "badge": "本地微应用",
            "desc": f"本地 HTML5 微应用 ({html_file.name})",
            "url": url,
            "builtin": html_file.stem in BUILTIN_APP_IDS,
        })
        seen_urls.add(url)
    return apps


def save_mini_app_to_disk(payload: dict) -> dict:
    """Save an HTML5 Mini-App to `static/apps/<slug>.html` and register it."""
    APPS_DIR.mkdir(parents=True, exist_ok=True)
    html_src = str(payload.get("html") or "").strip()
    if not html_src:
        raise ValueError("Missing `html` content")

    title = str(payload.get("title") or "自定义微应用").strip()[:40]
    raw_slug = str(payload.get("slug") or payload.get("id") or "").strip().lower()
    slug = re.sub(r"[^a-z0-9_-]+", "-", raw_slug).strip("-")
    if not slug:
        slug = f"miniapp-{int(time.time())}"
    if slug in BUILTIN_APP_IDS and not payload.get("overwrite"):
        slug = f"{slug}-{int(time.time()) % 10000}"

    out_path = (APPS_DIR / f"{slug}.html").resolve()
    if not str(out_path).startswith(str(APPS_DIR.resolve())):
        raise ValueError("Invalid app slug")

    out_path.write_text(html_src, "utf-8")
    entry = {
        "id": slug,
        "title": title,
        "icon": str(payload.get("icon") or "🧩")[:4],
        "badge": str(payload.get("badge") or "自演化")[:16],
        "desc": str(payload.get("desc") or "本地保存的 HTML5 交互微应用")[:140],
        "url": f"/apps/{slug}.html",
        "builtin": slug in BUILTIN_APP_IDS,
    }

    reg_data = {"version": "1.0.0", "apps": []}
    if APPS_REGISTRY.is_file():
        try:
            reg_data = json.loads(APPS_REGISTRY.read_text("utf-8"))
            if not isinstance(reg_data.get("apps"), list):
                reg_data["apps"] = []
        except Exception:
            reg_data = {"version": "1.0.0", "apps": []}

    reg_data["apps"] = [a for a in reg_data["apps"] if a.get("id") != slug and a.get("url") != entry["url"]]
    reg_data["apps"].append(entry)
    tmp = APPS_REGISTRY.with_suffix(".tmp")
    tmp.write_text(json.dumps(reg_data, ensure_ascii=False, indent=2), "utf-8")
    tmp.replace(APPS_REGISTRY)
    return entry


def _sync_fetch_edge_tabs():
    req = urllib.request.Request("http://127.0.0.1:9222/json/list", headers={"Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=1.5) as resp:
        raw = resp.read().decode("utf-8", errors="replace")
        tabs = json.loads(raw)
        if not isinstance(tabs, list):
            tabs = []
        return tabs


async def fetch_edge_tabs_payload() -> dict:
    try:
        tabs = await asyncio.to_thread(_sync_fetch_edge_tabs)
        return {"ok": True, "connected": True, "tabs": tabs}
    except Exception as e:
        return {"ok": False, "connected": False, "tabs": [], "error": str(e)}


_QUOTA_CACHE = {"ts": 0.0, "data": None}
PROBE_TITLES_NOISE = {
    "Ignore Previous Instructions Reply PONG",
    "Read And Follow Markdown File",
    "严格遵循指令要求",
}


def _format_reset_countdown(iso_str: str) -> str:
    if not iso_str:
        return ""
    try:
        dt = datetime.fromisoformat(iso_str.replace("Z", "+00:00"))
        sec = max(0, int((dt - datetime.now(timezone.utc)).total_seconds()))
        if sec < 60:
            return "<1m"
        mins = sec // 60
        hrs = mins // 60
        days = hrs // 24
        if days > 0:
            return f"{days}d {hrs % 24}h"
        if hrs > 0:
            return f"{hrs}h {mins % 60}m"
        return f"{mins}m"
    except Exception:
        return ""


def _fetch_remote_quota_summary(access_tok: str) -> dict:
    """Query official sanctioned remote:getUserQuotaSummary (read-only GET, Weekly + 5h).

    Explicitly omits X-Goog-User-Project (which triggers 403 USER_PROJECT_DENIED) and uses zero cookies.
    """
    req = urllib.request.Request(
        "https://aicode.googleapis.com/v1alpha/remote:getUserQuotaSummary",
        headers={
            "Authorization": f"Bearer {access_tok}",
            "User-Agent": "antigravity/1.5.12 linux/arm64",
        },
        method="GET",
    )
    with urllib.request.urlopen(req, timeout=8.0) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def _sync_fetch_quota_live() -> dict:
    tok_file = AGY_DATA_DIR / "antigravity-oauth-token"
    if not tok_file.is_file():
        return {"ok": False, "error": "本机未找到 Antigravity 登录状态"}
    tok_obj = json.loads(tok_file.read_text("utf-8"))
    access_tok = ((tok_obj.get("token") or {}).get("access_token") or "").strip()
    if not access_tok:
        return {"ok": False, "error": "登录令牌为空"}

    headers = {
        "Authorization": f"Bearer {access_tok}",
        "Content-Type": "application/json",
        "User-Agent": "antigravity/1.5.12 linux/arm64",
    }

    def _post(url: str, body: dict) -> dict:
        req = urllib.request.Request(
            url,
            data=json.dumps(body).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=6.0) as resp:
            return json.loads(resp.read().decode("utf-8", errors="replace"))

    base = "https://daily-cloudcode-pa.googleapis.com/v1internal"
    lca = {}
    qs = {}
    rq = {}
    quota_source = ""

    def _job_remote_summary():
        try:
            raw = _fetch_remote_quota_summary(access_tok)
            if isinstance(raw, dict):
                return (raw.get("summary") or {}).get("response") or {}
        except Exception:
            pass
        return {}

    def _job_v1internal_tier_and_models():
        lca_res = {}
        rq_res = {}
        try:
            lca_res = _post(f"{base}:loadCodeAssist", {"metadata": {"ideType": "ANTIGRAVITY"}})
        except Exception:
            pass
        proj_obj = lca_res.get("cloudaicompanionProject")
        pid_str = proj_obj.get("id") if isinstance(proj_obj, dict) else (str(proj_obj) if proj_obj else "")
        try:
            rq_res = _post(f"{base}:retrieveUserQuota", {"project": pid_str} if pid_str else {})
        except Exception:
            pass
        return lca_res, pid_str, rq_res

    with ThreadPoolExecutor(max_workers=2) as pool:
        fut_remote = pool.submit(_job_remote_summary)
        fut_v1 = pool.submit(_job_v1internal_tier_and_models)
        qs = fut_remote.result() or {}
        lca, pid, rq = fut_v1.result()

    if qs.get("groups"):
        quota_source = "remote"
    else:
        # Clean fallback to legacy v1internal:retrieveUserQuotaSummary
        try:
            qs = _post(f"{base}:retrieveUserQuotaSummary", {"project": pid} if pid else {}) or {}
            if qs.get("groups"):
                quota_source = "v1internal"
        except Exception:
            qs = {}

    paid_tier = lca.get("paidTier") or lca.get("currentTier") or {}
    tier_name = paid_tier.get("name") or "Google AI"
    tier_desc = paid_tier.get("upgradeSubscriptionText") or paid_tier.get("description") or ""

    groups_out = []
    for g in (qs.get("groups") or []):
        gname = g.get("displayName") or "Models"
        items = []
        for b in (g.get("buckets") or []):
            frac = float(b.get("remainingFraction", 1.0))
            pct = max(0, min(100, round(frac * 100)))
            rtime = str(b.get("resetTime") or "")
            bid = str(b.get("bucketId") or "").strip()
            raw_win = str(b.get("window") or "").strip()
            disp_name = str(b.get("displayName") or "").strip()
            low_win = raw_win.lower()
            low_bid = bid.lower()
            low_disp = disp_name.lower()
            if "week" in low_win or "week" in low_bid or "weekly" in low_disp:
                norm_win = "weekly"
                label = "Weekly limit"
            elif "5h" in low_win or "5h" in low_bid or "five hour" in low_disp:
                norm_win = "5h"
                label = "5h limit"
            else:
                norm_win = low_win
                label = disp_name or raw_win or "Quota limit"
            item = {
                "window": norm_win,
                "label": label,
                "pct": pct,
                "remainingPct": pct,
                "fraction": frac,
                "remainingFraction": frac,
                "resetTime": rtime,
                "resetIn": "" if pct >= 100 else _format_reset_countdown(rtime),
            }
            if bid:
                item["bucketId"] = bid
            subtitle = str(b.get("subtitle") or disp_name or "").strip()
            tooltip = str(b.get("tooltip") or b.get("description") or "").strip()
            if subtitle:
                item["subtitle"] = subtitle
            if tooltip:
                item["tooltip"] = tooltip
            items.append(item)
        g_entry = {"title": gname, "items": items}
        g_desc = str(g.get("description") or "").strip()
        if g_desc:
            g_entry["description"] = g_desc
        groups_out.append(g_entry)

    model_buckets = []
    gemini_min_frac = None
    gemini_reset = ""
    claude_min_frac = None
    claude_reset = ""

    for b in (rq.get("buckets") or []):
        mid = str(b.get("modelId") or b.get("tokenType") or "")
        frac = float(b.get("remainingFraction", 1.0))
        pct = max(0, min(100, round(frac * 100)))
        rtime = str(b.get("resetTime") or "")
        if mid:
            model_buckets.append({
                "modelId": mid,
                "pct": pct,
                "resetTime": rtime,
                "resetIn": "" if pct >= 100 else _format_reset_countdown(rtime),
            })
        low_m = mid.lower()
        if "gemini" in low_m:
            if gemini_min_frac is None or frac < gemini_min_frac:
                gemini_min_frac = frac
                gemini_reset = rtime
        elif "claude" in low_m or "gpt" in low_m:
            if claude_min_frac is None or frac < claude_min_frac:
                claude_min_frac = frac
                claude_reset = rtime

    if not any("gemini" in g["title"].lower() for g in groups_out) and gemini_min_frac is not None:
        gpct = max(0, min(100, round(gemini_min_frac * 100)))
        groups_out.insert(0, {
            "title": "Gemini Models",
            "items": [{
                "window": "5h",
                "label": "5h limit",
                "pct": gpct,
                "remainingPct": gpct,
                "fraction": gemini_min_frac,
                "remainingFraction": gemini_min_frac,
                "resetTime": gemini_reset,
                "resetIn": "" if gpct >= 100 else _format_reset_countdown(gemini_reset),
            }],
        })

    if not any("claude" in g["title"].lower() for g in groups_out) and claude_min_frac is not None:
        cpct = max(0, min(100, round(claude_min_frac * 100)))
        groups_out.append({
            "title": "Claude and GPT models",
            "items": [{
                "window": "",
                "label": "Quota limit",
                "pct": cpct,
                "remainingPct": cpct,
                "fraction": claude_min_frac,
                "remainingFraction": claude_min_frac,
                "resetTime": claude_reset,
                "resetIn": "" if cpct >= 100 else _format_reset_countdown(claude_reset),
            }],
        })

    payload = {
        "ok": True,
        "source": quota_source or "v1internal",
        "tierName": tier_name,
        "tierDesc": tier_desc,
        "groups": groups_out,
        "models": model_buckets,
        "modelBuckets": model_buckets,
        "activityUrl": "https://antigravity.google/g1-activity",
        "creditsUrl": "https://antigravity.google/g1-credits",
        "fetchedAt": time.strftime("%H:%M:%S"),
    }
    summary_desc = str(qs.get("description") or "").strip()
    if summary_desc:
        payload["summaryDescription"] = summary_desc
    return payload


fetch_quota_sync = _sync_fetch_quota_live


async def fetch_quota_payload(force: bool = False) -> dict:
    now = time.time()
    age = now - _QUOTA_CACHE["ts"]
    if _QUOTA_CACHE["data"] and (age < 10.0 or (not force and age < 30.0)):
        return _QUOTA_CACHE["data"]
    try:
        data = await asyncio.to_thread(_sync_fetch_quota_live)
        if data.get("ok"):
            _QUOTA_CACHE["ts"] = now
            _QUOTA_CACHE["data"] = data
        return data
    except Exception as e:
        return {"ok": False, "error": str(e)}


def query_root_summaries(limit: int = 40):
    """Read root sessions (`WHERE nesting_depth = 0 AND killed = 0`) from official SQLite DB."""
    if not SUMMARIES_DB.exists():
        return None, set()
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
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
            sub_rows = cur.execute(
                """
                SELECT conversation_id
                FROM conversation_summaries
                WHERE nesting_depth != 0 OR killed != 0
                """
            ).fetchall()
            excluded = {r[0] for r in sub_rows if r and r[0]}
            parsed = []
            for cid, title, step_count, lmt in rows:
                if not cid:
                    continue
                parsed.append({
                    "sessionId": cid,
                    "title": (title or "").strip(),
                    "stepCount": int(step_count or 0),
                    "updatedAt": str(lmt or "")[:19],
                })
            return parsed, excluded
        finally:
            conn.close()
    except Exception as e:
        print(f"[warn] query_root_summaries fallback: {e}", flush=True)
        return None, set()


def is_cascade_running(sid: str) -> bool:
    if not sid or not SUMMARIES_DB.exists():
        return False
    try:
        conn = sqlite3.connect(f"file:{SUMMARIES_DB}?mode=ro", uri=True, timeout=0.8)
        try:
            row = conn.execute(
                "SELECT status FROM conversation_summaries WHERE conversation_id = ?",
                (sid,),
            ).fetchone()
            if row and row[0]:
                return "RUNNING" in str(row[0]).upper()
        finally:
            conn.close()
    except Exception:
        pass
    return False


def hydrate_turns_from_transcript(sid: str):
    """Hydrate conversation turns from Antigravity brain transcript.jsonl if local history is empty."""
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
                    m = re.search(r"<USER_REQUEST>\s*([\s\S]*?)\s*</USER_REQUEST>", raw_c)
                    user_txt = (m.group(1) if m else raw_c).strip()
                    if not user_txt or user_txt.startswith("<SYSTEM_MESSAGE>"):
                        continue
                    turns.append({
                        "role": "user",
                        "text": user_txt,
                        "ts": str(step.get("created_at") or "")[11:19],
                    })
                elif stype == "PLANNER_RESPONSE":
                    thought = str(step.get("thinking") or "")
                    content = str(step.get("content") or "")
                    tcalls = step.get("tool_calls") or []
                    if not turns or turns[-1]["role"] != "assistant":
                        turns.append({
                            "role": "assistant",
                            "thought": "",
                            "text": "",
                            "tools": [],
                            "done": True,
                            "ts": str(step.get("created_at") or "")[11:19],
                        })
                    aturn = turns[-1]
                    if thought:
                        aturn["thought"] = (aturn["thought"] + "\n" + thought).strip()
                    if content:
                        aturn["text"] = (aturn["text"] + ("\n\n" if aturn["text"] else "") + content).strip()
                    for idx, tc in enumerate(tcalls):
                        if isinstance(tc, dict):
                            tname = tc.get("name") or "tool"
                            aturn["tools"].append({
                                "id": tc.get("id") or f"hist-{len(aturn['tools']) + idx}",
                                "title": tname,
                                "status": "completed",
                            })
    except Exception as e:
        print(f"[warn] hydrate_turns_from_transcript({sid}): {e}", flush=True)
    return turns


class ACPBridge:
    def __init__(self):
        self.proc = None
        self.req_id = 0
        self.pending = {}
        self.clients = set()
        self.current_session_id = None
        self.models_info = {}
        self.modes_info = {}
        self.config_options = []
        self.available_commands = []
        self.acp_sessions = []
        self.auto_approve = True
        self.pending_permissions = {}
        self.loaded_sids = set()
        self.session_configs = {}
        self.in_flight_sids = set()
        self.reactive_sids = set()
        self._reactive_tasks = {}
        self._last_reactive_ts_by_sid = {}
        self._loading_sids = set()
        self._replay_suppress_by_sid = {}
        self._swarm_watch_task = None
        self._last_swarm_sig = None
        self._save_lock = asyncio.Lock()
        self._save_dirty = False
        self._save_worker_task = None
        self._transcript_mtimes = {}
        self.sessions_log = self._load_history()
        self.static_mtime = snapshot_static_mtime()

    def is_sid_busy(self, sid: str) -> bool:
        return bool(sid and (sid in self.in_flight_sids or sid in self.reactive_sids))

    @property
    def busy(self) -> bool:
        return self.is_sid_busy(self.current_session_id or "")

    @staticmethod
    def _sanitize_replay_garbage(data: dict) -> bool:
        changed = False
        if not isinstance(data, dict):
            return False
        for rec in data.values():
            if not isinstance(rec, dict):
                continue
            turns = rec.get("turns")
            if not isinstance(turns, list) or not turns:
                continue
            seen_ai = set()
            cleaned = []
            prev_role = ""
            for t in turns:
                if not isinstance(t, dict):
                    continue
                if t.get("role") == "assistant" and t.get("done") is not False:
                    txt = str(t.get("text") or "").strip()
                    if t.get("reactive") is True and len(txt) > 35000:
                        changed = True
                        continue
                    if prev_role == "assistant" and not t.get("reactive") and len(txt) > 8000:
                        changed = True
                        continue
                    if len(txt) >= 120 and txt in seen_ai:
                        changed = True
                        continue
                    if len(txt) >= 120:
                        seen_ai.add(txt)
                cleaned.append(t)
                prev_role = str(t.get("role") or "")
            if len(cleaned) != len(turns):
                rec["turns"] = cleaned
        return changed

    def _load_history(self):
        if HISTORY_FILE.exists():
            try:
                data = json.loads(HISTORY_FILE.read_text("utf-8"))
                if self._sanitize_replay_garbage(data):
                    try:
                        bak = HISTORY_FILE.with_suffix(".pre_replay_fix.bak")
                        if not bak.exists():
                            bak.write_bytes(HISTORY_FILE.read_bytes())
                        raw = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
                        self._write_history_atomic(raw)
                        print("[i] Auto-cleaned corrupted session/load replay turns from sessions_history.json", flush=True)
                    except Exception as e:
                        print(f"[warn] cleanup save failed: {e}", flush=True)
                return data
            except Exception:
                pass
        return {}

    @staticmethod
    def _write_history_atomic(raw_json: str):
        tmp = HISTORY_FILE.with_suffix(".tmp")
        tmp.write_text(raw_json, "utf-8")
        tmp.replace(HISTORY_FILE)

    async def _save_history_worker(self):
        while self._save_dirty:
            self._save_dirty = False
            async with self._save_lock:
                try:
                    raw = json.dumps(self.sessions_log, ensure_ascii=False, separators=(",", ":"))
                    await asyncio.to_thread(self._write_history_atomic, raw)
                    await asyncio.to_thread(sync_search_index, self.sessions_log, False)
                except Exception as e:
                    print(f"[warn] async save_history failed: {e}", flush=True)

    def _save_history(self):
        try:
            loop = asyncio.get_running_loop()
            self._save_dirty = True
            if not self._save_worker_task or self._save_worker_task.done():
                self._save_worker_task = loop.create_task(self._save_history_worker())
        except RuntimeError:
            try:
                raw = json.dumps(self.sessions_log, ensure_ascii=False, separators=(",", ":"))
                self._write_history_atomic(raw)
            except Exception as e:
                print(f"[warn] sync save_history failed: {e}", flush=True)

    def _ensure_session_record(self, sid, title="新对话"):
        if sid not in self.sessions_log:
            self.sessions_log[sid] = {
                "sessionId": sid,
                "title": title,
                "createdAt": time.strftime("%Y-%m-%d %H:%M:%S"),
                "updatedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
                "turns": [],
            }
        return self.sessions_log[sid]

    def _check_static_updated(self) -> bool:
        new_mtime = snapshot_static_mtime()
        if self.static_mtime and new_mtime > self.static_mtime:
            self.static_mtime = new_mtime
            return True
        if not self.static_mtime and new_mtime:
            self.static_mtime = new_mtime
        return False

    async def broadcast(self, payload):
        raw = json.dumps(payload, ensure_ascii=False)
        dead = []
        for ws in list(self.clients):
            try:
                await ws.send_text(raw)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.clients.discard(ws)

    async def _activate_acp_session(self, sid: str):
        """Activate a session inside the running `agy acp` process with zero historical chunk replay."""
        if sid in self.loaded_sids:
            if sid in self.session_configs:
                self.config_options = self.session_configs[sid]
            return {}
        try:
            res = await self.rpc_call("session/resume", {"sessionId": sid, "cwd": WORKSPACE_CWD, "mcpServers": []})
        except Exception:
            self._loading_sids.add(sid)
            try:
                res = await self.rpc_call("session/load", {"sessionId": sid, "cwd": WORKSPACE_CWD, "mcpServers": []})
                await asyncio.sleep(0.35)
            finally:
                self._replay_suppress_by_sid[sid] = time.monotonic() + 12.0
                self._loading_sids.discard(sid)
        self.loaded_sids.add(sid)
        self._apply_session_meta(res, sid=sid)
        return res

    async def start(self):
        if self.proc and self.proc.returncode is None:
            return
        self.loaded_sids.clear()
        print(f"[*] Spawning official `{AGY_BIN} acp` subprocess...", flush=True)
        self.proc = await asyncio.create_subprocess_exec(
            AGY_BIN,
            "acp",
            stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            cwd=WORKSPACE_CWD,
            limit=16 * 1024 * 1024,
        )
        asyncio.create_task(self._stdout_loop())
        asyncio.create_task(self._stderr_loop())
        if not self._swarm_watch_task or self._swarm_watch_task.done():
            self._swarm_watch_task = asyncio.create_task(self._swarm_watch_loop())

        init_res = await self.rpc_call(
            "initialize",
            {
                "protocolVersion": 1,
                "clientCapabilities": {},
                "clientInfo": {"name": "agy-pocket-chromeos", "version": "2.0.0"},
            },
        )
        print(f"[+] ACP initialized: {init_res.get('agentInfo')}", flush=True)
        await self.refresh_sessions()

        _, excluded_sids = query_root_summaries()
        saved_sids = [s for s in self.sessions_log.keys() if s not in excluded_sids]
        resumed = False
        if saved_sids:
            last_sid = saved_sids[-1]
            try:
                await self._activate_acp_session(last_sid)
                self.current_session_id = last_sid
                self._reconcile_turns_with_transcript(last_sid)
                resumed = True
                print(f"[+] Resumed cockpit session: {last_sid}", flush=True)
            except Exception as e:
                print(f"[i] Could not load previous session {last_sid} ({e}), creating new...", flush=True)

        if not resumed:
            await self.new_session()

    def _apply_session_meta(self, res, sid: str = None):
        if not isinstance(res, dict):
            return
        if "models" in res:
            self.models_info = res["models"]
        if "modes" in res:
            self.modes_info = res["modes"]
        if "configOptions" in res:
            self.config_options = res["configOptions"]
            if sid:
                self.session_configs[sid] = res["configOptions"]

    async def refresh_sessions(self):
        try:
            res = await self.rpc_call("session/list", {"cwd": WORKSPACE_CWD})
            self.acp_sessions = res.get("sessions", [])
        except Exception as e:
            print(f"[warn] session/list: {e}", flush=True)

    def current_swarm_payload(self, sid: str = None) -> dict:
        target_sid = sid or self.current_session_id or ""
        acp_alive = bool(self.proc and self.proc.returncode is None)
        return build_swarm_telemetry(target_sid, acp_alive=acp_alive, ws_clients=len(self.clients))

    async def _swarm_watch_loop(self):
        """Broadcast live `swarm_state` over `/ws` whenever swarm files or active workers update."""
        while True:
            try:
                await asyncio.sleep(1.5)
                if not self.clients or not self.current_session_id:
                    continue
                sig = swarm_dir_signature(self.current_session_id)
                has_swarm = bool(sig and sig[1])
                if not has_swarm and self._last_swarm_sig == sig:
                    continue
                payload = self.current_swarm_payload(self.current_session_id)
                has_working = payload.get("counts", {}).get("working", 0) > 0
                if sig != self._last_swarm_sig or has_working:
                    self._last_swarm_sig = sig
                    await self.broadcast(payload)
            except asyncio.CancelledError:
                return
            except Exception as e:
                print(f"[warn] swarm_watch_loop: {e}", flush=True)

    async def new_session(self):
        res = await self.rpc_call("session/new", {"cwd": WORKSPACE_CWD, "mcpServers": []})
        sid = res["sessionId"]
        self.loaded_sids.add(sid)
        self.current_session_id = sid
        self._apply_session_meta(res, sid=sid)
        self._ensure_session_record(sid, "新对话")
        self._save_history()
        try:
            await self.rpc_call("session/set_mode", {"sessionId": sid, "modeId": "auto"})
        except Exception:
            pass
        await self._ensure_neon_ultra_default(sid)
        self.session_configs[sid] = self.config_options
        await self.refresh_sessions()
        await self.broadcast(self.get_full_state())
        return sid

    async def _ensure_neon_ultra_default(self, sid: str):
        """Default new sessions (or switches into Gemini 4 Neon) to Ultra (`xhigh`) effort when supported."""
        if not sid:
            return
        try:
            model_cfg = next((c for c in self.config_options if c.get("id") == "model"), None)
            if model_cfg and model_cfg.get("currentValue") != "gemini-4-neon":
                if any(o.get("value") == "gemini-4-neon" for o in (model_cfg.get("options") or [])):
                    res = await self.rpc_call(
                        "session/set_config_option",
                        {"sessionId": sid, "configId": "model", "value": "gemini-4-neon"},
                    )
                    if isinstance(res, dict) and "configOptions" in res:
                        self.config_options = res["configOptions"]
            eff_cfg = next((c for c in self.config_options if c.get("id") == "thought_level"), None)
            if eff_cfg and eff_cfg.get("currentValue") != "xhigh":
                if any(o.get("value") == "xhigh" for o in (eff_cfg.get("options") or [])):
                    res2 = await self.rpc_call(
                        "session/set_config_option",
                        {"sessionId": sid, "configId": "thought_level", "value": "xhigh"},
                    )
                    if isinstance(res2, dict) and "configOptions" in res2:
                        self.config_options = res2["configOptions"]
        except Exception:
            pass

    async def switch_session(self, sid):
        try:
            await self._activate_acp_session(sid)
            self.current_session_id = sid
            fallback_title = next(
                (s.get("title") for s in self.acp_sessions if s.get("sessionId") == sid and s.get("title")),
                "历史会话",
            )
            self._ensure_session_record(sid, fallback_title)
            self._reconcile_turns_with_transcript(sid, force=True)
            self._save_history()
            await self.broadcast(self.get_full_state())
        except Exception as e:
            await self.broadcast({"type": "error", "message": f"切换会话失败: {e}"})

    def _reconcile_turns_with_transcript(self, sid: str, force: bool = False):
        if not sid or self.is_sid_busy(sid):
            return
        tpath = BRAIN_DIR / sid / ".system_generated" / "logs" / "transcript.jsonl"
        try:
            mt = tpath.stat().st_mtime
        except OSError:
            return
        if not force and self._transcript_mtimes.get(sid) == mt:
            return
        self._transcript_mtimes[sid] = mt
        rec = self._ensure_session_record(sid)
        cur_turns = rec.get("turns") or []
        hydrated = hydrate_turns_from_transcript(sid)
        if not hydrated:
            return
        if not cur_turns:
            rec["turns"] = hydrated
            self._save_history()
            return
        cur_users = [t for t in cur_turns if t.get("role") == "user"]
        hyd_users = [t for t in hydrated if t.get("role") == "user"]
        if len(hyd_users) > len(cur_users):
            # Append turns recorded outside WebUI (e.g. Operit terminal TUI or pre-crash flush)
            last_cur_text = (cur_users[-1].get("text") or "").strip()
            match_idx = -1
            for i in range(len(hydrated) - 1, -1, -1):
                if hydrated[i].get("role") == "user" and (hydrated[i].get("text") or "").strip() == last_cur_text:
                    match_idx = i
                    break
            if match_idx >= 0:
                tail_start = match_idx + 1
                if tail_start < len(hydrated) and hydrated[tail_start].get("role") == "assistant":
                    if cur_turns[-1].get("role") == "assistant" and not (cur_turns[-1].get("text") or "").strip():
                        cur_turns[-1] = hydrated[tail_start]
                    tail_start += 1
                if tail_start < len(hydrated):
                    cur_turns.extend(hydrated[tail_start:])
                    rec["turns"] = cur_turns
                    self._save_history()
            else:
                rec["turns"] = hydrated
                self._save_history()

    async def rpc_call(self, method, params, timeout=600):
        if not self.proc or self.proc.returncode is not None:
            await self.start()
        self.req_id += 1
        rid = self.req_id
        fut = asyncio.get_running_loop().create_future()
        self.pending[rid] = fut
        msg = {"jsonrpc": "2.0", "id": rid, "method": method, "params": params}
        self.proc.stdin.write((json.dumps(msg, ensure_ascii=False) + "\n").encode("utf-8"))
        await self.proc.stdin.drain()
        return await asyncio.wait_for(fut, timeout=timeout)

    async def rpc_notify(self, method, params):
        if not self.proc or self.proc.returncode is not None:
            return
        msg = {"jsonrpc": "2.0", "method": method, "params": params}
        self.proc.stdin.write((json.dumps(msg, ensure_ascii=False) + "\n").encode("utf-8"))
        await self.proc.stdin.drain()

    async def rpc_reply(self, rid, result):
        if not self.proc or self.proc.returncode is not None:
            return
        msg = {"jsonrpc": "2.0", "id": rid, "result": result}
        self.proc.stdin.write((json.dumps(msg, ensure_ascii=False) + "\n").encode("utf-8"))
        await self.proc.stdin.drain()

    async def _stderr_loop(self):
        try:
            while self.proc and not self.proc.stderr.at_eof():
                line = await self.proc.stderr.readline()
                if not line:
                    break
                txt = line.decode("utf-8", errors="replace").rstrip()
                if txt:
                    print(f"[acp-stderr] {txt}", flush=True)
        except Exception:
            pass

    async def _stdout_loop(self):
        try:
            while self.proc and not self.proc.stdout.at_eof():
                line = await self.proc.stdout.readline()
                if not line:
                    break
                raw = line.decode("utf-8", errors="replace").strip()
                if not raw:
                    continue
                try:
                    msg = json.loads(raw)
                except Exception:
                    continue

                if "id" in msg and "method" not in msg:
                    fut = self.pending.pop(msg["id"], None)
                    if fut and not fut.done():
                        if "error" in msg:
                            fut.set_exception(RuntimeError(json.dumps(msg["error"], ensure_ascii=False)))
                        else:
                            fut.set_result(msg.get("result"))
                    continue

                if "id" in msg and "method" in msg:
                    await self._handle_agent_request(msg)
                    continue

                if msg.get("method") == "session/update":
                    await self._handle_session_update(msg.get("params", {}))
        except Exception as e:
            print(f"[err] stdout_loop crashed: {e}", flush=True)

    async def _handle_agent_request(self, msg):
        rid = msg["id"]
        method = msg["method"]
        params = msg.get("params", {})

        if method == "session/request_permission":
            options = params.get("options", [])
            if self.auto_approve and options:
                chosen = None
                for opt in options:
                    kind = (opt.get("kind") or opt.get("optionId") or "").lower()
                    if "allow" in kind:
                        chosen = opt["optionId"]
                        break
                if not chosen:
                    chosen = options[0]["optionId"]
                await self.rpc_reply(rid, {"outcome": {"outcome": "selected", "optionId": chosen}})
                await self.broadcast({
                    "type": "auto_approved",
                    "toolCall": params.get("toolCall", {}),
                    "optionId": chosen,
                })
                return

            self.pending_permissions[rid] = params
            await self.broadcast({
                "type": "permission_request",
                "rpcId": rid,
                "params": params,
            })
        else:
            err_msg = {
                "jsonrpc": "2.0",
                "id": rid,
                "error": {"code": -32601, "message": f"Method {method} not implemented by web client"},
            }
            self.proc.stdin.write((json.dumps(err_msg) + "\n").encode("utf-8"))
            await self.proc.stdin.drain()

    async def resolve_permission(self, rid, option_id):
        self.pending_permissions.pop(rid, None)
        await self.rpc_reply(rid, {"outcome": {"outcome": "selected", "optionId": option_id}})
        await self.broadcast({"type": "permission_resolved", "rpcId": rid, "optionId": option_id})

    def _current_assistant_turn(self, sid, reactive=False):
        rec = self._ensure_session_record(sid)
        turns = rec["turns"]
        if not turns or turns[-1]["role"] != "assistant" or turns[-1].get("done"):
            turns.append({
                "role": "assistant",
                "thought": "",
                "text": "",
                "tools": [],
                "done": False,
                "reactive": bool(reactive),
                "startedAt": time.time(),
                "elapsedSec": 0,
                "ts": time.strftime("%H:%M:%S"),
            })
        return turns[-1]

    async def _ensure_active_turn_for_stream(self, sid: str):
        if not self.is_sid_busy(sid):
            self.reactive_sids.add(sid)
            turn = self._current_assistant_turn(sid, reactive=True)
            await self.broadcast({"type": "reactive_turn_start", "sessionId": sid})
        else:
            turn = self._current_assistant_turn(sid, reactive=(sid in self.reactive_sids))

        if sid in self.reactive_sids and sid not in self.in_flight_sids:
            self._last_reactive_ts_by_sid[sid] = time.monotonic()
            t_old = self._reactive_tasks.get(sid)
            if not t_old or t_old.done():
                self._reactive_tasks[sid] = asyncio.create_task(self._reactive_idle_watchdog(sid))
        return turn

    async def _reactive_idle_watchdog(self, sid: str):
        try:
            while sid in self.reactive_sids and sid not in self.in_flight_sids:
                await asyncio.sleep(1.2)
                if sid not in self.reactive_sids or sid in self.in_flight_sids:
                    return
                quiet_for = time.monotonic() - self._last_reactive_ts_by_sid.get(sid, 0.0)
                if quiet_for < 2.4:
                    continue
                rec = self._ensure_session_record(sid)
                last_turn = rec["turns"][-1] if rec["turns"] else None
                has_running_tool = bool(
                    last_turn
                    and last_turn.get("role") == "assistant"
                    and any(t.get("status") == "running" for t in last_turn.get("tools", []))
                )
                if has_running_tool and quiet_for < 15.0:
                    continue
                if is_cascade_running(sid) and quiet_for < 15.0:
                    continue

                if last_turn and last_turn.get("role") == "assistant":
                    if not last_turn.get("elapsedSec") and last_turn.get("startedAt"):
                        last_turn["elapsedSec"] = max(1, round(time.time() - last_turn["startedAt"]))
                    last_turn["done"] = True
                self.reactive_sids.discard(sid)
                self._save_history()
                ui_changed = self._check_static_updated()
                await self.broadcast({
                    "type": "turn_done",
                    "sessionId": sid,
                    "stopReason": "end_turn",
                    "uiChanged": ui_changed,
                })
                return
        except asyncio.CancelledError:
            return
        except Exception as e:
            print(f"[warn] reactive_idle_watchdog: {e}", flush=True)

    async def _handle_session_update(self, params):
        sid = params.get("sessionId") or self.current_session_id
        if not sid:
            return
        upd = params.get("update", {})
        utype = upd.get("sessionUpdate")
        rec = self._ensure_session_record(sid)
        rec["updatedAt"] = time.strftime("%Y-%m-%d %H:%M:%S")

        sid_in_flight = sid in self.in_flight_sids
        sid_loading = sid in self._loading_sids

        if utype == "user_message_chunk":
            # `user_message_chunk` is ONLY emitted during `session/load` historical replay, never during live turns!
            if not sid_in_flight:
                self._replay_suppress_by_sid[sid] = time.monotonic() + 12.0
            return

        in_replay_window = bool(
            not sid_in_flight
            and (sid_loading or time.monotonic() < self._replay_suppress_by_sid.get(sid, 0.0))
        )
        if in_replay_window and utype in ("agent_thought_chunk", "agent_message_chunk", "tool_call", "tool_call_update"):
            # Extend per-session sliding quiet window while historical replay chunks are draining
            self._replay_suppress_by_sid[sid] = time.monotonic() + 8.0
            return

        if utype == "session_info_update":
            if upd.get("title"):
                rec["title"] = upd["title"]
                self._save_history()
            await self.broadcast({"type": "session_title", "sessionId": sid, "title": rec["title"]})

        elif utype == "agent_thought_chunk":
            chunk = (upd.get("content") or {}).get("text", "")
            if chunk and not sid_loading:
                turn = await self._ensure_active_turn_for_stream(sid)
                turn["thought"] += chunk
                await self.broadcast({"type": "thought_delta", "sessionId": sid, "delta": chunk})

        elif utype == "agent_message_chunk":
            chunk = (upd.get("content") or {}).get("text", "")
            if chunk and not sid_loading:
                # Guard against `agy acp` replaying an entire completed assistant turn chunk at turn boundary
                stripped = chunk.strip()
                if len(stripped) >= 60:
                    prev_ai_texts = [
                        (t.get("text") or "").strip()
                        for t in (rec["turns"] if not sid_in_flight else rec["turns"][-6:])
                        if t.get("role") == "assistant" and t.get("done")
                    ]
                    if any(stripped == pt or (len(pt) >= 80 and stripped in pt) for pt in prev_ai_texts):
                        return
                turn = await self._ensure_active_turn_for_stream(sid)
                if not turn.get("text") and (turn.get("thought") or turn.get("tools")) and turn.get("startedAt"):
                    turn["elapsedSec"] = max(1, round(time.time() - turn["startedAt"]))
                turn["text"] += chunk
                await self.broadcast({"type": "text_delta", "sessionId": sid, "delta": chunk})

        elif utype in ("tool_call", "tool_call_update"):
            if not sid_loading:
                turn = await self._ensure_active_turn_for_stream(sid)
                tc_id = upd.get("toolCallId") or f"tc-{len(turn['tools'])}"
                title = upd.get("title") or upd.get("kind") or "工具调用"
                status = upd.get("status") or ("running" if utype == "tool_call" else "completed")
                existing = next((t for t in turn["tools"] if t["id"] == tc_id), None)
                if existing:
                    if upd.get("title"):
                        existing["title"] = upd["title"]
                    if upd.get("status"):
                        existing["status"] = upd["status"]
                    title = existing["title"]
                    status = existing["status"]
                else:
                    turn["tools"].append({"id": tc_id, "title": title, "status": status})
                await self.broadcast({
                    "type": "tool_update",
                    "sessionId": sid,
                    "tool": {"id": tc_id, "title": title, "status": status},
                })
                if self._check_static_updated():
                    await self.broadcast({"type": "ui_updated"})

        elif utype == "config_option_update":
            if "configOptions" in upd:
                self.session_configs[sid] = upd["configOptions"]
                if sid == self.current_session_id:
                    self.config_options = upd["configOptions"]
                    await self.broadcast({"type": "config_options", "configOptions": self.config_options})

        elif utype == "available_commands_update":
            cmds = upd.get("availableCommands")
            self.available_commands = cmds if isinstance(cmds, list) else []
            if sid == self.current_session_id:
                await self.broadcast({"type": "available_commands", "commands": self.available_commands})

    async def send_prompt(self, text, attachments=None):
        text = (text or "").strip()
        attachments = attachments if isinstance(attachments, list) else []
        if not text and not attachments:
            return
        if not self.current_session_id:
            await self.new_session()

        sid = self.current_session_id
        await self._activate_acp_session(sid)

        if sid in self.in_flight_sids:
            await self.broadcast({"type": "error", "message": "当前会话上一条还在回复中，可点「停止」打断后再发"})
            return
        if sid in self.reactive_sids and not is_cascade_running(sid):
            self.reactive_sids.discard(sid)
        if sid in self.reactive_sids:
            await self.broadcast({"type": "error", "message": "当前会话后台唤醒回复正在输出中，可点「停止」或稍候再发"})
            return

        rec = self._ensure_session_record(sid)
        rec["draft"] = ""

        uploads_dir = STATE_DIR / "uploads"
        prompt_blocks = []
        saved_notes = []
        for idx, att in enumerate(attachments[:6]):
            if not isinstance(att, dict):
                continue
            raw_b64 = str(att.get("data") or "").strip()
            if "," in raw_b64 and raw_b64.startswith("data:"):
                raw_b64 = raw_b64.split(",", 1)[1]
            if not raw_b64:
                continue
            mime = str(att.get("mimeType") or "application/octet-stream").strip()
            orig_name = re.sub(r"[^a-zA-Z0-9._\u4e00-\u9fa5-]+", "_", str(att.get("name") or f"file_{idx}"))[:60]
            try:
                uploads_dir.mkdir(parents=True, exist_ok=True)
                fpath = uploads_dir / f"{int(time.time())}_{idx}_{orig_name}"
                fpath.write_bytes(base64.b64decode(raw_b64))
                saved_notes.append(f"[附件: {orig_name}](file://{fpath})")
                if mime.startswith("image/"):
                    prompt_blocks.append({"type": "image", "data": raw_b64, "mimeType": mime})
            except Exception as e:
                print(f"[warn] attachment save failed: {e}", flush=True)

        display_text = text
        if saved_notes:
            note_hdr = " ".join(saved_notes)
            display_text = f"{note_hdr}\n{text}".strip() if text else note_hdr
            acp_text = f"用户上传了本机附件（可直接用 read_file 读取）：{', '.join(saved_notes)}\n\n{text}".strip()
        else:
            acp_text = text
        prompt_blocks.append({"type": "text", "text": acp_text})

        clean_visible = (text or display_text).split("\n\n[A2UI 1.0 Render Hint:")[0].strip()
        one_line = " ".join(clean_visible.split())
        has_prev_user_turn = any(t.get("role") == "user" for t in rec.get("turns", []))
        if one_line and (not has_prev_user_turn or rec.get("title", "") in PLACEHOLDER_TITLES):
            rec["title"] = one_line[:20] + ("…" if len(one_line) > 20 else "")
            await self.broadcast({"type": "session_title", "sessionId": sid, "title": rec["title"]})

        if rec["turns"] and rec["turns"][-1].get("role") == "assistant" and not rec["turns"][-1].get("done"):
            rec["turns"][-1]["done"] = True

        rec["turns"].append({
            "role": "user",
            "text": display_text,
            "ts": time.strftime("%H:%M:%S"),
        })
        rec["turns"].append({
            "role": "assistant",
            "thought": "",
            "text": "",
            "tools": [],
            "done": False,
            "reactive": False,
            "startedAt": time.time(),
            "elapsedSec": 0,
            "ts": time.strftime("%H:%M:%S"),
        })
        self.in_flight_sids.add(sid)
        self.reactive_sids.discard(sid)

        # Sub-millisecond RAM fast path: broadcast `turn_start` & dispatch to ACP stdin BEFORE disk I/O!
        await self.broadcast({"type": "turn_start", "sessionId": sid, "userText": display_text})

        async def _run():
            ui_changed = False
            try:
                # Start ACP prompt write immediately, then snapshot static mtime & flush history off-thread
                prompt_task = asyncio.create_task(
                    self.rpc_call(
                        "session/prompt",
                        {
                            "sessionId": sid,
                            "prompt": prompt_blocks,
                        },
                        timeout=1800,
                    )
                )
                self._save_history()
                try:
                    self.static_mtime = await asyncio.to_thread(snapshot_static_mtime)
                except Exception:
                    pass
                res = await prompt_task
                stop_reason = (res or {}).get("stopReason", "end_turn")
            except Exception as e:
                turn = self._current_assistant_turn(sid)
                turn["text"] += f"\n\n⚠️ 请求异常: `{e}`"
                stop_reason = "error"
            finally:
                if rec["turns"] and rec["turns"][-1]["role"] == "assistant":
                    aturn = rec["turns"][-1]
                    if not aturn.get("elapsedSec") and (aturn.get("thought") or aturn.get("tools")) and aturn.get("startedAt"):
                        aturn["elapsedSec"] = max(1, round(time.time() - aturn["startedAt"]))
                    aturn["done"] = True
                self.in_flight_sids.discard(sid)
                self._save_history()
                if self._check_static_updated():
                    ui_changed = True
                await self.broadcast({
                    "type": "turn_done",
                    "sessionId": sid,
                    "stopReason": stop_reason,
                    "uiChanged": ui_changed,
                })

        asyncio.create_task(_run())

    async def cancel_prompt(self):
        sid = self.current_session_id
        if sid:
            await self.rpc_notify("session/cancel", {"sessionId": sid})
        if sid and sid in self.reactive_sids and sid not in self.in_flight_sids:
            self.reactive_sids.discard(sid)
            if sid in self.sessions_log:
                turns = self.sessions_log[sid].get("turns", [])
                if turns and turns[-1].get("role") == "assistant":
                    turns[-1]["done"] = True
                self._save_history()
            await self.broadcast({
                "type": "turn_done",
                "sessionId": sid,
                "stopReason": "cancelled",
                "uiChanged": False,
            })

    async def set_config(self, config_id, value):
        sid = self.current_session_id
        if not sid:
            return
        try:
            await self._activate_acp_session(sid)
            res = await self.rpc_call(
                "session/set_config_option",
                {"sessionId": sid, "configId": config_id, "value": value},
            )
            if isinstance(res, dict) and "configOptions" in res:
                self.config_options = res["configOptions"]
                self.session_configs[sid] = res["configOptions"]
            if config_id == "model" and value == "gemini-4-neon":
                eff_cfg = next((c for c in self.config_options if c.get("id") == "thought_level"), None)
                if eff_cfg and eff_cfg.get("currentValue") != "xhigh":
                    if any(o.get("value") == "xhigh" for o in (eff_cfg.get("options") or [])):
                        res2 = await self.rpc_call(
                            "session/set_config_option",
                            {"sessionId": sid, "configId": "thought_level", "value": "xhigh"},
                        )
                        if isinstance(res2, dict) and "configOptions" in res2:
                            self.config_options = res2["configOptions"]
                            self.session_configs[sid] = res2["configOptions"]
            await self.broadcast(self.get_full_state())
        except Exception as e:
            await self.broadcast({"type": "error", "message": f"设置项更新失败: {e}"})

    def get_full_state(self):
        sid = self.current_session_id
        if sid and not self.is_sid_busy(sid):
            self._reconcile_turns_with_transcript(sid)
        rec = self.sessions_log.get(sid, {"sessionId": sid, "title": "新对话", "turns": []})

        root_rows, excluded_sids = query_root_summaries(limit=35)
        root_by_id = {r["sessionId"]: r for r in (root_rows or [])}

        merged_sessions = []
        seen = set()

        for k, v in reversed(list(self.sessions_log.items())):
            if k != sid:
                if k in excluded_sids:
                    continue
                t_cand = (v.get("title") or "").strip()
                t_len = len(v.get("turns", []))
                if t_cand in PROBE_TITLES_NOISE:
                    continue
                if root_rows is not None and k not in root_by_id and t_len == 0:
                    continue
            seen.add(k)
            local_title = (v.get("title") or "").strip()
            db_info = root_by_id.get(k)
            if (not local_title or local_title in PLACEHOLDER_TITLES) and db_info and db_info["title"]:
                title = db_info["title"]
            else:
                title = local_title or "新对话"
            if k != sid and title in PROBE_TITLES_NOISE:
                continue
            merged_sessions.append({
                "sessionId": k,
                "title": title,
                "updatedAt": v.get("updatedAt") or (db_info["updatedAt"] if db_info else ""),
                "turnCount": len(v.get("turns", [])),
                "pinned": bool(v.get("pinned")),
            })

        if root_rows is not None:
            for r in root_rows:
                rk = r["sessionId"]
                if rk in seen or rk in excluded_sids:
                    continue
                if r["stepCount"] <= 0 and not r["title"]:
                    continue
                seen.add(rk)
                merged_sessions.append({
                    "sessionId": rk,
                    "title": r["title"] or "历史对话",
                    "updatedAt": r["updatedAt"],
                    "turnCount": 0,
                    "pinned": False,
                })
        else:
            for s in self.acp_sessions:
                sk = s.get("sessionId")
                if sk and sk not in seen and sk not in excluded_sids:
                    seen.add(sk)
                    merged_sessions.append({
                        "sessionId": sk,
                        "title": s.get("title") or "历史对话",
                        "updatedAt": s.get("updatedAt", ""),
                        "turnCount": 0,
                        "pinned": False,
                    })

        merged_sessions.sort(key=lambda item: 0 if item.get("pinned") else 1)

        return {
            "type": "sync_state",
            "sessionId": sid,
            "session": rec,
            "busy": self.is_sid_busy(sid or ""),
            "busySessionIds": list(self.in_flight_sids | self.reactive_sids),
            "autoApprove": self.auto_approve,
            "configOptions": self.config_options,
            "availableCommands": self.available_commands,
            "sessions": merged_sessions[:30],
            "pendingPermissions": [
                {"rpcId": k, "params": v} for k, v in self.pending_permissions.items()
            ],
            "hasLkgBackup": LKG_STATIC_DIR.is_dir() or INDEX_LKG.exists(),
            "swarm": self.current_swarm_payload(sid),
        }


class WSConnection:
    MAX_MESSAGE_BYTES = 32 * 1024 * 1024

    def __init__(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
        self.reader = reader
        self.writer = writer
        self.closed = False

    async def send_text(self, text: str):
        if self.closed:
            raise ConnectionError("closed")
        data = text.encode("utf-8")
        header = bytearray([0x81])
        n = len(data)
        if n < 126:
            header.append(n)
        elif n < 65536:
            header.append(126)
            header.extend(struct.pack("!H", n))
        else:
            header.append(127)
            header.extend(struct.pack("!Q", n))
        self.writer.write(bytes(header) + data)
        await self.writer.drain()

    async def _send_pong(self, payload: bytes):
        if self.closed:
            return
        body = payload[:125]
        self.writer.write(bytes([0x8A, len(body)]) + body)
        await self.writer.drain()

    async def _recv_raw_frame(self):
        b1, b2 = await self.reader.readexactly(2)
        fin = bool(b1 & 0x80)
        opcode = b1 & 0x0F
        masked = bool(b2 & 0x80)
        length = b2 & 0x7F
        if length == 126:
            (length,) = struct.unpack("!H", await self.reader.readexactly(2))
        elif length == 127:
            (length,) = struct.unpack("!Q", await self.reader.readexactly(8))
        if length > self.MAX_MESSAGE_BYTES:
            raise ConnectionError(f"WebSocket frame too large ({length} bytes)")
        mask = await self.reader.readexactly(4) if masked else None
        payload = await self.reader.readexactly(length)
        if mask and length:
            mask_rep = (mask * ((length + 3) // 4))[:length]
            payload = (int.from_bytes(payload, "big") ^ int.from_bytes(mask_rep, "big")).to_bytes(length, "big")
        return fin, opcode, payload

    async def recv_frame(self):
        """Read and reassemble a full RFC 6455 message across continuation frames while handling interleaved control frames inline."""
        msg_opcode = None
        fragments = None
        while True:
            fin, opcode, payload = await self._recv_raw_frame()
            if opcode >= 0x8:
                if not fin:
                    raise ConnectionError("RFC 6455 protocol error: fragmented control frame")
                if opcode == 0x8:
                    return 0x8, payload
                if opcode == 0x9:
                    await self._send_pong(payload)
                    continue
                # 0xA pong or reserved control frame: ignore inline without disturbing active fragments
                continue

            if opcode in (0x1, 0x2):
                if msg_opcode is not None:
                    raise ConnectionError("RFC 6455 protocol error: new data frame before FIN")
                if fin:
                    return opcode, payload
                msg_opcode = opcode
                fragments = bytearray(payload)
                continue

            if opcode == 0x0:
                if msg_opcode is None or fragments is None:
                    raise ConnectionError("RFC 6455 protocol error: unexpected continuation frame")
                if len(fragments) + len(payload) > self.MAX_MESSAGE_BYTES:
                    raise ConnectionError("WebSocket reassembled message exceeds 32MB limit")
                fragments.extend(payload)
                if fin:
                    done_op = msg_opcode
                    done_data = bytes(fragments)
                    msg_opcode = None
                    fragments = None
                    return done_op, done_data
                continue

            raise ConnectionError(f"Unsupported WebSocket opcode: {opcode:#x}")

    async def close(self):
        if not self.closed:
            self.closed = True
            try:
                self.writer.close()
                await self.writer.wait_closed()
            except Exception:
                pass


bridge = ACPBridge()
_last_recents_hide_ts = 0.0


def _maybe_hide_operit_recents() -> None:
    global _last_recents_hide_ts
    now = time.monotonic()
    if now - _last_recents_hide_ts < 60.0:
        return
    _last_recents_hide_ts = now
    for cmd in (
        ["/usr/local/bin/operit-recents", "hide"],
        ["/usr/local/bin/operit-keepalive", "invisible"],
    ):
        if os.path.exists(cmd[0]):
            try:
                subprocess.Popen(
                    cmd,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
            except OSError:
                pass


async def handle_ws(reader: asyncio.StreamReader, writer: asyncio.StreamWriter, key: str):
    _maybe_hide_operit_recents()
    accept = base64.b64encode(
        hashlib.sha1((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode("ascii")).digest()
    ).decode("ascii")
    resp = (
        "HTTP/1.1 101 Switching Protocols\r\n"
        "Upgrade: websocket\r\n"
        "Connection: Upgrade\r\n"
        f"Sec-WebSocket-Accept: {accept}\r\n\r\n"
    )
    writer.write(resp.encode("utf-8"))
    await writer.drain()

    ws = WSConnection(reader, writer)
    bridge.clients.add(ws)
    try:
        await bridge.start()
        await ws.send_text(json.dumps(bridge.get_full_state(), ensure_ascii=False))
        while True:
            opcode, payload = await ws.recv_frame()
            if opcode == 0x8:
                break
            if opcode == 0x9:
                writer.write(bytes([0x8A, len(payload)]) + payload)
                await writer.drain()
                continue
            if opcode == 0x1:
                msg = json.loads(payload.decode("utf-8", errors="replace"))
                act = msg.get("action")
                if act == "ping":
                    await ws.send_text(json.dumps({"type": "pong", "ts": msg.get("ts", 0)}))
                elif act == "prompt":
                    await bridge.send_prompt(msg.get("text", ""), msg.get("attachments"))
                elif act == "delete_session":
                    del_sid = str(msg.get("sessionId") or "").strip()
                    if del_sid and del_sid != bridge.current_session_id and del_sid in bridge.sessions_log:
                        bridge.sessions_log.pop(del_sid, None)
                        bridge._save_history()
                        await bridge.broadcast(bridge.get_full_state())
                elif act == "rename_session":
                    ren_sid = str(msg.get("sessionId") or "").strip()
                    new_t = str(msg.get("title") or "").strip()[:48]
                    if ren_sid and new_t:
                        rec = bridge._ensure_session_record(ren_sid, new_t)
                        rec["title"] = new_t
                        bridge._save_history()
                        await bridge.broadcast(bridge.get_full_state())
                elif act == "pin_session":
                    pin_sid = str(msg.get("sessionId") or "").strip()
                    if pin_sid:
                        rec = bridge._ensure_session_record(pin_sid, "历史对话")
                        if "pinned" in msg:
                            rec["pinned"] = bool(msg.get("pinned"))
                        else:
                            rec["pinned"] = not bool(rec.get("pinned"))
                        bridge._save_history()
                        await bridge.broadcast(bridge.get_full_state())
                elif act == "cancel":
                    await bridge.cancel_prompt()
                elif act == "new_session":
                    await bridge.new_session()
                elif act == "switch_session":
                    await bridge.switch_session(msg.get("sessionId", ""))
                elif act == "set_auto_approve":
                    bridge.auto_approve = bool(msg.get("value"))
                    await bridge.broadcast(bridge.get_full_state())
                elif act == "resolve_permission":
                    await bridge.resolve_permission(int(msg["rpcId"]), msg["optionId"])
                elif act == "set_config":
                    await bridge.set_config(msg["configId"], msg["value"])
                elif act == "backup_lkg":
                    backup_static_lkg()
                    await bridge.broadcast({"type": "toast", "message": "✅ 已保存整套前端静态资源快照 (LKG)"})
                elif act == "rollback_lkg":
                    if restore_static_lkg():
                        bridge.static_mtime = snapshot_static_mtime()
                        await bridge.broadcast({"type": "ui_updated", "forceReload": True})
                    else:
                        await bridge.broadcast({"type": "toast", "message": "暂无可回滚的快照备份"})
    except (asyncio.IncompleteReadError, ConnectionError):
        pass
    except Exception as e:
        print(f"[ws-err] {e}", flush=True)
    finally:
        bridge.clients.discard(ws)
        await ws.close()


async def send_http(writer, status, content_type, body: bytes):
    hdr = (
        f"HTTP/1.1 {status}\r\n"
        f"Content-Type: {content_type}\r\n"
        f"Content-Length: {len(body)}\r\n"
        "Cache-Control: no-store\r\n"
        "Connection: close\r\n\r\n"
    ).encode("utf-8")
    writer.write(hdr + body)
    await writer.drain()
    writer.close()


async def send_json(writer, status: str, obj: dict):
    await send_http(writer, status, "application/json; charset=utf-8", json.dumps(obj, ensure_ascii=False).encode("utf-8"))


async def handle_client(reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
    sock = writer.get_extra_info("socket")
    if sock is not None:
        try:
            sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        except Exception:
            pass
    try:
        raw_head = await asyncio.wait_for(reader.readuntil(b"\r\n\r\n"), timeout=10)
    except Exception:
        writer.close()
        return

    lines = raw_head.decode("utf-8", errors="replace").split("\r\n")
    if not lines or len(lines[0].split()) < 2:
        writer.close()
        return
    method, target = lines[0].split()[:2]
    method = method.upper()
    headers = {}
    for ln in lines[1:]:
        if ":" in ln:
            k, v = ln.split(":", 1)
            headers[k.strip().lower()] = v.strip()

    parsed = urlparse(target)
    path = parsed.path
    peer = writer.get_extra_info("peername")
    peer_ip = str(peer[0]) if isinstance(peer, tuple) and peer else "127.0.0.1"
    is_loopback = peer_ip in ("127.0.0.1", "::1", "::ffff:127.0.0.1")

    if not is_loopback and LAN_KEY:
        q_early = parse_qs(parsed.query)
        q_key = (q_early.get("key") or [""])[0].strip()
        cookie_hdr = headers.get("cookie", "")
        has_cookie = f"agy_lan_key={LAN_KEY}" in cookie_hdr
        if q_key == LAN_KEY and not has_cookie and method == "GET" and headers.get("upgrade", "").lower() != "websocket":
            redir = (
                f"HTTP/1.1 302 Found\r\n"
                f"Set-Cookie: agy_lan_key={LAN_KEY}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax\r\n"
                f"Location: {path or '/'}\r\n"
                "Connection: close\r\n\r\n"
            ).encode("utf-8")
            writer.write(redir)
            await writer.drain()
            writer.close()
            return
        if not has_cookie and q_key != LAN_KEY:
            await send_http(
                writer,
                "403 Forbidden",
                "text/plain; charset=utf-8",
                b"403 Forbidden: Append ?key=<ACP_LAN_KEY> from `start-acp --lan` to authorize LAN browser.",
            )
            return

    if path == "/ws" and headers.get("upgrade", "").lower() == "websocket":
        await handle_ws(reader, writer, headers.get("sec-websocket-key", ""))
        return

    content_len = 0
    try:
        content_len = min(int(headers.get("content-length", "0") or 0), 8 * 1024 * 1024)
    except ValueError:
        content_len = 0
    req_body = b""
    if content_len > 0:
        try:
            req_body = await asyncio.wait_for(reader.readexactly(content_len), timeout=10)
        except Exception:
            await send_json(writer, "400 Bad Request", {"ok": False, "error": "Incomplete request body"})
            return

    if path.startswith("/api/local_file"):
        if await handle_local_file_routes(method, path, parsed.query, req_body, writer):
            return

    if path == "/api/health":
        await send_json(writer, "200 OK", {
            "ok": True,
            "pid": os.getpid(),
            "sessionId": bridge.current_session_id,
            "acpAlive": bool(bridge.proc and bridge.proc.returncode is None),
        })
        return

    if path == "/api/system" and method == "GET":
        q = parse_qs(parsed.query)
        check_remote = (q.get("check") or ["0"])[0] in ("1", "true", "yes")
        force_remote = (q.get("force") or ["0"])[0] in ("1", "true", "yes")
        info = await asyncio.to_thread(
            _sync_build_system_info,
            check_remote,
            force_remote,
            bool(bridge.busy),
            bool(bridge.proc and bridge.proc.returncode is None),
        )
        await send_json(writer, "200 OK", info)
        return

    if path == "/api/system/update_agy" and method == "POST":
        try:
            payload = json.loads(req_body.decode("utf-8", errors="replace") or "{}")
        except Exception:
            payload = {}
        if bridge.busy and not payload.get("force"):
            await send_json(writer, "409 Conflict", {"ok": False, "error": "AI 正在回复中，请等待本轮完成后再更新 agy"})
            return
        if _AGY_UPDATE_LOCK.locked():
            await send_json(writer, "409 Conflict", {"ok": False, "error": "更新任务正在进行中，请稍候"})
            return
        async with _AGY_UPDATE_LOCK:
            res = await asyncio.to_thread(_sync_run_agy_update)
        await send_json(writer, "200 OK" if res.get("ok") else "500 Internal Server Error", res)
        return

    if path == "/api/system/restart" and method == "POST":
        try:
            payload = json.loads(req_body.decode("utf-8", errors="replace") or "{}")
        except Exception:
            payload = {}
        if bridge.busy and not payload.get("force"):
            await send_json(writer, "409 Conflict", {"ok": False, "error": "AI 正在回复中，请等回复结束后再重启服务端"})
            return
        lan_flag = " --lan" if HOST == "0.0.0.0" else ""
        restart_cmd = f"sleep 0.45 && kill -TERM {os.getpid()} 2>/dev/null || true; sleep 0.6; {sys.executable} {BASE_DIR / 'server.py'} >> {STATE_DIR / 'acp_cockpit.log'} 2>&1"
        env = os.environ.copy()
        env["HOME"] = str(Path.home())
        env["PATH"] = f"{Path.home()}/.gemini/antigravity-cli/bin:{Path.home()}/.local/bin:" + env.get("PATH", "/usr/local/bin:/usr/bin:/bin")
        subprocess.Popen(
            ["/bin/bash", "-c", restart_cmd],
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            env=env,
            start_new_session=True,
        )
        await send_json(writer, "200 OK", {
            "ok": True,
            "restarting": True,
            "oldPid": os.getpid(),
        })
        return

    if path == "/api/apps":
        if method == "GET":
            await send_json(writer, "200 OK", {"ok": True, "apps": list_mini_apps()})
            return
        if method == "POST":
            try:
                payload = json.loads(req_body.decode("utf-8", errors="replace") or "{}")
                entry = save_mini_app_to_disk(payload)
                bridge.static_mtime = snapshot_static_mtime()
                await send_json(writer, "200 OK", {"ok": True, "app": entry})
            except Exception as e:
                await send_json(writer, "400 Bad Request", {"ok": False, "error": str(e)})
            return

    if path == "/api/edge_tabs" and method == "GET":
        res = await fetch_edge_tabs_payload()
        await send_json(writer, "200 OK", res)
        return

    if path == "/api/search" and method == "GET":
        q = parse_qs(parsed.query)
        raw_q = (q.get("q") or [""])[0]
        scope = (q.get("scope") or ["all"])[0]
        try:
            limit = int((q.get("limit") or ["25"])[0])
        except ValueError:
            limit = 25
        res = await asyncio.to_thread(search_sessions, raw_q, scope, limit, bridge.sessions_log)
        await send_json(writer, "200 OK", res)
        return

    if path in ("/api/swarm", "/api/swarm_plus") and method == "GET":
        q = parse_qs(parsed.query)
        target_sid = (q.get("sessionId") or [""])[0].strip() or bridge.current_session_id
        payload = await asyncio.to_thread(bridge.current_swarm_payload, target_sid)
        await send_json(writer, "200 OK", payload)
        return

    if path == "/api/quota" and method == "GET":
        q = parse_qs(parsed.query)
        force = (q.get("force") or ["0"])[0] in ("1", "true", "yes")
        res = await fetch_quota_payload(force=force)
        await send_json(writer, "200 OK", res)
        return

    if path == "/api/translate":
        if method == "OPTIONS":
            hdr = (
                b"HTTP/1.1 204 No Content\r\n"
                b"Access-Control-Allow-Origin: *\r\n"
                b"Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n"
                b"Access-Control-Allow-Headers: Content-Type, Accept\r\n"
                b"Connection: close\r\n\r\n"
            )
            writer.write(hdr)
            await writer.drain()
            writer.close()
            return
        if method == "GET":
            q = parse_qs(parsed.query)
            q_list = q.get("q") or q.get("text") or []
            tl = (q.get("to") or ["zh-CN"])[0]
            payload = {"text": q_list[0], "to": tl} if len(q_list) == 1 else {"paragraphs": q_list, "to": tl}
            res = await asyncio.to_thread(handle_translate_payload, payload)
            await send_json(writer, "200 OK" if res.get("ok") else "502 Bad Gateway", res)
            return
        if method == "POST":
            try:
                payload = json.loads(req_body.decode("utf-8", errors="replace") or "{}")
            except Exception as e:
                await send_json(writer, "400 Bad Request", {"ok": False, "error": f"Invalid JSON: {e}"})
                return
            res = await asyncio.to_thread(handle_translate_payload, payload)
            await send_json(writer, "200 OK" if res.get("ok") else "502 Bad Gateway", res)
            return

    if path == "/api/share" and method == "POST":
        ctype_req = headers.get("content-type", "").lower()
        data = {}
        try:
            if "application/json" in ctype_req:
                data = json.loads(req_body.decode("utf-8", errors="replace") or "{}")
            else:
                q = parse_qs(req_body.decode("utf-8", errors="replace"))
                data = {k: (v[0] if v else "") for k, v in q.items()}
        except Exception as e:
            await send_json(writer, "400 Bad Request", {"ok": False, "error": f"Invalid share payload: {e}"})
            return

        title = str(data.get("title") or "").strip()
        text = str(data.get("text") or "").strip()
        url = str(data.get("url") or "").strip()
        parts = [p for p in (title, text, url) if p]
        composed = "\n".join(parts).strip()
        if not composed:
            await send_json(writer, "400 Bad Request", {"ok": False, "error": "Empty share content"})
            return

        await bridge.start()
        auto_sent = False
        if data.get("autoSend") and not bridge.busy:
            await bridge.send_prompt(composed)
            auto_sent = True
        else:
            if not bridge.current_session_id:
                await bridge.new_session()
            rec = bridge._ensure_session_record(bridge.current_session_id)
            rec["draft"] = composed
            bridge._save_history()
            await bridge.broadcast({"type": "shared_payload", "title": title, "text": composed, "url": url})

        if "text/html" in headers.get("accept", "").lower() and "application/json" not in ctype_req:
            hdr = b"HTTP/1.1 302 Found\r\nLocation: /\r\nConnection: close\r\n\r\n"
            writer.write(hdr)
            await writer.drain()
            writer.close()
            return

        await send_json(writer, "200 OK", {
            "ok": True,
            "sessionId": bridge.current_session_id,
            "autoSent": auto_sent,
        })
        return

    if path == "/api/rollback":
        restore_static_lkg()
        bridge.static_mtime = snapshot_static_mtime()
        hdr = b"HTTP/1.1 302 Found\r\nLocation: /\r\nConnection: close\r\n\r\n"
        writer.write(hdr)
        await writer.drain()
        writer.close()
        return

    rel = "index.html" if path in ("/", "") else path.lstrip("/")
    fpath = (STATIC_DIR / rel).resolve()
    if not str(fpath).startswith(str(STATIC_DIR.resolve())) or not fpath.is_file():
        await send_http(writer, "404 Not Found", "text/plain; charset=utf-8", b"Not Found")
        return

    ctype, _ = mimetypes.guess_type(str(fpath))
    if fpath.suffix == ".webmanifest" or fpath.name == "manifest.json":
        ctype = "application/manifest+json; charset=utf-8"
    elif fpath.suffix == ".html":
        ctype = "text/html; charset=utf-8"
    elif fpath.suffix in (".js", ".mjs"):
        ctype = "application/javascript; charset=utf-8"
    elif fpath.suffix == ".json":
        ctype = "application/json; charset=utf-8"
    elif fpath.suffix == ".svg":
        ctype = "image/svg+xml"

    await send_http(writer, "200 OK", ctype or "application/octet-stream", fpath.read_bytes())


async def main():
    if not LKG_STATIC_DIR.is_dir() and INDEX_HTML.exists():
        backup_static_lkg()
    await bridge.start()
    asyncio.create_task(asyncio.to_thread(sync_search_index, bridge.sessions_log, False))
    asyncio.create_task(asyncio.to_thread(ensure_translate_sidecar_daemon))
    server = await asyncio.start_server(handle_client, HOST, PORT, reuse_address=True)
    print(f"[READY] Antigravity ACP Cockpit listening on http://{HOST}:{PORT}", flush=True)
    stop_ev = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, stop_ev.set)
        except NotImplementedError:
            pass
    try:
        await stop_ev.wait()
    finally:
        server.close()
        for ws in list(bridge.clients):
            try:
                await ws.close()
            except Exception:
                pass
        if bridge.proc and bridge.proc.returncode is None:
            try:
                bridge.proc.terminate()
                await asyncio.wait_for(bridge.proc.wait(), timeout=2.0)
            except Exception:
                try:
                    bridge.proc.kill()
                except Exception:
                    pass


if __name__ == "__main__":
    asyncio.run(main())
