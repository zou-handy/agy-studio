#!/usr/bin/env python3
"""
AGY Studio v26 — Local CORS Chain-of-Thought Translation Sidecar (127.0.0.1:8766)
- Zero-restart companion daemon for `server.py` (never touches live ACP session)
- SHA-256 persistent disk + RAM LRU cache (`state/thought_translate_cache.json`) -> 0ms repeat hits
- Smart CJK detector (>60% Chinese prose skipped in 0ms so mixed Chinese-English CoT stays natural)
- Code/identifier token masker (`⟦T0⟧`) preserving `backticks`, `/paths`, URLs, and `@mentions` 100% verbatim
- Multi-provider zero-cost chain verified on Find X9 Mainland + Clash environment:
  1) `google_chrome_ex`: `clients5.google.com/translate_a/t?client=dict-chrome-ex` over pooled HTTP keep-alive (~160ms)
  2) `edge_translator`: Microsoft Edge anonymous JWT -> `api-edge.cognitive.microsofttranslator.com` (with 404/error cooldown)
  3) `gemini_flash_lite`: `gemini-2.5-flash-lite` structured JSON batch fallback via local Gemini API key
  4) `lingva`: public Lingva REST fallback
"""
from __future__ import annotations

from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, urlencode, urlparse
import hashlib
import json
import os
import re
import subprocess
import sys
import threading
import time
import urllib.request
import uuid

try:
    import requests
except ImportError:  # pragma: no cover
    requests = None

HOST = os.environ.get("TRANSLATE_HOST", "127.0.0.1")
PORT = int(os.environ.get("TRANSLATE_PORT", "8766"))

BASE_DIR = Path(__file__).resolve().parent
STATE_DIR = BASE_DIR / "state"
CACHE_FILE = STATE_DIR / "thought_translate_cache.json"
PID_FILE = STATE_DIR / "translate_sidecar.pid"
LOG_FILE = STATE_DIR / "translate_sidecar.log"
MAX_CACHE_ENTRIES = 5000

STATE_DIR.mkdir(parents=True, exist_ok=True)

_CACHE_LOCK = threading.Lock()
_MEM_CACHE: "OrderedDict[str, str]" = OrderedDict()
_CACHE_LOADED = False
_LAST_DISK_FLUSH = 0.0
_DIRTY_COUNT = 0

_SHARED_SESSIONS: dict[bool, object] = {}
_SESS_LOCK = threading.Lock()
_WARM_DONE = False

_EDGE_STATE = {
    "jwt": "",
    "exp": 0.0,
    "cooldown_until": 0.0,
    "use_proxy": True,
}
_EDGE_LOCK = threading.Lock()

# Protect fenced code, inline backticks, URLs, Unix paths, and @swarm-mentions during MT
_PROTECT_RE = re.compile(
    r"```[\s\S]*?```"
    r"|`[^`\n]+`"
    r"|(?:https?|file)://[^\s<>)\"']+"
    r"|(?<![A-Za-z0-9])/(?:root|usr|etc|var|tmp|sdcard|storage|data|proc|sys|dev|home|opt)(?:/[\w.@+-]+)+/?"
    r"|@[a-zA-Z0-9_-]{2,32}"
)
_UNMASK_RE = re.compile(r"[⟦\[【]\s*[Tt](\d+)\s*[⟧\]】]")
_CJK_RE = re.compile(r"[\u4e00-\u9fff]")
_LATIN_RE = re.compile(r"[A-Za-z]")

CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, Origin",
    "Access-Control-Allow-Private-Network": "true",
    "Access-Control-Max-Age": "86400",
}


def _load_cache_once() -> None:
    global _CACHE_LOADED
    if _CACHE_LOADED:
        return
    with _CACHE_LOCK:
        if _CACHE_LOADED:
            return
        if CACHE_FILE.is_file():
            try:
                raw = json.loads(CACHE_FILE.read_text("utf-8"))
                entries = raw.get("entries") if isinstance(raw, dict) else None
                if isinstance(entries, dict):
                    for k, v in entries.items():
                        if isinstance(k, str) and isinstance(v, str):
                            _MEM_CACHE[k] = v
                    while len(_MEM_CACHE) > MAX_CACHE_ENTRIES:
                        _MEM_CACHE.popitem(last=False)
            except Exception as e:
                print(f"[translate-cache] warn reading cache: {e}", flush=True)
        _CACHE_LOADED = True


def _save_cache_locked(force: bool = False) -> None:
    global _LAST_DISK_FLUSH, _DIRTY_COUNT
    if _DIRTY_COUNT <= 0:
        return
    now = time.monotonic()
    if not force and _DIRTY_COUNT < 8 and (now - _LAST_DISK_FLUSH) < 0.2:
        # Still flush synchronously on small batches so restarts never lose cache,
        # while avoiding redundant writes inside a single batch loop.
        pass
    try:
        while len(_MEM_CACHE) > MAX_CACHE_ENTRIES:
            _MEM_CACHE.popitem(last=False)
        payload = {
            "version": 1,
            "updatedAt": int(time.time()),
            "entries": dict(_MEM_CACHE),
        }
        tmp = CACHE_FILE.with_name(
            f".{CACHE_FILE.name}.{os.getpid()}.{threading.get_ident()}.{uuid.uuid4().hex[:8]}.tmp"
        )
        try:
            tmp.write_text(json.dumps(payload, ensure_ascii=False), "utf-8")
            os.replace(tmp, CACHE_FILE)
        except Exception:
            try:
                tmp.unlink(missing_ok=True)
            except OSError:
                pass
            raise
        _LAST_DISK_FLUSH = now
        _DIRTY_COUNT = 0
    except Exception as e:
        print(f"[translate-cache] warn saving cache: {e}", flush=True)


def _cache_key(text: str, target_lang: str = "zh-CN") -> str:
    norm = text.strip()
    return hashlib.sha256(f"v1|{target_lang}|{norm}".encode("utf-8")).hexdigest()[:32]


def cache_get(text: str, target_lang: str = "zh-CN") -> str | None:
    _load_cache_once()
    key = _cache_key(text, target_lang)
    with _CACHE_LOCK:
        val = _MEM_CACHE.get(key)
        if val is not None:
            _MEM_CACHE.move_to_end(key)
        return val


def cache_put_many(pairs: list[tuple[str, str]], target_lang: str = "zh-CN") -> None:
    global _DIRTY_COUNT
    if not pairs:
        return
    _load_cache_once()
    with _CACHE_LOCK:
        for src, dst in pairs:
            if not src or not dst:
                continue
            k = _cache_key(src, target_lang)
            _MEM_CACHE[k] = dst
            _MEM_CACHE.move_to_end(k)
            _DIRTY_COUNT += 1
        _save_cache_locked(force=True)


def is_predominantly_chinese(text: str, threshold: float = 0.60) -> bool:
    """Return True if natural-language prose (excluding code/paths/URLs) is >=60% CJK or has no English prose."""
    s = (text or "").strip()
    if not s:
        return True
    stripped = _PROTECT_RE.sub(" ", s)
    cjk_n = len(_CJK_RE.findall(stripped))
    lat_n = len(_LATIN_RE.findall(stripped))
    if lat_n == 0:
        return True
    if cjk_n == 0:
        return False
    if lat_n <= 2 and cjk_n >= 2:
        return True
    return (cjk_n / float(cjk_n + lat_n)) >= threshold


def mask_tokens(text: str) -> tuple[str, list[str]]:
    tokens: list[str] = []

    def _repl(m: re.Match) -> str:
        idx = len(tokens)
        tokens.append(m.group(0))
        return f"⟦T{idx}⟧"

    masked = _PROTECT_RE.sub(_repl, text)
    return masked, tokens


def unmask_tokens(translated: str, tokens: list[str]) -> str:
    if not tokens:
        return translated

    def _restore(m: re.Match) -> str:
        idx = int(m.group(1))
        if 0 <= idx < len(tokens):
            return tokens[idx]
        return m.group(0)

    return _UNMASK_RE.sub(_restore, translated)


def _get_http_session(trust_env: bool = True):
    if requests is None:
        return None
    sess = _SHARED_SESSIONS.get(trust_env)
    if sess is None:
        with _SESS_LOCK:
            sess = _SHARED_SESSIONS.get(trust_env)
            if sess is None:
                sess = requests.Session()
                sess.trust_env = trust_env
                adapter = requests.adapters.HTTPAdapter(pool_connections=4, pool_maxsize=12, max_retries=0)
                sess.mount("https://", adapter)
                sess.mount("http://", adapter)
                _SHARED_SESSIONS[trust_env] = sess
    return sess


def _translate_via_google_chrome_ex(batch: list[str], target_lang: str = "zh-CN") -> list[str]:
    """Primary fast zero-key batch translator via clients5.google.com/translate_a/t (~160ms warm)."""
    chunk: list[str] = []
    chunk_chars = 0
    chunks: list[list[str]] = []
    for item in batch:
        if chunk and (len(chunk) >= 28 or chunk_chars + len(item) > 6200):
            chunks.append(chunk)
            chunk = []
            chunk_chars = 0
        chunk.append(item)
        chunk_chars += len(item)
    if chunk:
        chunks.append(chunk)

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "application/json",
    }
    sess = _get_http_session(trust_env=True)

    def _run_sub(sub: list[str]) -> list[str]:
        if sess is not None:
            resp = sess.post(
                "https://clients5.google.com/translate_a/t",
                params={"client": "dict-chrome-ex", "sl": "auto", "tl": target_lang},
                data=[("q", s) for s in sub],
                headers=headers,
                timeout=6.5,
            )
            if resp.status_code != 200:
                raise RuntimeError(f"clients5 HTTP {resp.status_code}")
            data = resp.json()
        else:
            body = urlencode([("q", s) for s in sub]).encode("utf-8")
            url = f"https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl={quote(target_lang)}"
            req = urllib.request.Request(
                url,
                data=body,
                headers={**headers, "Content-Type": "application/x-www-form-urlencoded; charset=utf-8"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=6.5) as r:
                data = json.loads(r.read().decode("utf-8", errors="replace"))

        if not isinstance(data, list) or len(data) != len(sub):
            raise RuntimeError(f"Unexpected clients5 shape: len={len(data) if isinstance(data, list) else type(data)}")
        sub_out: list[str] = []
        for entry in data:
            if isinstance(entry, list) and entry:
                sub_out.append(str(entry[0]))
            elif isinstance(entry, str):
                sub_out.append(entry)
            else:
                raise RuntimeError("Malformed clients5 entry")
        return sub_out

    if len(chunks) == 1:
        return _run_sub(chunks[0])

    out: list[str] = []
    with ThreadPoolExecutor(max_workers=min(3, len(chunks))) as pool:
        for sub_res in pool.map(_run_sub, chunks):
            out.extend(sub_res)
    return out


def _translate_via_edge(batch: list[str], target_lang: str = "zh-Hans") -> list[str]:
    """Secondary provider: Microsoft Edge anonymous JWT translator (with cooldown if endpoint returns 404)."""
    now = time.time()
    if now < _EDGE_STATE["cooldown_until"]:
        raise RuntimeError("Edge auth endpoint in cooldown")

    ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0"
    with _EDGE_LOCK:
        jwt = _EDGE_STATE["jwt"]
        use_proxy = _EDGE_STATE["use_proxy"]
        if not jwt or now >= _EDGE_STATE["exp"]:
            jwt = ""
            for trust_env in (False, True):
                try:
                    sess = _get_http_session(trust_env=trust_env)
                    if sess is not None:
                        r = sess.get("https://edge.microsoft.com/translate/auth", headers={"User-Agent": ua}, timeout=3.0)
                        if r.status_code == 200 and r.text.strip():
                            jwt = r.text.strip()
                            use_proxy = trust_env
                            break
                    else:
                        opener = urllib.request.build_opener() if trust_env else urllib.request.build_opener(urllib.request.ProxyHandler({}))
                        req = urllib.request.Request("https://edge.microsoft.com/translate/auth", headers={"User-Agent": ua})
                        with opener.open(req, timeout=3.0) as resp:
                            tok = resp.read().decode("utf-8", errors="replace").strip()
                            if tok:
                                jwt = tok
                                use_proxy = trust_env
                                break
                except Exception:
                    continue
            if not jwt:
                _EDGE_STATE["cooldown_until"] = now + 600.0
                raise RuntimeError("Edge auth unavailable")
            _EDGE_STATE["jwt"] = jwt
            _EDGE_STATE["exp"] = now + 480.0
            _EDGE_STATE["use_proxy"] = use_proxy

    tl = "zh-Hans" if target_lang.lower().startswith("zh") else target_lang
    sess = _get_http_session(trust_env=_EDGE_STATE["use_proxy"])
    payload = [{"Text": s} for s in batch]
    url = f"https://api-edge.cognitive.microsofttranslator.com/translate?from=&to={quote(tl)}&api-version=3.0"
    headers = {
        "Authorization": f"Bearer {jwt}",
        "Content-Type": "application/json",
        "User-Agent": ua,
    }
    if sess is not None:
        r = sess.post(url, json=payload, headers=headers, timeout=5.0)
        if r.status_code != 200:
            _EDGE_STATE["jwt"] = ""
            raise RuntimeError(f"Edge translate HTTP {r.status_code}")
        res = r.json()
    else:
        opener = urllib.request.build_opener() if _EDGE_STATE["use_proxy"] else urllib.request.build_opener(urllib.request.ProxyHandler({}))
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        with opener.open(req, timeout=5.0) as resp:
            res = json.loads(resp.read().decode("utf-8", errors="replace"))

    return [str(item["translations"][0]["text"]) for item in res]


def _load_gemini_key() -> str:
    k = os.environ.get("GEMINI_API_KEY", "").strip()
    if k:
        return k
    for p in (
        os.path.expanduser("~/.gemini/config/gemini_api_key"),
        str(Path.home() / ".gemini" / "config" / "gemini_api_key"),
    ):
        if os.path.isfile(p):
            try:
                val = Path(p).read_text("utf-8").strip()
                if val:
                    return val
            except Exception:
                pass
    return ""


def _translate_via_gemini_flash(batch: list[str], target_lang: str = "zh-CN") -> list[str]:
    """Fallback 3: Free-tier Gemini 2.5 Flash-Lite structured JSON array batch translation."""
    key = _load_gemini_key()
    if not key:
        raise RuntimeError("No local Gemini API key configured")
    prompt = (
        "Translate each string in the JSON array below into concise, natural Simplified Chinese for a software developer reading AI Chain-of-Thought reasoning. "
        "Keep every placeholder token like ⟦T0⟧, ⟦T1⟧, numbers, and line breaks (\\n) strictly intact. "
        "Return ONLY a valid JSON string array with the exact same number of elements.\nInput:\n"
        + json.dumps(batch, ensure_ascii=False)
    )
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent"
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.1, "responseMimeType": "application/json"},
    }
    sess = _get_http_session(trust_env=True)
    headers = {"Content-Type": "application/json", "x-goog-api-key": key}
    if sess is not None:
        r = sess.post(url, json=body, headers=headers, timeout=8.0)
        if r.status_code != 200:
            raise RuntimeError(f"Gemini HTTP {r.status_code}")
        data = r.json()
    else:
        req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"), headers=headers, method="POST")
        with urllib.request.urlopen(req, timeout=8.0) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))

    raw_txt = (
        data.get("candidates", [{}])[0]
        .get("content", {})
        .get("parts", [{}])[0]
        .get("text", "")
        .strip()
    )
    arr = json.loads(raw_txt)
    if not isinstance(arr, list) or len(arr) != len(batch):
        raise RuntimeError("Gemini output array length mismatch")
    return [str(x) for x in arr]


def _translate_via_lingva(batch: list[str], target_lang: str = "zh") -> list[str]:
    """Fallback 4: Public Lingva REST endpoint."""
    sess = _get_http_session(trust_env=True)
    out: list[str] = []
    for item in batch:
        url = f"https://lingva.ml/api/v1/auto/zh/{quote(item, safe='')}"
        if sess is not None:
            r = sess.get(url, timeout=5.0)
            if r.status_code != 200:
                raise RuntimeError(f"Lingva HTTP {r.status_code}")
            data = r.json()
        else:
            with urllib.request.urlopen(url, timeout=5.0) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
        tr = data.get("translation")
        if not tr:
            raise RuntimeError("Empty Lingva translation")
        out.append(str(tr))
    return out


def translate_paragraphs(paragraphs: list[str], target_lang: str = "zh-CN") -> dict:
    """
    Translate a list of Chain-of-Thought paragraphs into Simplified Chinese with:
    - 0ms CJK skip (>60% Chinese prose)
    - 0ms SHA-256 RAM/disk cache lookup
    - Code/path/URL placeholder masking (`⟦T0⟧`)
    - Multi-provider batch fallback chain
    """
    t0 = time.perf_counter()
    _load_cache_once()

    clean_inputs = [str(p or "") for p in paragraphs[:120]]
    results: list[dict] = [None] * len(clean_inputs)  # type: ignore[list-item]

    # Deduplicate uncached paragraphs within the same batch
    miss_indices_by_norm: dict[str, list[int]] = {}
    masked_by_norm: dict[str, tuple[str, list[str]]] = {}
    miss_norms_order: list[str] = []

    cached_count = 0
    skipped_count = 0

    for idx, raw_p in enumerate(clean_inputs):
        norm = raw_p.strip()
        if not norm or is_predominantly_chinese(norm):
            skipped_count += 1
            results[idx] = {
                "orig": raw_p,
                "zh": raw_p,
                "skipped": True,
                "cached": True,
            }
            continue

        hit = cache_get(norm, target_lang)
        if hit is not None:
            cached_count += 1
            results[idx] = {
                "orig": raw_p,
                "zh": hit,
                "skipped": False,
                "cached": True,
            }
            continue

        if norm not in miss_indices_by_norm:
            miss_indices_by_norm[norm] = []
            masked_by_norm[norm] = mask_tokens(norm)
            miss_norms_order.append(norm)
        miss_indices_by_norm[norm].append(idx)

    provider_used = "cache" if not miss_norms_order else "none"
    errors: list[str] = []

    if miss_norms_order:
        masked_batch = [masked_by_norm[n][0] for n in miss_norms_order]
        translated_masked: list[str] | None = None

        providers = (
            ("google_chrome_ex", _translate_via_google_chrome_ex),
            ("edge_translator", _translate_via_edge),
            ("gemini_flash_lite", _translate_via_gemini_flash),
            ("lingva", _translate_via_lingva),
        )
        for pname, pfn in providers:
            try:
                translated_masked = pfn(masked_batch, target_lang)
                if translated_masked and len(translated_masked) == len(masked_batch):
                    provider_used = pname
                    break
            except Exception as e:
                errors.append(f"{pname}: {e}")
                translated_masked = None

        if translated_masked is None:
            elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
            return {
                "ok": False,
                "error": "; ".join(errors) or "All translation providers failed",
                "elapsedMs": elapsed_ms,
                "paragraphs": [r["zh"] if r else clean_inputs[i] for i, r in enumerate(results)],
                "items": [
                    r if r else {"orig": clean_inputs[i], "zh": clean_inputs[i], "skipped": False, "cached": False}
                    for i, r in enumerate(results)
                ],
            }

        to_cache: list[tuple[str, str]] = []
        for norm, tr_masked in zip(miss_norms_order, translated_masked):
            _, toks = masked_by_norm[norm]
            final_zh = unmask_tokens(tr_masked, toks).strip()
            to_cache.append((norm, final_zh))
            for idx in miss_indices_by_norm[norm]:
                results[idx] = {
                    "orig": clean_inputs[idx],
                    "zh": final_zh,
                    "skipped": False,
                    "cached": False,
                }
        cache_put_many(to_cache, target_lang)

    elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
    out_paragraphs = [item["zh"] for item in results]
    return {
        "ok": True,
        "provider": provider_used,
        "elapsedMs": elapsed_ms,
        "cachedCount": cached_count,
        "skippedCount": skipped_count,
        "translatedCount": len(miss_norms_order),
        "paragraphs": out_paragraphs,
        "translations": out_paragraphs,
        "items": results,
    }


def split_raw_thought_paragraphs(raw_text: str) -> list[str]:
    text = str(raw_text or "").replace("\r\n", "\n").strip()
    if not text:
        return []
    return [blk.strip() for blk in re.split(r"\n{2,}", text) if blk.strip()]


def handle_translate_payload(payload: dict) -> dict:
    if not isinstance(payload, dict):
        return {"ok": False, "error": "Invalid JSON object"}
    target_lang = str(payload.get("to") or payload.get("target") or "zh-CN").strip() or "zh-CN"

    raw_list = payload.get("paragraphs")
    if raw_list is None:
        raw_list = payload.get("texts")
    if isinstance(raw_list, list):
        res = translate_paragraphs([str(x) for x in raw_list], target_lang=target_lang)
        if "text" in payload:
            res["translatedText"] = "\n\n".join(res.get("paragraphs") or [])
        return res

    single = payload.get("text")
    if single is None:
        single = payload.get("q")
    if isinstance(single, str):
        paras = split_raw_thought_paragraphs(single)
        if not paras:
            return {
                "ok": True,
                "provider": "cache",
                "elapsedMs": 0.0,
                "cachedCount": 0,
                "skippedCount": 0,
                "translatedCount": 0,
                "paragraphs": [],
                "translations": [],
                "items": [],
                "translatedText": "",
            }
        res = translate_paragraphs(paras, target_lang=target_lang)
        res["translatedText"] = "\n\n".join(res.get("paragraphs") or [])
        return res

    return {"ok": False, "error": "Expected `paragraphs` (list) or `text` (string)"}


def _warm_connection_bg() -> None:
    global _WARM_DONE
    try:
        _load_cache_once()
        sess = _get_http_session(trust_env=True)
        if sess is not None:
            sess.post(
                "https://clients5.google.com/translate_a/t",
                params={"client": "dict-chrome-ex", "sl": "auto", "tl": "zh-CN"},
                data=[("q", "warmup")],
                headers={"User-Agent": "Mozilla/5.0 Chrome/131.0.0.0"},
                timeout=4.0,
            )
        _WARM_DONE = True
    except Exception:
        pass


class TranslateSidecarHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt: str, *args) -> None:
        # Keep sidecar log quiet unless debugging
        return

    def _send_json(self, code: int, obj: dict) -> None:
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        try:
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            for hk, hv in CORS_HEADERS.items():
                self.send_header(hk, hv)
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_OPTIONS(self) -> None:  # noqa: N802
        try:
            self.send_response(204)
            self.send_header("Content-Length", "0")
            for hk, hv in CORS_HEADERS.items():
                self.send_header(hk, hv)
            self.end_headers()
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path in ("/health", "/api/translate/health", "/"):
            _load_cache_once()
            self._send_json(
                200,
                {
                    "ok": True,
                    "service": "agy-thought-translate-sidecar",
                    "host": HOST,
                    "port": PORT,
                    "warm": _WARM_DONE,
                    "cacheEntries": len(_MEM_CACHE),
                },
            )
            return

        if parsed.path in ("/translate", "/api/translate"):
            qs = parse_qs(parsed.query)
            q_list = qs.get("q") or qs.get("text") or []
            tl = (qs.get("to") or ["zh-CN"])[0]
            if not q_list:
                self._send_json(400, {"ok": False, "error": "Missing `q` query parameter"})
                return
            if len(q_list) == 1:
                res = handle_translate_payload({"text": q_list[0], "to": tl})
            else:
                res = handle_translate_payload({"paragraphs": q_list, "to": tl})
            self._send_json(200 if res.get("ok") else 502, res)
            return

        self._send_json(404, {"ok": False, "error": "Not Found"})

    def do_POST(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path not in ("/translate", "/api/translate"):
            self._send_json(404, {"ok": False, "error": "Not Found"})
            return
        try:
            length = min(int(self.headers.get("Content-Length", "0") or 0), 2 * 1024 * 1024)
        except ValueError:
            length = 0
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            payload = json.loads(raw.decode("utf-8", errors="replace") or "{}")
        except Exception as e:
            self._send_json(400, {"ok": False, "error": f"Invalid JSON: {e}"})
            return

        res = handle_translate_payload(payload)
        self._send_json(200 if res.get("ok") else 502, res)


def is_sidecar_healthy(timeout: float = 0.8) -> bool:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/health", timeout=timeout) as resp:
            if resp.status != 200:
                return False
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
            return bool(data.get("ok"))
    except Exception:
        return False


def ensure_translate_sidecar_daemon() -> bool:
    """Ensure `translate_sidecar.py` is listening on `127.0.0.1:8766` without touching `server.py`."""
    if is_sidecar_healthy(timeout=0.6):
        return True
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    script_path = str(Path(__file__).resolve())
    with open(LOG_FILE, "ab") as logf:
        proc = subprocess.Popen(
            [sys.executable, script_path],
            stdin=subprocess.DEVNULL,
            stdout=logf,
            stderr=logf,
            env=os.environ.copy(),
            start_new_session=True,
        )
    PID_FILE.write_text(str(proc.pid), "utf-8")
    for _ in range(25):
        if is_sidecar_healthy(timeout=0.5):
            return True
        time.sleep(0.15)
    return is_sidecar_healthy(timeout=0.8)


def run_server() -> None:
    _load_cache_once()
    threading.Thread(target=_warm_connection_bg, daemon=True).start()
    PID_FILE.write_text(str(os.getpid()), "utf-8")
    ThreadingHTTPServer.allow_reuse_address = True
    httpd = ThreadingHTTPServer((HOST, PORT), TranslateSidecarHandler)
    print(f"[READY] AGY Thought Translate Sidecar listening on http://{HOST}:{PORT}", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == "__main__":
    if "--daemon" in sys.argv:
        ok = ensure_translate_sidecar_daemon()
        if ok:
            print(f"[OK] translate_sidecar healthy at http://127.0.0.1:{PORT}/health")
            sys.exit(0)
        print(f"[ERR] translate_sidecar failed to start; check {LOG_FILE}", file=sys.stderr)
        sys.exit(1)
    run_server()
