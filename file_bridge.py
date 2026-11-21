#!/usr/bin/env python3
"""
Local File Native Bridge for AGY Studio (OPPO Find X9 + USB PC)
- Serves safe local file metadata, text/docx/pptx previews, and binary downloads (`/api/local_file`)
- Triggers Android native `ACTION_VIEW` (direct document browse), `Intent.createChooser(ACTION_VIEW)`
  ("选择其他应用打开"), and `ACTION_SEND` fallback via Operit's `FileProvider` (`com.ai.assistance.operit.fileprovider`)
  in ~160ms with zero APK modification (`/api/local_file/open`).
- Can also run standalone on `127.0.0.1:8766` for zero-downtime live hot-attach before `server.py` restarts.
"""
import asyncio
import json
import mimetypes
import os
import re
import shutil
import subprocess
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urlparse

BASE_DIR_EARLY = Path(__file__).resolve().parent
if str(BASE_DIR_EARLY) not in sys.path:
    sys.path.insert(0, str(BASE_DIR_EARLY))
from search_index import search_sessions, sync_search_index  # noqa: E402
from swarm_telemetry import build_swarm_telemetry  # noqa: E402

RSH_BIN = "/usr/local/bin/rsh"
ANDROID_DL_DIR = Path("/sdcard/Download")
ANDROID_STAGE_DIR = ANDROID_DL_DIR / "AGY_Open"

EXTRA_MIMES = {
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".doc": "application/msword",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".ppt": "application/vnd.ms-powerpoint",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".xls": "application/vnd.ms-excel",
    ".pdf": "application/pdf",
    ".md": "text/markdown; charset=utf-8",
    ".markdown": "text/markdown; charset=utf-8",
    ".jsonl": "application/json; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".yaml": "text/yaml; charset=utf-8",
    ".yml": "text/yaml; charset=utf-8",
    ".py": "text/x-python; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".cjs": "text/javascript; charset=utf-8",
    ".ts": "text/plain; charset=utf-8",
    ".tsx": "text/plain; charset=utf-8",
    ".sh": "text/x-shellscript; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".log": "text/plain; charset=utf-8",
    ".csv": "text/csv; charset=utf-8",
    ".apk": "application/vnd.android.package-archive",
}

TEXT_EXTS = {
    ".md", ".markdown", ".txt", ".py", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx",
    ".json", ".jsonl", ".yaml", ".yml", ".toml", ".ini", ".cfg", ".conf", ".sh",
    ".bash", ".zsh", ".css", ".html", ".htm", ".xml", ".svg", ".sql", ".rs", ".go",
    ".java", ".kt", ".c", ".h", ".cpp", ".hpp", ".log", ".csv", ".env.example",
}

ALLOWED_PREFIXES = (
    "/sdcard/",
    "/storage/emulated/0/",
    str(Path.home()) + "/",
    "/tmp/",
    "/usr/local/bin/",
)

BLOCKED_SUBSTRINGS = (
    "/.ssh/",
    "/token.json",
    "/lan_key.txt",
    "/.netrc",
    "/gmail-cli",
    "/credentials",
    "/.config/gh/",
    "/.config/ima/",
)


def human_size(num: int) -> str:
    val = float(max(num, 0))
    for unit in ("B", "KB", "MB", "GB"):
        if val < 1024.0 or unit == "GB":
            return f"{int(val)} B" if unit == "B" else f"{val:.1f} {unit}"
        val /= 1024.0
    return f"{val:.1f} GB"


def parse_file_target(raw_input: str):
    """Return (clean_path_str, line_start, line_end) from a `file://...` URL or POSIX path."""
    s = (raw_input or "").strip()
    line_start = None
    line_end = None
    if "#" in s:
        s, frag = s.split("#", 1)
        m = re.match(r"^L?(\d+)(?:-L?(\d+))?$", frag.strip(), re.I)
        if m:
            line_start = int(m.group(1))
            line_end = int(m.group(2)) if m.group(2) else line_start
    if s.startswith("file://"):
        parsed = urlparse(s)
        s = unquote(parsed.path or "")
    else:
        s = unquote(s)
    # Normalize `/storage/emulated/0/...` <-> `/sdcard/...` if `/sdcard` is mounted
    if s.startswith("/storage/emulated/0/") and os.path.isdir("/sdcard"):
        alt = "/sdcard/" + s[len("/storage/emulated/0/"):]
        if os.path.exists(alt):
            s = alt
    return s, line_start, line_end


def resolve_safe_file(raw_input: str):
    clean_str, line_start, line_end = parse_file_target(raw_input)
    if not clean_str or not clean_str.startswith("/"):
        raise PermissionError("仅支持绝对本地路径")
    norm = os.path.normpath(clean_str)
    if not any(norm == p.rstrip("/") or norm.startswith(p) for p in ALLOWED_PREFIXES):
        raise PermissionError(f"路径不在允许访问范围内: {norm}")
    low = norm.lower()
    for blk in BLOCKED_SUBSTRINGS:
        if blk in low:
            raise PermissionError("该凭据或密钥文件受安全气闸保护，禁止通过网页读取或分享")
    p = Path(norm)
    if not p.exists():
        raise FileNotFoundError(f"文件不存在: {norm}")
    if not p.is_file():
        raise IsADirectoryError(f"目标是目录而非单个文件: {norm}")
    return p, norm, line_start, line_end


def guess_mime(p: Path) -> str:
    ext = p.suffix.lower()
    if ext in EXTRA_MIMES:
        return EXTRA_MIMES[ext]
    ctype, _ = mimetypes.guess_type(str(p))
    return ctype or "application/octet-stream"


def extract_docx_preview(p: Path, max_chars: int = 24000) -> str:
    out = []
    with zipfile.ZipFile(p, "r") as zf:
        if "word/document.xml" not in zf.namelist():
            return "(未找到 word/document.xml)"
        root = ET.fromstring(zf.read("word/document.xml"))
        w_ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
        for para in root.iter(f"{w_ns}p"):
            texts = [t.text for t in para.iter(f"{w_ns}t") if t.text]
            line = "".join(texts).strip()
            if line:
                out.append(line)
    joined = "\n\n".join(out)
    return joined[:max_chars] + ("\n\n…(内容较长，已截断预览)" if len(joined) > max_chars else "")


def extract_pptx_preview(p: Path, max_chars: int = 24000) -> str:
    slides_out = []
    with zipfile.ZipFile(p, "r") as zf:
        slide_names = sorted(
            [n for n in zf.namelist() if re.match(r"^ppt/slides/slide\d+\.xml$", n)],
            key=lambda x: int(re.search(r"(\d+)", x).group(1)),
        )
        a_ns = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
        for idx, sname in enumerate(slide_names, 1):
            root = ET.fromstring(zf.read(sname))
            lines = []
            for para in root.iter(f"{a_ns}p"):
                txt = "".join(t.text for t in para.iter(f"{a_ns}t") if t.text).strip()
                if txt:
                    lines.append(txt)
            if lines:
                slides_out.append(f"【第 {idx} 页】\n" + "\n".join(lines))
    joined = "\n\n".join(slides_out)
    return joined[:max_chars] + ("\n\n…(已截断)" if len(joined) > max_chars else "")


def build_file_meta(raw_input: str) -> dict:
    p, norm, lstart, lend = resolve_safe_file(raw_input)
    st = p.stat()
    ext = p.suffix.lower()
    mime = guess_mime(p)
    can_preview = (
        ext in TEXT_EXTS
        or ext in (".docx", ".pptx")
        or mime.startswith("text/")
        or mime.startswith("image/")
    )
    return {
        "ok": True,
        "name": p.name,
        "path": norm,
        "size": st.st_size,
        "sizeHuman": human_size(st.st_size),
        "mime": mime.split(";")[0].strip(),
        "ext": ext,
        "lineStart": lstart,
        "lineEnd": lend,
        "canPreview": can_preview,
        "isImage": mime.startswith("image/"),
    }


def build_file_preview(raw_input: str) -> dict:
    p, norm, lstart, lend = resolve_safe_file(raw_input)
    meta = build_file_meta(raw_input)
    ext = p.suffix.lower()
    if ext == ".docx":
        text = extract_docx_preview(p)
        return {**meta, "previewKind": "docx", "content": text}
    if ext == ".pptx":
        text = extract_pptx_preview(p)
        return {**meta, "previewKind": "pptx", "content": text}
    if meta["isImage"]:
        return {**meta, "previewKind": "image", "content": ""}
    raw_bytes = p.read_bytes()[:160 * 1024]
    text = raw_bytes.decode("utf-8", errors="replace")
    if lstart:
        all_lines = text.splitlines()
        lo = max(1, lstart - 5)
        hi = min(len(all_lines), (lend or lstart) + 25)
        numbered = [
            f"{'>' if (lstart <= i <= (lend or lstart)) else ' '} {i:4d} | {all_lines[i - 1]}"
            for i in range(lo, hi + 1)
        ]
        text = "\n".join(numbered)
    return {**meta, "previewKind": "text", "content": text}


def stage_for_android_fileprovider(p: Path, norm: str) -> str:
    """Return `/storage/emulated/0/Download/...` path covered by `com.ai.assistance.operit.fileprovider`."""
    if norm.startswith("/sdcard/Download/"):
        return "/storage/emulated/0/Download/" + norm[len("/sdcard/Download/"):]
    if norm.startswith("/storage/emulated/0/Download/"):
        return norm
    ANDROID_STAGE_DIR.mkdir(parents=True, exist_ok=True)
    dst = ANDROID_STAGE_DIR / p.name
    shutil.copy2(p, dst)
    return f"/storage/emulated/0/Download/AGY_Open/{p.name}"


async def open_on_android_host(raw_input: str, mode: str = "browse") -> dict:
    """
    Launch Android native app/chooser for `raw_input` via Operit QuickJS `FileProvider`:
    - mode == 'browse': direct `ACTION_VIEW` (e.g. ColorOS 文档阅读器 opens `.docx` immediately)
    - mode == 'chooser': `Intent.createChooser(ACTION_VIEW, '选择应用打开')`
    - mode == 'share': `Intent.createChooser(ACTION_SEND, '发送文件')`
    """
    if not os.path.exists(RSH_BIN):
        return {"ok": False, "error": "当前环境未检测到 Android rsh 桥接"}
    p, norm, _, _ = resolve_safe_file(raw_input)
    android_path = stage_for_android_fileprovider(p, norm)
    mime = guess_mime(p).split(";")[0].strip()
    # Clean MIME for code/markdown files so Android text/browser viewers match cleanly
    if p.suffix.lower() in TEXT_EXTS and mime not in ("text/html", "application/pdf"):
        mime = "text/plain"

    esc_path = json.dumps(android_path, ensure_ascii=False)
    esc_mime = json.dumps(mime, ensure_ascii=False)
    esc_mode = json.dumps(mode, ensure_ascii=False)
    esc_title = json.dumps(f"打开 {p.name}" if mode != "share" else f"发送 {p.name}", ensure_ascii=False)

    js_code = (
        f"var ctx = Java.getApplicationContext();"
        f"var File = Java.type('java.io.File');"
        f"var FP = Java.type('androidx.core.content.FileProvider');"
        f"var Intent = Java.type('android.content.Intent');"
        f"var ClipData = Java.type('android.content.ClipData');"
        f"var f = new File({esc_path});"
        f"var uri = FP.getUriForFile(ctx, 'com.ai.assistance.operit.fileprovider', f);"
        f"var mode = {esc_mode};"
        f"var mime = {esc_mime};"
        f"var target;"
        f"if (mode === 'share') {{"
        f"  var sendIt = new Intent(Intent.ACTION_SEND);"
        f"  sendIt.setType(mime);"
        f"  sendIt.putExtra(Intent.EXTRA_STREAM, uri);"
        f"  sendIt.setClipData(ClipData.newRawUri('', uri));"
        f"  sendIt.addFlags(1);"
        f"  target = Intent.createChooser(sendIt, {esc_title});"
        f"}} else if (mode === 'chooser') {{"
        f"  var viewIt = new Intent(Intent.ACTION_VIEW);"
        f"  viewIt.setDataAndType(uri, mime);"
        f"  viewIt.setClipData(ClipData.newRawUri('', uri));"
        f"  viewIt.addFlags(1);"
        f"  target = Intent.createChooser(viewIt, {esc_title});"
        f"}} else {{"
        f"  target = new Intent(Intent.ACTION_VIEW);"
        f"  target.setDataAndType(uri, mime);"
        f"  target.setClipData(ClipData.newRawUri('', uri));"
        f"  target.addFlags(1);"
        f"}}"
        f"target.addFlags(268435456);"
        f"ctx.startActivity(target);"
        f"complete({{ok: true, uri: String(uri), mode: mode, mime: mime}});"
    )
    # Escape single quotes for sh single-quoted string
    sh_safe_js = js_code.replace("'", "'\"'\"'")
    cmd = (
        "am broadcast -a com.ai.assistance.operit.EXECUTE_JS "
        "-n com.ai.assistance.operit/.core.tools.javascript.ScriptExecutionReceiver "
        f"--es execution_mode code --es code_text '{sh_safe_js}' >/dev/null 2>&1"
    )
    proc = await asyncio.create_subprocess_exec(
        RSH_BIN, cmd, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE
    )
    await asyncio.wait_for(proc.communicate(), timeout=6.0)
    return {
        "ok": proc.returncode == 0,
        "name": p.name,
        "androidPath": android_path,
        "mime": mime,
        "mode": mode,
    }


CORS_HEADERS = (
    "Access-Control-Allow-Origin: *\r\n"
    "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n"
    "Access-Control-Allow-Headers: Content-Type\r\n"
    "Cache-Control: no-store\r\n"
)


async def handle_local_file_routes(method: str, path: str, query_str: str, req_body: bytes, writer) -> bool:
    """
    Shared route handler for both `server.py` (8765) and standalone live sidecar (8766):
    - `/api/local_file` & `/api/local_file/open`
    - `/api/search?q=...&scope=all|title|chat|code&limit=25`
    - `/api/swarm_plus?sessionId=...`
    Returns True if handled, False otherwise.
    """
    if not (path.startswith("/api/local_file") or path in ("/api/search", "/api/swarm_plus")):
        return False

    if method == "OPTIONS":
        hdr = f"HTTP/1.1 204 No Content\r\n{CORS_HEADERS}Connection: close\r\n\r\n".encode("utf-8")
        writer.write(hdr)
        await writer.drain()
        writer.close()
        return True

    async def reply_json(status: str, obj: dict):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        hdr = (
            f"HTTP/1.1 {status}\r\n"
            "Content-Type: application/json; charset=utf-8\r\n"
            f"Content-Length: {len(body)}\r\n"
            f"{CORS_HEADERS}"
            "Connection: close\r\n\r\n"
        ).encode("utf-8")
        writer.write(hdr + body)
        await writer.drain()
        writer.close()

    try:
        if path == "/api/search" and method == "GET":
            q = parse_qs(query_str)
            raw_q = (q.get("q") or [""])[0]
            scope = (q.get("scope") or ["all"])[0]
            try:
                limit = int((q.get("limit") or ["25"])[0])
            except ValueError:
                limit = 25
            res = await asyncio.to_thread(search_sessions, raw_q, scope, limit, None)
            await reply_json("200 OK", res)
            return True

        if path == "/api/swarm_plus" and method == "GET":
            q = parse_qs(query_str)
            target_sid = (q.get("sessionId") or [""])[0].strip()
            res = await asyncio.to_thread(build_swarm_telemetry, target_sid, True, 1)
            await reply_json("200 OK", res)
            return True

        if path == "/api/local_file" and method == "GET":
            q = parse_qs(query_str)
            raw_target = (q.get("path") or [""])[0]
            mode = (q.get("mode") or ["raw"])[0].lower()
            if mode == "meta":
                await reply_json("200 OK", build_file_meta(raw_target))
                return True
            if mode == "preview":
                await reply_json("200 OK", build_file_preview(raw_target))
                return True

            p, _, _, _ = resolve_safe_file(raw_target)
            data = p.read_bytes()
            ctype = guess_mime(p)
            disp_type = "attachment" if mode == "download" else "inline"
            encoded_name = quote(p.name)
            hdr = (
                "HTTP/1.1 200 OK\r\n"
                f"Content-Type: {ctype}\r\n"
                f"Content-Length: {len(data)}\r\n"
                f"Content-Disposition: {disp_type}; filename*=UTF-8''{encoded_name}\r\n"
                f"{CORS_HEADERS}"
                "Connection: close\r\n\r\n"
            ).encode("utf-8")
            writer.write(hdr + data)
            await writer.drain()
            writer.close()
            return True

        if path == "/api/local_file/open" and method == "POST":
            payload = json.loads(req_body.decode("utf-8", errors="replace") or "{}")
            raw_target = str(payload.get("path") or "").strip()
            mode = str(payload.get("mode") or "browse").strip().lower()
            if mode not in ("browse", "chooser", "share"):
                mode = "browse"
            res = await open_on_android_host(raw_target, mode=mode)
            await reply_json("200 OK" if res.get("ok") else "500 Internal Server Error", res)
            return True

    except FileNotFoundError as e:
        await reply_json("404 Not Found", {"ok": False, "error": str(e)})
        return True
    except (PermissionError, IsADirectoryError) as e:
        await reply_json("403 Forbidden", {"ok": False, "error": str(e)})
        return True
    except Exception as e:
        await reply_json("500 Internal Server Error", {"ok": False, "error": str(e)})
        return True

    return False


async def _standalone_client(reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
    try:
        raw_head = await asyncio.wait_for(reader.readuntil(b"\r\n\r\n"), timeout=8)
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
    content_len = 0
    try:
        content_len = min(int(headers.get("content-length", "0") or 0), 4 * 1024 * 1024)
    except ValueError:
        content_len = 0
    req_body = b""
    if content_len > 0:
        try:
            req_body = await asyncio.wait_for(reader.readexactly(content_len), timeout=8)
        except Exception:
            writer.close()
            return
    parsed = urlparse(target)
    handled = await handle_local_file_routes(method, parsed.path, parsed.query, req_body, writer)
    if not handled:
        writer.write(b"HTTP/1.1 404 Not Found\r\nContent-Length: 9\r\nConnection: close\r\n\r\nNot Found")
        await writer.drain()
        writer.close()


async def serve_standalone(host: str = "127.0.0.1", port: int = 8766):
    try:
        sync_info = await asyncio.to_thread(sync_search_index, None, False)
        await asyncio.to_thread(search_sessions, "悬浮球", "all", 5, None)
        await asyncio.to_thread(search_sessions, "限额", "all", 5, None)
        await asyncio.to_thread(build_swarm_telemetry, "", True, 1)
        print(f"[search-index] Warmed FTS5 trigram index: {sync_info}", flush=True)
    except Exception as e:
        print(f"[warn] search-index warmup failed: {e}", flush=True)
    srv = await asyncio.start_server(_standalone_client, host, port, reuse_address=True)
    print(f"[READY] AGY Local File & Search Sidecar listening on http://{host}:{port}", flush=True)
    async with srv:
        await srv.serve_forever()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 8766
    asyncio.run(serve_standalone("127.0.0.1", port))
