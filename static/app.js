(function () {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  function buildOfficialAgyMarkSvg(cls = 'sparkle-icon') {
    return `<img src="/agy-mark.png" class="agy-mark-img ${cls}" width="22" height="22" alt="" decoding="async" />`;
  }

  let geminiSparkleSeq = 0;
  function buildGeminiSparkleSvg(cls = 'sparkle-icon') {
    const gid = 'gemGrad' + (++geminiSparkleSeq);
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#4285f4"/><stop offset="52%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M12 2C12.3 7.4 16.6 11.7 22 12C16.6 12.3 12.3 16.6 12 22C11.7 16.6 7.4 12.3 2 12C7.4 11.7 11.7 7.4 12 2Z" fill="url(#${gid})"/></svg>`;
  }
  const GEMINI_SPARKLE_SVG = buildGeminiSparkleSvg('sparkle-icon');

  const ICON_SEND = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`;
  const ICON_SPINNER = `<svg class="send-spinner-svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 3a9 9 0 1 0 9 9"/></svg>`;
  const ICON_STOP = `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="15" rx="3.8"/></svg>`;
  const ICON_COPY = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
  const ICON_CHECK = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
  const ICON_CHEVRON = `<svg class="thought-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  }

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('agy_acp_theme', t);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#151517' : '#ffffff');
    // Broadcast theme change to all active micro-app iframes
    document.querySelectorAll('iframe').forEach((fr) => {
      try {
        if (fr.contentWindow) fr.contentWindow.postMessage({ type: 'agy_theme', theme: t }, '*');
      } catch (_) {}
    });
  }
  applyTheme(localStorage.getItem('agy_acp_theme') || 'dark');

  document.getElementById('theme-btn').onclick = () => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  };

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function copyTextRobust(text) {
    const str = String(text || '');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(str).catch(() => fallbackCopy(str));
    }
    return Promise.resolve(fallbackCopy(str));
  }

  function fallbackCopy(str) {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    ta.remove();
  }

  function buildCopyActionBar(kind, getTextFn) {
    const bar = document.createElement('div');
    bar.className = 'turn-actions ' + kind;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'turn-action-btn';
    btn.innerHTML = `${ICON_COPY}<span>复制</span>`;
    btn.onclick = () => {
      const txt = getTextFn();
      if (!txt) return;
      copyTextRobust(txt).then(() => {
        btn.classList.add('copied');
        btn.innerHTML = `${ICON_CHECK}<span>已复制</span>`;
        clearTimeout(btn._t);
        btn._t = setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerHTML = `${ICON_COPY}<span>复制</span>`;
        }, 1400);
      });
    };
    bar.appendChild(btn);
    return bar;
  }

  // =========================================================
  // Inline Live HTML Micro-App Bridge & Extractor
  // =========================================================
  let iframeSeq = 0;

  function isRunnableHtmlSnippet(lang, code) {
    const l = String(lang || '').trim().toLowerCase();
    if (l !== 'html' && l !== 'htm') return false;
    return /<(?:!doctype|html|canvas|svg|style|button|script)\b/i.test(code);
  }

  function extractHtmlTitle(code) {
    const mTitle = code.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (mTitle && mTitle[1].trim()) return mTitle[1].trim().slice(0, 28);
    const mH = code.match(/<h[1-3][^>]*>([^<]+)<\/h[1-3]>/i);
    if (mH && mH[1].trim()) return mH[1].trim().slice(0, 28);
    return 'HTML 页面';
  }

  function injectMicroAppBridge(rawHtml, frameId) {
    const theme = currentTheme();
    const bridgeScript = `<script>
(function(){
  window.__AGY_THEME__ = ${JSON.stringify(theme)};
  window.sendToAgent = function(prompt, opts) {
    parent.postMessage(Object.assign({ type: 'agy_send_to_agent', prompt: String(prompt || '') }, opts || {}), '*');
  };
  function reportH() {
    var h = Math.max(document.documentElement.scrollHeight || 0, document.body ? document.body.scrollHeight : 0);
    if (h > 40) parent.postMessage({ type: 'agy_iframe_height', frameId: ${JSON.stringify(frameId || '')}, height: h }, '*');
  }
  window.addEventListener('load', function(){ reportH(); setTimeout(reportH, 180); });
  if (typeof ResizeObserver !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function(){
      if (document.body) new ResizeObserver(reportH).observe(document.body);
    });
  }
})();
<\/script>`;

    if (/<html[\s>]/i.test(rawHtml) || /<!doctype/i.test(rawHtml)) {
      if (/<head[\s>]/i.test(rawHtml)) {
        return rawHtml.replace(/<head([^>]*)>/i, `<head$1>${bridgeScript}`);
      }
      return bridgeScript + rawHtml;
    }

    const bg = theme === 'dark' ? '#151517' : '#ffffff';
    const fg = theme === 'dark' ? '#e5e7eb' : '#1f2329';
    return `<!DOCTYPE html><html lang="zh-CN" data-theme="${theme}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>${bridgeScript}<style>*{box-sizing:border-box}body{margin:0;padding:12px;background:${bg};color:${fg};font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;font-size:14px;line-height:1.5}</style></head><body>${rawHtml}</body></html>`;
  }

  function buildRunnableHtmlWidget(rawCode) {
    const cleanCode = rawCode.replace(/\n$/, '');
    const appTitle = extractHtmlTitle(cleanCode);
    const frameId = 'inline-frame-' + (++iframeSeq);

    const card = document.createElement('div');
    card.className = 'html-app-card';

    const bar = document.createElement('div');
    bar.className = 'code-card-bar';
    const titleSpan = document.createElement('span');
    titleSpan.style.color = 'var(--text-strong)';
    titleSpan.style.fontWeight = '600';
    titleSpan.textContent = `✦ ${appTitle}`;

    const actions = document.createElement('div');
    actions.className = 'code-bar-actions';

    const runBtn = document.createElement('button');
    runBtn.type = 'button';
    runBtn.className = 'code-bar-btn run-primary';
    runBtn.textContent = '▶ 预览页面';

    const codeBtn = document.createElement('button');
    codeBtn.type = 'button';
    codeBtn.className = 'code-bar-btn active';
    codeBtn.textContent = '</> 代码';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'code-bar-btn';
    saveBtn.textContent = '⊕ 收藏到本地工具页';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-bar-btn';
    copyBtn.textContent = '复制';

    actions.appendChild(runBtn);
    actions.appendChild(codeBtn);
    actions.appendChild(saveBtn);
    actions.appendChild(copyBtn);
    bar.appendChild(titleSpan);
    bar.appendChild(actions);

    const pre = document.createElement('pre');
    const codeEl = document.createElement('code');
    codeEl.textContent = cleanCode;
    pre.appendChild(codeEl);

    const stageBox = document.createElement('div');
    stageBox.style.display = 'none';
    let mountedFrame = null;

    function showPreview() {
      pre.style.display = 'none';
      stageBox.style.display = 'block';
      runBtn.classList.add('active');
      codeBtn.classList.remove('active');
      if (!mountedFrame) {
        mountedFrame = document.createElement('iframe');
        mountedFrame.className = 'inline-app-frame';
        mountedFrame.dataset.frameId = frameId;
        mountedFrame.setAttribute('sandbox', 'allow-scripts');
        mountedFrame.srcdoc = injectMicroAppBridge(cleanCode, frameId);
        stageBox.appendChild(mountedFrame);
      } else {
        mountedFrame.srcdoc = injectMicroAppBridge(cleanCode, frameId);
      }
    }

    function showSource() {
      stageBox.style.display = 'none';
      pre.style.display = 'block';
      codeBtn.classList.add('active');
      runBtn.classList.remove('active');
    }

    runBtn.onclick = showPreview;
    codeBtn.onclick = showSource;

    saveBtn.onclick = () => {
      let chosen = appTitle;
      try {
        const asked = window.prompt('收藏到「本地工具页」的名称：', appTitle);
        if (asked === null) return;
        if (asked.trim()) chosen = asked.trim();
      } catch (_) {}
      saveCustomMiniApp({
        title: chosen,
        icon: '🧩',
        badge: 'localhost',
        desc: '由对话中生成的 HTML5 页面一键收藏。',
        html: cleanCode,
      });
    };

    copyBtn.onclick = () => {
      copyTextRobust(cleanCode).then(() => {
        copyBtn.textContent = '已复制';
        setTimeout(() => { copyBtn.textContent = '复制'; }, 1400);
      });
    };

    card.appendChild(bar);
    card.appendChild(stageBox);
    card.appendChild(pre);
    return card;
  }

  function buildLegacySpecCard(jsonStr) {
    let title = '历史结构化数据';
    try {
      const obj = JSON.parse(jsonStr);
      if (obj && obj.title) title = obj.title;
    } catch (_) {}
    const det = document.createElement('details');
    det.className = 'legacy-spec-card';
    det.innerHTML =
      `<summary>📦 ${escHtml(title)}（历史记录）</summary>` +
      `<pre><code>${escHtml(jsonStr)}</code></pre>`;
    return det;
  }

  // =========================================================
  // Zero-Flicker Per-Container Segment Cache + v20 Progressive Stream Reveal
  // =========================================================
  const containerRenderCache = new WeakMap();
  const STREAM_REVEAL_DURATION_MS = 240;
  const STREAM_CHUNK_CODEPOINTS = 5;
  const STREAM_STAGGER_STEP_MS = 16;
  const STREAM_STAGGER_MAX_MS = 96;

  function getContainerState(container) {
    let st = containerRenderCache.get(container);
    if (!st) {
      st = { widgetMap: new Map(), mdMap: new Map(), streamMap: new Map() };
      containerRenderCache.set(container, st);
    }
    return st;
  }

  function getSegStreamState(streamMap, segKey) {
    let ss = streamMap.get(segKey);
    if (!ss) {
      ss = { revealedLen: 0, windows: [] };
      streamMap.set(segKey, ss);
    }
    return ss;
  }

  function clampSurrogateBoundary(str, idx) {
    if (idx <= 0) return 0;
    if (idx >= str.length) return str.length;
    const prev = str.charCodeAt(idx - 1);
    const cur = str.charCodeAt(idx);
    if (prev >= 0xd800 && prev <= 0xdbff && cur >= 0xdc00 && cur <= 0xdfff) {
      return idx + 1;
    }
    return idx;
  }

  function splitStreamRevealChunks(str) {
    const cps = Array.from(str);
    if (cps.length <= STREAM_CHUNK_CODEPOINTS) return [str];
    const out = [];
    for (let i = 0; i < cps.length; i += STREAM_CHUNK_CODEPOINTS) {
      out.push(cps.slice(i, i + STREAM_CHUNK_CODEPOINTS).join(''));
    }
    return out;
  }

  function createRevealSpan(text, delayMs) {
    const sp = document.createElement('span');
    sp.className = 'stream-reveal';
    const d = Math.round(delayMs);
    if (d !== 0) {
      sp.style.animationDelay = `${d}ms`;
    }
    sp.textContent = text;
    return sp;
  }

  function decorateBlockStreamReveal(blockNode, baseOffset, segState, now, rAfBatch, seedOnly) {
    if (!blockNode || blockNode.nodeType !== 1) {
      return blockNode && blockNode.nodeValue ? blockNode.nodeValue.length : 0;
    }
    const textNodes = [];
    const walker = document.createTreeWalker(blockNode, NodeFilter.SHOW_TEXT, null);
    let tn;
    while ((tn = walker.nextNode())) {
      const p = tn.parentElement;
      if (p && p.closest('.code-card-bar, .code-card pre, .katex, .math-block, .inline-img-bar, button, summary')) continue;
      if (tn.nodeValue && tn.nodeValue.length > 0) {
        textNodes.push(tn);
      }
    }

    let blockLen = 0;
    for (let i = 0; i < textNodes.length; i++) {
      const node = textNodes[i];
      const val = node.nodeValue;
      const len = val.length;
      const nodeStart = baseOffset + blockLen;
      const nodeEnd = nodeStart + len;
      blockLen += len;

      if (seedOnly) continue;

      const revCutGlobal = Math.min(nodeEnd, Math.max(nodeStart, segState.revealedLen));
      const localCut = clampSurrogateBoundary(val, revCutGlobal - nodeStart);

      let hasMidFadeOverlap = false;
      if (localCut > 0 && segState.windows.length > 0) {
        const prefixGlobalEnd = nodeStart + localCut;
        for (let wIdx = 0; wIdx < segState.windows.length; wIdx++) {
          const w = segState.windows[wIdx];
          if (w.end > nodeStart && w.start < prefixGlobalEnd) {
            hasMidFadeOverlap = true;
            break;
          }
        }
      }
      if (localCut >= len && !hasMidFadeOverlap) {
        continue;
      }

      const frag = document.createDocumentFragment();

      // 1. Previously revealed slice: plain text if settled, or negative animation-delay if mid-fade
      if (localCut > 0) {
        if (!hasMidFadeOverlap) {
          frag.appendChild(document.createTextNode(val.slice(0, localCut)));
        } else {
          let pos = 0;
          const prefixGlobalEnd = nodeStart + localCut;
          for (let wIdx = 0; wIdx < segState.windows.length && pos < localCut; wIdx++) {
            const w = segState.windows[wIdx];
            if (w.end <= nodeStart + pos) continue;
            if (w.start >= prefixGlobalEnd) break;
            const wLocalStart = clampSurrogateBoundary(val, Math.max(pos, w.start - nodeStart));
            const wLocalEnd = clampSurrogateBoundary(val, Math.min(localCut, w.end - nodeStart));
            if (wLocalStart > pos) {
              frag.appendChild(document.createTextNode(val.slice(pos, wLocalStart)));
              pos = wLocalStart;
            }
            if (wLocalEnd > pos) {
              const remDelay = w.delayMs - (now - w.ts);
              if (remDelay > -STREAM_REVEAL_DURATION_MS) {
                frag.appendChild(createRevealSpan(val.slice(pos, wLocalEnd), remDelay));
              } else {
                frag.appendChild(document.createTextNode(val.slice(pos, wLocalEnd)));
              }
              pos = wLocalEnd;
            }
          }
          if (pos < localCut) {
            frag.appendChild(document.createTextNode(val.slice(pos, localCut)));
          }
        }
      }

      // 2. Newly appended streaming tokens: split into ~5-codepoint inline spans with <=96ms stagger
      if (localCut < len) {
        const newSlice = val.slice(localCut);
        if (!/\S/.test(newSlice)) {
          frag.appendChild(document.createTextNode(newSlice));
        } else {
          const chunks = splitStreamRevealChunks(newSlice);
          let chunkOff = nodeStart + localCut;
          for (let c = 0; c < chunks.length; c++) {
            const ch = chunks[c];
            const cLen = ch.length;
            if (!/\S/.test(ch)) {
              frag.appendChild(document.createTextNode(ch));
            } else {
              const delayMs = Math.min(rAfBatch.chunkIndex * STREAM_STAGGER_STEP_MS, STREAM_STAGGER_MAX_MS);
              rAfBatch.chunkIndex++;
              segState.windows.push({
                start: chunkOff,
                end: chunkOff + cLen,
                ts: now,
                delayMs,
              });
              frag.appendChild(createRevealSpan(ch, delayMs));
            }
            chunkOff += cLen;
          }
        }
      }

      if (node.parentNode) {
        node.parentNode.replaceChild(frag, node);
      }
    }
    return blockLen;
  }

  function reconcileStreamingChildren(parentEl, scratchParent, startOffset, segState, now, rAfBatch, seedOnly) {
    const nextNodes = Array.from(scratchParent.childNodes);
    let cursor = startOffset;

    for (let i = 0; i < nextNodes.length; i++) {
      const next = nextNodes[i];
      const cur = parentEl.childNodes[i];

      if (next.nodeType === 1) {
        const cleanSig = next.outerHTML;
        if (cur && cur.nodeType === 1 && cur._cleanOuterHtml === cleanSig && typeof cur._streamTextLen === 'number') {
          cursor += cur._streamTextLen;
          continue;
        }
        if (
          cur &&
          cur.nodeType === 1 &&
          cur.tagName === next.tagName &&
          (next.tagName === 'UL' || next.tagName === 'OL')
        ) {
          const listStart = cursor;
          cursor = reconcileStreamingChildren(cur, next, cursor, segState, now, rAfBatch, seedOnly);
          cur._cleanOuterHtml = cleanSig;
          cur._streamTextLen = cursor - listStart;
          continue;
        }
        const bLen = decorateBlockStreamReveal(next, cursor, segState, now, rAfBatch, seedOnly);
        next._cleanOuterHtml = cleanSig;
        next._streamTextLen = bLen;
        cursor += bLen;
        if (!cur) {
          parentEl.appendChild(next);
        } else {
          parentEl.replaceChild(next, cur);
        }
      } else {
        const tLen = next.nodeValue ? next.nodeValue.length : 0;
        cursor += tLen;
        if (!cur) {
          parentEl.appendChild(next);
        } else if (cur.nodeType !== next.nodeType || cur.nodeValue !== next.nodeValue) {
          parentEl.replaceChild(next, cur);
        }
      }
    }

    while (parentEl.childNodes.length > nextNodes.length) {
      parentEl.lastChild.remove();
    }
    return cursor;
  }

  function getOrUpdateMdNode(mdMap, segKey, html, isStreaming = false, streamMap = null, rAfBatch = null, seedOnly = false) {
    let el = mdMap.get(segKey);
    if (!el) {
      el = document.createElement('div');
      el.className = 'prose-seg';
      mdMap.set(segKey, el);
    }
    if (!isStreaming || !streamMap || segKey === 'placeholder') {
      if (streamMap) streamMap.delete(segKey);
      el._streamingCleanHtml = '';
      if (el._lastHtml !== html) {
        el.innerHTML = html;
        el._lastHtml = html;
      }
      return el;
    }

    if (el._streamingCleanHtml === html) {
      return el;
    }
    el._streamingCleanHtml = html;
    el._lastHtml = '';

    const segState = getSegStreamState(streamMap, segKey);
    const now = performance.now();
    segState.windows = segState.windows.filter(
      (w) => (now - w.ts) < (STREAM_REVEAL_DURATION_MS + w.delayMs)
    );

    const scratch = document.createElement('div');
    scratch.innerHTML = html;
    const batch = rAfBatch || { chunkIndex: 0 };
    const totalChars = reconcileStreamingChildren(el, scratch, 0, segState, now, batch, seedOnly);

    if (totalChars < segState.revealedLen) {
      for (let wIdx = 0; wIdx < segState.windows.length; wIdx++) {
        if (segState.windows[wIdx].end > totalChars) {
          segState.windows[wIdx].end = totalChars;
        }
      }
      segState.windows = segState.windows.filter((w) => w.end > w.start);
    }
    segState.revealedLen = totalChars;
    return el;
  }

  function syncContainerChildren(container, desiredNodes) {
    for (let i = 0; i < desiredNodes.length; i++) {
      const target = desiredNodes[i];
      const cur = container.children[i];
      if (!cur) {
        container.appendChild(target);
      } else if (cur !== target) {
        container.insertBefore(target, cur);
      }
    }
    while (container.children.length > desiredNodes.length) {
      container.lastElementChild.remove();
    }
  }

  // Render Markdown + Cached Runnable HTML Micro-Apps + Legacy Collapsible Specs
  function renderRichContent(
    container,
    rawMd,
    isStreaming,
    hasReasoningVisible = false,
    customPlaceholder = '',
    seedExistingStream = false
  ) {
    const { widgetMap, mdMap, streamMap } = getContainerState(container);
    if (!isStreaming) {
      streamMap.clear();
    }
    if (!rawMd) {
      streamMap.clear();
      if (isStreaming && !hasReasoningVisible) {
        const label = customPlaceholder || '思考中…';
        const ph = getOrUpdateMdNode(mdMap, 'placeholder', `<span style="color:var(--text-muted);font-size:14px">${escHtml(label)}</span>`, false);
        syncContainerChildren(container, [ph]);
      } else {
        syncContainerChildren(container, []);
      }
      return;
    }

    const desiredNodes = [];
    const blockRegex = /```([^\n`]*)\n([\s\S]*?)```/g;
    const rAfBatch = { chunkIndex: 0 };
    let lastIdx = 0;
    let segIdx = 0;
    let match;

    while ((match = blockRegex.exec(rawMd)) !== null) {
      const infoRaw = (match[1] || '').trim();
      const lang = (infoRaw.split(/\s+/)[0] || '').trim();
      const body = match[2] || '';
      const isLegacySpec = lang.toLowerCase() === 'a2ui';
      const isLiveHtml = isRunnableHtmlSnippet(lang, body);

      if (!isLegacySpec && !isLiveHtml) {
        continue;
      }

      const before = rawMd.slice(lastIdx, match.index);
      if (before.trim()) {
        desiredNodes.push(
          getOrUpdateMdNode(mdMap, `md-${segIdx}`, markdownToHtml(before), isStreaming, streamMap, rAfBatch, seedExistingStream)
        );
      }

      const cacheKey = `${segIdx}::${lang}::${body.trim()}`;
      let widgetEl = widgetMap.get(cacheKey);
      if (!widgetEl) {
        widgetEl = isLegacySpec ? buildLegacySpecCard(body.trim()) : buildRunnableHtmlWidget(body);
        widgetMap.set(cacheKey, widgetEl);
      }
      desiredNodes.push(widgetEl);
      segIdx++;
      lastIdx = blockRegex.lastIndex;
    }

    const tail = rawMd.slice(lastIdx);
    if (tail.trim()) {
      desiredNodes.push(
        getOrUpdateMdNode(mdMap, `md-${segIdx}`, markdownToHtml(tail), isStreaming, streamMap, rAfBatch, seedExistingStream)
      );
    }
    syncContainerChildren(container, desiredNodes);
  }

  const HLJS_LANG_ALIAS = {
    py: 'python',
    js: 'javascript',
    mjs: 'javascript',
    cjs: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    sh: 'bash',
    zsh: 'bash',
    shell: 'bash',
    yml: 'yaml',
    'c++': 'cpp',
    cc: 'cpp',
    hpp: 'cpp',
    md: 'markdown',
    html: 'xml',
    htm: 'xml',
    svg: 'xml',
    ps1: 'powershell',
  };

  function buildCodeCardHtml(infoStr, code) {
    const rawLang = String(infoStr || '').trim().split(/\s+/)[0] || '';
    const label = rawLang || 'code';
    const cleanCode = String(code || '').replace(/\n$/, '');
    let codeHtml = escHtml(cleanCode);
    let langCls = '';
    if (rawLang && typeof window !== 'undefined' && window.hljs && typeof window.hljs.highlight === 'function') {
      const low = rawLang.toLowerCase();
      const norm = HLJS_LANG_ALIAS[low] || low;
      if (window.hljs.getLanguage && window.hljs.getLanguage(norm)) {
        try {
          codeHtml = window.hljs.highlight(cleanCode, { language: norm, ignoreIllegals: true }).value;
          langCls = ` class="hljs language-${escHtml(norm)}"`;
        } catch (_) {}
      }
    }
    return (
      `<div class="code-card"><div class="code-card-bar"><span>${escHtml(label)}</span>` +
      `<button class="code-copy" type="button" onclick="window.__copyCode(this)">复制代码</button></div>` +
      `<pre><code${langCls}>${codeHtml}</code></pre></div>`
    );
  }

  function renderLatexMath(tex, displayMode) {
    const clean = String(tex || '').trim();
    if (!clean) return '';
    if (typeof window !== 'undefined' && window.katex && typeof window.katex.renderToString === 'function') {
      try {
        const rendered = window.katex.renderToString(clean, {
          displayMode: Boolean(displayMode),
          throwOnError: false,
          strict: false,
          trust: false,
        });
        return displayMode
          ? `<div class="math-block">${rendered}</div>`
          : `<span class="math-inline">${rendered}</span>`;
      } catch (_) {}
    }
    return displayMode
      ? `<div class="math-block math-fallback"><code>${escHtml(clean)}</code></div>`
      : `<code class="inline-code">${escHtml(clean)}</code>`;
  }

  function extractInlineDollarMath(str, mathTokens) {
    let out = '';
    const len = str.length;
    for (let i = 0; i < len; i++) {
      const ch = str[i];
      if (ch === '\\' && i + 1 < len) {
        if (str[i + 1] === '$') {
          out += '$';
          i++;
          continue;
        }
        out += ch + str[i + 1];
        i++;
        continue;
      }
      if (ch === '$' && i + 1 < len && str[i + 1] !== '$' && !/\s/.test(str[i + 1])) {
        let closeIdx = -1;
        for (let j = i + 1; j < len; j++) {
          if (str[j] === '\\' && j + 1 < len) {
            j++;
            continue;
          }
          if (str[j] === '$') {
            const prevCh = str[j - 1];
            const nextCh = j + 1 < len ? str[j + 1] : '';
            if (j > i + 1 && !/\s/.test(prevCh) && nextCh !== '$' && !/[0-9]/.test(nextCh)) {
              const cand = str.slice(i + 1, j);
              const hasCodePh = cand.includes('\x00IC_');
              const looksLikeCurrencyProse =
                /^[0-9]/.test(cand) &&
                /\s/.test(cand) &&
                !/[\\^_{}=<>+\-*/()]/.test(cand);
              if (!hasCodePh && !looksLikeCurrencyProse) {
                closeIdx = j;
                break;
              }
            }
            break;
          }
        }
        if (closeIdx !== -1) {
          const tex = str.slice(i + 1, closeIdx);
          const idx = mathTokens.length;
          mathTokens.push(renderLatexMath(tex, false));
          out += `\x00MT_${idx}\x00`;
          i = closeIdx;
          continue;
        }
      }
      out += ch;
    }
    return out;
  }

  let localFileApiBase = ''; // '' (8765 same-origin) or 'http://127.0.0.1:8766' live sidecar fallback

  function isImageFileUrl(u) {
    const clean = String(u || '').split('#')[0].split('?')[0].toLowerCase();
    return /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(clean);
  }

  function decodeHtmlAmp(s) {
    return String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  }

  function extractLocalFilePath(rawUrl) {
    const raw = decodeHtmlAmp(rawUrl).trim();
    const withoutScheme = raw.replace(/^file:\/\//i, '');
    let decoded = withoutScheme;
    try { decoded = decodeURIComponent(withoutScheme); } catch (_) {}
    return decoded.split('#')[0].split('?')[0];
  }

  function buildInlineImageCardHtml(labelHtml, escapedUrl, isLocal) {
    const rawUrl = decodeHtmlAmp(escapedUrl).trim();
    const cleanPath = isLocal ? extractLocalFilePath(rawUrl) : rawUrl;
    const baseName = cleanPath.split('/').pop() || 'image';
    const rawLabel = decodeHtmlAmp(labelHtml || '').replace(/<[^>]+>/g, '').trim();
    const displayName = rawLabel || baseName;
    const imgSrc = isLocal
      ? `${localFileApiBase}/api/local_file?mode=raw&path=${encodeURIComponent(cleanPath)}`
      : rawUrl;
    const fileUrlAttr = isLocal
      ? (rawUrl.startsWith('file://') ? rawUrl : `file://${cleanPath}`)
      : '';
    const moreBtnHtml = isLocal
      ? `<button type="button" class="inline-img-more-btn" data-local-file="${escHtml(fileUrlAttr)}" title="打开、分享或下载" aria-label="更多文件操作">···</button>`
      : '';
    return (
      `<span class="inline-img-card" data-inline-img-src="${escHtml(imgSrc)}" data-inline-img-name="${escHtml(displayName)}"${isLocal ? ` data-local-file="${escHtml(fileUrlAttr)}"` : ''}>` +
        `<span class="inline-img-frame">` +
          `<img class="inline-img-el" src="${escHtml(imgSrc)}" alt="${escHtml(displayName)}" loading="lazy" decoding="async" />` +
        `</span>` +
        `<span class="inline-img-bar">` +
          `<span class="inline-img-meta"><span class="inline-img-ico">🖼️</span><span class="inline-img-name">${escHtml(displayName)}</span></span>` +
          moreBtnHtml +
        `</span>` +
      `</span>`
    );
  }

  function formatInlineMarkdown(rawLine) {
    // 1. Protect inline code spans FIRST on raw text (so `$VAR`, `<tag>`, `*` inside code stay literal)
    const inlineCodes = [];
    let raw = String(rawLine || '').replace(/`([^`]+)`/g, (_, ic) => {
      const idx = inlineCodes.length;
      inlineCodes.push(`<code class="inline-code">${escHtml(ic)}</code>`);
      return `\x00IC_${idx}\x00`;
    });

    // 2. Extract LaTeX math BEFORE `escHtml` (preserving raw `<`, `>`, `&`, `^`, `_` for KaTeX!)
    const mathTokens = [];
    raw = raw.replace(/\$\$([^$\n]+?)\$\$/g, (_, tex) => {
      if (tex.includes('\x00IC_')) return `$$${tex}$$`;
      const idx = mathTokens.length;
      mathTokens.push(renderLatexMath(tex, true));
      return `\x00MT_${idx}\x00`;
    });
    raw = raw.replace(/\\\(([^\n]+?)\\\)/g, (_, tex) => {
      if (tex.includes('\x00IC_')) return `\\(${tex}\\)`;
      const idx = mathTokens.length;
      mathTokens.push(renderLatexMath(tex, false));
      return `\x00MT_${idx}\x00`;
    });
    raw = raw.replace(/\\\[([^\n]+?)\\\]/g, (_, tex) => {
      if (tex.includes('\x00IC_')) return `\\[${tex}\\]`;
      const idx = mathTokens.length;
      mathTokens.push(renderLatexMath(tex, true));
      return `\x00MT_${idx}\x00`;
    });
    raw = extractInlineDollarMath(raw, mathTokens);

    let ln = escHtml(raw);

    const pickFileChipIcon = (u) => {
      const clean = String(u || '').split('#')[0].split('?')[0].toLowerCase();
      if (/\.(docx?|rtf|odt)$/.test(clean)) return '📝';
      if (/\.pdf$/.test(clean)) return '📕';
      if (/\.(pptx?|xlsx?|csv)$/.test(clean)) return '📊';
      if (/\.(png|jpe?g|gif|webp|svg|bmp)$/.test(clean)) return '🖼️';
      if (/\.(mp4|webm|mkv|mov|mp3|wav|m4a|ogg)$/.test(clean)) return '🎬';
      if (/\.(py|js|mjs|cjs|ts|tsx|sh|json|ya?ml|html?|css|md|rs|go|java|kt|cpp|c)$/.test(clean)) return '📄';
      return '📁';
    };

    const links = [];

    // 3. Markdown image syntax `![alt](url)` (local `file://`, absolute local path, or `https://`)
    ln = ln.replace(
      /!\[([^\]]*)\]\(((?:https?:\/\/|file:\/\/|\/(?:sdcard|storage\/emulated\/0|root|tmp)\/)(?:[^\s<>()]|\([^\s<>()]*\))+)\)/g,
      (_, alt, url) => {
        const idx = links.length;
        const isLocal = url.startsWith('file://') || url.startsWith('/');
        links.push(buildInlineImageCardHtml(alt, url, isLocal));
        return `\x00LK_${idx}\x00`;
      }
    );

    // 4. Markdown link syntax `[label](url)` — auto-embed local image links inline!
    ln = ln.replace(
      /\[([^\]]+)\]\(((?:https?:\/\/|file:\/\/)(?:[^\s<>()]|\([^\s<>()]*\))+)\)/g,
      (_, label, url) => {
        const idx = links.length;
        if (url.startsWith('file://')) {
          if (isImageFileUrl(url)) {
            links.push(buildInlineImageCardHtml(label, url, true));
          } else {
            const ico = pickFileChipIcon(url);
            links.push(
              `<a href="${url}" class="local-file-chip" data-local-file="${url}"><span class="local-file-chip-ico">${ico}</span><span>${label}</span></a>`
            );
          }
        } else {
          links.push(`<a href="${url}" target="_blank" rel="noopener">${label}</a>`);
        }
        return `\x00LK_${idx}\x00`;
      }
    );

    // Auto-link bare URLs (greedy, preserving balanced parentheses like Wikipedia links)
    ln = ln.replace(
      /(^|[\s(>])(https?:\/\/[^\s<>()]+(?:\([^\s<>()]*\)[^\s<>()]*)*)/g,
      (full, pre, url) => {
        let cleanUrl = url;
        let trail = '';
        const tm = cleanUrl.match(/([.,;:!?，。；：！？]+)$/);
        if (tm) {
          trail = tm[1];
          cleanUrl = cleanUrl.slice(0, -trail.length);
        }
        const idx = links.length;
        links.push(`<a href="${cleanUrl}" target="_blank" rel="noopener">${cleanUrl}</a>${trail}`);
        return `${pre}\x00LK_${idx}\x00`;
      }
    );

    ln = ln.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    ln = ln.replace(/~~(.+?)~~/g, '<del>$1</del>');
    ln = ln.replace(/(^|[^*])\*(?!\s)([^*\n<>]*?[^\s*])\*(?!\*)/g, '$1<em>$2</em>');
    ln = ln.replace(/\x00LK_(\d+)\x00/g, (_, idx) => links[Number(idx)]);
    ln = ln.replace(/\x00MT_(\d+)\x00/g, (_, idx) => mathTokens[Number(idx)]);
    ln = ln.replace(/\x00IC_(\d+)\x00/g, (_, idx) => inlineCodes[Number(idx)]);
    return ln;
  }

  function splitGfmTableRow(line) {
    let s = String(line || '').trim();
    if (s.startsWith('|')) s = s.slice(1);
    if (s.endsWith('|')) s = s.slice(0, -1);
    const cells = [];
    let cur = '';
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '\\' && s[i + 1] === '|') {
        cur += '|';
        i++;
      } else if (s[i] === '|') {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += s[i];
      }
    }
    cells.push(cur.trim());
    return cells;
  }

  function parseGfmTableAligns(sepLine) {
    const t = String(sepLine || '').trim();
    if (!t.includes('|')) return null;
    const rawCells = splitGfmTableRow(t);
    if (!rawCells.length) return null;
    const aligns = [];
    for (const c of rawCells) {
      if (!/^:?-{3,}:?$/.test(c)) return null;
      if (c.startsWith(':') && c.endsWith(':')) aligns.push('center');
      else if (c.endsWith(':')) aligns.push('right');
      else aligns.push('left');
    }
    return aligns;
  }

  const ALERT_META = {
    NOTE: { label: '说明', cls: 'note', icon: 'ℹ️' },
    TIP: { label: '提示', cls: 'tip', icon: '💡' },
    IMPORTANT: { label: '重要', cls: 'important', icon: '📌' },
    WARNING: { label: '注意', cls: 'warning', icon: '⚠️' },
    CAUTION: { label: '警告', cls: 'caution', icon: '🚨' },
  };

  function markdownToHtml(md) {
    const codeBlocks = [];
    let text = String(md || '').replace(/```([^\n`]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const i = codeBlocks.length;
      codeBlocks.push(buildCodeCardHtml(lang, code));
      return `\x00CB_${i}\x00`;
    });

    // Handle unclosed trailing code fence during live streaming so `#` comments never explode into <h1>
    text = text.replace(/(?:^|\n)```([^\n`]*)\n([\s\S]*)$/, (m, lang, code) => {
      const i = codeBlocks.length;
      codeBlocks.push(buildCodeCardHtml(lang, code));
      return (m.startsWith('\n') ? '\n' : '') + `\x00CB_${i}\x00`;
    });

    // Block-level LaTeX math (`$$...$$` and `\[...\]`) extracted BEFORE line splitting
    const mathBlocks = [];
    text = text.replace(/(^|\n)[ \t]*\$\$([\s\S]*?)\$\$[ \t]*(?=\n|$)/g, (m, pre, tex) => {
      if (!String(tex || '').trim()) return m;
      const i = mathBlocks.length;
      mathBlocks.push(renderLatexMath(tex, true));
      return `${pre}\x00MB_${i}\x00`;
    });
    text = text.replace(/(^|\n)[ \t]*\\\[([\s\S]*?)\\\][ \t]*(?=\n|$)/g, (m, pre, tex) => {
      if (!String(tex || '').trim()) return m;
      const i = mathBlocks.length;
      mathBlocks.push(renderLatexMath(tex, true));
      return `${pre}\x00MB_${i}\x00`;
    });
    // Handle unclosed trailing `$$` during live streaming cleanly
    text = text.replace(/(^|\n)[ \t]*\$\$\s*\n([\s\S]+)$/, (m, pre, tex) => {
      if (tex.includes('$$')) return m;
      const i = mathBlocks.length;
      mathBlocks.push(`<div class="math-block math-streaming"><code>${escHtml(tex.trim())}</code></div>`);
      return `${pre}\x00MB_${i}\x00`;
    });

    const lines = text.split('\n');
    const out = [];
    const listStack = []; // e.g. ['ol'] or ['ol', 'ul']
    let quoteLines = [];
    let quoteAlertType = null;

    const flushQuote = () => {
      if (quoteLines.length) {
        if (quoteAlertType && ALERT_META[quoteAlertType]) {
          const meta = ALERT_META[quoteAlertType];
          out.push(
            `<blockquote class="md-alert md-alert-${meta.cls}">` +
            `<div class="md-alert-title"><span>${meta.icon}</span><span>${meta.label}</span></div>` +
            `<div class="md-alert-body">${quoteLines.join('<br>')}</div></blockquote>`
          );
        } else {
          out.push(`<blockquote>${quoteLines.join('<br>')}</blockquote>`);
        }
        quoteLines = [];
        quoteAlertType = null;
      }
    };

    const closeAllLists = () => {
      while (listStack.length) {
        out.push(`</${listStack.pop()}>`);
      }
    };

    const closeSubList = () => {
      while (listStack.length > 1) {
        out.push(`</${listStack.pop()}>`);
      }
    };

    for (let li = 0; li < lines.length; li++) {
      const raw = lines[li];
      const trimmed = raw.trim();

      if (/^\x00(?:CB|MB)_\d+\x00$/.test(trimmed)) {
        flushQuote();
        closeAllLists();
        out.push(trimmed);
        continue;
      }

      if (/^\s*>\s?(.*)/.test(raw)) {
        closeAllLists();
        const qBody = raw.replace(/^\s*>\s?/, '');
        if (!quoteLines.length && !quoteAlertType) {
          const am = qBody.trim().match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i);
          if (am) {
            quoteAlertType = am[1].toUpperCase();
            continue;
          }
        }
        quoteLines.push(formatInlineMarkdown(qBody));
        continue;
      }
      flushQuote();

      // GFM Pipe Table detection (Header row + separator row `|---|---|`)
      if (trimmed.includes('|') && li + 1 < lines.length) {
        const aligns = parseGfmTableAligns(lines[li + 1]);
        if (aligns) {
          closeAllLists();
          const headers = splitGfmTableRow(raw);
          const colCount = Math.max(headers.length, aligns.length);
          let tHtml = '<div class="md-table-wrap"><table class="md-table"><thead><tr>';
          for (let c = 0; c < colCount; c++) {
            const al = aligns[c] || 'left';
            tHtml += `<th style="text-align:${al}">${formatInlineMarkdown(headers[c] || '')}</th>`;
          }
          tHtml += '</tr></thead><tbody>';
          li += 2;
          while (li < lines.length) {
            const rowTrim = lines[li].trim();
            if (!rowTrim || !rowTrim.includes('|') || /^\x00(?:CB|MB)_\d+\x00$/.test(rowTrim)) {
              li--;
              break;
            }
            const cells = splitGfmTableRow(lines[li]);
            tHtml += '<tr>';
            for (let c = 0; c < colCount; c++) {
              const al = aligns[c] || 'left';
              tHtml += `<td style="text-align:${al}">${formatInlineMarkdown(cells[c] || '')}</td>`;
            }
            tHtml += '</tr>';
            li++;
          }
          tHtml += '</tbody></table></div>';
          out.push(tHtml);
          continue;
        }
      }

      const indent = (raw.match(/^(\s*)/) || ['', ''])[1].length;
      const ulMatch = raw.match(/^\s*[-*•]\s+(.+)/);
      const olMatch = raw.match(/^\s*(\d+)\.\s+(.+)/);

      if (ulMatch) {
        const bodyRaw = ulMatch[1];
        const taskMatch = bodyRaw.match(/^\[([ xX])\]\s+(.+)/);
        const liTag = taskMatch
          ? `<li class="md-task-li"><span class="md-task-box ${taskMatch[1].toLowerCase() === 'x' ? 'checked' : ''}" aria-hidden="true">${taskMatch[1].toLowerCase() === 'x' ? '✓' : ''}</span><span class="md-task-txt">${formatInlineMarkdown(taskMatch[2])}</span></li>`
          : `<li>${formatInlineMarkdown(bodyRaw)}</li>`;
        if (indent >= 2 && listStack.length >= 1) {
          if (listStack[listStack.length - 1] !== 'ul' || listStack.length === 1) {
            if (listStack.length === 1) {
              out.push('<ul>');
              listStack.push('ul');
            }
          }
          out.push(liTag);
        } else {
          closeSubList();
          if (listStack[0] !== 'ul') {
            closeAllLists();
            out.push('<ul>');
            listStack.push('ul');
          }
          out.push(liTag);
        }
        continue;
      }

      if (olMatch) {
        const itemHtml = formatInlineMarkdown(olMatch[2]);
        if (indent >= 2 && listStack.length >= 1) {
          if (listStack.length === 1) {
            out.push('<ol>');
            listStack.push('ol');
          }
          out.push(`<li>${itemHtml}</li>`);
        } else {
          closeSubList();
          if (listStack[0] !== 'ol') {
            closeAllLists();
            out.push('<ol>');
            listStack.push('ol');
          }
          out.push(`<li>${itemHtml}</li>`);
        }
        continue;
      }

      if (!trimmed) {
        // Look ahead: if inside a list and the next non-empty line continues a list item, keep list open!
        if (listStack.length) {
          let nextNonEmpty = '';
          for (let k = li + 1; k < lines.length; k++) {
            if (lines[k].trim()) { nextNonEmpty = lines[k]; break; }
          }
          if (/^\s*(?:[-*•]|\d+\.)\s+/.test(nextNonEmpty)) {
            continue;
          }
        }
        closeAllLists();
        continue;
      }

      closeAllLists();
      const ln = formatInlineMarkdown(raw);
      if (/^####\s+(.+)/.test(ln)) { out.push(`<h4>${ln.replace(/^####\s+/, '')}</h4>`); }
      else if (/^###\s+(.+)/.test(ln)) { out.push(`<h3>${ln.replace(/^###\s+/, '')}</h3>`); }
      else if (/^##\s+(.+)/.test(ln)) { out.push(`<h2>${ln.replace(/^##\s+/, '')}</h2>`); }
      else if (/^#\s+(.+)/.test(ln)) { out.push(`<h1>${ln.replace(/^#\s+/, '')}</h1>`); }
      else if (trimmed === '---' || trimmed === '***') {
        out.push('<hr style="border:none;border-top:1px solid var(--border);margin:14px 0">');
      } else {
        out.push(`<p>${ln}</p>`);
      }
    }
    flushQuote();
    closeAllLists();
    return out
      .join('')
      .replace(/\x00MB_(\d+)\x00/g, (_, idx) => mathBlocks[Number(idx)])
      .replace(/\x00CB_(\d+)\x00/g, (_, idx) => codeBlocks[Number(idx)]);
  }

  window.__copyCode = (btn) => {
    const txt = btn.closest('.code-card').querySelector('code').innerText;
    copyTextRobust(txt).then(() => {
      btn.textContent = '已复制';
      setTimeout(() => { btn.textContent = '复制代码'; }, 1400);
    });
  };

  // =========================================================
  // Flagship「⊞ 微应用抽屉 (Mini-Apps Drawer)」Engine
  // =========================================================
  const SAVED_APPS_KEY = 'agy_saved_miniapps';
  const miniappsBackdrop = document.getElementById('miniapps-drawer');
  const gridView = document.getElementById('miniapps-grid-view');
  const stageView = document.getElementById('miniapps-stage-view');
  const stageFrame = document.getElementById('miniapps-iframe');
  const drawerTitleEl = document.getElementById('miniapps-header-title');
  const stageBackBtn = document.getElementById('stage-back-btn');
  const stageReloadBtn = document.getElementById('stage-reload-btn');
  const miniappsCloseBtn = document.getElementById('miniapps-close-btn');

  let builtinAppsCache = [];
  let currentStageApp = null;

  function getSavedMiniApps() {
    try {
      const arr = JSON.parse(localStorage.getItem(SAVED_APPS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function setSavedMiniApps(arr) {
    localStorage.setItem(SAVED_APPS_KEY, JSON.stringify(arr));
  }

  async function saveCustomMiniApp(meta) {
    const id = meta.id || ('custom-' + Date.now().toString(36));
    const entry = {
      id,
      title: meta.title || '自定义工具页',
      icon: meta.icon || '🧩',
      badge: meta.badge || 'localhost',
      desc: meta.desc || '本地保存的 HTML5 工具页',
      html: meta.html || '',
      url: meta.url || '',
      savedAt: new Date().toISOString(),
    };

    const list = getSavedMiniApps().filter((x) => x.title !== entry.title);
    list.unshift(entry);
    setSavedMiniApps(list);

    // Best-effort persist to disk via POST /api/apps when server supports it
    if (entry.html) {
      fetch('/api/apps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: entry.id,
          title: entry.title,
          icon: entry.icon,
          badge: entry.badge,
          desc: entry.desc,
          html: entry.html,
        }),
      }).then(async (r) => {
        if (r.ok) {
          const d = await r.json();
          if (d && d.app && d.app.url) {
            const updated = getSavedMiniApps().map((x) => (x.id === entry.id ? { ...x, url: d.app.url } : x));
            setSavedMiniApps(updated);
          }
        }
      }).catch(() => {});
    }

    showToast(`✅ 已收藏到本地工具页：${entry.title}`);
    if (miniappsBackdrop && miniappsBackdrop.classList.contains('open') && !currentStageApp) {
      renderMiniAppsGrid();
    }
  }
  window.saveMiniApp = saveCustomMiniApp;

  const RETIRED_MINIAPP_IDS = new Set(['swarm-monitor', 'arsenal-launchpad']);

  async function fetchBuiltinApps() {
    // Try dynamic /api/apps first; fallback gracefully to static /apps/registry.json
    try {
      const r = await fetch('/api/apps?t=' + Date.now(), { cache: 'no-store' });
      if (r.ok) {
        const d = await r.json();
        if (d && Array.isArray(d.apps)) {
          builtinAppsCache = d.apps.filter((a) => a && !RETIRED_MINIAPP_IDS.has(String(a.id || '').toLowerCase()));
          return builtinAppsCache;
        }
      }
    } catch (_) {}

    try {
      const r2 = await fetch('/apps/registry.json?t=' + Date.now(), { cache: 'no-store' });
      if (r2.ok) {
        const d2 = await r2.json();
        if (d2 && Array.isArray(d2.apps)) {
          builtinAppsCache = d2.apps.filter((a) => a && !RETIRED_MINIAPP_IDS.has(String(a.id || '').toLowerCase()));
          return builtinAppsCache;
        }
      }
    } catch (_) {}

    return builtinAppsCache;
  }

  function showMiniAppsGrid() {
    currentStageApp = null;
    if (stageFrame) {
      stageFrame.removeAttribute('src');
      stageFrame.removeAttribute('srcdoc');
    }
    stageView.classList.remove('active');
    gridView.style.display = 'block';
    stageBackBtn.style.display = 'none';
    stageReloadBtn.style.display = 'none';
    drawerTitleEl.textContent = '本地工具页 (localhost)';
    renderMiniAppsGrid();
  }

  function launchMiniAppInStage(app) {
    currentStageApp = app;
    gridView.style.display = 'none';
    stageView.classList.add('active');
    stageBackBtn.style.display = 'inline-flex';
    stageReloadBtn.style.display = 'inline-flex';
    drawerTitleEl.textContent = `${app.icon || '⊞'} ${app.title}`;

    const theme = currentTheme();
    if (app.url) {
      stageFrame.removeAttribute('srcdoc');
      stageFrame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-modals');
      const sep = app.url.includes('?') ? '&' : '?';
      stageFrame.src = `${app.url}${sep}theme=${encodeURIComponent(theme)}&t=${Date.now()}`;
    } else if (app.html) {
      stageFrame.removeAttribute('src');
      stageFrame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
      stageFrame.srcdoc = injectMicroAppBridge(app.html, 'stage-frame');
    }
  }

  function buildMiniAppCard(app, isRemovable) {
    const card = document.createElement('div');
    card.className = 'miniapp-card';
    card.innerHTML = `
      <div>
        <div class="miniapp-card-top">
          <span class="miniapp-icon">${escHtml(app.icon || '⊞')}</span>
          <span class="miniapp-badge">${escHtml(app.badge || 'HTML5')}</span>
        </div>
        <div class="miniapp-name">${escHtml(app.title)}</div>
        <p class="miniapp-desc">${escHtml(app.desc || '')}</p>
      </div>
      <div class="miniapp-card-foot">
        <span>▶ 立即启动</span>
        ${isRemovable ? '<button class="miniapp-del-btn" type="button">移除</button>' : ''}
      </div>
    `;
    card.onclick = (e) => {
      if (e.target.closest('.miniapp-del-btn')) return;
      launchMiniAppInStage(app);
    };
    const delBtn = card.querySelector('.miniapp-del-btn');
    if (delBtn) {
      delBtn.onclick = (e) => {
        e.stopPropagation();
        const next = getSavedMiniApps().filter((x) => x.id !== app.id);
        setSavedMiniApps(next);
        renderMiniAppsGrid();
        showToast('已移除本地页面');
      };
    }
    return card;
  }

  async function renderMiniAppsGrid() {
    const builtins = await fetchBuiltinApps();
    const builtinUrls = new Set(builtins.map((b) => b.url).filter(Boolean));
    const saved = getSavedMiniApps().filter((s) => !s.url || !builtinUrls.has(s.url));

    const builtinMount = document.getElementById('miniapps-builtin-list');
    const customMount = document.getElementById('miniapps-custom-list');
    if (!builtinMount || !customMount) return;

    builtinMount.innerHTML = '';
    for (const app of builtins) {
      builtinMount.appendChild(buildMiniAppCard(app, false));
    }

    customMount.innerHTML = '';
    if (!saved.length) {
      customMount.innerHTML =
        '<div style="grid-column:1/-1;padding:14px;border-radius:13px;border:1px dashed var(--border-strong);color:var(--text-muted);font-size:12.8px">' +
        '暂无收藏页面。让 Agent 用 <code>```html</code> 写计算器、图表或工具面板，点击代码块右上角 <strong>「⊕ 收藏到本地工具页」</strong> 即可固定到这里。' +
        '</div>';
    } else {
      for (const app of saved) {
        customMount.appendChild(buildMiniAppCard(app, true));
      }
    }
  }

  function openMiniAppsDrawer(targetAppId) {
    if (!miniappsBackdrop) return;
    miniappsBackdrop.classList.add('open');
    if (targetAppId) {
      fetchBuiltinApps().then((builtins) => {
        const all = [...builtins, ...getSavedMiniApps()];
        const hit = all.find((a) => a.id === targetAppId);
        if (hit) launchMiniAppInStage(hit);
        else showMiniAppsGrid();
      });
    } else {
      showMiniAppsGrid();
    }
  }

  function closeMiniAppsDrawer() {
    if (!miniappsBackdrop) return;
    miniappsBackdrop.classList.remove('open');
    if (stageFrame) {
      stageFrame.removeAttribute('src');
      stageFrame.removeAttribute('srcdoc');
    }
    currentStageApp = null;
  }

  window.openMiniAppsDrawer = openMiniAppsDrawer;

  if (stageBackBtn) stageBackBtn.onclick = showMiniAppsGrid;
  if (stageReloadBtn) {
    stageReloadBtn.onclick = () => {
      if (currentStageApp) launchMiniAppInStage(currentStageApp);
    };
  }
  if (miniappsCloseBtn) miniappsCloseBtn.onclick = closeMiniAppsDrawer;
  if (miniappsBackdrop) {
    miniappsBackdrop.onclick = (e) => {
      if (e.target === miniappsBackdrop) closeMiniAppsDrawer();
    };
  }

  const createAppBtn = document.getElementById('create-miniapp-btn');
  if (createAppBtn) {
    createAppBtn.onclick = () => {
      closeMiniAppsDrawer();
      inputEl.value = '请直接用一个完整的 ```html 代码块为我编写一个深色极简风本地工具页（需要与 Agent 联动时直接调用 window.sendToAgent(prompt)）：';
      resizeInput();
      saveDraftState();
      inputEl.focus();
    };
  }

  // Smart Scroll Lock + v23 Tail-Windowed Lazy DOM State & Stationary Streaming Scroll
  const chatEl = document.getElementById('chat');
  const scrollPill = document.getElementById('scroll-pill');
  let stickToBottom = true;

  const INITIAL_TURN_WINDOW = 24;
  const TURN_PAGE_STEP = 24;
  let allSessionTurns = [];
  let mountedStartIdx = 0;
  let isPrependingHistory = false;
  let autoScrollPrependLock = false;
  let historyScrollSettled = false;
  let lastObservedScrollTop = 0;
  let scrollMutationGen = 0;
  let pendingJumpTarget = null; // { sessionId, turnIdx, q, snippet, role, ts }
  let isSearchJumpSettling = false;

  function updateNewContentPill() {
    if (!chatEl || !scrollPill) return;
    const gap = chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight;
    if (!isSearchJumpSettling && !pendingJumpTarget) {
      stickToBottom = gap <= 80;
    }
    scrollPill.classList.toggle('show', gap > 80);
  }

  chatEl.addEventListener('scroll', () => {
    const curTop = chatEl.scrollTop;
    const gap = chatEl.scrollHeight - curTop - chatEl.clientHeight;
    if (!isSearchJumpSettling && !pendingJumpTarget) {
      stickToBottom = gap <= 80;
    }
    if (stickToBottom && scrollPill) scrollPill.classList.remove('show');
    if (
      historyScrollSettled &&
      mountedStartIdx > 0 &&
      !isPrependingHistory &&
      !autoScrollPrependLock &&
      curTop <= 90 &&
      (!stickToBottom || curTop < lastObservedScrollTop)
    ) {
      autoScrollPrependLock = true;
      loadOlderTurns();
      requestAnimationFrame(() => {
        autoScrollPrependLock = false;
      });
    }
    lastObservedScrollTop = chatEl.scrollTop;
    if (typeof updateSelectionQuoteBtn === 'function' && selectionQuoteBtn && selectionQuoteBtn.classList.contains('show')) {
      updateSelectionQuoteBtn();
    }
  }, { passive: true });

  function smartScroll(force = false) {
    if (!chatEl) return;
    if (force) {
      scrollMutationGen++;
      stickToBottom = true;
      chatEl.scrollTop = chatEl.scrollHeight;
      lastObservedScrollTop = chatEl.scrollTop;
      if (scrollPill) scrollPill.classList.remove('show');
    } else {
      updateNewContentPill();
    }
  }
  scrollPill.onclick = () => { stickToBottom = true; smartScroll(true); };

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.display = 'none'; }, 2400);
  }

  // Clean DeepSeek-Style Centered Minimal Greeting + Quick Action Pills
  function renderHero() {
    const hero = document.createElement('div');
    hero.className = 'hero';
    hero.innerHTML = `
      <div class="hero-logo">${buildOfficialAgyMarkSvg('sparkle-icon')}</div>
      <h1 class="hero-greeting">你好，亨典</h1>
      <p class="hero-sub">本机 127.0.0.1 原生 ACP 直连 · 极简流式会话</p>
      <div class="hero-pills"></div>
    `;
    const pillsRow = hero.querySelector('.hero-pills');

    const quickPrompts = [
      {
        label: '⚡ 巡检本机与后台状态',
        accent: true,
        action: () => sendRawPrompt('帮我快速检查一下当前本机关键服务与后台状态，结论精简列点。'),
      },
      {
        label: '🕸️ 嗅探隔壁 Edge 标签页',
        action: () => openMiniAppsDrawer('edge-tabs'),
      },
      {
        label: '📐 概率分布实时画板',
        action: () => openMiniAppsDrawer('canvas-lab'),
      },
    ];
    for (const item of quickPrompts) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hero-pill' + (item.accent ? ' accent' : '');
      btn.textContent = item.label;
      btn.onclick = item.action;
      pillsRow.appendChild(btn);
    }
    chatEl.appendChild(hero);
  }

  function parseLeadingUserQuotes(rawText) {
    const normalized = String(rawText || '').replace(/\r\n/g, '\n');
    const lines = normalized.split('\n');
    const quotes = [];
    let idx = 0;

    while (idx < lines.length) {
      if (!lines[idx].trim() && quotes.length > 0) {
        let peek = idx;
        while (peek < lines.length && !lines[peek].trim()) peek++;
        if (peek < lines.length && /^\s*>\s?/.test(lines[peek])) {
          idx = peek;
        } else {
          idx = peek;
          return { quotes, body: lines.slice(idx).join('\n').trimEnd() };
        }
      }
      if (idx >= lines.length || !/^\s*>\s?/.test(lines[idx])) {
        break;
      }
      const blockLines = [];
      while (idx < lines.length && /^\s*>\s?/.test(lines[idx])) {
        blockLines.push(lines[idx].replace(/^\s*>\s?/, ''));
        idx++;
      }
      if (blockLines.length > 0) {
        const first = blockLines[0].trim();
        if (/^❝?\s*引用(?:\s*AI)?\s*回复[：:]?\s*$/i.test(first)) {
          blockLines.shift();
        } else if (/^❝\s*引用(?:\s*AI)?\s*回复[：:]\s*/i.test(first)) {
          blockLines[0] = first.replace(/^❝\s*引用(?:\s*AI)?\s*回复[：:]\s*/i, '');
        }
      }
      const cleanedQuote = blockLines.join('\n').trim();
      if (cleanedQuote) {
        quotes.push(cleanedQuote);
      }
    }

    if (!quotes.length) {
      return { quotes: [], body: normalized };
    }
    const remainder = lines.slice(idx).join('\n').replace(/^\n+/, '').trimEnd();
    return { quotes, body: remainder };
  }

  function nextDomTurnIdx() {
    let maxIdx = allSessionTurns.length - 1;
    if (chatEl) {
      const nodes = chatEl.querySelectorAll('[data-turn-idx]');
      for (let i = 0; i < nodes.length; i++) {
        const v = Number(nodes[i].dataset.turnIdx);
        if (!Number.isNaN(v) && v > maxIdx) maxIdx = v;
      }
    }
    return maxIdx + 1;
  }

  function buildUserTurn(userText, opts = {}) {
    const cleanUser = String(userText || '').split('\n\n[A2UI 1.0 Render Hint:')[0];
    const u = document.createElement('div');
    u.className = 'msg-user';
    if (typeof opts.turnIdx === 'number' && !Number.isNaN(opts.turnIdx)) {
      u.dataset.turnIdx = String(opts.turnIdx);
    }
    const bubble = document.createElement('div');
    bubble.className = 'msg-user-bubble';

    const parsed = parseLeadingUserQuotes(cleanUser);
    if (parsed.quotes.length > 0) {
      bubble.classList.add('has-quote');
      for (const qText of parsed.quotes) {
        const qCard = document.createElement('div');
        qCard.className = 'user-reply-quote';
        const qHdr = document.createElement('div');
        qHdr.className = 'user-reply-quote-hdr';
        qHdr.textContent = '❝ 引用 AI 回复';
        const qBody = document.createElement('div');
        qBody.className = 'user-reply-quote-body';
        qBody.textContent = qText;
        qCard.appendChild(qHdr);
        qCard.appendChild(qBody);
        bubble.appendChild(qCard);
      }
      if (parsed.body) {
        const bodyEl = document.createElement('div');
        bodyEl.className = 'user-reply-text';
        bodyEl.textContent = parsed.body;
        bubble.appendChild(bodyEl);
      }
    } else {
      bubble.textContent = cleanUser;
    }

    u.appendChild(bubble);
    const actionBar = buildCopyActionBar('user', () => cleanUser);
    if (opts.queued) {
      u.classList.add('queued-turn');
      const stSpan = document.createElement('span');
      stSpan.className = 'send-status queued';
      stSpan.textContent = '⟳ 排队中，本轮回复完自动发送…';
      actionBar.insertBefore(stSpan, actionBar.firstChild);
      u._statusEl = stSpan;
      if (typeof opts.onCancelQueue === 'function') {
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'queue-cancel-btn no-focus-agent-input';
        cancelBtn.textContent = '取消排队';
        cancelBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          opts.onCancelQueue();
        };
        actionBar.insertBefore(cancelBtn, stSpan.nextSibling);
        u._cancelQueueBtn = cancelBtn;
      }
    } else if (opts.optimistic) {
      const stSpan = document.createElement('span');
      stSpan.className = 'send-status';
      stSpan.textContent = '⟳ 发送中…';
      actionBar.insertBefore(stSpan, actionBar.firstChild);
      u._statusEl = stSpan;
    }
    u._cleanText = cleanUser;
    u.appendChild(actionBar);
    return u;
  }

  function hasRunningTool(refs) {
    if (!refs || !refs.toolStatusMap) return false;
    for (const st of refs.toolStatusMap.values()) {
      if (st !== 'completed' && st !== 'failed' && st !== 'error') return true;
    }
    return false;
  }

  function stopThoughtTimer(refs) {
    if (refs && refs._timerId) {
      clearInterval(refs._timerId);
      refs._timerId = 0;
    }
  }

  function refreshThoughtStreamingLabel(refs) {
    if (!refs) return;
    const sec = refs.startedAt
      ? Math.max(refs.elapsedSec || 1, Math.round((Date.now() - refs.startedAt) / 1000))
      : Math.max(1, (refs.elapsedSec || 0) + 1);
    refs.elapsedSec = sec;
    if (hasRunningTool(refs) && refs._phase !== 'thinking') {
      refs.thoughtLabel.textContent = `正在执行工具… ${sec}s`;
    } else {
      refs.thoughtLabel.textContent = `思考推演中… ${sec}s`;
    }
    if (refs.isStreaming && !refs.rawText && refs.thoughtWrap && refs.thoughtWrap.style.display === 'none' && refs.prose) {
      const phSpan = refs.prose.querySelector('span');
      if (phSpan && !/休眠|唤醒/.test(phSpan.textContent || '')) {
        phSpan.textContent = `等待模型深度推演… ${sec}s`;
      }
    }
  }

  function startThoughtTimer(refs, phase = '') {
    if (!refs) return;
    if (phase) refs._phase = phase;
    refs.isStreaming = true;
    refs.thoughtAutoCollapsed = false;
    if (refs.wrap) refs.wrap.classList.add('is-streaming');
    if (refs.star) refs.star.classList.add('spinning');
    if (!refs.startedAt) refs.startedAt = Date.now();
    refs.thoughtWrap.classList.add('streaming');
    refreshThoughtStreamingLabel(refs);
    if (refs._timerId) return;
    refs._timerId = setInterval(() => {
      refreshThoughtStreamingLabel(refs);
    }, 1000);
  }

  // =========================================================
  // v26 + v45: Bilingual / Translated Chain-of-Thought + Interleaved/Split Timeline Engine
  // =========================================================
  const THOUGHT_LANG_STORAGE_KEY = 'agy_thought_lang_mode';
  const THOUGHT_LANG_MODES = [
    { id: 'orig', label: '原文', title: '显示原始英文思考链' },
    { id: 'bilingual', label: '双语', title: '中英对照显示思考链' },
    { id: 'zh', label: '译文', title: '仅显示中文思考译文' },
  ];
  const THOUGHT_LAYOUT_STORAGE_KEY = 'agy_thought_layout_mode';
  const THOUGHT_LAYOUT_MODES = [
    { id: 'interleaved', label: '时序合并', title: '按思考推演与工具命令的真实先后时序穿插显示' },
    { id: 'split', label: '上下分开', title: '思考内容在上、工具命令在下分开显示' },
  ];
  const thoughtTransMemCache = new Map();
  const thoughtInFlightPromises = new Map();
  const THOUGHT_PROTECT_RE =
    /```[\s\S]*?```|`[^`\n]+`|(?:https?|file):\/\/[^\s<>)"']+|(?<![A-Za-z0-9])\/(?:root|usr|etc|var|tmp|sdcard|storage|data|proc|sys|dev|home|opt)(?:\/[\w.@+-]+)+\/?|@[a-zA-Z0-9_-]{2,32}/g;
  const THOUGHT_INLINE_FMT_RE = /(`[^`\n]+`|\*\*[^*\n]+\*\*)/g;

  function getPreferredThoughtLangMode() {
    try {
      const v = localStorage.getItem(THOUGHT_LANG_STORAGE_KEY) || 'orig';
      if (v === 'bilingual' || v === 'zh' || v === 'orig') return v;
    } catch (_) {}
    return 'orig';
  }

  function setPreferredThoughtLangMode(mode) {
    try {
      localStorage.setItem(THOUGHT_LANG_STORAGE_KEY, mode);
    } catch (_) {}
  }

  function getPreferredThoughtLayoutMode() {
    try {
      const v = localStorage.getItem(THOUGHT_LAYOUT_STORAGE_KEY) || 'interleaved';
      if (v === 'split' || v === 'interleaved') return v;
    } catch (_) {}
    return 'interleaved';
  }

  function setPreferredThoughtLayoutMode(mode) {
    try {
      localStorage.setItem(THOUGHT_LAYOUT_STORAGE_KEY, mode === 'split' ? 'split' : 'interleaved');
    } catch (_) {}
  }

  function isPredominantlyChineseJs(text) {
    const s = String(text || '').trim();
    if (!s) return true;
    const stripped = s.replace(THOUGHT_PROTECT_RE, ' ');
    const cjkMatches = stripped.match(/[\u4e00-\u9fff]/g);
    const latMatches = stripped.match(/[A-Za-z]/g);
    const cjk = cjkMatches ? cjkMatches.length : 0;
    const lat = latMatches ? latMatches.length : 0;
    if (lat === 0) return true;
    if (cjk === 0) return false;
    if (lat <= 2 && cjk >= 2) return true;
    return cjk / (cjk + lat) >= 0.6;
  }

  function splitThoughtParagraphs(rawText) {
    const norm = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!norm) return [];
    const blocks = norm.split(/\n{2,}/);
    const out = [];
    for (let i = 0; i < blocks.length; i++) {
      const blk = blocks[i].trim();
      if (!blk) continue;
      if (!blk.startsWith('```') && blk.length > 320 && blk.includes('\n')) {
        const lines = blk.split('\n');
        for (let j = 0; j < lines.length; j++) {
          const ln = lines[j].trim();
          if (ln && out[out.length - 1] !== ln) out.push(ln);
        }
      } else if (out[out.length - 1] !== blk) {
        out.push(blk);
      }
    }
    return out;
  }

  function appendThoughtFormattedText(container, text) {
    const str = String(text || '');
    if (!str) return;
    THOUGHT_INLINE_FMT_RE.lastIndex = 0;
    let lastIdx = 0;
    let m;
    const frag = document.createDocumentFragment();
    while ((m = THOUGHT_INLINE_FMT_RE.exec(str)) !== null) {
      if (m.index > lastIdx) {
        frag.appendChild(document.createTextNode(str.slice(lastIdx, m.index)));
      }
      const tok = m[0];
      if (tok.startsWith('`') && tok.endsWith('`') && tok.length >= 2) {
        const codeEl = document.createElement('code');
        codeEl.className = 'thought-code';
        codeEl.textContent = tok.slice(1, -1);
        frag.appendChild(codeEl);
      } else if (tok.startsWith('**') && tok.endsWith('**') && tok.length >= 4) {
        const strongEl = document.createElement('strong');
        strongEl.textContent = tok.slice(2, -2);
        frag.appendChild(strongEl);
      } else {
        frag.appendChild(document.createTextNode(tok));
      }
      lastIdx = m.index + tok.length;
    }
    if (lastIdx < str.length) {
      frag.appendChild(document.createTextNode(str.slice(lastIdx)));
    }
    container.appendChild(frag);
  }

  function getTranslateEndpoints() {
    const host = window.location.hostname || '127.0.0.1';
    const isLoop = host === '127.0.0.1' || host === 'localhost' || host === '::1';
    if (isLoop) {
      return ['http://127.0.0.1:8766/translate', '/api/translate'];
    }
    return ['/api/translate', `${window.location.protocol}//${host}:8766/translate`];
  }

  async function postTranslateBatch(paragraphs) {
    const endpoints = getTranslateEndpoints();
    let lastErr = null;
    for (let i = 0; i < endpoints.length; i++) {
      const url = endpoints[i];
      try {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const tid = ctrl ? setTimeout(() => ctrl.abort(), 9000) : 0;
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paragraphs, to: 'zh-CN' }),
          signal: ctrl ? ctrl.signal : undefined,
        });
        if (tid) clearTimeout(tid);
        if (!resp.ok) {
          lastErr = new Error(`HTTP ${resp.status}`);
          continue;
        }
        const data = await resp.json();
        if (data && data.ok && Array.isArray(data.items)) {
          return data.items;
        }
        if (data && data.ok && Array.isArray(data.paragraphs)) {
          return data.paragraphs.map((zh, idx) => ({
            orig: paragraphs[idx],
            zh: String(zh || paragraphs[idx]),
            skipped: false,
          }));
        }
        lastErr = new Error((data && data.error) || 'Invalid translate response');
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('Translation unavailable');
  }

  function ensureParagraphsTranslated(paragraphs) {
    const toFetch = [];
    const waitPromises = [];
    for (let i = 0; i < paragraphs.length; i++) {
      const norm = String(paragraphs[i] || '').trim();
      if (!norm) continue;
      if (thoughtTransMemCache.has(norm)) continue;
      if (isPredominantlyChineseJs(norm)) {
        thoughtTransMemCache.set(norm, { zh: norm, skipped: true });
        continue;
      }
      if (thoughtInFlightPromises.has(norm)) {
        waitPromises.push(thoughtInFlightPromises.get(norm));
      } else {
        toFetch.push(norm);
      }
    }

    if (toFetch.length > 0) {
      let resolveShared;
      let rejectShared;
      const batchPromise = new Promise((res, rej) => {
        resolveShared = res;
        rejectShared = rej;
      });
      for (let i = 0; i < toFetch.length; i++) {
        thoughtInFlightPromises.set(toFetch[i], batchPromise);
      }
      postTranslateBatch(toFetch)
        .then((items) => {
          for (let i = 0; i < toFetch.length; i++) {
            const src = toFetch[i];
            const it = items[i];
            const zh = it && typeof it.zh === 'string' && it.zh.trim() ? it.zh.trim() : src;
            const skipped = Boolean(it && it.skipped);
            thoughtTransMemCache.set(src, { zh, skipped });
            thoughtInFlightPromises.delete(src);
          }
          resolveShared(true);
        })
        .catch((err) => {
          for (let i = 0; i < toFetch.length; i++) {
            thoughtInFlightPromises.delete(toFetch[i]);
          }
          rejectShared(err);
        });
      waitPromises.push(batchPromise);
    }

    return waitPromises.length ? Promise.all(waitPromises) : Promise.resolve(true);
  }

  function syncThoughtLangButtons(refs) {
    if (!refs || !refs.thoughtLangBar) return;
    const mode = refs.thoughtLangMode || 'orig';
    const btns = refs.thoughtLangBar.querySelectorAll('.thought-lang-btn');
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i];
      const active = b.dataset.thoughtMode === mode;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function syncThoughtLayoutButtons(refs) {
    if (!refs) return;
    const layout = refs.thoughtLayoutMode === 'split' ? 'split' : 'interleaved';
    if (refs.thoughtTimeline) {
      refs.thoughtTimeline.dataset.layout = layout;
    }
    if (!refs.thoughtLayoutBar) return;
    const btns = refs.thoughtLayoutBar.querySelectorAll('.thought-layout-btn');
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i];
      const active = b.dataset.thoughtLayout === layout;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function syncThoughtControlsVisibility(refs) {
    if (!refs) return;
    const hasThought = Boolean(refs.rawThought && refs.rawThought.trim());
    const hasTools = Boolean(refs.toolsMap && refs.toolsMap.size > 0);
    if (refs.thoughtLangBar) {
      refs.thoughtLangBar.style.display = hasThought ? 'inline-flex' : 'none';
    }
    if (refs.thoughtLayoutBar) {
      refs.thoughtLayoutBar.style.display = (hasThought && hasTools) ? 'inline-flex' : 'none';
    }
  }

  function normalizeInitialTimeline(turn, initialTools) {
    const out = [];
    const seenToolIds = new Set();
    const rawTimeline = turn && Array.isArray(turn.timeline) ? turn.timeline : null;

    if (rawTimeline && rawTimeline.length > 0) {
      for (let i = 0; i < rawTimeline.length; i++) {
        const it = rawTimeline[i];
        if (!it || typeof it !== 'object') continue;
        if (it.kind === 'thought') {
          const txt = String(it.text || '');
          if (!txt) continue;
          const prev = out.length > 0 ? out[out.length - 1] : null;
          if (prev && prev.kind === 'thought') {
            prev.text += txt;
          } else {
            out.push({ kind: 'thought', text: txt });
          }
        } else if (it.kind === 'tool') {
          const tid = String(it.id || '');
          if (!tid || seenToolIds.has(tid)) continue;
          seenToolIds.add(tid);
          out.push({ kind: 'tool', id: tid });
        }
      }
      const hasAnyThought = out.some((e) => e.kind === 'thought');
      if (!hasAnyThought && turn && turn.thought && String(turn.thought).trim()) {
        out.unshift({ kind: 'thought', text: String(turn.thought) });
      }
      for (let i = 0; i < initialTools.length; i++) {
        const t = initialTools[i];
        if (t && t.id && !seenToolIds.has(String(t.id))) {
          seenToolIds.add(String(t.id));
          out.push({ kind: 'tool', id: String(t.id) });
        }
      }
      return { timeline: out, toolIds: seenToolIds };
    }

    if (turn && turn.thought && String(turn.thought)) {
      out.push({ kind: 'thought', text: String(turn.thought) });
    }
    for (let i = 0; i < initialTools.length; i++) {
      const t = initialTools[i];
      if (t && t.id && !seenToolIds.has(String(t.id))) {
        seenToolIds.add(String(t.id));
        out.push({ kind: 'tool', id: String(t.id) });
      }
    }
    return { timeline: out, toolIds: seenToolIds };
  }

  function appendTimelineThoughtDelta(refs, delta) {
    const chunk = String(delta || '');
    if (!refs || !chunk) return;
    if (!Array.isArray(refs.timeline)) refs.timeline = [];
    const last = refs.timeline.length > 0 ? refs.timeline[refs.timeline.length - 1] : null;
    if (last && last.kind === 'thought') {
      last.text += chunk;
      refs.rawThought += chunk;
    } else {
      if (refs.rawThought && !refs.rawThought.endsWith('\n\n') && !chunk.startsWith('\n\n')) {
        refs.rawThought += refs.rawThought.endsWith('\n') ? '\n' : '\n\n';
      }
      refs.rawThought += chunk;
      refs.timeline.push({ kind: 'thought', text: chunk });
    }
  }

  function buildSplitThoughtSource(refs) {
    if (!refs) return '';
    if (Array.isArray(refs.timeline) && refs.timeline.length > 0) {
      const segs = [];
      for (let i = 0; i < refs.timeline.length; i++) {
        const it = refs.timeline[i];
        if (it && it.kind === 'thought' && it.text && it.text.trim()) {
          segs.push(it.text.trim());
        }
      }
      if (segs.length > 1) return segs.join('\n\n');
      if (segs.length === 1) return refs.rawThought || segs[0];
    }
    return refs.rawThought || '';
  }

  function populateThoughtTranslatedDom(targetEl, paras, mode, isStreamingTailSeg, hasTransError) {
    targetEl.classList.toggle('mode-bilingual', mode === 'bilingual');
    targetEl.classList.toggle('mode-zh', mode === 'zh');

    if (!paras.length) {
      targetEl.textContent = '';
      return { uncachedAll: [], uncachedCompleted: [] };
    }

    const frag = document.createDocumentFragment();
    const uncachedAll = [];
    const uncachedCompleted = [];

    for (let i = 0; i < paras.length; i++) {
      const p = paras[i];
      const norm = p.trim();
      let hit = thoughtTransMemCache.get(norm);
      if (!hit && isPredominantlyChineseJs(norm)) {
        hit = { zh: norm, skipped: true };
        thoughtTransMemCache.set(norm, hit);
      }
      if (!hit) {
        uncachedAll.push(norm);
        if (!isStreamingTailSeg || i < paras.length - 1) {
          uncachedCompleted.push(norm);
        }
      }

      if (mode === 'bilingual') {
        const pair = document.createElement('div');
        pair.className = 'thought-bi-pair';
        if (hit && hit.skipped) {
          const zhOnly = document.createElement('div');
          zhOnly.className = 'thought-bi-zh is-native-zh';
          appendThoughtFormattedText(zhOnly, hit.zh);
          pair.appendChild(zhOnly);
        } else {
          const origEl = document.createElement('div');
          origEl.className = 'thought-bi-orig';
          appendThoughtFormattedText(origEl, p);
          pair.appendChild(origEl);

          const zhEl = document.createElement('div');
          if (hit) {
            zhEl.className = 'thought-bi-zh';
            appendThoughtFormattedText(zhEl, hit.zh);
          } else if (hasTransError && !isStreamingTailSeg) {
            zhEl.className = 'thought-bi-zh is-error';
            zhEl.textContent = '暂无法连接本地翻译服务，可稍后重试';
          } else {
            zhEl.className = 'thought-bi-zh is-pending';
            zhEl.textContent = isStreamingTailSeg && i === paras.length - 1 ? '思考推演中，待成段译出…' : '译文生成中…';
          }
          pair.appendChild(zhEl);
        }
        frag.appendChild(pair);
      } else {
        const zhPara = document.createElement('div');
        if (hit) {
          zhPara.className = 'thought-zh-para';
          appendThoughtFormattedText(zhPara, hit.zh);
        } else {
          zhPara.className = 'thought-zh-para is-pending';
          appendThoughtFormattedText(zhPara, p);
        }
        frag.appendChild(zhPara);
      }
    }

    targetEl.replaceChildren(frag);
    return { uncachedAll, uncachedCompleted };
  }

  function renderThoughtDomFromCache(refs, paras) {
    const panel = refs.thoughtPanel;
    const mode = refs.thoughtLangMode || 'orig';
    const srcText = buildSplitThoughtSource(refs);
    if (mode === 'orig') {
      panel.classList.remove('mode-bilingual', 'mode-zh');
      panel.textContent = srcText;
      return { uncachedAll: [], uncachedCompleted: [] };
    }
    return populateThoughtTranslatedDom(panel, paras, mode, Boolean(refs.isStreaming), Boolean(refs._lastTransError));
  }

  function formatToolChipText(toolData) {
    if (!toolData) return '';
    const done = toolData.status === 'completed';
    return `${done ? '✓' : '⟳'} ${toolData.title || ''}`;
  }

  function renderInterleavedDomFromCache(refs) {
    const root = refs.thoughtInterleaved;
    if (!root) return { uncachedAll: [], uncachedCompleted: [] };
    const mode = refs.thoughtLangMode || 'orig';
    const tl = Array.isArray(refs.timeline) ? refs.timeline : [];

    // Group consecutive tool items into a single `.tool-strip.interleaved-tools`
    const blocks = [];
    for (let i = 0; i < tl.length; i++) {
      const it = tl[i];
      if (!it) continue;
      if (it.kind === 'thought') {
        if (!it.text || !it.text.trim()) continue;
        blocks.push({ kind: 'thought', text: it.text });
      } else if (it.kind === 'tool' && it.id) {
        const prev = blocks.length > 0 ? blocks[blocks.length - 1] : null;
        if (prev && prev.kind === 'tools') {
          prev.ids.push(it.id);
        } else {
          blocks.push({ kind: 'tools', ids: [it.id] });
        }
      }
    }

    let lastThoughtBlockIdx = -1;
    for (let i = blocks.length - 1; i >= 0; i--) {
      if (blocks[i].kind === 'thought') {
        lastThoughtBlockIdx = i;
        break;
      }
    }

    const desiredNodes = [];
    const uncachedAll = [];
    const uncachedCompleted = [];
    const activeToolIds = new Set();

    for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
      const blk = blocks[bIdx];
      if (blk.kind === 'thought') {
        let segEl = refs.interleavedSegMap.get(bIdx);
        if (!segEl) {
          segEl = document.createElement('div');
          segEl.className = 'thought-seg';
          refs.interleavedSegMap.set(bIdx, segEl);
        }
        const trimmed = blk.text.trim();
        if (mode === 'orig') {
          segEl.classList.remove('mode-bilingual', 'mode-zh');
          if (segEl._origCache !== trimmed || segEl._langCache !== 'orig') {
            segEl.textContent = '';
            appendThoughtFormattedText(segEl, trimmed);
            segEl._origCache = trimmed;
            segEl._langCache = 'orig';
          }
        } else {
          segEl._origCache = '';
          segEl._langCache = mode;
          const segParas = splitThoughtParagraphs(trimmed);
          const isStreamingTail = Boolean(
            refs.isStreaming && bIdx === lastThoughtBlockIdx && bIdx === blocks.length - 1
          );
          const res = populateThoughtTranslatedDom(
            segEl,
            segParas,
            mode,
            isStreamingTail,
            Boolean(refs._lastTransError)
          );
          for (let k = 0; k < res.uncachedAll.length; k++) {
            if (!uncachedAll.includes(res.uncachedAll[k])) uncachedAll.push(res.uncachedAll[k]);
          }
          for (let k = 0; k < res.uncachedCompleted.length; k++) {
            if (!uncachedCompleted.includes(res.uncachedCompleted[k])) uncachedCompleted.push(res.uncachedCompleted[k]);
          }
        }
        desiredNodes.push(segEl);
      } else {
        let stripEl = refs.interleavedStripMap.get(bIdx);
        if (!stripEl) {
          stripEl = document.createElement('div');
          stripEl.className = 'tool-strip interleaved-tools';
          refs.interleavedStripMap.set(bIdx, stripEl);
        }
        const desiredChips = [];
        for (let k = 0; k < blk.ids.length; k++) {
          const tid = blk.ids[k];
          const tData = refs.toolDataMap.get(tid);
          if (!tData) continue;
          activeToolIds.add(tid);
          let chip = refs.interleavedToolsMap.get(tid);
          if (!chip) {
            chip = document.createElement('span');
            chip.className = 'tool-chip';
            refs.interleavedToolsMap.set(tid, chip);
          }
          const done = tData.status === 'completed';
          chip.classList.toggle('done', done);
          chip.classList.toggle('running', !done);
          chip.textContent = formatToolChipText(tData);
          desiredChips.push(chip);
        }
        if (desiredChips.length > 0) {
          syncContainerChildren(stripEl, desiredChips);
          desiredNodes.push(stripEl);
        }
      }
    }

    // Prune stale tool refs if any
    refs.interleavedToolsMap.forEach((_, tid) => {
      if (!activeToolIds.has(tid)) refs.interleavedToolsMap.delete(tid);
    });
    syncContainerChildren(root, desiredNodes);
    return { uncachedAll, uncachedCompleted };
  }

  function dispatchThoughtTranslationBatch(refs, targetParas) {
    if (!refs || !targetParas || !targetParas.length) return;
    const reqGen = ++refs._transReqGen;
    refs._lastTransError = false;
    if (refs.thoughtLangBar) refs.thoughtLangBar.classList.add('is-translating');

    const refreshDomIfActive = () => {
      if (!refs.wrap || !refs.wrap.isConnected) return;
      if ((refs.thoughtLangMode || 'orig') !== 'orig') {
        if ((refs.thoughtLayoutMode || 'interleaved') === 'interleaved') {
          renderInterleavedDomFromCache(refs);
        } else {
          const prevBottomGap =
            refs.thoughtPanel.scrollHeight - refs.thoughtPanel.scrollTop - refs.thoughtPanel.clientHeight;
          renderThoughtDomFromCache(refs, splitThoughtParagraphs(buildSplitThoughtSource(refs)));
          if (refs.isStreaming && prevBottomGap < 36) {
            refs.thoughtPanel.scrollTop = refs.thoughtPanel.scrollHeight;
          }
        }
      }
    };

    // Priority Wave 1: translate the first 6 visible paragraphs immediately (<350ms first paint!)
    const headWave = targetParas.slice(0, 6);
    const tailWave = targetParas.slice(6);

    const pHead = ensureParagraphsTranslated(headWave).then(() => {
      refreshDomIfActive();
    });
    const pAll = tailWave.length
      ? Promise.all([pHead, ensureParagraphsTranslated(tailWave)])
      : pHead;

    pAll
      .then(() => {
        if (!refs.wrap || !refs.wrap.isConnected) return;
        if (refs.thoughtLangBar && reqGen === refs._transReqGen) {
          refs.thoughtLangBar.classList.remove('is-translating');
        }
        refreshDomIfActive();
      })
      .catch(() => {
        if (!refs.wrap || !refs.wrap.isConnected) return;
        refs._lastTransError = true;
        if (refs.thoughtLangBar && reqGen === refs._transReqGen) {
          refs.thoughtLangBar.classList.remove('is-translating');
        }
        refreshDomIfActive();
      });
  }

  function renderThoughtPanel(refs, opts = {}) {
    if (!refs || !refs.thoughtPanel) return;
    syncThoughtControlsVisibility(refs);
    syncThoughtLayoutButtons(refs);

    const hasThoughtText = Boolean(refs.rawThought && refs.rawThought.trim());
    const mode = refs.thoughtLangMode || 'orig';
    const layout = refs.thoughtLayoutMode === 'split' ? 'split' : 'interleaved';

    if (mode === 'orig' || !hasThoughtText) {
      if (refs._transDebounceTimer) {
        clearTimeout(refs._transDebounceTimer);
        refs._transDebounceTimer = 0;
      }
      if (refs.thoughtLangBar) refs.thoughtLangBar.classList.remove('is-translating');
      refs.thoughtPanel.classList.remove('mode-bilingual', 'mode-zh');
      refs.thoughtPanel.textContent = buildSplitThoughtSource(refs);
      renderInterleavedDomFromCache(refs);
      return;
    }

    let uncachedRes;
    if (layout === 'interleaved') {
      uncachedRes = renderInterleavedDomFromCache(refs);
    } else {
      const paras = splitThoughtParagraphs(buildSplitThoughtSource(refs));
      uncachedRes = renderThoughtDomFromCache(refs, paras);
    }
    const { uncachedAll, uncachedCompleted } = uncachedRes;

    if (!uncachedAll.length) {
      if (refs._transDebounceTimer) {
        clearTimeout(refs._transDebounceTimer);
        refs._transDebounceTimer = 0;
      }
      if (refs.thoughtLangBar) refs.thoughtLangBar.classList.remove('is-translating');
      return;
    }

    const isOpen = refs.thoughtWrap.classList.contains('open');
    // Lazy-fetch for historical collapsed turns until user expands them
    if (opts.initial && !isOpen && !opts.finalized && !opts.forceFetch) {
      return;
    }

    if (!refs.isStreaming || opts.finalized || opts.forceFetch) {
      if (refs._transDebounceTimer) {
        clearTimeout(refs._transDebounceTimer);
        refs._transDebounceTimer = 0;
      }
      dispatchThoughtTranslationBatch(refs, uncachedAll);
      return;
    }

    // Live streaming: translate already-completed paragraphs promptly, and debounce the trailing active paragraph (>=1250ms)
    if (uncachedCompleted.length > 0) {
      dispatchThoughtTranslationBatch(refs, uncachedCompleted);
    }
    if (refs._transDebounceTimer) {
      clearTimeout(refs._transDebounceTimer);
    }
    refs._transDebounceTimer = setTimeout(() => {
      refs._transDebounceTimer = 0;
      if (!refs.wrap || !refs.wrap.isConnected || (refs.thoughtLangMode || 'orig') === 'orig') return;
      const latestParas = splitThoughtParagraphs(buildSplitThoughtSource(refs));
      const pendingNow = latestParas
        .map((x) => x.trim())
        .filter((x) => x && !thoughtTransMemCache.has(x) && !isPredominantlyChineseJs(x));
      if (pendingNow.length > 0) {
        dispatchThoughtTranslationBatch(refs, pendingNow);
      }
    }, 1250);
  }

  function applyGlobalThoughtLayoutMode(nextLayoutRaw, initiatorRefs) {
    const nextLayout = nextLayoutRaw === 'split' ? 'split' : 'interleaved';
    setPreferredThoughtLayoutMode(nextLayout);
    if (initiatorRefs) {
      initiatorRefs.thoughtLayoutMode = nextLayout;
      syncThoughtLayoutButtons(initiatorRefs);
      if (!initiatorRefs.thoughtWrap.classList.contains('open')) {
        initiatorRefs.userToggledThought = true;
        initiatorRefs.thoughtWrap.classList.add('open');
      }
      renderThoughtPanel(initiatorRefs, { forceFetch: true, finalized: !initiatorRefs.isStreaming });
    }
    if (!chatEl) return;
    const aiNodes = chatEl.querySelectorAll('.msg-ai');
    for (let i = 0; i < aiNodes.length; i++) {
      const r = aiNodes[i]._agyRefs;
      if (!r || r === initiatorRefs) continue;
      r.thoughtLayoutMode = nextLayout;
      syncThoughtLayoutButtons(r);
      if ((r.thoughtLangMode || 'orig') === 'orig') {
        renderThoughtPanel(r);
      } else if (r.thoughtWrap.classList.contains('open')) {
        renderThoughtPanel(r, { finalized: !r.isStreaming });
      }
    }
  }

  function applyGlobalThoughtLangMode(nextMode, initiatorRefs) {
    setPreferredThoughtLangMode(nextMode);
    if (initiatorRefs) {
      initiatorRefs.thoughtLangMode = nextMode;
      initiatorRefs._lastTransError = false;
      syncThoughtLangButtons(initiatorRefs);
      if (nextMode !== 'orig' && !initiatorRefs.thoughtWrap.classList.contains('open')) {
        initiatorRefs.userToggledThought = true;
        initiatorRefs.thoughtWrap.classList.add('open');
      }
      renderThoughtPanel(initiatorRefs, { forceFetch: true, finalized: !initiatorRefs.isStreaming });
    }
    if (!chatEl) return;
    const aiNodes = chatEl.querySelectorAll('.msg-ai');
    for (let i = 0; i < aiNodes.length; i++) {
      const r = aiNodes[i]._agyRefs;
      if (!r || r === initiatorRefs) continue;
      r.thoughtLangMode = nextMode;
      r._lastTransError = false;
      syncThoughtLangButtons(r);
      if (nextMode === 'orig') {
        renderThoughtPanel(r);
      } else if (r.thoughtWrap.classList.contains('open')) {
        setTimeout(() => {
          if (r.wrap && r.wrap.isConnected && r.thoughtWrap.classList.contains('open')) {
            renderThoughtPanel(r, { finalized: !r.isStreaming });
          }
        }, 220);
      }
    }
  }

  function pauseThoughtForText(refs) {
    if (!refs || hasRunningTool(refs)) return;
    const wasRunning = Boolean(refs._timerId);
    stopThoughtTimer(refs);
    refs.thoughtWrap.classList.remove('streaming');
    if (refs.thoughtWrap.style.display !== 'none') {
      const sec = wasRunning && refs.startedAt
        ? Math.max(refs.elapsedSec || 1, Math.round((Date.now() - refs.startedAt) / 1000))
        : (refs.elapsedSec || 0);
      refs.elapsedSec = sec;
      refs.thoughtLabel.textContent = sec > 0 ? `正在生成回复… (已思考 ${sec}s)` : '正在生成回复…';
      if (!refs.userToggledThought) {
        refs.thoughtWrap.classList.remove('open');
      }
    }
    refs.thoughtAutoCollapsed = true;
    if ((refs.thoughtLangMode || 'orig') !== 'orig' && refs.rawThought && refs.rawThought.trim()) {
      renderThoughtPanel(refs, { finalized: true });
    }
  }

  function finishThoughtTimeline(refs) {
    if (!refs) return;
    const wasRunning = Boolean(refs._timerId);
    stopThoughtTimer(refs);
    refs.isStreaming = false;
    if (refs.wrap) refs.wrap.classList.remove('is-streaming');
    refs.thoughtWrap.classList.remove('streaming');
    if (refs.thoughtWrap.style.display !== 'none') {
      const sec = wasRunning && refs.startedAt
        ? Math.max(refs.elapsedSec || 1, Math.round((Date.now() - refs.startedAt) / 1000))
        : (refs.elapsedSec || (refs.startedAt ? Math.max(1, Math.round((Date.now() - refs.startedAt) / 1000)) : 0));
      refs.elapsedSec = sec;
      refs.thoughtLabel.textContent = sec > 0 ? `已完成思考 (用时 ${sec}s)` : '已完成思考';
      if (!refs.userToggledThought) {
        refs.thoughtWrap.classList.remove('open');
      }
    }
    refs.thoughtAutoCollapsed = true;
    if ((refs.thoughtLangMode || 'orig') !== 'orig' && refs.rawThought && refs.rawThought.trim()) {
      renderThoughtPanel(refs, { finalized: true });
    }
  }

  // Assistant Turn Builder (ReplyArea Left-Border Timeline + Interleaved/Split Switch + Spinning 4-Point Gemini Star)
  function buildAssistantTurn(turn, streaming = false) {
    const wrap = document.createElement('div');
    wrap.className = streaming ? 'msg-ai is-streaming' : 'msg-ai';
    if (turn && typeof turn.turnIdx === 'number' && !Number.isNaN(turn.turnIdx)) {
      wrap.dataset.turnIdx = String(turn.turnIdx);
    }

    const hdr = document.createElement('div');
    hdr.className = 'ai-header';
    hdr.innerHTML =
      `${buildGeminiSparkleSvg('sparkle-icon')}<span class="ai-label">Antigravity</span>` +
      (turn.reactive ? '<span class="reactive-badge">异步唤醒</span>' : '');
    const star = hdr.querySelector('.sparkle-icon');
    if (streaming) star.classList.add('spinning');

    const initialTools = Array.isArray(turn.tools) ? turn.tools : [];
    const hasInitialThought = Boolean(turn.thought && String(turn.thought).trim());
    const hasInitialReasoning = Boolean(turn.thought || initialTools.length);
    const hasInitialRunningTool = initialTools.some(
      (t) => t && t.status !== 'completed' && t.status !== 'failed' && t.status !== 'error'
    );
    const serverStartedMs = turn.startedAt
      ? (turn.startedAt < 1e11 ? Math.round(turn.startedAt * 1000) : Math.round(turn.startedAt))
      : 0;
    const savedSec = Number(turn.elapsedSec) || 0;
    const liveSec = (streaming && serverStartedMs > 0)
      ? Math.max(savedSec, Math.max(1, Math.round((Date.now() - serverStartedMs) / 1000)))
      : savedSec;
    const isActivelyReasoning = Boolean(
      streaming && (
        !turn.text ||
        hasInitialRunningTool ||
        turn.phase === 'thinking' ||
        turn.phase === 'tool'
      )
    );

    const thoughtWrap = document.createElement('div');
    thoughtWrap.className = 'thought-wrap';
    thoughtWrap.style.display = hasInitialReasoning ? 'block' : 'none';

    const thoughtHdr = document.createElement('div');
    thoughtHdr.className = 'thought-hdr';

    const thoughtBtn = document.createElement('button');
    thoughtBtn.type = 'button';
    thoughtBtn.className = 'thought-toggle';
    const dotSpan = document.createElement('span');
    dotSpan.className = 'thought-dot';
    const thoughtLabel = document.createElement('span');
    thoughtLabel.className = 'thought-label';
    if (streaming) {
      if (hasInitialRunningTool) {
        thoughtLabel.textContent = `正在执行工具… ${Math.max(1, liveSec)}s`;
      } else if (isActivelyReasoning) {
        thoughtLabel.textContent = `思考推演中… ${Math.max(1, liveSec)}s`;
      } else {
        const dispSec = savedSec > 0 ? savedSec : (hasInitialReasoning ? liveSec : 0);
        thoughtLabel.textContent = dispSec > 0 ? `正在生成回复… (已思考 ${dispSec}s)` : '正在生成回复…';
      }
    } else {
      thoughtLabel.textContent = savedSec > 0 ? `已完成思考 (用时 ${savedSec}s)` : '已完成思考';
    }
    thoughtBtn.appendChild(dotSpan);
    thoughtBtn.appendChild(thoughtLabel);
    thoughtBtn.insertAdjacentHTML('beforeend', ICON_CHEVRON);

    const thoughtCtrlGroup = document.createElement('div');
    thoughtCtrlGroup.className = 'thought-ctrl-group no-focus-agent-input';

    const thoughtLayoutBar = document.createElement('div');
    thoughtLayoutBar.className = 'thought-lang-bar thought-layout-bar no-focus-agent-input';
    thoughtLayoutBar.setAttribute('role', 'group');
    thoughtLayoutBar.setAttribute('aria-label', '思考与工具排布模式切换');
    thoughtLayoutBar.style.display = (hasInitialThought && initialTools.length > 0) ? 'inline-flex' : 'none';

    for (let i = 0; i < THOUGHT_LAYOUT_MODES.length; i++) {
      const lInfo = THOUGHT_LAYOUT_MODES[i];
      const lBtn = document.createElement('button');
      lBtn.type = 'button';
      lBtn.className = 'thought-lang-btn thought-layout-btn no-focus-agent-input';
      lBtn.dataset.thoughtLayout = lInfo.id;
      lBtn.textContent = lInfo.label;
      lBtn.title = lInfo.title;
      thoughtLayoutBar.appendChild(lBtn);
    }

    const thoughtLangBar = document.createElement('div');
    thoughtLangBar.className = 'thought-lang-bar no-focus-agent-input';
    thoughtLangBar.setAttribute('role', 'group');
    thoughtLangBar.setAttribute('aria-label', '思考链语言切换');
    thoughtLangBar.style.display = hasInitialThought ? 'inline-flex' : 'none';

    for (let i = 0; i < THOUGHT_LANG_MODES.length; i++) {
      const mInfo = THOUGHT_LANG_MODES[i];
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = 'thought-lang-btn no-focus-agent-input';
      mBtn.dataset.thoughtMode = mInfo.id;
      mBtn.textContent = mInfo.label;
      mBtn.title = mInfo.title;
      thoughtLangBar.appendChild(mBtn);
    }

    thoughtCtrlGroup.appendChild(thoughtLayoutBar);
    thoughtCtrlGroup.appendChild(thoughtLangBar);
    thoughtHdr.appendChild(thoughtBtn);
    thoughtHdr.appendChild(thoughtCtrlGroup);

    const initLayout = getPreferredThoughtLayoutMode();
    const thoughtTimeline = document.createElement('div');
    thoughtTimeline.className = 'thought-timeline';
    thoughtTimeline.dataset.layout = initLayout;

    const thoughtInterleaved = document.createElement('div');
    thoughtInterleaved.className = 'thought-interleaved';

    const thoughtPanel = document.createElement('div');
    thoughtPanel.className = 'thought-panel';
    thoughtPanel.textContent = turn.thought || '';

    const toolStrip = document.createElement('div');
    toolStrip.className = 'tool-strip split-tools';

    thoughtTimeline.appendChild(thoughtInterleaved);
    thoughtTimeline.appendChild(thoughtPanel);
    thoughtTimeline.appendChild(toolStrip);
    thoughtWrap.appendChild(thoughtHdr);
    thoughtWrap.appendChild(thoughtTimeline);

    const prose = document.createElement('div');
    prose.className = 'prose';
    const seedExistingStream = Boolean(streaming && turn.text);
    renderRichContent(
      prose,
      turn.text || '',
      streaming,
      hasInitialReasoning,
      turn.optimistic ? '正在唤醒引擎…' : '',
      seedExistingStream
    );

    const copyBar = buildCopyActionBar('ai', () => refs.rawText || prose.textContent || '');

    wrap.appendChild(hdr);
    wrap.appendChild(thoughtWrap);
    wrap.appendChild(prose);
    wrap.appendChild(copyBar);

    const initElapsedSec = streaming && !isActivelyReasoning && savedSec > 0 ? savedSec : liveSec;
    const { timeline: initTimeline, toolIds: initTimelineToolIds } = normalizeInitialTimeline(turn, initialTools);

    const refs = {
      wrap,
      star,
      thoughtWrap,
      thoughtHdr,
      thoughtBtn,
      thoughtLabel,
      thoughtCtrlGroup,
      thoughtLayoutBar,
      thoughtLangBar,
      thoughtTimeline,
      thoughtInterleaved,
      thoughtPanel,
      toolStrip,
      prose,
      rawThought: turn.thought || '',
      rawText: turn.text || '',
      timeline: initTimeline,
      timelineToolIds: initTimelineToolIds,
      thoughtLangMode: getPreferredThoughtLangMode(),
      thoughtLayoutMode: initLayout,
      toolsMap: new Map(),
      toolStatusMap: new Map(),
      toolDataMap: new Map(),
      interleavedSegMap: new Map(),
      interleavedStripMap: new Map(),
      interleavedToolsMap: new Map(),
      isStreaming: Boolean(streaming),
      _phase: hasInitialRunningTool ? 'tool' : (isActivelyReasoning ? 'thinking' : 'text'),
      startedAt: streaming ? (serverStartedMs || Date.now()) : serverStartedMs,
      elapsedSec: initElapsedSec,
      userToggledThought: false,
      thoughtAutoCollapsed: Boolean(!streaming || !isActivelyReasoning),
      _timerId: 0,
      _rafId: 0,
      _thoughtRafId: 0,
      _transDebounceTimer: 0,
      _transReqGen: 0,
      _lastTransError: false,
    };
    wrap._agyRefs = refs;

    syncThoughtLangButtons(refs);
    syncThoughtLayoutButtons(refs);

    thoughtBtn.onclick = () => {
      refs.userToggledThought = true;
      const isOpen = thoughtWrap.classList.toggle('open');
      if (isOpen) {
        renderThoughtPanel(refs, {
          finalized: !refs.isStreaming,
          forceFetch: (refs.thoughtLangMode || 'orig') !== 'orig',
        });
      }
    };

    thoughtLayoutBar.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('.thought-layout-btn') : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const nextLayout = btn.dataset.thoughtLayout || 'interleaved';
      applyGlobalThoughtLayoutMode(nextLayout, refs);
    });

    thoughtLangBar.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('.thought-lang-btn') : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const nextMode = btn.dataset.thoughtMode || 'orig';
      applyGlobalThoughtLangMode(nextMode, refs);
    });

    for (const t of initialTools) upsertToolChip(refs, t, false);

    if (isActivelyReasoning) {
      if (hasInitialReasoning) {
        thoughtWrap.classList.add('open');
      }
      startThoughtTimer(refs, hasInitialRunningTool ? 'tool' : 'thinking');
    }

    renderThoughtPanel(refs, { initial: true });

    return refs;
  }

  function upsertToolChip(refs, tool, isLiveStream = true) {
    if (!refs || !tool) return;
    const tid = String(tool.id || '');
    if (!tid) return;
    refs.thoughtWrap.style.display = 'block';
    const status = tool.status || '';
    const title = tool.title || '';
    refs.toolStatusMap.set(tid, status);
    refs.toolDataMap.set(tid, { id: tid, title, status });
    const done = status === 'completed';

    let isNewTimelineTool = false;
    if (!refs.timelineToolIds.has(tid)) {
      refs.timelineToolIds.add(tid);
      refs.timeline.push({ kind: 'tool', id: tid });
      isNewTimelineTool = true;
    }

    let chip = refs.toolsMap.get(tid);
    if (!chip) {
      chip = document.createElement('span');
      chip.className = 'tool-chip';
      refs.toolsMap.set(tid, chip);
      refs.toolStrip.appendChild(chip);
    }
    chip.classList.toggle('done', done);
    chip.classList.toggle('running', !done);
    chip.textContent = formatToolChipText({ title, status });

    const iChip = refs.interleavedToolsMap.get(tid);
    if (iChip && !isNewTimelineTool) {
      iChip.classList.toggle('done', done);
      iChip.classList.toggle('running', !done);
      iChip.textContent = formatToolChipText({ title, status });
    } else if (isLiveStream) {
      renderInterleavedDomFromCache(refs);
    }
    syncThoughtControlsVisibility(refs);

    if (isLiveStream || refs.isStreaming) {
      if (refs.star) refs.star.classList.add('spinning');
      if (!done) {
        refs.thoughtAutoCollapsed = false;
        if (!refs.userToggledThought) refs.thoughtWrap.classList.add('open');
        startThoughtTimer(refs, 'tool');
      } else if (isLiveStream) {
        if (!hasRunningTool(refs)) {
          startThoughtTimer(refs, 'thinking');
        } else {
          refreshThoughtStreamingLabel(refs);
        }
      }
    }
  }

  function cleanupActiveTurnTimers() {
    if (!activeRefs) return;
    stopThoughtTimer(activeRefs);
    if (activeRefs._rafId) {
      cancelAnimationFrame(activeRefs._rafId);
      activeRefs._rafId = 0;
    }
    if (activeRefs._thoughtRafId) {
      cancelAnimationFrame(activeRefs._thoughtRafId);
      activeRefs._thoughtRafId = 0;
    }
    if (activeRefs._transDebounceTimer) {
      clearTimeout(activeRefs._transDebounceTimer);
      activeRefs._transDebounceTimer = 0;
    }
  }

  function ensureHistoryLoadMoreBtn() {
    if (!chatEl) return null;
    let btn = document.getElementById('history-load-more');
    if (mountedStartIdx <= 0) {
      if (btn) btn.remove();
      return null;
    }
    const label = `↑ 上滑或点击加载更早对话（还有 ${mountedStartIdx} 条）`;
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-load-more';
      btn.id = 'history-load-more';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        loadOlderTurns();
      });
    }
    btn.textContent = label;
    if (chatEl.firstElementChild !== btn) {
      chatEl.insertBefore(btn, chatEl.firstChild);
    }
    return btn;
  }

  function loadOlderTurns(targetIdxOptional, opts = {}) {
    if (!chatEl || isPrependingHistory || mountedStartIdx <= 0 || !allSessionTurns.length) {
      return mountedStartIdx;
    }
    const nextStart =
      typeof targetIdxOptional === 'number' && !Number.isNaN(targetIdxOptional)
        ? Math.max(0, Math.min(mountedStartIdx - 1, Math.floor(targetIdxOptional)))
        : Math.max(0, mountedStartIdx - TURN_PAGE_STEP);
    if (nextStart >= mountedStartIdx) return mountedStartIdx;

    isPrependingHistory = true;
    const myGen = ++scrollMutationGen;
    try {
      const preserveAnchor = opts.preserveAnchor !== false;
      const chatRectTop = preserveAnchor ? chatEl.getBoundingClientRect().top : 0;
      let anchorEl = null;
      let anchorBeforeOffset = 0;
      if (preserveAnchor) {
        const mountedTurns = chatEl.querySelectorAll('[data-turn-idx]');
        for (let i = 0; i < mountedTurns.length; i++) {
          const r = mountedTurns[i].getBoundingClientRect();
          if (r.bottom > chatRectTop + 2) {
            anchorEl = mountedTurns[i];
            anchorBeforeOffset = r.top - chatRectTop;
            break;
          }
        }
        if (!anchorEl && mountedTurns.length > 0) {
          anchorEl = mountedTurns[0];
          anchorBeforeOffset = anchorEl.getBoundingClientRect().top - chatRectTop;
        }
      }
      const prevH = chatEl.scrollHeight;
      const prevTop = chatEl.scrollTop;

      const frag = document.createDocumentFragment();
      for (let idx = nextStart; idx < mountedStartIdx; idx++) {
        const t = allSessionTurns[idx];
        if (!t) continue;
        if (t.role === 'user') {
          const uEl = buildUserTurn(t.text, { turnIdx: idx });
          uEl.dataset.turnIdx = String(idx);
          frag.appendChild(uEl);
        } else {
          const refs = buildAssistantTurn({ ...t, turnIdx: idx }, false);
          refs.wrap.dataset.turnIdx = String(idx);
          frag.appendChild(refs.wrap);
        }
      }

      const oldFirstTurn = chatEl.querySelector('[data-turn-idx]');
      mountedStartIdx = nextStart;
      const loadBtn = ensureHistoryLoadMoreBtn();

      if (oldFirstTurn && oldFirstTurn.parentNode === chatEl) {
        chatEl.insertBefore(frag, oldFirstTurn);
      } else if (loadBtn && loadBtn.nextSibling) {
        chatEl.insertBefore(frag, loadBtn.nextSibling);
      } else {
        chatEl.appendChild(frag);
      }
      pinPendingTailNodes();

      if (preserveAnchor) {
        if (anchorEl && anchorEl.isConnected) {
          const nowOffset = anchorEl.getBoundingClientRect().top - chatEl.getBoundingClientRect().top;
          chatEl.scrollTop = Math.max(0, chatEl.scrollTop + (nowOffset - anchorBeforeOffset));
          const postSyncOffset = anchorEl.getBoundingClientRect().top - chatEl.getBoundingClientRect().top;
          if (Math.abs(postSyncOffset - anchorBeforeOffset) > 0.5) {
            chatEl.scrollTop = Math.max(0, chatEl.scrollTop + (postSyncOffset - anchorBeforeOffset));
          }
        } else {
          chatEl.scrollTop = Math.max(0, prevTop + (chatEl.scrollHeight - prevH));
        }
        const expectedTop = chatEl.scrollTop;
        lastObservedScrollTop = expectedTop;

        if (anchorEl) {
          requestAnimationFrame(() => {
            if (
              myGen === scrollMutationGen &&
              anchorEl.isConnected &&
              Math.abs(chatEl.scrollTop - expectedTop) <= 4
            ) {
              const postOffset = anchorEl.getBoundingClientRect().top - chatEl.getBoundingClientRect().top;
              const drift = postOffset - anchorBeforeOffset;
              if (Math.abs(drift) > 0.5) {
                chatEl.scrollTop = Math.max(0, chatEl.scrollTop + drift);
                lastObservedScrollTop = chatEl.scrollTop;
              }
            }
          });
        }
      }
    } finally {
      isPrependingHistory = false;
    }
    return mountedStartIdx;
  }

  function ensureActiveAssistantTurn(isReactive = false) {
    if (activeRefs) {
      activeRefs.isStreaming = true;
      if (activeRefs.wrap) activeRefs.wrap.classList.add('is-streaming');
      if (activeRefs.star) activeRefs.star.classList.add('spinning');
      return activeRefs;
    }
    const hero = chatEl.querySelector('.hero');
    if (hero) hero.remove();
    setBusy(true);
    activeRefs = buildAssistantTurn({ thought: '', text: '', tools: [], reactive: isReactive, turnIdx: nextDomTurnIdx() }, true);
    chatEl.appendChild(activeRefs.wrap);
    pinPendingTailNodes();
    return activeRefs;
  }

  // =========================================================
  // DeepSeek `viewport.ts` VisualViewport Sync + Page Scroll Lock
  // =========================================================
  const appShellEl = document.getElementById('app');
  const composerDockEl = document.querySelector('.composer-dock');
  let lastComposerDockH = 0;
  const dotEl = document.getElementById('status-dot');
  const linkHealthEl = document.getElementById('link-health-tag');
  const wakeOperitBannerEl = document.getElementById('wake-operit-banner');
  const wakeOperitTitleEl = document.getElementById('wake-operit-title');
  const wakeOperitTipEl = document.getElementById('wake-operit-tip');
  const wakeOperitBtnEl = document.getElementById('wake-operit-btn');
  const OPERIT_WAKE_INTENT_URI =
    'intent://127.0.0.1:8765/#Intent;scheme=http;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.ai.assistance.operit;S.browser_fallback_url=http%3A%2F%2F127.0.0.1%3A8765%2F;end';
  if (wakeOperitBtnEl) {
    wakeOperitBtnEl.setAttribute('href', OPERIT_WAKE_INTENT_URI);
  }
  const sendBtn = document.getElementById('send-btn');
  const stopBtn = document.getElementById('stop-btn');
  const inputEl = document.getElementById('prompt-input');
  const handleZone = document.getElementById('composer-handle');
  const handleHint = document.getElementById('composer-handle-hint');
  if (handleZone) handleZone.removeAttribute('title');
  if (handleHint) {
    handleHint.textContent = '';
    handleHint.remove();
  }

  let ws = null;
  let reconnectTimer = 0;
  let reconnectAttempt = 0;
  let wsConnectStartedAt = 0;
  let wsDisconnectedSince = Date.now();
  let wakeBannerTimer = 0;
  let foregroundProbeTimer = 0;
  let wsRxCounter = 0;
  let currentSessionId = '';
  let isBusy = false;
  let isSendingPending = false;
  let pendingOptimistic = null;
  let pendingOutboundPrompt = null;
  let queuedNextPrompt = null;
  let queuedDispatchTimer = 0;
  let restoredQueuedText = '';
  let restoredQueuedSessionId = '';
  const queuedPromptsBySession = new Map();
  let isComposing = false;
  let activeRefs = null;
  const pendingSendQueue = [];
  let inFlightUnacked = null;
  let stopArmedAt = 0;
  let lastPingSentAt = 0;
  let lastRttMs = 0;
  let latestSwarmData = null;
  let lastAutoApproveEnforceAt = 0;

  function pinPendingTailNodes() {
    if (!chatEl) return;
    const optMatches = Boolean(
      pendingOptimistic &&
      (!pendingOptimistic.sessionId || !currentSessionId || pendingOptimistic.sessionId === currentSessionId)
    );
    if (optMatches && pendingOptimistic.userEl && pendingOptimistic.userEl.parentNode === chatEl) {
      const aiWrap = pendingOptimistic.aiRefs && pendingOptimistic.aiRefs.wrap;
      if (aiWrap && aiWrap.parentNode === chatEl) {
        if (chatEl.lastElementChild !== aiWrap || aiWrap.previousElementSibling !== pendingOptimistic.userEl) {
          chatEl.appendChild(pendingOptimistic.userEl);
          chatEl.appendChild(aiWrap);
        }
      } else if (chatEl.lastElementChild !== pendingOptimistic.userEl) {
        chatEl.appendChild(pendingOptimistic.userEl);
      }
    }
    const qMatches = Boolean(
      queuedNextPrompt &&
      (!queuedNextPrompt.sessionId || !currentSessionId || queuedNextPrompt.sessionId === currentSessionId)
    );
    if (qMatches && queuedNextPrompt.userEl && queuedNextPrompt.userEl.parentNode === chatEl) {
      if (chatEl.lastElementChild !== queuedNextPrompt.userEl) {
        chatEl.appendChild(queuedNextPrompt.userEl);
      }
    }
  }

  let composerHeightMode = 'auto'; // 'auto' | 'compact' | 'expanded' | 'custom'
  let customInputHeight = 0;

  // =========================================================
  // Antigravity Long-Press Selection Quote-to-Reply State & UI
  // =========================================================
  let activeQuotes = [];
  let lastValidSelectionText = '';
  let selectionDebounceTimer = 0;
  let lastQuoteCommitAt = 0;

  let selectionQuoteBtn = document.getElementById('selection-quote-btn');
  if (!selectionQuoteBtn) {
    selectionQuoteBtn = document.createElement('button');
    selectionQuoteBtn.id = 'selection-quote-btn';
    selectionQuoteBtn.type = 'button';
    selectionQuoteBtn.className = 'selection-quote-btn';
    selectionQuoteBtn.innerHTML = '<span class="selection-quote-glyph">❝</span><span>引用追问</span>';
    document.body.appendChild(selectionQuoteBtn);
  }

  let composerQuotesEl = document.getElementById('composer-quotes');
  if (!composerQuotesEl && inputEl && inputEl.parentElement) {
    composerQuotesEl = document.createElement('div');
    composerQuotesEl.id = 'composer-quotes';
    composerQuotesEl.className = 'composer-quotes';
    inputEl.parentElement.insertBefore(composerQuotesEl, inputEl);
  }

  function renderComposerQuotes() {
    if (!composerQuotesEl) return;
    composerQuotesEl.innerHTML = '';
    const has = activeQuotes.length > 0;
    composerQuotesEl.classList.toggle('has-quotes', has);
    if (inputEl) {
      inputEl.placeholder = has ? '针对上方引用内容追问…' : '给 Antigravity 发送消息…';
    }
    if (!has) {
      resizeInput();
      syncComposerDockMetrics();
      return;
    }

    activeQuotes.forEach((qText, idx) => {
      const item = document.createElement('div');
      item.className = 'composer-quote-item';

      const main = document.createElement('div');
      main.className = 'composer-quote-main';

      const tag = document.createElement('div');
      tag.className = 'composer-quote-tag';
      tag.textContent = '❝ 引用回复';

      const preview = document.createElement('div');
      preview.className = 'composer-quote-text';
      preview.textContent = qText.replace(/\s*\n\s*/g, ' ↵ ');

      main.appendChild(tag);
      main.appendChild(preview);

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'composer-quote-remove';
      rmBtn.setAttribute('aria-label', '移除引用');
      rmBtn.textContent = '✕';
      rmBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
      rmBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        activeQuotes.splice(idx, 1);
        renderComposerQuotes();
        saveDraftState();
        syncSendBtnState();
      };

      item.appendChild(main);
      item.appendChild(rmBtn);
      composerQuotesEl.appendChild(item);
    });
    resizeInput();
    syncComposerDockMetrics();
    if (typeof syncSlashMenuMaxHeight === 'function') {
      syncSlashMenuMaxHeight();
    }
  }

  let activeAttachments = []; // [{ name, mimeType, data, isImage }]
  let latestConfigOptions = [];
  let latestSessionsList = [];

  function renderComposerAttachments() {
    const box = document.getElementById('composer-attachments');
    if (!box) return;
    box.innerHTML = '';
    const has = activeAttachments.length > 0;
    box.classList.toggle('has-items', has);
    if (!has) {
      resizeInput();
      syncComposerDockMetrics();
      return;
    }
    activeAttachments.forEach((att, idx) => {
      const chip = document.createElement('div');
      chip.className = 'composer-att-chip';
      if (att.isImage && att.data) {
        const img = document.createElement('img');
        img.className = 'composer-att-thumb';
        img.src = att.data;
        img.alt = att.name || '';
        chip.appendChild(img);
      } else {
        const ic = document.createElement('span');
        ic.className = 'composer-att-icon';
        ic.textContent = '📎';
        chip.appendChild(ic);
      }
      const nm = document.createElement('span');
      nm.className = 'composer-att-name';
      nm.textContent = att.name || '附件';
      chip.appendChild(nm);

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'composer-att-remove no-focus-agent-input';
      rm.setAttribute('aria-label', '移除附件');
      rm.textContent = '✕';
      rm.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
      rm.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        activeAttachments.splice(idx, 1);
        renderComposerAttachments();
        syncSendBtnState();
      };
      chip.appendChild(rm);
      box.appendChild(chip);
    });
    resizeInput();
    syncComposerDockMetrics();
    if (typeof syncSlashMenuMaxHeight === 'function') {
      syncSlashMenuMaxHeight();
    }
  }

  function getValidAiSelection() {
    const sel = window.getSelection ? window.getSelection() : null;
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
    const raw = String(sel.toString() || '').replace(/\r\n/g, '\n').trim();
    if (raw.length < 2) return null;

    const range = sel.getRangeAt(0);
    const toEl = (n) => (n ? (n.nodeType === 1 ? n : n.parentElement) : null);
    const anchorEl = toEl(sel.anchorNode);
    const focusEl = toEl(sel.focusNode);
    const ancestorEl = toEl(range.commonAncestorContainer);

    const turnSel = '.msg-ai, .msg-user-bubble';
    const startTurn = anchorEl && anchorEl.closest(turnSel);
    const endTurn = focusEl && focusEl.closest(turnSel);
    if (!startTurn || !endTurn) return null;

    const contentSel = '.prose, .thought-panel, .thought-seg, .thought-interleaved, pre, code, .msg-user-bubble';
    const inAllowed =
      (anchorEl && anchorEl.closest(contentSel)) ||
      (focusEl && focusEl.closest(contentSel)) ||
      (ancestorEl && ancestorEl.closest(contentSel));
    if (!inAllowed) return null;
    if (anchorEl.closest('button, summary') && focusEl.closest('button, summary')) return null;

    let rect = range.getBoundingClientRect();
    const clientRects = range.getClientRects();
    let lastRect = null;
    for (let i = clientRects.length - 1; i >= 0; i--) {
      const r = clientRects[i];
      if (r.width > 0 || r.height > 0) {
        lastRect = r;
        break;
      }
    }
    if ((!rect || (rect.width === 0 && rect.height === 0)) && lastRect) {
      rect = lastRect;
    }
    if (!rect || (rect.width === 0 && rect.height === 0)) return null;

    return { text: raw, range, rect, lastRect: lastRect || rect };
  }

  function hideSelectionQuoteBtn() {
    if (selectionQuoteBtn) {
      selectionQuoteBtn.classList.remove('show');
    }
  }

  function updateSelectionQuoteBtn() {
    if (!selectionQuoteBtn) return;
    const info = getValidAiSelection();
    if (!info) {
      lastValidSelectionText = '';
      hideSelectionQuoteBtn();
      return;
    }

    const chatRect = chatEl ? chatEl.getBoundingClientRect() : { top: 48, bottom: window.innerHeight - 60 };
    if (info.rect.bottom < chatRect.top + 4 || info.rect.top > chatRect.bottom - 4) {
      hideSelectionQuoteBtn();
      return;
    }

    lastValidSelectionText = info.text;
    selectionQuoteBtn.classList.add('show');

    const vv = window.visualViewport;
    const vpLeft = vv ? vv.offsetLeft : 0;
    const vpTop = vv ? vv.offsetTop : 0;
    const vpW = vv ? vv.width : window.innerWidth;
    const vpH = vv ? vv.height : window.innerHeight;

    const btnRect = selectionQuoteBtn.getBoundingClientRect();
    const btnW = btnRect.width || 112;
    const btnH = btnRect.height || 36;

    const centerX = info.rect.left + info.rect.width / 2;
    const clampedLeft = Math.round(
      Math.max(vpLeft + 12, Math.min(vpLeft + vpW - btnW - 12, centerX - btnW / 2))
    );

    // v35: Zero-collision placement against Android/ColorOS native selection toolbar (`[复制|全选|共享]`)
    const dockEl = document.querySelector('.composer-dock');
    const dockTop = dockEl ? dockEl.getBoundingClientRect().top : (vpTop + vpH - 70);
    const minTop = Math.round(vpTop + 54);
    const maxTop = Math.round(Math.min(dockTop - btnH - 8, vpTop + vpH - btnH - 10));
    const isCoarsePointer = Boolean(
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      ('ontouchstart' in window)
    );

    // On mobile/Android, the OS floating selection bar sits ABOVE `rect.top` (`[rect.top - 78, rect.top - 2]`)
    // unless `rect.top` is jammed near the top of the viewport, in which case the OS flips it BELOW `rect.bottom`.
    const osBarBelow = isCoarsePointer && info.rect.top < vpTop + 124;
    const osBandTop = osBarBelow ? Math.round(info.rect.bottom + 2) : Math.round(info.rect.top - 78);
    const osBandBottom = osBarBelow ? Math.round(info.rect.bottom + 78) : Math.round(info.rect.top - 2);
    const overlapsOsBar = (topY) => isCoarsePointer && (topY < osBandBottom && (topY + btnH) > osBandTop);

    const belowTop = Math.round(info.rect.bottom + 12);
    const dockAboveTop = Math.round(dockTop - btnH - 10);
    const farAboveOsTop = Math.round(info.rect.top - btnH - 80);
    const farBelowOsTop = Math.round(info.rect.bottom + 80);
    const desktopAboveTop = Math.round(info.rect.top - btnH - 10);

    let clampedTop;
    if (!isCoarsePointer) {
      clampedTop = (belowTop + btnH <= dockTop - 8)
        ? Math.max(minTop, Math.min(belowTop, maxTop))
        : Math.max(minTop, desktopAboveTop);
    } else if (!osBarBelow && belowTop + btnH <= dockTop - 8 && !overlapsOsBar(belowTop)) {
      // 1. Best default on mobile: cleanly BELOW the selection (opposite side of OS top bar)
      clampedTop = Math.max(minTop, belowTop);
    } else if (dockAboveTop >= minTop && !overlapsOsBar(dockAboveTop)) {
      // 2. Selection reaches bottom of chat: dock right above composer capsule, well below OS top bar!
      clampedTop = dockAboveTop;
    } else if (!osBarBelow && farAboveOsTop >= minTop) {
      // 3. Single-line selection jammed against composer: place clearly ABOVE the OS bar
      clampedTop = farAboveOsTop;
    } else if (osBarBelow && farBelowOsTop + btnH <= dockTop - 8) {
      // 4. Selection at very top where OS flipped its bar below: place below the OS bar
      clampedTop = farBelowOsTop;
    } else {
      clampedTop = Math.max(minTop, Math.min(dockAboveTop, maxTop));
    }

    selectionQuoteBtn.style.left = clampedLeft + 'px';
    selectionQuoteBtn.style.top = clampedTop + 'px';
  }

  function handleSelectionQuoteTrigger(e) {
    // Call preventDefault + stopPropagation BEFORE reading window.getSelection()
    // so mobile touch / pointerdown never collapses the selection before reading!
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const now = Date.now();
    if (now - lastQuoteCommitAt < 380) {
      if (inputEl) inputEl.focus({ preventScroll: true });
      return;
    }

    const liveSel = window.getSelection ? window.getSelection() : null;
    const liveStr = liveSel ? String(liveSel.toString() || '').replace(/\r\n/g, '\n').trim() : '';
    const snippet = (liveStr.length >= 2 ? liveStr : lastValidSelectionText).trim();
    if (!snippet) {
      hideSelectionQuoteBtn();
      return;
    }

    lastQuoteCommitAt = now;
    lastValidSelectionText = '';

    const clipped = snippet.length > 3600 ? snippet.slice(0, 3600) + '…' : snippet;
    if (!activeQuotes.includes(clipped)) {
      activeQuotes.push(clipped);
    }
    renderComposerQuotes();
    saveDraftState();
    syncSendBtnState();

    try {
      if (liveSel) liveSel.removeAllRanges();
    } catch (_) {}
    hideSelectionQuoteBtn();

    if (inputEl) {
      inputEl.focus({ preventScroll: true });
      keepCaretVisible(inputEl);
    }
  }

  if (selectionQuoteBtn) {
    selectionQuoteBtn.addEventListener('touchstart', handleSelectionQuoteTrigger, { passive: false });
    selectionQuoteBtn.addEventListener('pointerdown', handleSelectionQuoteTrigger);
    selectionQuoteBtn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    selectionQuoteBtn.addEventListener('touchend', handleSelectionQuoteTrigger, { passive: false });
    selectionQuoteBtn.addEventListener('click', handleSelectionQuoteTrigger);
  }

  function syncVisualViewport() {
    const vv = window.visualViewport;
    if (vv) {
      const h = Math.round(vv.height);
      const top = Math.max(0, Math.round(vv.offsetTop));
      document.documentElement.style.setProperty('--app-viewport-height', h + 'px');
      document.documentElement.style.setProperty('--app-viewport-top', top + 'px');
      const kbOpen = (window.innerHeight - h) > 105;
      document.documentElement.classList.toggle('kb-open', kbOpen);
    }
    if (window.scrollY !== 0 || document.documentElement.scrollTop !== 0) {
      window.scrollTo(0, 0);
    }
    resizeInput();
    syncComposerDockMetrics();
    if (typeof syncSlashMenuMaxHeight === 'function') {
      syncSlashMenuMaxHeight();
    }
    if (stickToBottom && !isBusy && !activeRefs && !isSearchJumpSettling && !pendingJumpTarget) {
      chatEl.scrollTop = chatEl.scrollHeight;
      lastObservedScrollTop = chatEl.scrollTop;
    } else if (isBusy || activeRefs) {
      updateNewContentPill();
    }
    if (selectionQuoteBtn && selectionQuoteBtn.classList.contains('show')) {
      updateSelectionQuoteBtn();
    }
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncVisualViewport);
    window.visualViewport.addEventListener('scroll', syncVisualViewport);
  }
  window.addEventListener('resize', syncVisualViewport);
  document.addEventListener('focusin', () => {
    requestAnimationFrame(syncVisualViewport);
  });
  document.addEventListener('focusout', () => {
    // 等点击和焦点切换完成，避免按钮移动导致第一下点击落空 (DeepSeek viewport.ts)
    requestAnimationFrame(() => requestAnimationFrame(syncVisualViewport));
  });

  // Prevent outer document rubber-band/scroll outside designated scroll containers
  document.addEventListener('touchmove', (e) => {
    const t = e.target;
    if (!t || !(t instanceof Element)) return;
    if (t.closest('#composer-handle, #selection-quote-btn, #img-lightbox')) return;
    const scrollable = t.closest(
      '#chat, #prompt-input, #composer-quotes, #composer-attachments, .slash-menu-list, .mq-body, .mq-usage-scroll, .mq-page, .file-action-sheet, .user-reply-quote-body, .thought-panel, .sidebar-sessions-wrap, .session-search-scopes, .sidebar-footer, .miniapps-grid-view, .swarm-drawer-body, .swarm-ctrl-strip, .composer-chips, .math-block, .md-table-wrap, pre'
    );
    if (!scrollable) {
      e.preventDefault();
    }
  }, { passive: false });

  // =========================================================
  // Caret-Tracking Mirror + Draggable Handle Drawer Composer
  // =========================================================
  let caretMirrorEl = null;

  function ensureCaretMirror() {
    if (caretMirrorEl) return caretMirrorEl;
    caretMirrorEl = document.createElement('div');
    caretMirrorEl.id = 'agy-caret-mirror';
    caretMirrorEl.setAttribute('aria-hidden', 'true');
    caretMirrorEl.style.cssText =
      'position:fixed;top:-9999px;left:-9999px;visibility:hidden;pointer-events:none;' +
      'white-space:pre-wrap;word-break:break-word;overflow-wrap:break-word;';
    document.body.appendChild(caretMirrorEl);
    return caretMirrorEl;
  }

  function keepCaretVisible(ta) {
    if (!ta || !ta.value) {
      if (ta) ta.scrollTop = 0;
      return;
    }
    if (ta.scrollHeight <= ta.clientHeight + 2) {
      ta.scrollTop = 0;
      return;
    }
    const mirror = ensureCaretMirror();
    const cs = getComputedStyle(ta);
    mirror.style.width = ta.clientWidth + 'px';
    mirror.style.fontFamily = cs.fontFamily;
    mirror.style.fontSize = cs.fontSize;
    mirror.style.fontWeight = cs.fontWeight;
    mirror.style.lineHeight = cs.lineHeight;
    mirror.style.letterSpacing = cs.letterSpacing;
    mirror.style.paddingTop = cs.paddingTop;
    mirror.style.paddingRight = cs.paddingRight;
    mirror.style.paddingBottom = cs.paddingBottom;
    mirror.style.paddingLeft = cs.paddingLeft;
    mirror.style.boxSizing = cs.boxSizing;

    const pos = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : ta.value.length;
    mirror.textContent = ta.value.slice(0, pos);
    const probe = document.createElement('span');
    probe.textContent = '\u200b';
    mirror.appendChild(probe);
    mirror.appendChild(document.createTextNode(ta.value.slice(pos) || ' '));

    const probeTop = probe.offsetTop;
    const probeH = probe.offsetHeight || 22;

    if (ta.clientHeight <= 48) {
      // Compact single-line peek mode: always center the active cursor line!
      ta.scrollTop = Math.max(0, probeTop - Math.max(2, Math.floor((ta.clientHeight - probeH) / 2)));
    } else if (probeTop < ta.scrollTop + 4) {
      ta.scrollTop = Math.max(0, probeTop - 4);
    } else if (probeTop + probeH > ta.scrollTop + ta.clientHeight - 4) {
      ta.scrollTop = Math.max(0, probeTop + probeH - ta.clientHeight + 6);
    }
  }

  function getMaxComposerHeight() {
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const quotesH = composerQuotesEl && composerQuotesEl.classList.contains('has-quotes') ? composerQuotesEl.offsetHeight : 0;
    const attBox = document.getElementById('composer-attachments');
    const attH = attBox && attBox.classList.contains('has-items') ? attBox.offsetHeight : 0;
    // Always preserve >= 110px for #chat + #scroll-pill + topbar even when soft keyboard shrinks visualViewport
    return Math.max(64, Math.min(Math.round(vh * 0.55), vh - 175 - quotesH - attH));
  }

  // #scroll-pill is natively parented inside .composer-dock (bottom: calc(100% + 10px)),
  // moving in the exact same single Blink layout pass with zero JS reflow or ResizeObserver lag.
  function syncComposerDockMetrics() {}

  function syncLinkHealthUi() {
    if (!linkHealthEl) return;
    const wsOpen = Boolean(ws && ws.readyState === WebSocket.OPEN);
    if (!wsOpen) {
      linkHealthEl.className = 'link-health-tag offline';
      const longOffline = wsDisconnectedSince > 0 && (Date.now() - wsDisconnectedSince) >= 2000;
      if (pendingOutboundPrompt) {
        linkHealthEl.textContent = longOffline ? '待唤醒 · 已暂存' : '重连补发中';
      } else {
        linkHealthEl.textContent = longOffline ? '待唤醒' : '重连中';
      }
      return;
    }
    if (isSendingPending || pendingOutboundPrompt) {
      linkHealthEl.className = 'link-health-tag busy';
      linkHealthEl.textContent = '发送中';
      return;
    }
    if (isBusy) {
      linkHealthEl.className = 'link-health-tag busy';
      linkHealthEl.textContent = queuedNextPrompt ? '思考中 · 已排队' : '思考中';
      return;
    }
    linkHealthEl.className = 'link-health-tag online';
    linkHealthEl.textContent = lastRttMs > 0 ? `在线 · ${lastRttMs}ms` : '在线';
  }

  function syncWakeOperitBanner() {
    clearTimeout(wakeBannerTimer);
    wakeBannerTimer = 0;
    const wsOpen = Boolean(ws && ws.readyState === WebSocket.OPEN);
    if (wsOpen) {
      wsDisconnectedSince = 0;
      if (wakeOperitBannerEl) wakeOperitBannerEl.classList.remove('show');
      syncLinkHealthUi();
      return;
    }
    if (!wsDisconnectedSince) {
      wsDisconnectedSince = Date.now();
    }
    const offlineMs = Date.now() - wsDisconnectedSince;
    if (offlineMs < 2000) {
      if (wakeOperitBannerEl) wakeOperitBannerEl.classList.remove('show');
      wakeBannerTimer = setTimeout(syncWakeOperitBanner, Math.max(40, 2000 - offlineMs + 25));
      syncLinkHealthUi();
      return;
    }
    const hasQueued = Boolean(pendingOutboundPrompt || pendingSendQueue.length > 0);
    if (wakeOperitBannerEl) {
      if (wakeOperitTitleEl) {
        wakeOperitTitleEl.textContent = hasQueued
          ? '消息已暂存 · 本机引擎处于休眠'
          : '本机引擎连接已休眠或中断';
      }
      if (wakeOperitTipEl) {
        wakeOperitTipEl.textContent = hasQueued
          ? '点按钮拉起 Operit 后切回此页，将 0ms 自动重连并立即发送，无需手动刷新'
          : '拉起后切回此页将 0ms 自动重连；现在点发送也会自动暂存补发，无需手动刷新';
      }
      wakeOperitBannerEl.classList.add('show');
    }
    if (pendingOptimistic && pendingOutboundPrompt && !pendingOutboundPrompt.sentOnCurrentSocket) {
      if (pendingOptimistic.statusEl) {
        pendingOptimistic.statusEl.textContent = '⏳ 已暂存 · 切回自动补发';
      }
      if (pendingOptimistic.aiRefs && !pendingOptimistic.aiRefs.rawText) {
        renderRichContent(
          pendingOptimistic.aiRefs.prose,
          '',
          true,
          pendingOptimistic.aiRefs.thoughtWrap.style.display !== 'none',
          '本机引擎休眠中，点顶部「⚡ 点此一键拉起 Operit 后台」切回即自动发送（免刷新）…'
        );
      }
    }
    syncLinkHealthUi();
  }

  function syncSendBtnState() {
    if (!sendBtn) return;
    const hasPayload = Boolean(
      (inputEl && inputEl.value.trim()) || activeAttachments.length > 0 || activeQuotes.length > 0
    );

    if (isSendingPending && !isBusy) {
      sendBtn.classList.remove('disabled');
      sendBtn.classList.add('sending');
      if (sendBtn._iconMode !== 'spinner') {
        sendBtn.innerHTML = ICON_SPINNER;
        sendBtn._iconMode = 'spinner';
      }
      syncLinkHealthUi();
      return;
    }

    sendBtn.classList.remove('sending');
    if (sendBtn._iconMode !== 'send') {
      sendBtn.innerHTML = ICON_SEND;
      sendBtn._iconMode = 'send';
    }
    sendBtn.classList.toggle('disabled', !hasPayload);
    syncLinkHealthUi();
  }

  function resizeInput(opts) {
    if (!inputEl) return;
    const skipCaret = Boolean(opts && opts.skipCaretProbe);
    const maxH = (opts && opts.cachedMaxH) ? opts.cachedMaxH : getMaxComposerHeight();
    inputEl.style.maxHeight = maxH + 'px';

    if (composerHeightMode === 'compact') {
      inputEl.style.height = '36px';
    } else if (composerHeightMode === 'expanded') {
      inputEl.style.height = Math.min(150, maxH) + 'px';
    } else if (composerHeightMode === 'custom' && customInputHeight >= 34) {
      inputEl.style.height = Math.min(customInputHeight, maxH) + 'px';
    } else {
      inputEl.style.height = 'auto';
      const autoMax = Math.min(132, maxH);
      inputEl.style.height = Math.min(Math.max(inputEl.scrollHeight, 34), autoMax) + 'px';
    }
    if (!skipCaret) {
      keepCaretVisible(inputEl);
      syncSendBtnState();
    }
    if (typeof syncSlashMenuMaxHeight === 'function') {
      syncSlashMenuMaxHeight();
    }
  }

  // Intentionally a pure no-op: keep #composer-handle 100% text-free & distraction-free
  function flashHandleHint() {}

  if (handleZone) {
    let dragActive = false;
    let dragStartY = 0;
    let dragStartH = 36;
    let dragMaxH = 220;
    let maxAbsDelta = 0;
    let pendingNextH = null;
    let dragRafId = 0;

    const flushDragHeight = () => {
      dragRafId = 0;
      if (pendingNextH == null || !inputEl) return;
      const nextH = pendingNextH;
      pendingNextH = null;
      customInputHeight = nextH;
      composerHeightMode = nextH <= 39 ? 'compact' : 'custom';
      inputEl.style.height = (composerHeightMode === 'compact' ? 36 : nextH) + 'px';
    };

    handleZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragActive = true;
      dragStartY = e.clientY;
      dragStartH = inputEl.offsetHeight || 36;
      dragMaxH = getMaxComposerHeight();
      inputEl.style.maxHeight = dragMaxH + 'px';
      maxAbsDelta = 0;
      pendingNextH = null;
      handleZone.classList.add('dragging');
      try { handleZone.setPointerCapture(e.pointerId); } catch (_) {}
    });

    handleZone.addEventListener('pointermove', (e) => {
      if (!dragActive) return;
      const dy = dragStartY - e.clientY;
      maxAbsDelta = Math.max(maxAbsDelta, Math.abs(dy));
      if (maxAbsDelta >= 5) {
        pendingNextH = Math.max(34, Math.min(dragMaxH, Math.round(dragStartH + dy)));
        if (!dragRafId) {
          dragRafId = requestAnimationFrame(flushDragHeight);
        }
      }
    });

    const endHandleGesture = (e) => {
      if (!dragActive) return;
      dragActive = false;
      if (dragRafId) {
        cancelAnimationFrame(dragRafId);
        dragRafId = 0;
      }
      if (pendingNextH != null) {
        flushDragHeight();
      }
      handleZone.classList.remove('dragging');
      try { handleZone.releasePointerCapture(e.pointerId); } catch (_) {}

      if (maxAbsDelta < 5) {
        // 1-tap toggle between Compact Peek (36px) & Expanded (150px)
        const curH = inputEl.offsetHeight;
        if (composerHeightMode === 'compact' || curH <= 42) {
          composerHeightMode = 'expanded';
          customInputHeight = 150;
        } else {
          composerHeightMode = 'compact';
          customInputHeight = 36;
        }
        resizeInput();
      } else {
        keepCaretVisible(inputEl);
        syncSendBtnState();
      }
      saveDraftState();
    };

    handleZone.addEventListener('pointerup', endHandleGesture);
    handleZone.addEventListener('pointercancel', endHandleGesture);
  }

  // =========================================================
  // Zero-Data-Loss Draft State Persistence + Live CSS Hot-Swap
  // =========================================================
  const DRAFT_STATE_KEY = 'agy_draft_state_v3';

  function saveDraftState() {
    if (!inputEl) return;
    // Rescue unacknowledged optimistic/pendingOutbound text or queued prompt if page unloads mid-turn
    const val =
      inputEl.value ||
      (pendingOutboundPrompt ? pendingOutboundPrompt.text : '') ||
      (isSendingPending && pendingOptimistic ? pendingOptimistic.cleanText : '');
    const qVal = queuedNextPrompt ? queuedNextPrompt.cleanText : '';
    const qSid = queuedNextPrompt ? (queuedNextPrompt.sessionId || currentSessionId || '') : '';
    const hasQuotes = Array.isArray(activeQuotes) && activeQuotes.length > 0;
    if (!val && !qVal && !hasQuotes) {
      localStorage.removeItem(DRAFT_STATE_KEY);
      localStorage.removeItem('agy_draft');
      return;
    }
    const payload = {
      value: val,
      queuedText: qVal,
      queuedSessionId: qSid,
      quotes: hasQuotes ? activeQuotes.slice() : [],
      start: typeof inputEl.selectionStart === 'number' ? inputEl.selectionStart : val.length,
      end: typeof inputEl.selectionEnd === 'number' ? inputEl.selectionEnd : val.length,
      heightMode: composerHeightMode,
      customHeight: customInputHeight,
      ts: Date.now(),
    };
    try {
      localStorage.setItem(DRAFT_STATE_KEY, JSON.stringify(payload));
      if (val) localStorage.setItem('agy_draft', val);
      else localStorage.removeItem('agy_draft');
    } catch (_) {}
  }

  function clearDraftState() {
    if (queuedNextPrompt) {
      saveDraftState();
      return;
    }
    localStorage.removeItem(DRAFT_STATE_KEY);
    localStorage.removeItem('agy_draft');
  }

  function restoreDraftState() {
    let restored = null;
    try {
      const raw = localStorage.getItem(DRAFT_STATE_KEY);
      if (raw) restored = JSON.parse(raw);
    } catch (_) {}

    if (!restored || (!restored.value && !restored.queuedText && !(Array.isArray(restored.quotes) && restored.quotes.length))) {
      const legacy = localStorage.getItem('agy_draft');
      if (legacy) {
        restored = { value: legacy, quotes: [], start: legacy.length, end: legacy.length, heightMode: 'auto', customHeight: 0 };
      }
    }

    if (restored && restored.queuedText && !queuedNextPrompt) {
      restoredQueuedText = String(restored.queuedText).trim();
      restoredQueuedSessionId = String(restored.queuedSessionId || '').trim();
    }

    if (restored && Array.isArray(restored.quotes) && restored.quotes.length && !activeQuotes.length) {
      activeQuotes = restored.quotes.map((q) => String(q || '').trim()).filter(Boolean);
      renderComposerQuotes();
    }

    if (restored && restored.value && !inputEl.value) {
      inputEl.value = restored.value;
      if (restored.heightMode) composerHeightMode = restored.heightMode;
      if (restored.customHeight) customInputHeight = restored.customHeight;
      resizeInput();
      try {
        const s = Math.min(restored.start ?? restored.value.length, restored.value.length);
        const e = Math.min(restored.end ?? s, restored.value.length);
        inputEl.setSelectionRange(s, e);
      } catch (_) {}
      keepCaretVisible(inputEl);
    } else {
      resizeInput();
    }
  }

  window.addEventListener('beforeunload', saveDraftState);
  window.addEventListener('pagehide', saveDraftState);

  // =========================================================
  // v29: Slash Command (/) Autocomplete Picker + Live ACP Merge
  // =========================================================
  const BUILTIN_SLASH_COMMANDS = [
    // Group 1 — 常用命令 (Core Antigravity Slash Commands)
    {
      name: 'swarm',
      group: '常用命令',
      aliases: ['蜂群', '小蜜蜂', '多线程'],
      description: '启动多线程蜂群协作处理多维度任务（支持 /swarm 或 /蜂群）',
    },
    {
      name: 'plan',
      group: '常用命令',
      aliases: ['计划', '规划', '方案'],
      description: '先制定分步执行计划，确认后再动手',
    },
    {
      name: 'compact',
      group: '常用命令',
      aliases: ['压缩', '总结', '上下文'],
      description: '压缩总结当前对话上下文，释放窗口额度',
    },
    {
      name: 'goal',
      group: '常用命令',
      aliases: ['目标', '长程', '挂机'],
      description: '开启长程目标模式，持续推进直到彻底完成',
    },
    {
      name: 'schedule',
      group: '常用命令',
      aliases: ['定时', '提醒', '闹钟', 'cron'],
      description: '设置一次性定时器或周期性定时任务',
    },
    {
      name: 'grill-me',
      group: '常用命令',
      aliases: ['访谈', '拷打', '反问', '对齐'],
      description: '交互式反问访谈，帮我抠清需求与设计取舍',
    },
    {
      name: 'boost',
      group: '常用命令',
      aliases: ['深度', '加强', '校验'],
      description: '深度思考 + 战略规划 + 多视角严格校验',
    },
    {
      name: 'teamwork',
      group: '常用命令',
      aliases: ['团队', '协作', '大项目'],
      description: '组织自主多 Agent 团队协作大项目',
    },
    {
      name: 'browser',
      group: '常用命令',
      aliases: ['浏览器', '网页', '搜索'],
      description: '启用网页浏览、联网检索与 Web 交互模式',
    },
    {
      name: 'learn',
      group: '常用命令',
      aliases: ['学习', '记忆', '沉淀', '规则'],
      description: '将刚踩过的坑或纠偏沉淀为持久化规则/技能',
    },
    {
      name: 'btw',
      group: '常用命令',
      aliases: ['顺便', '插问', '侧问'],
      description: '顺便快问一句，不打断当前主线任务',
    },
    // Group 2 — 本机工具 (Zero-Token Instant Local UI Actions)
    {
      name: 'usage',
      group: '本机工具',
      aliases: ['周限额', '额度', '状态', 'status', 'quota'],
      description: '查看真实周限额与 5 小时模型额度',
      localAction: () => openModelSheetSafe({ view: 'usage' }),
    },
    {
      name: 'tabs',
      group: '本机工具',
      aliases: ['标签页', 'edge', '嗅探'],
      description: '打开 Edge 9222 标签页实时嗅探器',
      localAction: () => openMiniAppsDrawer('edge-tabs'),
    },
    {
      name: 'canvas',
      group: '本机工具',
      aliases: ['画板', '概率', '函数'],
      description: '打开交互式概率分布画板',
      localAction: () => openMiniAppsDrawer('canvas-lab'),
    },
    {
      name: 'apps',
      group: '本机工具',
      aliases: ['工具页', '收藏', 'miniapps'],
      description: '打开已收藏的本机 HTML5 工具页',
      localAction: () => openMiniAppsDrawer(),
    },
    {
      name: 'swarm-board',
      group: '本机工具',
      aliases: ['看板', '蜂群看板', '小蜜蜂'],
      description: '打开蜂群实时控制台',
      localAction: () => openSwarmDrawer(),
    },
    // Group 3 — 已装技能 (Installed Custom & Official Skills invocable via /skill)
    {
      name: 'memory-and-session-search',
      group: '已装技能',
      aliases: ['记忆', '历史', '归档', '检索'],
      description: '检索 Google Drive 记忆库、本地对话与 GitHub',
    },
    {
      name: 'social-graph-copilot',
      group: '已装技能',
      aliases: ['交际网', '回话', '社恐', '人脉'],
      description: '交际网与回话副驾驶（查档与无痕更新）',
    },
    {
      name: 'bilibili-reader',
      group: '已装技能',
      aliases: ['b站', '哔哩哔哩', '视频', '字幕'],
      description: '读取 B 站视频字幕、音频与关键帧分析',
    },
    {
      name: 'bili-publisher',
      group: '已装技能',
      aliases: ['投稿', '发布', 'b站投稿'],
      description: 'B 站跨设备投稿与置顶评论发布器',
    },
    {
      name: 'boss-cli-bridge',
      group: '已装技能',
      aliases: ['boss', '直聘', '招聘', '求职'],
      description: 'BOSS 直聘本机/云端桥接与岗位抓取',
    },
    {
      name: 'classroom-pc-usb',
      group: '已装技能',
      aliases: ['教室', '电脑', 'usb', 'pc'],
      description: 'USB 一线零登录控制教室 Windows 电脑',
    },
    {
      name: 'gemini-tool',
      group: '已装技能',
      aliases: ['tts', 'youtube', '语音', '配音'],
      description: '免费额度 Gemini CLI（搜索 / YouTube / TTS）',
    },
    {
      name: 'ima-skill',
      group: '已装技能',
      aliases: ['ima', '知识库', '笔记'],
      description: '腾讯 IMA 知识库与个人笔记检索/写入',
    },
    {
      name: 'gdrive',
      group: '已装技能',
      aliases: ['drive', '网盘', '云盘'],
      description: '浏览、搜索、上传和管理 Google Drive 文件',
    },
    {
      name: 'gdocs',
      group: '已装技能',
      aliases: ['docs', '文档'],
      description: '读取、起草、编辑和导出 Google Docs',
    },
    {
      name: 'gsheets',
      group: '已装技能',
      aliases: ['sheets', '表格'],
      description: '读写、格式化与分析 Google Sheets 表格',
    },
    {
      name: 'gslides',
      group: '已装技能',
      aliases: ['slides', '幻灯片', 'ppt'],
      description: '读取、创建和编辑 Google Slides 演示文稿',
    },
    {
      name: 'gcalendar',
      group: '已装技能',
      aliases: ['calendar', '日历', '日程'],
      description: '查看日程、查忙闲与创建/修改 Google 日历',
    },
    {
      name: 'chrome-devtools',
      group: '已装技能',
      aliases: ['cdp', '调试', 'devtools'],
      description: 'Chrome DevTools 网页调试与 DOM 检查',
    },
    {
      name: 'android-cli',
      group: '已装技能',
      aliases: ['android', '安卓', 'adb'],
      description: 'Android 设备布局检查与调试工具',
    },
    {
      name: 'run-workflow',
      group: '已装技能',
      aliases: ['workflow', '工作流', '编排'],
      description: '编写并运行 Python 多 Agent 编排工作流',
    },
  ];

  const slashMenuEl = document.getElementById('slash-menu');
  const slashMenuListEl = document.getElementById('slash-menu-list');
  const slashMenuCountEl = document.getElementById('slash-menu-count');
  const slashMenuCloseEl = document.getElementById('slash-menu-close');
  const slashBtnEl = document.getElementById('slash-btn');
  const composerCapsuleEl = document.querySelector('.composer-capsule');
  const topbarEl = document.querySelector('.topbar');

  let slashCommandsCatalog = BUILTIN_SLASH_COMMANDS.map((c) => ({
    name: c.name,
    group: c.group,
    aliases: (c.aliases || []).slice(),
    description: c.description,
    hint: '',
    localAction: typeof c.localAction === 'function' ? c.localAction : null,
  }));
  let slashMenuOpen = false;
  let slashActiveCtx = null; // { start, end, query }
  let slashFilteredItems = []; // [{ cmd, matchedAlias }]
  let slashActiveIdx = 0;
  let slashDismissedKey = '';

  function isSlashMenuOpen() {
    return slashMenuOpen;
  }

  function clearSlashDismissed() {
    slashDismissedKey = '';
  }

  function applyAvailableCommands(acpList) {
    const merged = BUILTIN_SLASH_COMMANDS.map((c) => ({
      name: c.name,
      group: c.group,
      aliases: (c.aliases || []).slice(),
      description: c.description,
      hint: '',
      localAction: typeof c.localAction === 'function' ? c.localAction : null,
    }));
    const byName = new Map();
    for (let i = 0; i < merged.length; i++) {
      byName.set(merged[i].name.toLowerCase(), merged[i]);
    }
    if (Array.isArray(acpList)) {
      for (let i = 0; i < acpList.length; i++) {
        const raw = acpList[i];
        if (!raw || typeof raw !== 'object') continue;
        const normName = String(raw.name || '').trim().replace(/^\/+/, '');
        if (!normName) continue;
        const key = normName.toLowerCase();
        const rawDesc = String(raw.description || '').trim();
        const rawHint = String((raw.input && raw.input.hint) || '').trim();
        const existing = byName.get(key);
        if (existing) {
          if (rawHint) existing.hint = rawHint;
        } else {
          const item = {
            name: normName,
            group: 'ACP 命令',
            aliases: [],
            description: rawDesc || `/${normName}`,
            hint: rawHint,
          };
          byName.set(key, item);
          merged.push(item);
        }
      }
    }
    slashCommandsCatalog = merged;
    if (slashMenuOpen) {
      updateSlashMenu({ forceOpen: true });
    }
  }

  function detectSlashContext(value, caretPos) {
    const val = String(value || '');
    const pos = Math.max(0, Math.min(val.length, typeof caretPos === 'number' ? caretPos : val.length));
    const before = val.slice(0, pos);
    const after = val.slice(pos);

    const tailMatch = /^[^\s/]*/.exec(after);
    const tailLen = tailMatch ? tailMatch[0].length : 0;
    if (after.slice(tailLen).startsWith('/')) {
      return null;
    }

    const lastNl = before.lastIndexOf('\n');
    const lineStart = lastNl + 1;
    const lineBefore = before.slice(lineStart);

    const singleMatch = /^(\/[^\s/]*)$/.exec(lineBefore);
    const stackedMatch = !singleMatch ? /^(?:\/[^\s/]+\s+)+(\/[^\s/]*)$/.exec(lineBefore) : null;
    const token = singleMatch ? singleMatch[1] : (stackedMatch ? stackedMatch[1] : '');
    if (!token) return null;

    const start = pos - token.length;
    const end = pos + tailLen;
    return {
      start,
      end,
      query: token.slice(1),
    };
  }

  function filterSlashCommands(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) {
      return slashCommandsCatalog.map((cmd) => ({ cmd, matchedAlias: '' }));
    }
    const scored = [];
    for (let i = 0; i < slashCommandsCatalog.length; i++) {
      const cmd = slashCommandsCatalog[i];
      const nameLow = cmd.name.toLowerCase();
      const aliases = cmd.aliases || [];
      const descLow = (cmd.description || '').toLowerCase();

      let score = 0;
      let matchedAlias = '';

      if (nameLow === q) {
        score = 100;
      } else if (nameLow.startsWith(q)) {
        score = 90;
      }

      for (let j = 0; j < aliases.length; j++) {
        const aLow = aliases[j].toLowerCase();
        let aScore = 0;
        if (aLow === q) aScore = 82;
        else if (aLow.startsWith(q)) aScore = 74;
        else if (aLow.includes(q)) aScore = 64;
        if (aScore > 0 && !matchedAlias) {
          matchedAlias = aliases[j];
        }
        if (aScore > score) {
          score = aScore;
          matchedAlias = aliases[j];
        }
      }

      if (score < 50 && nameLow.includes(q)) {
        score = 50;
      }
      if (score < 30 && descLow.includes(q)) {
        score = 30;
      }

      if (score > 0) {
        scored.push({ cmd, matchedAlias, score, idx: i });
      }
    }
    scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
    return scored.map((s) => ({ cmd: s.cmd, matchedAlias: s.matchedAlias }));
  }

  function highlightSlashCmdName(name, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return '/' + escHtml(name);
    const idx = name.toLowerCase().indexOf(q);
    if (idx < 0) return '/' + escHtml(name);
    return (
      '/' +
      escHtml(name.slice(0, idx)) +
      '<mark>' +
      escHtml(name.slice(idx, idx + q.length)) +
      '</mark>' +
      escHtml(name.slice(idx + q.length))
    );
  }

  function syncSlashMenuMaxHeight() {
    if (!slashMenuEl || !slashMenuOpen) return;
    const topbarBottom = topbarEl ? topbarEl.getBoundingClientRect().bottom : 52;
    const dockTop = composerDockEl ? composerDockEl.getBoundingClientRect().top : 0;
    const capsuleTop = composerCapsuleEl ? composerCapsuleEl.getBoundingClientRect().top : dockTop;
    // `#slash-menu` sits at `bottom: calc(100% + 8px)` of `.composer-dock`, so its bottom edge is `dockTop - 8`
    const anchorTop = Math.min(dockTop > 0 ? dockTop - 8 : capsuleTop - 10, capsuleTop - 10);
    const availH = Math.floor(anchorTop - topbarBottom - 4);
    const clampedH = availH >= 136 ? Math.min(290, availH) : Math.max(84, availH);
    slashMenuEl.style.maxHeight = clampedH + 'px';
  }

  function setSlashActiveIndex(nextIdx, scrollIntoView = true) {
    if (!slashMenuListEl || !slashFilteredItems.length) return;
    const len = slashFilteredItems.length;
    slashActiveIdx = ((nextIdx % len) + len) % len;
    const rows = slashMenuListEl.querySelectorAll('.slash-menu-item');
    for (let i = 0; i < rows.length; i++) {
      const isAct = i === slashActiveIdx;
      rows[i].classList.toggle('active', isAct);
      rows[i].setAttribute('aria-selected', isAct ? 'true' : 'false');
    }
    if (scrollIntoView && rows[slashActiveIdx]) {
      try {
        rows[slashActiveIdx].scrollIntoView({ block: 'nearest' });
      } catch (_) {}
    }
  }

  function closeSlashMenu() {
    if (!slashMenuOpen && (!slashMenuEl || !slashMenuEl.classList.contains('open'))) return;
    slashMenuOpen = false;
    slashActiveCtx = null;
    slashFilteredItems = [];
    slashActiveIdx = 0;
    if (slashMenuEl) {
      slashMenuEl.classList.remove('open');
      slashMenuEl.setAttribute('aria-hidden', 'true');
      slashMenuEl.style.maxHeight = '';
    }
    if (composerDockEl) composerDockEl.classList.remove('slash-open');
    if (slashBtnEl) {
      slashBtnEl.classList.remove('active');
      slashBtnEl.setAttribute('aria-expanded', 'false');
    }
  }

  function dismissSlashMenuForCurrentSpan() {
    if (inputEl && slashActiveCtx) {
      slashDismissedKey = `${inputEl.value}\x00${slashActiveCtx.start}:${slashActiveCtx.end}`;
    } else if (inputEl) {
      slashDismissedKey = `${inputEl.value}\x00${inputEl.selectionStart}`;
    }
    closeSlashMenu();
  }

  function applySlashCommand(entry) {
    if (!entry || !entry.cmd || !inputEl) return;
    const cmd = entry.cmd;
    const val = inputEl.value || '';
    const caret = typeof inputEl.selectionStart === 'number' ? inputEl.selectionStart : val.length;
    const ctx = slashActiveCtx || detectSlashContext(val, caret);
    const start = ctx ? ctx.start : caret;
    const end = ctx ? ctx.end : caret;

    // v30/v35: Zero-token local UI action path (does NOT send to LLM, does NOT pop up IME!)
    if (typeof cmd.localAction === 'function') {
      if (!(ctx && ctx.browseOnly)) {
        let before = val.slice(0, start);
        let afterPart = val.slice(end);
        if (afterPart.startsWith(' ')) {
          afterPart = afterPart.slice(1);
        } else if (before.endsWith(' ') && !afterPart) {
          before = before.slice(0, -1);
        }
        inputEl.value = before + afterPart;
        resizeInput();
        saveDraftState();
      }
      clearSlashDismissed();
      closeSlashMenu();
      try {
        inputEl.blur();
      } catch (_) {}
      try {
        cmd.localAction();
      } catch (err) {
        console.error('[slash localAction]', cmd.name, err);
      }
      return;
    }

    const before = val.slice(0, start);
    const after = val.slice(end);
    const needsSpace = !after.startsWith(' ');
    let lead = '/';
    if (ctx && ctx.browseOnly) {
      const lastNl = before.lastIndexOf('\n');
      const lineBefore = before.slice(lastNl + 1);
      if (!lineBefore || /^(?:\/[^\s/]+\s+)+$/.test(lineBefore)) {
        lead = '/';
      } else if (/^(?:\/[^\s/]+\s+)*\/[^\s/]+$/.test(lineBefore)) {
        lead = ' /';
      } else {
        lead = '\n/';
      }
    }
    const insertion = lead + cmd.name + (needsSpace ? ' ' : '');
    const nextVal = before + insertion + after;
    const nextCaret = before.length + insertion.length;

    inputEl.value = nextVal;
    clearSlashDismissed();
    closeSlashMenu();

    try {
      inputEl.focus({ preventScroll: true });
      inputEl.setSelectionRange(nextCaret, nextCaret);
    } catch (_) {}
    resizeInput();
    keepCaretVisible(inputEl);
    saveDraftState();
  }

  function renderSlashMenu(items, query) {
    if (!slashMenuEl || !slashMenuListEl) return;
    slashFilteredItems = items;
    slashActiveIdx = 0;
    if (slashMenuCountEl) {
      slashMenuCountEl.textContent = `${items.length} 项`;
    }

    const frag = document.createDocumentFragment();
    const showGroups = !String(query || '').trim();
    let lastGroup = '';

    for (let i = 0; i < items.length; i++) {
      const entry = items[i];
      const cmd = entry.cmd;
      if (showGroups && cmd.group && cmd.group !== lastGroup) {
        lastGroup = cmd.group;
        const grpEl = document.createElement('div');
        grpEl.className = 'slash-menu-group';
        grpEl.textContent = lastGroup;
        frag.appendChild(grpEl);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slash-menu-item' + (i === 0 ? ' active' : '') + (cmd.localAction ? ' local' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      btn.dataset.slashIdx = String(i);
      btn.dataset.slashCmd = cmd.name;

      const badgeText = entry.matchedAlias || (cmd.aliases && cmd.aliases[0]) || cmd.hint || '';
      const badgesHtml =
        `<span class="slash-item-badges">` +
          (cmd.localAction ? `<span class="slash-cmd-local">本机</span>` : '') +
          (badgeText ? `<span class="slash-cmd-alias">${escHtml(badgeText)}</span>` : '') +
        `</span>`;
      btn.innerHTML =
        `<span class="slash-item-top">` +
          `<span class="slash-cmd-chip">${highlightSlashCmdName(cmd.name, query)}</span>` +
          badgesHtml +
        `</span>` +
        `<span class="slash-cmd-desc">${escHtml(cmd.description || '')}</span>`;

      // Prevent desktop/mouse focus theft while NOT calling preventDefault on touchstart (keeps mobile scroll buttery!)
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        applySlashCommand(entry);
      });
      frag.appendChild(btn);
    }

    slashMenuListEl.innerHTML = '';
    slashMenuListEl.appendChild(frag);
    slashMenuListEl.scrollTop = 0;

    slashMenuOpen = true;
    slashMenuEl.classList.add('open');
    slashMenuEl.setAttribute('aria-hidden', 'false');
    if (composerDockEl) composerDockEl.classList.add('slash-open');
    if (slashBtnEl) {
      slashBtnEl.classList.add('active');
      slashBtnEl.setAttribute('aria-expanded', 'true');
    }
    syncSlashMenuMaxHeight();
  }

  function updateSlashMenu(opts = {}) {
    if (!inputEl || !slashMenuEl) return;
    const forceOpen = Boolean(opts && opts.forceOpen);
    const val = inputEl.value || '';
    const caret = typeof inputEl.selectionStart === 'number' ? inputEl.selectionStart : val.length;
    const ctx = detectSlashContext(val, caret);
    if (!ctx) {
      closeSlashMenu();
      return;
    }
    const spanKey = `${val}\x00${ctx.start}:${ctx.end}`;
    if (!forceOpen && slashDismissedKey && slashDismissedKey === spanKey) {
      closeSlashMenu();
      return;
    }
    const items = filterSlashCommands(ctx.query);
    if (!items.length) {
      closeSlashMenu();
      return;
    }
    slashActiveCtx = ctx;
    renderSlashMenu(items, ctx.query);
  }

  if (slashMenuCloseEl) {
    slashMenuCloseEl.addEventListener('mousedown', (e) => e.preventDefault());
    slashMenuCloseEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dismissSlashMenuForCurrentSpan();
    });
  }

  if (slashBtnEl && inputEl) {
    slashBtnEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
    });
    slashBtnEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (slashMenuOpen) {
        dismissSlashMenuForCurrentSpan();
        return;
      }
      clearSlashDismissed();
      // v35: Open slash picker WITHOUT focusing `#prompt-input` so mobile IME keyboard does NOT pop up!
      const val = inputEl.value || '';
      const caret = (document.activeElement === inputEl && typeof inputEl.selectionStart === 'number')
        ? inputEl.selectionStart
        : val.length;
      const existingCtx = detectSlashContext(val, caret);
      if (existingCtx) {
        updateSlashMenu({ forceOpen: true });
        return;
      }
      const items = filterSlashCommands('');
      if (!items.length) return;
      slashActiveCtx = { start: caret, end: caret, query: '', browseOnly: true };
      renderSlashMenu(items, '');
    });
  }

  document.addEventListener('pointerdown', (e) => {
    if (!slashMenuOpen) return;
    const t = e.target;
    if (t instanceof Element && t.closest('#slash-menu, #slash-btn, #prompt-input')) return;
    closeSlashMenu();
  }, true);

  function hotSwapStylesheet() {
    const link = document.getElementById('main-stylesheet') || document.querySelector('link[rel="stylesheet"]');
    if (link) {
      link.href = '/styles.css?t=' + Date.now();
    }
  }

  function notifyLiveUiUpdated(forceReload = false) {
    saveDraftState();
    if (forceReload) {
      location.reload();
      return;
    }
    // Hot-swap CSS in-place immediately with ZERO page reload!
    hotSwapStylesheet();
    const bar = document.getElementById('evolve-bar');
    if (bar) bar.classList.add('show');
  }

  const reloadPreserveBtn = document.getElementById('reload-preserve-btn');
  if (reloadPreserveBtn) {
    reloadPreserveBtn.onclick = () => {
      saveDraftState();
      location.reload();
    };
  }

  // =========================================================
  // v46: Minimal High-SNR Live Bilingual-Thought Swarm Drawer (#swarm-drawer)
  // - Focuses strictly on: (1) Live translated worker chain-of-thought + tools, (2) Worker model badges
  // - Strict session isolation (`reqSid === currentSessionId`), independent `swarmTransBatchTimer`
  //   sharing `thoughtTransMemCache`, and per-worker incremental `sig` cache (zero flicker / scroll jump)
  // =========================================================
  const swarmHudEl = document.getElementById('swarm-hud');
  const swarmHudCountsEl = document.getElementById('swarm-hud-counts');
  const swarmHudTickerEl = document.getElementById('swarm-hud-ticker');
  const swarmHudPctEl = document.getElementById('swarm-hud-pct');
  const swarmHudBarEl = document.getElementById('swarm-hud-bar');
  const swarmDrawerBackdrop = document.getElementById('swarm-drawer');
  const swarmDrawerBodyEl =
    document.getElementById('swarm-drawer-body') ||
    (swarmDrawerBackdrop && swarmDrawerBackdrop.querySelector('.swarm-drawer-body'));
  const swarmDrawerTitleEl = document.getElementById('swarm-drawer-title');
  const swarmLivePillEl = document.getElementById('swarm-live-pill');
  const swarmLiveLabelEl = document.getElementById('swarm-live-label');
  const swarmConnPillEl = document.getElementById('swarm-conn-pill');
  const swarmCloseBtn = document.getElementById('swarm-close-btn');
  const swarmActiveStatEl = document.getElementById('swarm-active-stat');
  const swarmThoughtLayoutBarEl = document.getElementById('swarm-thought-layout-bar');
  const swarmThoughtLangBarEl = document.getElementById('swarm-thought-lang-bar');
  const swarmWorkersMount = document.getElementById('swarm-workers-mount');
  const swarmRetiredMount = document.getElementById('swarm-retired-mount');
  const swarmBoardFoldMount = document.getElementById('swarm-board-fold-mount');

  const SWARM_LANG_STORAGE_KEY = 'agy_swarm_thought_lang_mode';
  const SWARM_LAYOUT_STORAGE_KEY = 'agy_swarm_thought_layout_mode';

  const workerTrajectoryCache = new Map(); // `${sid}::${workerName}` -> { fetchedAt, loading, fallbackOnly, data }
  const swarmCardStates = new Map(); // `${sid}::${workerName}` -> { cardEl, hdrSig, sig, stepSegCache, timelineEl, interleavedEl, splitPanelEl, splitToolsEl, emptyEl }
  const expandedRetiredWorkers = new Set(); // worker names expanded inside `<details>早期已收队工蜂</details>`
  let swarmRetiredDetailsOpen = false;
  let swarmBoardDetailsOpen = false;
  let swarmRetiredRenderSig = '';
  let swarmBoardRenderSig = '';
  let swarmWorkerApiState = 'unknown'; // 'unknown' | 'supported' | 'unsupported'
  let swarmDrawerLiveTimer = 0;

  // Independent translation sidecar state for `#swarm-drawer` (NEVER touches main `#chat` timers!)
  let swarmTransBatchTimer = 0;
  const swarmTransPendingSet = new Set();
  const swarmTransInFlight = new Set();
  let swarmTransHasError = false;

  function isSwarmDrawerOpen() {
    return Boolean(swarmDrawerBackdrop && swarmDrawerBackdrop.classList.contains('open'));
  }

  function getSwarmThoughtLangMode() {
    try {
      const sv = localStorage.getItem(SWARM_LANG_STORAGE_KEY);
      if (sv === 'orig' || sv === 'bilingual' || sv === 'zh') return sv;
      const mv = localStorage.getItem(THOUGHT_LANG_STORAGE_KEY);
      if (mv === 'zh') return 'zh';
    } catch (_) {}
    return 'bilingual';
  }

  function setSwarmThoughtLangMode(mode) {
    const valid = mode === 'orig' || mode === 'zh' ? mode : 'bilingual';
    try {
      localStorage.setItem(SWARM_LANG_STORAGE_KEY, valid);
    } catch (_) {}
  }

  function getSwarmThoughtLayoutMode() {
    try {
      const sv = localStorage.getItem(SWARM_LAYOUT_STORAGE_KEY);
      if (sv === 'split' || sv === 'interleaved') return sv;
      const mv = localStorage.getItem(THOUGHT_LAYOUT_STORAGE_KEY);
      if (mv === 'split' || mv === 'interleaved') return mv;
    } catch (_) {}
    return 'interleaved';
  }

  function setSwarmThoughtLayoutMode(mode) {
    const valid = mode === 'split' ? 'split' : 'interleaved';
    try {
      localStorage.setItem(SWARM_LAYOUT_STORAGE_KEY, valid);
    } catch (_) {}
  }

  function syncSwarmThoughtCtrlBars() {
    const curLang = getSwarmThoughtLangMode();
    const curLayout = getSwarmThoughtLayoutMode();
    if (swarmThoughtLayoutBarEl) {
      const btns = swarmThoughtLayoutBarEl.querySelectorAll('[data-swarm-layout]');
      for (let i = 0; i < btns.length; i++) {
        const b = btns[i];
        const act = b.getAttribute('data-swarm-layout') === curLayout;
        b.classList.toggle('active', act);
        b.setAttribute('aria-pressed', act ? 'true' : 'false');
      }
    }
    if (swarmThoughtLangBarEl) {
      const btns = swarmThoughtLangBarEl.querySelectorAll('[data-swarm-lang]');
      for (let i = 0; i < btns.length; i++) {
        const b = btns[i];
        const act = b.getAttribute('data-swarm-lang') === curLang;
        b.classList.toggle('active', act);
        b.setAttribute('aria-pressed', act ? 'true' : 'false');
      }
      swarmThoughtLangBarEl.classList.toggle(
        'is-translating',
        curLang !== 'orig' && (swarmTransInFlight.size > 0 || swarmTransPendingSet.size > 0)
      );
    }
  }

  if (swarmThoughtLayoutBarEl) {
    swarmThoughtLayoutBarEl.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-swarm-layout]') : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const nextLayout = btn.getAttribute('data-swarm-layout') || 'interleaved';
      setSwarmThoughtLayoutMode(nextLayout);
      syncSwarmThoughtCtrlBars();
      swarmRetiredRenderSig = '';
      if (latestSwarmData && isSwarmDrawerOpen()) {
        renderSwarmDrawerContents(latestSwarmData);
      }
    });
  }

  if (swarmThoughtLangBarEl) {
    swarmThoughtLangBarEl.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-swarm-lang]') : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const nextLang = btn.getAttribute('data-swarm-lang') || 'bilingual';
      swarmTransHasError = false;
      setSwarmThoughtLangMode(nextLang);
      syncSwarmThoughtCtrlBars();
      swarmRetiredRenderSig = '';
      if (latestSwarmData && isSwarmDrawerOpen()) {
        renderSwarmDrawerContents(latestSwarmData);
      }
    });
  }

  // Independent translation HTTP helper for `#swarm-drawer` (writes to shared `thoughtTransMemCache` only)
  async function postSwarmTranslateChunk(paragraphs) {
    const endpoints = getTranslateEndpoints();
    let lastErr = null;
    for (let i = 0; i < endpoints.length; i++) {
      const url = endpoints[i];
      try {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const tid = ctrl ? setTimeout(() => ctrl.abort(), 9500) : 0;
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paragraphs, to: 'zh-CN' }),
          signal: ctrl ? ctrl.signal : undefined,
        });
        if (tid) clearTimeout(tid);
        if (!resp.ok) {
          lastErr = new Error(`HTTP ${resp.status}`);
          continue;
        }
        const data = await resp.json();
        if (data && data.ok && Array.isArray(data.items)) {
          return data.items;
        }
        if (data && data.ok && Array.isArray(data.paragraphs)) {
          return data.paragraphs.map((zh, idx) => ({
            orig: paragraphs[idx],
            zh: String(zh || paragraphs[idx]),
            skipped: false,
          }));
        }
        lastErr = new Error((data && data.error) || 'Invalid translate response');
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('Swarm translation unavailable');
  }

  // Localized DOM patcher: updates ONLY pending `.thought-bi-pair` / `.thought-zh-para` nodes in `#swarm-drawer`
  function patchPendingSwarmThoughtNodes(markError = false) {
    if (!swarmDrawerBodyEl) return;
    const pendingNodes = swarmDrawerBodyEl.querySelectorAll('[data-swarm-pending-para]');
    for (let i = 0; i < pendingNodes.length; i++) {
      const el = pendingNodes[i];
      const norm = el.getAttribute('data-swarm-pending-para') || '';
      if (!norm) {
        el.removeAttribute('data-swarm-pending-para');
        continue;
      }
      const hit = thoughtTransMemCache.get(norm);
      if (hit) {
        el.removeAttribute('data-swarm-pending-para');
        if (el.classList.contains('thought-bi-pair')) {
          if (hit.skipped) {
            el.textContent = '';
            const zhOnly = document.createElement('div');
            zhOnly.className = 'thought-bi-zh is-native-zh';
            appendThoughtFormattedText(zhOnly, hit.zh);
            el.appendChild(zhOnly);
          } else {
            let zhEl = el.querySelector('.thought-bi-zh');
            if (!zhEl) {
              zhEl = document.createElement('div');
              el.appendChild(zhEl);
            }
            zhEl.className = 'thought-bi-zh';
            zhEl.textContent = '';
            appendThoughtFormattedText(zhEl, hit.zh);
          }
        } else if (el.classList.contains('thought-zh-para')) {
          el.className = 'thought-zh-para';
          el.textContent = '';
          appendThoughtFormattedText(el, hit.zh);
        }
      } else if (markError && !swarmTransInFlight.has(norm)) {
        const zhEl = el.classList.contains('thought-bi-pair') ? el.querySelector('.thought-bi-zh.is-pending') : null;
        if (zhEl) {
          zhEl.className = 'thought-bi-zh is-error';
          zhEl.textContent = '暂无法连接本地翻译服务，稍后自动重试';
        }
      }
    }
  }

  async function flushSwarmTranslationQueue() {
    swarmTransBatchTimer = 0;
    if (!swarmTransPendingSet.size) {
      syncSwarmThoughtCtrlBars();
      return;
    }
    const rawDrain = Array.from(swarmTransPendingSet);
    swarmTransPendingSet.clear();

    const toTranslate = [];
    for (let i = 0; i < rawDrain.length; i++) {
      const p = rawDrain[i];
      if (!p) continue;
      if (thoughtTransMemCache.has(p)) continue;
      if (isPredominantlyChineseJs(p)) {
        thoughtTransMemCache.set(p, { zh: p, skipped: true });
        continue;
      }
      if (swarmTransInFlight.has(p)) continue;
      toTranslate.push(p);
    }

    // Immediately patch any items that were resolved in `thoughtTransMemCache` meanwhile
    patchPendingSwarmThoughtNodes(false);

    if (!toTranslate.length) {
      syncSwarmThoughtCtrlBars();
      return;
    }

    for (let i = 0; i < toTranslate.length; i++) {
      swarmTransInFlight.add(toTranslate[i]);
    }
    syncSwarmThoughtCtrlBars();

    const WAVE_SIZE = 10;
    try {
      for (let offset = 0; offset < toTranslate.length; offset += WAVE_SIZE) {
        const wave = toTranslate.slice(offset, offset + WAVE_SIZE).filter((x) => !thoughtTransMemCache.has(x));
        if (!wave.length) continue;
        const items = await postSwarmTranslateChunk(wave);
        for (let k = 0; k < wave.length; k++) {
          const src = wave[k];
          const it = items && items[k];
          const zh = it && typeof it.zh === 'string' && it.zh.trim() ? it.zh.trim() : src;
          const skipped = Boolean(it && it.skipped);
          thoughtTransMemCache.set(src, { zh, skipped });
          swarmTransInFlight.delete(src);
        }
        swarmTransHasError = false;
        patchPendingSwarmThoughtNodes(false);
      }
    } catch (_) {
      swarmTransHasError = true;
      for (let i = 0; i < toTranslate.length; i++) {
        swarmTransInFlight.delete(toTranslate[i]);
      }
      patchPendingSwarmThoughtNodes(true);
    } finally {
      for (let i = 0; i < toTranslate.length; i++) {
        swarmTransInFlight.delete(toTranslate[i]);
      }
      syncSwarmThoughtCtrlBars();
    }
  }

  function scheduleSwarmTranslation(paras, delayMs = 80) {
    if (!paras || !paras.length) return;
    if (getSwarmThoughtLangMode() === 'orig') return;
    let added = false;
    for (let i = 0; i < paras.length; i++) {
      const norm = String(paras[i] || '').trim();
      if (!norm) continue;
      if (thoughtTransMemCache.has(norm)) continue;
      if (isPredominantlyChineseJs(norm)) {
        thoughtTransMemCache.set(norm, { zh: norm, skipped: true });
        continue;
      }
      if (swarmTransInFlight.has(norm)) continue;
      swarmTransPendingSet.add(norm);
      added = true;
    }
    if (!added && !swarmTransPendingSet.size) {
      syncSwarmThoughtCtrlBars();
      return;
    }
    syncSwarmThoughtCtrlBars();
    if (!swarmTransBatchTimer) {
      swarmTransBatchTimer = setTimeout(flushSwarmTranslationQueue, delayMs);
    }
  }

  function populateSwarmThoughtDom(targetEl, rawText, langMode, isStreamingStep) {
    const trimmed = String(rawText || '').trim();
    targetEl.classList.toggle('mode-bilingual', langMode === 'bilingual');
    targetEl.classList.toggle('mode-zh', langMode === 'zh');

    if (!trimmed) {
      targetEl.textContent = '';
      return [];
    }
    if (langMode === 'orig') {
      targetEl.textContent = '';
      appendThoughtFormattedText(targetEl, trimmed);
      return [];
    }

    const paras = splitThoughtParagraphs(trimmed);
    const frag = document.createDocumentFragment();
    const uncached = [];

    for (let i = 0; i < paras.length; i++) {
      const p = paras[i];
      const norm = p.trim();
      if (!norm) continue;
      let hit = thoughtTransMemCache.get(norm);
      if (!hit && isPredominantlyChineseJs(norm)) {
        hit = { zh: norm, skipped: true };
        thoughtTransMemCache.set(norm, hit);
      }
      if (!hit) {
        uncached.push(norm);
      }

      if (langMode === 'bilingual') {
        const pair = document.createElement('div');
        pair.className = 'thought-bi-pair';
        if (!hit) {
          pair.setAttribute('data-swarm-pending-para', norm);
        }
        if (hit && hit.skipped) {
          const zhOnly = document.createElement('div');
          zhOnly.className = 'thought-bi-zh is-native-zh';
          appendThoughtFormattedText(zhOnly, hit.zh);
          pair.appendChild(zhOnly);
        } else {
          const origEl = document.createElement('div');
          origEl.className = 'thought-bi-orig';
          appendThoughtFormattedText(origEl, p);
          pair.appendChild(origEl);

          const zhEl = document.createElement('div');
          if (hit) {
            zhEl.className = 'thought-bi-zh';
            appendThoughtFormattedText(zhEl, hit.zh);
          } else if (swarmTransHasError && !swarmTransInFlight.has(norm) && !isStreamingStep) {
            zhEl.className = 'thought-bi-zh is-error';
            zhEl.textContent = '暂无法连接本地翻译服务，稍后自动重试';
          } else {
            zhEl.className = 'thought-bi-zh is-pending';
            zhEl.textContent = isStreamingStep && i === paras.length - 1 ? '思考推演中，译文同步中…' : '译文生成中…';
          }
          pair.appendChild(zhEl);
        }
        frag.appendChild(pair);
      } else {
        const zhPara = document.createElement('div');
        if (hit) {
          zhPara.className = 'thought-zh-para';
          appendThoughtFormattedText(zhPara, hit.zh);
        } else {
          zhPara.className = 'thought-zh-para is-pending';
          zhPara.setAttribute('data-swarm-pending-para', norm);
          appendThoughtFormattedText(zhPara, p);
        }
        frag.appendChild(zhPara);
      }
    }

    targetEl.replaceChildren(frag);
    return uncached;
  }

  const BEE_CODENAME_ROLE_MAP = [
    [/^(?:monitor)(?:-\d+)?$/i, '蜂群巡检盯梢员'],
    [/^(?:narrator)(?:-\d+)?$/i, '进度播报员'],
    [/^(?:[\w-]*verifier|checker|qa|audit)(?:-[\w-]+)?$/i, '独立真机验收与归档员'],
    [/^(?:ui-craft|ui-declutter|ui|frontend|ux|swarm-minimal-ui)(?:-[\w-]+)?$/i, '前端界面与交互精修师'],
    [/^(?:search-backend|search-arch|search|fts)(?:-[\w-]+)?$/i, '全文检索引擎工程师'],
    [/^(?:chrome-dev-xray|chrome|edge|browser|cdp|multisession)(?:-[\w-]+)?$/i, '多会话与浏览器取证专家'],
    [/^(?:keepalive-probe|quota-probe|probe|xray|forensic|scout|official)(?:-[\w-]+)?$/i, '底层架构与源码调研员'],
    [/^(?:operit-plugin|plugin|vercel)(?:-[\w-]+)?$/i, '插件与系统桥接员'],
    [/^(?:backend|server|api|telemetry)(?:-[\w-]+)?$/i, '后端状态机与遥测工程师'],
    [/^(?:doc|archive|museum|writer)(?:-[\w-]+)?$/i, '记忆馆归档撰稿员'],
  ];

  const TOOL_NAME_ZH_MAP = {
    run_command: '执行本机终端命令',
    read_file: '读取本地代码/文档',
    edit_file: '精细修改代码文件',
    write_file: '写入新文件',
    read_board: '查阅共享看板动态',
    post_message: '向看板汇报进展',
    swarm_wait: '看板休眠监听中',
    search_web: '检索网页参考资料',
    swarm: '调度蜂群成员',
    run_workflow: '编排多步工作流',
    manage_task: '管理后台长任务',
  };

  function resolveCoordinatorSessionModelFallback() {
    const modelCfg = Array.isArray(latestConfigOptions) ? latestConfigOptions.find((c) => c && c.id === 'model') : null;
    const effortCfg = Array.isArray(latestConfigOptions) ? latestConfigOptions.find((c) => c && c.id === 'thought_level') : null;
    if (!modelCfg || !modelCfg.currentValue) return '';
    const effVal = effortCfg && effortCfg.currentValue ? effortCfg.currentValue : '';
    return effVal ? `${modelCfg.currentValue}-${effVal}` : String(modelCfg.currentValue);
  }

  function formatOfficialModelBadge(rawModel, opts = {}) {
    let raw = String(rawModel || '').trim();
    if ((!raw || /^default$/i.test(raw)) && opts.isCoordinator) {
      raw = resolveCoordinatorSessionModelFallback() || raw;
    }
    if (!raw || /^default$/i.test(raw)) {
      return opts.isCoordinator ? 'Gemini 4 Neon · Ultra' : 'Gemini 4 Carbon';
    }

    let parenEffort = '';
    raw = raw.replace(/\(([^)]+)\)\s*$/, (_, inner) => {
      parenEffort = String(inner || '').trim();
      return '';
    }).trim();

    const normEffortWord = (w) => {
      const low = String(w || '').trim().toLowerCase();
      if (!low) return '';
      if (low === 'xhigh' || low === 'extra' || low === 'ultra') return 'Ultra';
      if (low === 'high') return 'High';
      if (low === 'medium' || low === 'med') return 'Medium';
      if (low === 'low') return 'Low';
      if (low === 'minimal' || low === 'min') return 'Minimal';
      if (low === 'max') return 'Max';
      return '';
    };

    if (raw.includes('·')) {
      const parts = raw.split('·').map((s) => s.trim()).filter(Boolean);
      const basePart = parts[0] || raw;
      const effPart = normEffortWord(parts[1] || parenEffort) || parts[1] || '';
      const prettyBase = formatOfficialModelBadge(basePart, { ...opts, _noRecurse: true });
      return effPart && !prettyBase.includes('·') ? `${prettyBase} · ${effPart}` : prettyBase;
    }

    const tokens = raw.split(/[\s_-]+/).filter(Boolean);
    let effort = normEffortWord(parenEffort);
    if (tokens.length >= 2) {
      const tailEff = normEffortWord(tokens[tokens.length - 1]);
      if (tailEff) {
        effort = tailEff;
        tokens.pop();
      }
    }

    const lowJoined = tokens.map((t) => t.toLowerCase()).join('-');
    let family = '';
    const g4Elements = new Set([
      'carbon', 'neon', 'argon', 'boron', 'helium', 'lithium', 'beryllium', 'oxygen', 'nitrogen', 'fluorine',
    ]);
    const hitElem = tokens.find((t) => g4Elements.has(t.toLowerCase()));
    if (hitElem) {
      const capElem = hitElem.charAt(0).toUpperCase() + hitElem.slice(1).toLowerCase();
      family = `Gemini 4 ${capElem}`;
    } else if (/^claude/i.test(lowJoined)) {
      const rest = tokens.slice(1);
      const nums = [];
      const words = [];
      for (const tk of rest) {
        if (/^\d+(?:\.\d+)?$/.test(tk)) nums.push(tk);
        else words.push(tk.charAt(0).toUpperCase() + tk.slice(1).toLowerCase());
      }
      const ver = nums.length === 2 && !nums[0].includes('.') ? `${nums[0]}.${nums[1]}` : nums.join('.');
      family = ['Claude', ...words, ver].filter(Boolean).join(' ');
    } else if (/^gemini/i.test(lowJoined)) {
      const rest = tokens.slice(1).map((tk) => (/^\d/.test(tk) ? tk : tk.charAt(0).toUpperCase() + tk.slice(1).toLowerCase()));
      family = ['Gemini', ...rest].join(' ');
    } else if (/^\d+\.\d+/.test(lowJoined)) {
      const rest = tokens.map((tk) => (/^\d/.test(tk) ? tk : tk.charAt(0).toUpperCase() + tk.slice(1).toLowerCase()));
      family = ['Gemini', ...rest].join(' ');
    } else {
      family = tokens.map((tk) => tk.charAt(0).toUpperCase() + tk.slice(1)).join(' ');
    }

    return effort ? `${family} · ${effort}` : family;
  }

  function stripBriefBoilerplate(rawText, beeName) {
    let s = String(rawText || '').trim();
    if (!s) return '';
    const bracketM = s.match(/【\s*(?:职责|任务)\s*[：:]\s*([^】\n]{2,56})】/);
    if (bracketM && bracketM[1].trim()) return bracketM[1].trim();
    if (/stall\s+monitor|swarm_monitor/i.test(s)) return '蜂群防卡死巡检哨兵';
    s = s.replace(/^@[A-Za-z0-9_-]+\s*/, '').trim();
    s = s.replace(/^你是\s*[`@']?[A-Za-z0-9_-]+[`']?\s*(?:[（(][^）)]*[）)])?\s*[。，,；;：:\s]*/i, '').trim();
    if (/^你是\s*[`@']?[A-Za-z0-9_-]+/i.test(s)) return '';
    s = s.replace(/^You\s+(?:are|own)\s+[`']?[A-Za-z0-9_-]+[`']?[.,:;\s-]*/i, '').trim();
    s = s.replace(/^请先\s*`?read_board`?[^。；\n]*[。；]\s*/i, '').trim();
    s = s.replace(/^严格只负责/, '负责').replace(/^只做/, '');

    const lines = s
      .split('\n')
      .map((ln) => ln.replace(/^[\s>*#-]+|^\d+\.\s+/, '').replace(/\*\*/g, '').trim())
      .filter(Boolean);
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      if (/^(?:请先|当前\s*`?[A-Za-z0-9_-]+`?\s*正在|等\s*`?[A-Za-z0-9_-]+`?\s*与)/i.test(ln) && lines.length > i + 1) {
        continue;
      }
      if (ln.length >= 5) {
        return ln.length > 52 ? ln.slice(0, 51) + '…' : ln;
      }
    }
    const nm = String(beeName || '');
    if (nm && s.length < 5) return '';
    return s.length > 52 ? s.slice(0, 51) + '…' : s;
  }

  let dismissedSwarmHeadKey = '';
  let swarmDoneHideTimer = 0;

  function isInfraBee(name) {
    return /^(?:monitor|narrator)(?:-\d+)?$/i.test(String(name || ''));
  }

  function resolveBeeActionSummary(w, boardList, plan) {
    if (!w) return '';
    let summary = String(w.lastToolSummary || w.toolSummary || w.currentAction || '').trim();
    if (summary) {
      if (/^正在处理[：:]\s*(?:你是|You\s+are)/i.test(summary)) {
        const taskTxt = plan && plan.tasks && plan.tasks[w.name] ? String(plan.tasks[w.name]).trim() : '';
        summary = taskTxt ? `正在推演任务：${taskTxt}` : '正在深度思考推演中…';
      }
      return summary;
    }
    if (w.donePosted && w.state !== 'working') {
      return w.lastPostSeq ? `已完成交卷 (#${w.lastPostSeq})` : '已完成任务汇报';
    }
    const rawTool = String(w.lastTool || '').trim();
    if (rawTool) {
      return TOOL_NAME_ZH_MAP[rawTool] || `调用工具 ${rawTool}`;
    }
    return w.state === 'working' ? '正在思考推演中…' : '';
  }

  function linkifySwarmLocalPaths(rawMd) {
    return String(rawMd || '').replace(
      /(^|[^\[`])`(\/(?:root|sdcard|storage\/emulated\/0|tmp|usr\/local\/bin)\/[^\s`*{}$<>|"'?]+\.[a-zA-Z0-9]{1,8})`(?!`)/gm,
      (full, pre, fpath) => `${pre}[${fpath}](file://${fpath})`
    );
  }

  function decorateBoardSeqPills(containerEl) {
    if (!containerEl) return;
    const walker = document.createTreeWalker(containerEl, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node || !node.nodeValue || !node.nodeValue.includes('#')) return NodeFilter.FILTER_SKIP;
        const p = node.parentElement;
        if (!p || p.closest('code, pre, a, button, .swarm-seq-pill')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const textNodes = [];
    let n;
    while ((n = walker.nextNode())) textNodes.push(n);
    const seqRe = /(^|[\s(（【「『、，,.:：;；`])#(\d{1,5})(?![0-9a-fA-F\w-])/g;
    for (let i = 0; i < textNodes.length; i++) {
      const tNode = textNodes[i];
      const val = tNode.nodeValue || '';
      seqRe.lastIndex = 0;
      if (!seqRe.test(val)) continue;
      seqRe.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let m;
      while ((m = seqRe.exec(val)) !== null) {
        const prefix = m[1] || '';
        const numStr = m[2];
        const pillStart = m.index + prefix.length;
        if (pillStart > lastIdx) {
          frag.appendChild(document.createTextNode(val.slice(lastIdx, pillStart)));
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swarm-seq-pill';
        btn.dataset.targetSeq = numStr;
        btn.title = `跳转到看板消息 #${numStr}`;
        btn.textContent = `#${numStr}`;
        frag.appendChild(btn);
        lastIdx = pillStart + 1 + numStr.length;
      }
      if (lastIdx < val.length) {
        frag.appendChild(document.createTextNode(val.slice(lastIdx)));
      }
      if (tNode.parentNode) tNode.parentNode.replaceChild(frag, tNode);
    }
  }

  function countRealActiveBees(data) {
    if (!data || !Array.isArray(data.workers)) return { working: 0, waiting: 0, names: [], freshestAction: '' };
    let working = 0;
    let waiting = 0;
    const names = [];
    let freshestAction = '';
    for (const w of data.workers) {
      if (!w || isInfraBee(w.name) || w.state === 'killed') continue;
      if (w.state === 'working') {
        working++;
        names.push('@' + w.name);
        if (!freshestAction) {
          const act = resolveBeeActionSummary(w, data.board, data.plan);
          freshestAction = act ? `@${w.name} · ${act}` : '';
        }
      } else if (w.state === 'waiting') {
        waiting++;
        names.push('@' + w.name);
      }
    }
    return { working, waiting, names, freshestAction };
  }

  const swarmHudCloseBtn = document.getElementById('swarm-hud-close');
  if (swarmHudCloseBtn) {
    swarmHudCloseBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      clearTimeout(swarmDoneHideTimer);
      const headSeq = (latestSwarmData && latestSwarmData.headSeq) || 0;
      dismissedSwarmHeadKey = `${currentSessionId}:${headSeq}`;
      if (swarmHudEl) swarmHudEl.classList.remove('show', 'working');
    };
  }

  function mergeSwarmPlusFields(incoming, prev) {
    if (!incoming || !prev || incoming._fromPlus || !Array.isArray(incoming.workers) || !Array.isArray(prev.workers)) {
      return incoming;
    }
    if (incoming.sessionId && prev.sessionId && incoming.sessionId !== prev.sessionId) {
      return incoming;
    }
    const prevByName = new Map();
    for (const pw of prev.workers) {
      if (pw && pw.name) prevByName.set(pw.name, pw);
    }
    for (const w of incoming.workers) {
      if (!w || !w.name) continue;
      const pw = prevByName.get(w.name);
      if (!pw) continue;
      if (!w.lastToolSummary && pw.lastToolSummary && (!w.lastTool || w.lastTool === pw.lastTool)) {
        w.lastToolSummary = pw.lastToolSummary;
      }
      if (w.stalledWarn === undefined && pw.stalledWarn !== undefined && w.state === pw.state) {
        w.stalledWarn = pw.stalledWarn;
      }
      if (!w.dutyTitle && pw.dutyTitle) w.dutyTitle = pw.dutyTitle;
      if (w.stepCount === undefined && pw.stepCount !== undefined) w.stepCount = pw.stepCount;
      if (!w.latestThinking && pw.latestThinking && w.state === pw.state) w.latestThinking = pw.latestThinking;
      if (!Array.isArray(w.recentSteps) && Array.isArray(pw.recentSteps)) w.recentSteps = pw.recentSteps;
    }
    return incoming;
  }

  function resetSwarmDrawerForSessionSwitch() {
    latestSwarmData = null;
    swarmCardStates.clear();
    expandedRetiredWorkers.clear();
    swarmRetiredRenderSig = '';
    swarmBoardRenderSig = '';
    if (swarmWorkersMount) swarmWorkersMount.textContent = '';
    if (swarmRetiredMount) swarmRetiredMount.textContent = '';
    if (swarmBoardFoldMount) swarmBoardFoldMount.textContent = '';
    if (isSwarmDrawerOpen()) {
      renderSwarmDrawerContents(null);
    }
  }

  let swarmPlusHydrateTimer = 0;

  function applySwarmTelemetry(rawIncoming) {
    if (!rawIncoming || typeof rawIncoming !== 'object') return;
    if (currentSessionId && rawIncoming.sessionId && rawIncoming.sessionId !== currentSessionId) {
      return;
    }
    const data = mergeSwarmPlusFields(rawIncoming, latestSwarmData);
    const prevReal = countRealActiveBees(latestSwarmData);
    latestSwarmData = data;
    const real = countRealActiveBees(data);
    const activeCount = real.working + real.waiting;

    if (!data._fromPlus && (real.working > 0 || isSwarmDrawerOpen())) {
      clearTimeout(swarmPlusHydrateTimer);
      swarmPlusHydrateTimer = setTimeout(() => pollSwarmTelemetry(), 160);
    }

    if (prevReal.working === 0 && real.working > 0) {
      dismissedSwarmHeadKey = '';
      clearTimeout(swarmDoneHideTimer);
      scheduleNextSwarmPoll(4000);
    } else if (prevReal.working > 0 && real.working === 0) {
      scheduleNextSwarmPoll();
    }

    if (isSwarmDrawerOpen()) {
      renderSwarmDrawerContents(data);
      const sid = data.sessionId || currentSessionId || '';
      const { primaryWorkers } = partitionSwarmWorkers(data);
      for (let i = 0; i < primaryWorkers.length; i++) {
        const w = primaryWorkers[i];
        const cKey = `${sid}::${w.name}`;
        const cached = workerTrajectoryCache.get(cKey);
        if (w.state === 'working' || !cached) {
          fetchWorkerTrajectory(sid, w.name, false);
        }
      }
    }

    if (!swarmHudEl) return;

    const headKey = `${data.sessionId || currentSessionId}:${data.headSeq || 0}`;
    if (!data.hasSwarm || (dismissedSwarmHeadKey && dismissedSwarmHeadKey === headKey)) {
      clearTimeout(swarmDoneHideTimer);
      swarmHudEl.classList.remove('show', 'working');
      return;
    }

    if (activeCount === 0) {
      if (prevReal.working > 0 || prevReal.waiting > 0) {
        swarmHudEl.classList.add('show');
        swarmHudEl.classList.remove('working');
        if (swarmHudCountsEl) swarmHudCountsEl.textContent = '✓ 小蜜蜂后台任务已全部收工';
        if (swarmHudTickerEl) swarmHudTickerEl.textContent = '';
        if (swarmHudPctEl) swarmHudPctEl.textContent = '100%';
        if (swarmHudBarEl) swarmHudBarEl.style.width = '100%';
        clearTimeout(swarmDoneHideTimer);
        swarmDoneHideTimer = setTimeout(() => {
          if (swarmHudEl) swarmHudEl.classList.remove('show', 'working');
        }, 4000);
      } else {
        swarmHudEl.classList.remove('show', 'working');
      }
      return;
    }

    clearTimeout(swarmDoneHideTimer);
    const pct = Math.max(8, Math.min(95, Number(data.progressPct || 50)));
    swarmHudEl.classList.add('show');
    swarmHudEl.classList.toggle('working', real.working > 0);
    if (swarmHudCountsEl) {
      swarmHudCountsEl.textContent = real.working > 0
        ? `🐝 ${real.working} 只蜜蜂干活中`
        : `🐝 ${real.waiting} 只蜜蜂待命中`;
    }
    if (swarmHudTickerEl) {
      if (real.freshestAction) {
        swarmHudTickerEl.textContent = `· ${real.freshestAction}`;
      } else {
        swarmHudTickerEl.textContent = real.names.length ? `· ${real.names.slice(0, 3).join(' ')}` : '';
      }
    }
    if (swarmHudPctEl) {
      swarmHudPctEl.textContent = real.working > 0 ? '运行中' : '待命';
    }
    if (swarmHudBarEl) {
      swarmHudBarEl.style.width = `${pct}%`;
    }
  }

  function normalizeTrajectorySteps(rawPayload, workerObj) {
    let rawList = [];
    if (rawPayload && typeof rawPayload === 'object') {
      if (Array.isArray(rawPayload.steps)) rawList = rawPayload.steps;
      else if (Array.isArray(rawPayload.recentSteps)) rawList = rawPayload.recentSteps;
      else if (Array.isArray(rawPayload.trajectory)) rawList = rawPayload.trajectory;
      else if (Array.isArray(rawPayload.items)) rawList = rawPayload.items;
      else if (rawPayload.worker && Array.isArray(rawPayload.worker.steps)) rawList = rawPayload.worker.steps;
      else if (rawPayload.worker && Array.isArray(rawPayload.worker.recentSteps)) rawList = rawPayload.worker.recentSteps;
    }
    if (!rawList.length && workerObj && Array.isArray(workerObj.recentSteps)) {
      rawList = workerObj.recentSteps;
    }
    const out = [];
    for (let i = 0; i < rawList.length; i++) {
      const it = rawList[i];
      if (!it || typeof it !== 'object') continue;
      const stepIdx = it.stepIndex ?? it.step_index ?? it.step ?? null;
      const rawTs = String(it.ts || it.time || it.timestamp || '').trim();
      const shortTs = rawTs.replace(/^\d{4}-\d{2}-\d{2}[T\s]/, '').replace(/Z$/, '').slice(0, 8);
      const thinking = String(it.thinking || it.thought || it.thinkingSummary || '').trim();
      const reply = String(it.reply || it.content || '').trim();
      const rawTools = Array.isArray(it.tools)
        ? it.tools
        : (Array.isArray(it.toolCalls) ? it.toolCalls : (it.tool ? [it.tool] : []));
      const tools = rawTools
        .filter((tc) => tc && typeof tc === 'object')
        .map((tc) => ({
          name: String(tc.name || tc.tool || '').trim(),
          summary: String(tc.summary || tc.title || tc.name || '').trim(),
          detail: String(tc.detail || '').trim(),
          status: String(tc.status || 'completed').toLowerCase(),
        }))
        .filter((tc) => tc.summary || tc.name);
      if (!thinking && !tools.length && !reply) continue;
      out.push({ stepIndex: stepIdx, shortTs, thinking, reply, tools });
    }
    return out;
  }

  // Merge `/api/swarm/worker` (25 steps, 2000 chars) with `/api/swarm` `recentSteps` (8 steps, 480 chars)
  // without ever letting shorter overview snapshots truncate cached full steps!
  function resolveMergedWorkerSteps(w, sid) {
    const cacheKey = `${sid}::${w.name}`;
    const cached = workerTrajectoryCache.get(cacheKey);
    const fullSteps = normalizeTrajectorySteps(cached && cached.data, null);
    const quickSteps = normalizeTrajectorySteps(null, w);
    if (!fullSteps.length) return quickSteps;
    if (!quickSteps.length) return fullSteps;

    const merged = fullSteps.slice();
    let maxIdx = -1;
    for (let i = 0; i < merged.length; i++) {
      const si = merged[i].stepIndex;
      if (typeof si === 'number' && si > maxIdx) maxIdx = si;
    }
    for (let i = 0; i < quickSteps.length; i++) {
      const qs = quickSteps[i];
      if (typeof qs.stepIndex === 'number' && maxIdx >= 0) {
        if (qs.stepIndex > maxIdx) {
          merged.push(qs);
          maxIdx = qs.stepIndex;
        } else if (qs.stepIndex === maxIdx && merged.length > 0) {
          const tail = merged[merged.length - 1];
          if (tail.stepIndex === qs.stepIndex) {
            const nextThinking = qs.thinking.length > tail.thinking.length ? qs.thinking : tail.thinking;
            const nextTools = qs.tools.length >= tail.tools.length ? qs.tools : tail.tools;
            merged[merged.length - 1] = { ...tail, thinking: nextThinking, tools: nextTools };
          }
        }
      }
    }
    return merged;
  }

  // Partition `data.workers` into:
  // 1) `primaryWorkers`: active working/waiting bees + current-round recently finished bees (auto-expanded!)
  // 2) `earlyRetiredWorkers`: historical early retired bees + idle stall-monitor infra bees (tucked in bottom `<details>`)
  function partitionSwarmWorkers(data) {
    const workers = Array.isArray(data && data.workers) ? data.workers : [];
    const boardList = Array.isArray(data && data.board) ? data.board : [];
    const planTasks = data && data.plan && data.plan.tasks && typeof data.plan.tasks === 'object' ? data.plan.tasks : {};
    const headSeq = Number((data && data.headSeq) || 0);

    let lastCoordDoneSeq = 0;
    const briefSeqByWorker = new Map();
    for (let i = 0; i < boardList.length; i++) {
      const p = boardList[i];
      if (!p) continue;
      const seq = Number(p.seq || 0);
      const txt = String(p.text || '').trim();
      if (p.agent === 'coordinator' && p.kind !== 'brief' && /^\s*\[done\]/i.test(txt)) {
        if (seq > lastCoordDoneSeq) lastCoordDoneSeq = seq;
      }
      if (p.kind === 'brief' || (p.agent === 'coordinator' && txt.startsWith('@'))) {
        const m = txt.match(/^@([A-Za-z0-9_-]+)/);
        if (m && m[1]) {
          const prevSeq = briefSeqByWorker.get(m[1]) || 0;
          if (seq > prevSeq) briefSeqByWorker.set(m[1], seq);
        }
      }
    }

    const recentSeqOf = (w) => Math.max(Number(w.lastPostSeq || 0), Number(briefSeqByWorker.get(w.name) || 0));

    const nonInfra = workers.filter((w) => w && !isInfraBee(w.name));
    const infra = workers.filter((w) => w && isInfraBee(w.name));

    const primarySet = new Set();
    for (let i = 0; i < nonInfra.length; i++) {
      const w = nonInfra[i];
      if (w.state !== 'killed') {
        primarySet.add(w.name);
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(planTasks, w.name)) {
        primarySet.add(w.name);
        continue;
      }
      const rSeq = recentSeqOf(w);
      if (rSeq > 0 && lastCoordDoneSeq > 0 && rSeq > lastCoordDoneSeq) {
        primarySet.add(w.name);
      } else if (lastCoordDoneSeq === 0 && rSeq > 0 && headSeq > 0 && headSeq - rSeq <= 15) {
        primarySet.add(w.name);
      }
    }

    // Fallback if all bees in a completed swarm were already killed and no `plan.tasks` existed
    if (primarySet.size === 0 && nonInfra.length > 0) {
      const sortedByRecency = nonInfra.slice().sort((a, b) => recentSeqOf(b) - recentSeqOf(a));
      const topSeq = recentSeqOf(sortedByRecency[0]);
      for (let i = 0; i < sortedByRecency.length && primarySet.size < 4; i++) {
        const cand = sortedByRecency[i];
        const cSeq = recentSeqOf(cand);
        if (topSeq > 0 && topSeq - cSeq > 12 && primarySet.size > 0) break;
        primarySet.add(cand.name);
      }
    }

    if (primarySet.size === 0 && nonInfra.length === 0 && infra.length > 0) {
      for (let i = 0; i < infra.length; i++) {
        if (infra[i].state !== 'killed') primarySet.add(infra[i].name);
      }
    }

    const stateOrder = (w) => {
      if (w.state === 'working') return 0;
      if (w.state === 'waiting' && !w.donePosted) return 1;
      if (w.state === 'waiting' && w.donePosted) return 2;
      return 3;
    };

    const primaryWorkers = workers
      .filter((w) => w && primarySet.has(w.name))
      .sort((a, b) => {
        const oa = stateOrder(a);
        const ob = stateOrder(b);
        if (oa !== ob) return oa - ob;
        const sa = recentSeqOf(a);
        const sb = recentSeqOf(b);
        if (sa !== sb) return sb - sa;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });

    const earlyRetiredWorkers = workers
      .filter((w) => w && !primarySet.has(w.name))
      .sort((a, b) => {
        const aliveA = a.state !== 'killed' ? 0 : 1;
        const aliveB = b.state !== 'killed' ? 0 : 1;
        if (aliveA !== aliveB) return aliveA - aliveB;
        const sa = recentSeqOf(a);
        const sb = recentSeqOf(b);
        if (sa !== sb) return sb - sa;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });

    return { primaryWorkers, earlyRetiredWorkers, nonInfra };
  }

  function formatSwarmToolChip(tc) {
    const isRunning = tc.status === 'running' || tc.status === 'pending' || tc.status === 'in_progress';
    const isErr = tc.status === 'error' || tc.status === 'failed';
    const icon = isRunning ? '⟳' : (isErr ? '✕' : '✓');
    return {
      isRunning,
      text: `${icon} ${tc.summary || tc.name || '工具调用'}`,
    };
  }

  // Render or incrementally reconcile a worker's `.thought-timeline` (`interleaved` & `split`)
  function renderWorkerTimelineIntoDom(stateObj, w, sid, data, langMode, layoutMode) {
    const cacheKey = `${sid}::${w.name}`;
    const cached = workerTrajectoryCache.get(cacheKey);
    const steps = resolveMergedWorkerSteps(w, sid);
    const effStepCount = Math.max(
      Number(w.stepCount || 0),
      Number((cached && cached.data && cached.data.stepCount) || 0)
    );
    const lastStep = steps.length ? steps[steps.length - 1] : null;
    const lastStepThinkingLen = lastStep && lastStep.thinking
      ? lastStep.thinking.length
      : String(w.latestThinking || '').length;
    const lastToolStatuses = steps
      .map(
        (s) =>
          `${s.stepIndex ?? ''}:${s.thinking ? s.thinking.length : 0}:${s.reply ? s.reply.length : 0}:${(s.tools || [])
            .map((t) => `${t.summary}:${t.status}`)
            .join(',')}`
      )
      .join('|');
    const fallbackSummary = !steps.length ? resolveBeeActionSummary(w, data && data.board, data && data.plan) : '';
    const sig = `${effStepCount}:${lastStepThinkingLen}:${lastToolStatuses || fallbackSummary}:${langMode}:${layoutMode}`;

    stateObj.timelineEl.dataset.layout = layoutMode;
    if (stateObj.sig === sig) {
      return;
    }
    stateObj.sig = sig;

    const uncachedPriority = [];
    const uncachedOlder = [];
    const collectUncached = (arr, isRecent) => {
      for (let i = 0; i < arr.length; i++) {
        const p = arr[i];
        if (!p) continue;
        if (isRecent) {
          if (!uncachedPriority.includes(p)) uncachedPriority.push(p);
        } else if (!uncachedPriority.includes(p) && !uncachedOlder.includes(p)) {
          uncachedOlder.push(p);
        }
      }
    };

    // Synthesize effective steps if worker just started or running against legacy 404 backend
    let effSteps = steps;
    if (!effSteps.length) {
      const fbThinking = String(w.latestThinking || '').trim();
      const fbTools = fallbackSummary
        ? [{ name: w.lastTool || 'status', summary: fallbackSummary, status: w.state === 'working' ? 'running' : 'completed' }]
        : [];
      if (fbThinking || fbTools.length) {
        effSteps = [{ stepIndex: 0, shortTs: '', thinking: fbThinking, reply: '', tools: fbTools }];
      }
    }

    if (!effSteps.length) {
      stateObj.timelineEl.style.display = 'none';
      stateObj.emptyEl.style.display = 'block';
      stateObj.emptyEl.textContent =
        cached && cached.loading
          ? `⟳ 正在拉取 @${w.name} 的实时思维链…`
          : (w.state === 'working' ? '正在初始化工作区与读取任务…' : '暂无更多思维链记录');
      return;
    }

    stateObj.emptyEl.style.display = 'none';
    stateObj.timelineEl.style.display = 'block';

    if (layoutMode === 'interleaved') {
      const desiredNodes = [];
      const activeKeys = new Set();

      for (let idx = 0; idx < effSteps.length; idx++) {
        const st = effSteps[idx];
        const isTailActive = Boolean(w.state === 'working' && idx === effSteps.length - 1);
        const isRecentWave = idx >= Math.max(0, effSteps.length - 4);
        const thoughtSrc = st.thinking || (!st.tools.length && st.reply ? st.reply : '');

        if (thoughtSrc) {
          const segKey = `seg:${st.stepIndex ?? idx}`;
          activeKeys.add(segKey);
          let segRec = stateObj.stepSegCache.get(segKey);
          const segContentSig = `${thoughtSrc}::${langMode}::${isTailActive ? 1 : 0}`;
          if (!segRec) {
            const el = document.createElement('div');
            el.className = 'thought-seg';
            segRec = { el, sig: '' };
            stateObj.stepSegCache.set(segKey, segRec);
          }
          if (segRec.sig !== segContentSig) {
            const missing = populateSwarmThoughtDom(segRec.el, thoughtSrc, langMode, isTailActive);
            collectUncached(missing, isRecentWave);
            segRec.sig = segContentSig;
          } else if (langMode !== 'orig') {
            // Collect any still-pending paragraphs if not yet in cache
            const pendingEls = segRec.el.querySelectorAll('[data-swarm-pending-para]');
            for (let pIdx = 0; pIdx < pendingEls.length; pIdx++) {
              const pNorm = pendingEls[pIdx].getAttribute('data-swarm-pending-para') || '';
              if (pNorm && !thoughtTransMemCache.has(pNorm)) {
                collectUncached([pNorm], isRecentWave);
              }
            }
          }
          desiredNodes.push(segRec.el);
        }

        if (st.tools && st.tools.length > 0) {
          const stripKey = `tools:${st.stepIndex ?? idx}`;
          activeKeys.add(stripKey);
          let stripRec = stateObj.stepSegCache.get(stripKey);
          const toolsSig = st.tools.map((tc) => `${tc.summary}:${tc.status}`).join('||');
          if (!stripRec) {
            const el = document.createElement('div');
            el.className = 'tool-strip interleaved-tools';
            stripRec = { el, sig: '' };
            stateObj.stepSegCache.set(stripKey, stripRec);
          }
          if (stripRec.sig !== toolsSig) {
            const frag = document.createDocumentFragment();
            for (let tIdx = 0; tIdx < st.tools.length; tIdx++) {
              const formatted = formatSwarmToolChip(st.tools[tIdx]);
              const chip = document.createElement('span');
              chip.className = 'tool-chip ' + (formatted.isRunning ? 'running' : 'done');
              chip.textContent = formatted.text;
              frag.appendChild(chip);
            }
            stripRec.el.replaceChildren(frag);
            stripRec.sig = toolsSig;
          }
          desiredNodes.push(stripRec.el);
        }
      }

      stateObj.stepSegCache.forEach((_, key) => {
        if (!activeKeys.has(key)) stateObj.stepSegCache.delete(key);
      });
      syncContainerChildren(stateObj.interleavedEl, desiredNodes);
    } else {
      // `split` mode: all thoughts merged on top, all tools below
      const allThoughtParts = [];
      const allTools = [];
      for (let idx = 0; idx < effSteps.length; idx++) {
        const st = effSteps[idx];
        const thoughtSrc = st.thinking || (!st.tools.length && st.reply ? st.reply : '');
        if (thoughtSrc) allThoughtParts.push(thoughtSrc.trim());
        if (st.tools && st.tools.length) {
          for (let k = 0; k < st.tools.length; k++) allTools.push(st.tools[k]);
        }
      }
      const joinedThought = allThoughtParts.join('\n\n');
      const missing = populateSwarmThoughtDom(
        stateObj.splitPanelEl,
        joinedThought,
        langMode,
        w.state === 'working'
      );
      // Put newest paragraphs at the front of the translation queue
      if (missing.length > 6) {
        collectUncached(missing.slice(-6), true);
        collectUncached(missing.slice(0, -6), false);
      } else {
        collectUncached(missing, true);
      }

      const toolsFrag = document.createDocumentFragment();
      for (let k = 0; k < allTools.length; k++) {
        const formatted = formatSwarmToolChip(allTools[k]);
        const chip = document.createElement('span');
        chip.className = 'tool-chip ' + (formatted.isRunning ? 'running' : 'done');
        chip.textContent = formatted.text;
        toolsFrag.appendChild(chip);
      }
      stateObj.splitToolsEl.replaceChildren(toolsFrag);
    }

    const combinedMissing = [...uncachedPriority, ...uncachedOlder];
    if (combinedMissing.length > 0 && langMode !== 'orig') {
      scheduleSwarmTranslation(combinedMissing, 60);
    }
  }

  function formatSwarmActiveAgo(sec) {
    if (typeof sec !== 'number' || !Number.isFinite(sec) || sec < 0) return '';
    if (sec < 3) return '刚刚活跃';
    if (sec < 60) return `${Math.round(sec)}秒前活跃`;
    if (sec < 3600) return `${Math.floor(sec / 60)}分前活跃`;
    if (sec < 86400) return `${Math.floor(sec / 3600)}小时前活跃`;
    return `${Math.floor(sec / 86400)}天前活跃`;
  }

  function createOrUpdatePrimaryBeeCard(w, sid, data, langMode, layoutMode) {
    const stateKey = `${sid}::${w.name}`;
    let st = swarmCardStates.get(stateKey);
    if (!st) {
      const cardEl = document.createElement('div');
      cardEl.className = 'swarm-bee-card';
      cardEl.dataset.workerCard = w.name;

      const hdrEl = document.createElement('div');
      hdrEl.className = 'swarm-bee-hdr';
      cardEl.appendChild(hdrEl);

      const timelineEl = document.createElement('div');
      timelineEl.className = 'thought-timeline swarm-thought-timeline';
      timelineEl.dataset.layout = layoutMode;

      const interleavedEl = document.createElement('div');
      interleavedEl.className = 'thought-interleaved';
      const splitPanelEl = document.createElement('div');
      splitPanelEl.className = 'thought-panel';
      const splitToolsEl = document.createElement('div');
      splitToolsEl.className = 'tool-strip split-tools';

      timelineEl.appendChild(interleavedEl);
      timelineEl.appendChild(splitPanelEl);
      timelineEl.appendChild(splitToolsEl);
      cardEl.appendChild(timelineEl);

      const emptyEl = document.createElement('div');
      emptyEl.className = 'swarm-bee-empty-hint';
      emptyEl.style.display = 'none';
      cardEl.appendChild(emptyEl);

      st = {
        cardEl,
        hdrEl,
        timelineEl,
        interleavedEl,
        splitPanelEl,
        splitToolsEl,
        emptyEl,
        hdrSig: '',
        sig: '',
        stepSegCache: new Map(),
      };
      swarmCardStates.set(stateKey, st);
    }

    const cached = workerTrajectoryCache.get(stateKey);
    const effStepCount = Math.max(
      Number(w.stepCount || 0),
      Number((cached && cached.data && cached.data.stepCount) || 0)
    );
    const fullModel = formatOfficialModelBadge(w.model || w.rawModel || '');
    const isNeon = /neon/i.test(fullModel);
    const isStalled = Boolean(w.stalledWarn) || (
      w.state === 'working' &&
      typeof w.lastActiveSecAgo === 'number' &&
      w.lastActiveSecAgo > 90 &&
      !isInfraBee(w.name)
    );

    let statusCls = 'waiting';
    let statusText = '⏳ 待命中';
    if (w.state === 'working') {
      statusCls = 'working';
      statusText = effStepCount > 0 ? `⚡ 思考执行中 · Step #${effStepCount}` : '⚡ 思考执行中';
    } else if (w.state === 'killed' || w.donePosted) {
      statusCls = 'done';
      statusText = effStepCount > 0 ? `✓ 已完成 · Step #${effStepCount}` : '✓ 已完成';
    } else {
      statusCls = 'waiting';
      statusText = effStepCount > 0 ? `⏳ 待命监听 · Step #${effStepCount}` : '⏳ 待命监听';
    }

    const hdrSig = `${w.state}:${fullModel}:${statusCls}:${statusText}:${isStalled ? 1 : 0}`;
    if (st.hdrSig !== hdrSig) {
      st.hdrSig = hdrSig;
      st.cardEl.classList.toggle('working', w.state === 'working');
      st.cardEl.classList.toggle('stalled', isStalled);

      const stallHtml = isStalled ? `<span class="swarm-stall-warn">⚠️ 疑似卡住</span>` : '';
      const askBtnHtml = w.state !== 'killed'
        ? `<button class="swarm-ctrl-btn ask" type="button" data-bee-ctrl="ask" data-bee-name="${escHtml(w.name)}" title="向 @${escHtml(w.name)} 追问或补充指令" aria-label="向 @${escHtml(w.name)} 追问">💬</button>`
        : '';
      const stopBtnHtml = w.state === 'working'
        ? `<button class="swarm-ctrl-btn stop" type="button" data-bee-ctrl="stop" data-bee-name="${escHtml(w.name)}" title="停止并回收工蜂 @${escHtml(w.name)}">⏹ 叫停</button>`
        : '';

      st.hdrEl.innerHTML =
        `<div class="swarm-bee-hdr-left">` +
        `<span class="swarm-bee-name">@${escHtml(w.name)}</span>` +
        `<span class="swarm-model-pill${isNeon ? ' neon' : ''}">${escHtml(fullModel)}</span>` +
        `<span class="swarm-state-pill ${statusCls}">${escHtml(statusText)}</span>` +
        `<span class="swarm-active-ago" style="display:none"></span>` +
        stallHtml +
        `</div>` +
        ((askBtnHtml || stopBtnHtml) ? `<div class="swarm-bee-ctrls">${askBtnHtml}${stopBtnHtml}</div>` : '');
    }

    const agoEl = st.hdrEl.querySelector('.swarm-active-ago');
    if (agoEl) {
      const rawSec = typeof w.lastActiveSecAgo === 'number'
        ? w.lastActiveSecAgo
        : (cached && cached.data && typeof cached.data.lastActiveSecAgo === 'number'
          ? cached.data.lastActiveSecAgo + Math.max(0, Math.round((Date.now() - (cached.fetchedAt || Date.now())) / 1000))
          : null);
      const agoTxt = formatSwarmActiveAgo(rawSec);
      if (agoEl.textContent !== agoTxt) agoEl.textContent = agoTxt;
      agoEl.style.display = agoTxt ? '' : 'none';
    }

    renderWorkerTimelineIntoDom(st, w, sid, data, langMode, layoutMode);
    return st.cardEl;
  }

  function renderEarlyRetiredSection(earlyWorkers, sid, data, langMode, layoutMode) {
    if (!swarmRetiredMount) return;
    if (!earlyWorkers.length) {
      if (swarmRetiredRenderSig !== 'empty') {
        swarmRetiredRenderSig = 'empty';
        swarmRetiredMount.textContent = '';
      }
      return;
    }

    const expKey = Array.from(expandedRetiredWorkers).sort().join(',');
    const retSig = `${sid}:${earlyWorkers.length}:${earlyWorkers
      .slice(0, 12)
      .map((w) => `${w.name}:${w.state}:${w.stepCount || 0}`)
      .join('|')}:${expKey}:${langMode}:${layoutMode}:${swarmRetiredDetailsOpen ? 1 : 0}`;

    let detailsEl = swarmRetiredMount.querySelector('details.swarm-quiet-details');
    if (detailsEl) {
      swarmRetiredDetailsOpen = detailsEl.open;
    }

    if (swarmRetiredRenderSig === retSig && detailsEl) {
      // Still update any expanded retired bee's timeline incrementally if its trajectory just loaded
      expandedRetiredWorkers.forEach((wName) => {
        const hitW = earlyWorkers.find((x) => x.name === wName);
        if (!hitW) return;
        const retState = swarmCardStates.get(`${sid}::retired::${wName}`);
        if (retState) {
          renderWorkerTimelineIntoDom(retState, hitW, sid, data, langMode, layoutMode);
        }
      });
      return;
    }
    swarmRetiredRenderSig = retSig;

    if (!detailsEl) {
      detailsEl = document.createElement('details');
      detailsEl.className = 'swarm-quiet-details';
      detailsEl.id = 'swarm-retired-details';
      detailsEl.addEventListener('toggle', () => {
        swarmRetiredDetailsOpen = detailsEl.open;
        if (detailsEl.open && latestSwarmData) {
          swarmRetiredRenderSig = '';
          renderSwarmDrawerContents(latestSwarmData);
        }
      });
      const sumEl = document.createElement('summary');
      detailsEl.appendChild(sumEl);
      const listEl = document.createElement('div');
      listEl.className = 'swarm-retired-list';
      detailsEl.appendChild(listEl);
      swarmRetiredMount.replaceChildren(detailsEl);
    }

    detailsEl.open = swarmRetiredDetailsOpen;
    const sumEl = detailsEl.querySelector('summary');
    if (sumEl) {
      sumEl.innerHTML =
        `<span class="swarm-quiet-sum-left"><span class="swarm-quiet-arrow">▸</span>` +
        `<span>早期已收队工蜂 (${earlyWorkers.length})</span></span>`;
    }

    const listEl = detailsEl.querySelector('.swarm-retired-list');
    if (!swarmRetiredDetailsOpen || !listEl) return;

    const frag = document.createDocumentFragment();
    for (let i = 0; i < earlyWorkers.length; i++) {
      const w = earlyWorkers[i];
      const itemEl = document.createElement('div');
      itemEl.className = 'swarm-retired-item';
      const fullModel = formatOfficialModelBadge(w.model || w.rawModel || '');
      const isNeon = /neon/i.test(fullModel);
      const isExp = expandedRetiredWorkers.has(w.name);
      const stepPart = Number(w.stepCount || 0) > 0 ? ` · Step #${Number(w.stepCount)}` : '';
      const badgeTxt = w.state === 'killed' ? `✓ 已收队${stepPart}` : `⏳ 巡检待命${stepPart}`;

      const rowBtn = document.createElement('button');
      rowBtn.type = 'button';
      rowBtn.className = 'swarm-retired-row-btn';
      rowBtn.dataset.toggleRetiredBee = w.name;
      rowBtn.innerHTML =
        `<span class="swarm-retired-row-left">` +
        `<span class="swarm-bee-name">@${escHtml(w.name)}</span>` +
        `<span class="swarm-model-pill${isNeon ? ' neon' : ''}">${escHtml(fullModel)}</span>` +
        `</span>` +
        `<span class="swarm-state-pill done">${escHtml(badgeTxt)} ${isExp ? '▴' : '▾'}</span>`;
      itemEl.appendChild(rowBtn);

      if (isExp) {
        const retKey = `${sid}::retired::${w.name}`;
        let retSt = swarmCardStates.get(retKey);
        if (!retSt) {
          const bodyWrap = document.createElement('div');
          bodyWrap.className = 'swarm-retired-body';
          const timelineEl = document.createElement('div');
          timelineEl.className = 'thought-timeline swarm-thought-timeline';
          const interleavedEl = document.createElement('div');
          interleavedEl.className = 'thought-interleaved';
          const splitPanelEl = document.createElement('div');
          splitPanelEl.className = 'thought-panel';
          const splitToolsEl = document.createElement('div');
          splitToolsEl.className = 'tool-strip split-tools';
          timelineEl.appendChild(interleavedEl);
          timelineEl.appendChild(splitPanelEl);
          timelineEl.appendChild(splitToolsEl);
          const emptyEl = document.createElement('div');
          emptyEl.className = 'swarm-bee-empty-hint';
          emptyEl.style.display = 'none';
          bodyWrap.appendChild(timelineEl);
          bodyWrap.appendChild(emptyEl);
          retSt = {
            bodyWrap,
            timelineEl,
            interleavedEl,
            splitPanelEl,
            splitToolsEl,
            emptyEl,
            sig: '',
            stepSegCache: new Map(),
          };
          swarmCardStates.set(retKey, retSt);
        }
        renderWorkerTimelineIntoDom(retSt, w, sid, data, langMode, layoutMode);
        itemEl.appendChild(retSt.bodyWrap);
      }

      frag.appendChild(itemEl);
    }
    listEl.replaceChildren(frag);
  }

  function summarizeCoordBrief(post) {
    const txt = String((post && post.text) || '').trim();
    const mentions = [];
    const mRe = /@([a-zA-Z0-9][\w-]*)/g;
    let m;
    while ((m = mRe.exec(txt.slice(0, 140))) !== null) {
      if (mentions.length < 3 && !mentions.includes('@' + m[1])) {
        mentions.push('@' + m[1]);
      }
    }
    const cleanShort = stripBriefBoilerplate(txt, mentions[0] ? mentions[0].slice(1) : '');
    return {
      targetStr: mentions.join(' '),
      shortDuty: cleanShort.slice(0, 34),
    };
  }

  function renderFoldedRawBoardSection(data) {
    if (!swarmBoardFoldMount) return;
    const boardList = Array.isArray(data && data.board) ? data.board : [];
    const headSeq = Number((data && data.headSeq) || 0);
    if (!boardList.length) {
      if (swarmBoardRenderSig !== 'empty') {
        swarmBoardRenderSig = 'empty';
        swarmBoardFoldMount.textContent = '';
      }
      return;
    }

    let detailsEl = swarmBoardFoldMount.querySelector('details.swarm-quiet-details');
    if (detailsEl) {
      swarmBoardDetailsOpen = detailsEl.open;
    }

    const sig = `${data.sessionId || ''}::${headSeq}::${boardList.length}::${swarmBoardDetailsOpen ? 1 : 0}`;
    if (swarmBoardRenderSig === sig && detailsEl) {
      return;
    }
    swarmBoardRenderSig = sig;

    if (!detailsEl) {
      detailsEl = document.createElement('details');
      detailsEl.className = 'swarm-quiet-details';
      detailsEl.id = 'swarm-raw-board-details';
      detailsEl.addEventListener('toggle', () => {
        swarmBoardDetailsOpen = detailsEl.open;
        if (detailsEl.open && latestSwarmData) {
          swarmBoardRenderSig = '';
          renderFoldedRawBoardSection(latestSwarmData);
        }
      });
      const sumEl = document.createElement('summary');
      detailsEl.appendChild(sumEl);
      const feedEl = document.createElement('div');
      feedEl.className = 'swarm-board-feed';
      detailsEl.appendChild(feedEl);
      swarmBoardFoldMount.replaceChildren(detailsEl);
    }

    detailsEl.open = swarmBoardDetailsOpen;
    const sumEl = detailsEl.querySelector('summary');
    if (sumEl) {
      sumEl.innerHTML =
        `<span class="swarm-quiet-sum-left"><span class="swarm-quiet-arrow">▸</span>` +
        `<span>看板原始消息${headSeq > 0 ? ` (#${headSeq})` : ` (${boardList.length})`}</span></span>`;
    }

    const feedEl = detailsEl.querySelector('.swarm-board-feed');
    if (!swarmBoardDetailsOpen || !feedEl) return;

    const expandedSeqs = new Set();
    feedEl.querySelectorAll('.swarm-post-card[data-expanded="1"]').forEach((el) => {
      expandedSeqs.add(Number(el.dataset.seq));
    });
    const openCoordSeqs = new Set();
    feedEl.querySelectorAll('details.swarm-coord-details[open]').forEach((el) => {
      openCoordSeqs.add(Number(el.dataset.seq));
    });

    const frag = document.createDocumentFragment();
    for (let i = 0; i < boardList.length; i++) {
      const post = boardList[i];
      if (!post) continue;
      const seqNum = Number(post.seq || 0);
      const text = String(post.text || '');
      const shortTime = String(post.time || '').replace(/^\d{4}-\d{2}-\d{2}\s+/, '');

      if (post.agent === 'coordinator') {
        const det = document.createElement('details');
        det.className = 'swarm-coord-details';
        det.dataset.seq = String(seqNum);
        if (openCoordSeqs.has(seqNum)) det.open = true;

        const info = summarizeCoordBrief(post);
        const sum = document.createElement('summary');
        sum.innerHTML =
          `<span class="swarm-coord-sum-left">` +
          `<span class="swarm-coord-arrow">▸</span>` +
          `<span class="swarm-seq-pill" data-target-seq="${seqNum}">#${seqNum}</span>` +
          `<span>派工指令</span>` +
          (info.targetStr ? `<span class="swarm-coord-target">${escHtml(info.targetStr)}</span>` : '') +
          (info.shortDuty ? `<span style="color:var(--text-muted);overflow:hidden;text-overflow:ellipsis">· ${escHtml(info.shortDuty)}</span>` : '') +
          `</span>` +
          `<span class="swarm-coord-time">${escHtml(shortTime)}</span>`;

        const body = document.createElement('div');
        body.className = 'swarm-post-body prose swarm-md-body';
        body.innerHTML = markdownToHtml(linkifySwarmLocalPaths(text));
        decorateBoardSeqPills(body);

        det.appendChild(sum);
        det.appendChild(body);
        frag.appendChild(det);
        continue;
      }

      const isDone = /\[done\]/i.test(text);
      const isStall = /\[stall\]/i.test(text);
      const card = document.createElement('div');
      card.className = 'swarm-post-card' + (isDone ? ' done-post' : '');
      card.dataset.seq = String(seqNum);

      const isLong = text.length > 420 || text.split('\n').length > 10;
      const startExpanded = !isLong || expandedSeqs.has(seqNum);
      if (startExpanded && isLong) card.dataset.expanded = '1';

      const hdr = document.createElement('div');
      hdr.className = 'swarm-post-hdr';
      hdr.innerHTML =
        `<span class="swarm-post-hdr-left">` +
        `<button type="button" class="swarm-seq-pill" data-target-seq="${seqNum}">#${seqNum}</button>` +
        `<span class="swarm-post-agent">@${escHtml(post.agent)}</span>` +
        (isDone ? '<span class="swarm-done-badge">✓ 已交卷</span>' : '') +
        (isStall ? '<span class="swarm-stall-badge">⏱ 催办提醒</span>' : '') +
        `</span>` +
        `<span>${escHtml(shortTime)}</span>`;

      const body = document.createElement('div');
      body.className = 'swarm-post-body prose swarm-md-body' + (startExpanded ? '' : ' collapsed');
      body.innerHTML = markdownToHtml(linkifySwarmLocalPaths(text));
      decorateBoardSeqPills(body);

      card.appendChild(hdr);
      card.appendChild(body);

      if (isLong) {
        const expBtn = document.createElement('button');
        expBtn.type = 'button';
        expBtn.className = 'swarm-expand-btn';
        expBtn.textContent = startExpanded ? '收起内容 ▴' : '展开全文 ▾';
        expBtn.onclick = () => {
          const nowCollapsed = body.classList.toggle('collapsed');
          card.dataset.expanded = nowCollapsed ? '0' : '1';
          expBtn.textContent = nowCollapsed ? '展开全文 ▾' : '收起内容 ▴';
        };
        card.appendChild(expBtn);
      }
      frag.appendChild(card);
    }
    feedEl.replaceChildren(frag);
  }

  function jumpToSwarmBoardSeq(targetSeq) {
    if (!targetSeq || !latestSwarmData || !swarmBoardFoldMount) return;
    swarmBoardDetailsOpen = true;
    swarmBoardRenderSig = '';
    renderFoldedRawBoardSection(latestSwarmData);
    const el = swarmBoardFoldMount.querySelector(`[data-seq="${targetSeq}"]`);
    if (!el) {
      showToast(`消息 #${targetSeq} 早于当前缓存窗口`);
      return;
    }
    if (el.tagName === 'DETAILS') {
      el.open = true;
    } else {
      const body = el.querySelector('.swarm-post-body');
      if (body && body.classList.contains('collapsed')) {
        body.classList.remove('collapsed');
        el.dataset.expanded = '1';
        const btn = el.querySelector('.swarm-expand-btn');
        if (btn) btn.textContent = '收起内容 ▴';
      }
    }
    el.classList.remove('swarm-seq-flash');
    void el.offsetWidth;
    el.classList.add('swarm-seq-flash');
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (_) {
      el.scrollIntoView();
    }
  }

  function updateSingleSwarmWorkerCard(workerName) {
    if (!isSwarmDrawerOpen() || !latestSwarmData || !workerName) return;
    const sid = latestSwarmData.sessionId || currentSessionId || '';
    if (currentSessionId && sid && sid !== currentSessionId) return;
    const langMode = getSwarmThoughtLangMode();
    const layoutMode = getSwarmThoughtLayoutMode();
    const workers = Array.isArray(latestSwarmData.workers) ? latestSwarmData.workers : [];
    const w = workers.find((x) => x && x.name === workerName);
    if (!w) return;

    const primaryState = swarmCardStates.get(`${sid}::${workerName}`);
    if (primaryState && primaryState.cardEl && primaryState.cardEl.isConnected) {
      createOrUpdatePrimaryBeeCard(w, sid, latestSwarmData, langMode, layoutMode);
    }
    const retiredState = swarmCardStates.get(`${sid}::retired::${workerName}`);
    if (retiredState && retiredState.bodyWrap && retiredState.bodyWrap.isConnected) {
      renderWorkerTimelineIntoDom(retiredState, w, sid, latestSwarmData, langMode, layoutMode);
    }
  }

  async function fetchWorkerTrajectory(sessionId, workerName, force = false) {
    if (!workerName) return;
    const reqSid = sessionId || currentSessionId || '';
    const cacheKey = `${reqSid}::${workerName}`;
    const prev = workerTrajectoryCache.get(cacheKey);
    if (prev && prev.loading) return;
    if (!force && prev && Date.now() - prev.fetchedAt < 1800) return;

    if (swarmWorkerApiState === 'unsupported') {
      workerTrajectoryCache.set(cacheKey, { fetchedAt: Date.now(), loading: false, fallbackOnly: true, data: null });
      updateSingleSwarmWorkerCard(workerName);
      return;
    }

    workerTrajectoryCache.set(cacheKey, {
      fetchedAt: Date.now(),
      loading: true,
      data: prev ? prev.data : null,
    });
    if (!prev || !prev.data) updateSingleSwarmWorkerCard(workerName);

    try {
      const qs = `${reqSid ? `sessionId=${encodeURIComponent(reqSid)}&` : ''}name=${encodeURIComponent(workerName)}&limit=25&t=${Date.now()}`;
      const resp = await fetch(`/api/swarm/worker?${qs}`, { cache: 'no-store' });
      // Session isolation guard: drop stale response if user switched sessions mid-flight!
      if (reqSid && currentSessionId && reqSid !== currentSessionId) {
        workerTrajectoryCache.delete(cacheKey);
        return;
      }
      if (resp.status === 404) {
        const bodyTxt = await resp.clone().text().catch(() => '');
        if (bodyTxt.trim() === 'Not Found') {
          swarmWorkerApiState = 'unsupported';
        }
        workerTrajectoryCache.set(cacheKey, {
          fetchedAt: Date.now(),
          loading: false,
          fallbackOnly: true,
          data: prev ? prev.data : null,
        });
        updateSingleSwarmWorkerCard(workerName);
        return;
      }
      if (resp.ok) {
        const d = await resp.json();
        if (reqSid && currentSessionId && reqSid !== currentSessionId) return;
        if (d && d.ok !== false) {
          swarmWorkerApiState = 'supported';
          workerTrajectoryCache.set(cacheKey, { fetchedAt: Date.now(), loading: false, data: d });
          updateSingleSwarmWorkerCard(workerName);
          return;
        }
      }
      workerTrajectoryCache.set(cacheKey, {
        fetchedAt: Date.now(),
        loading: false,
        fallbackOnly: true,
        data: prev ? prev.data : null,
      });
      updateSingleSwarmWorkerCard(workerName);
    } catch (_) {
      workerTrajectoryCache.set(cacheKey, {
        fetchedAt: Date.now(),
        loading: false,
        fallbackOnly: true,
        data: prev ? prev.data : null,
      });
      if (!reqSid || !currentSessionId || reqSid === currentSessionId) {
        updateSingleSwarmWorkerCard(workerName);
      }
    }
  }

  if (swarmDrawerBodyEl) {
    swarmDrawerBodyEl.addEventListener('click', (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      // 1. [💬 追问] / [⏹ 叫停] control buttons
      const ctrlBtn = target.closest('button[data-bee-ctrl]');
      if (ctrlBtn) {
        e.preventDefault();
        e.stopPropagation();
        const ctrl = ctrlBtn.getAttribute('data-bee-ctrl');
        const beeName = ctrlBtn.getAttribute('data-bee-name') || '';
        if (!beeName || !inputEl) return;
        closeSwarmDrawer();
        if (ctrl === 'ask') {
          const prefill = `请向工蜂 @${beeName} 转达：`;
          inputEl.value = prefill;
          composerHeightMode = 'auto';
          resizeInput();
          saveDraftState();
          inputEl.focus();
          try { inputEl.setSelectionRange(prefill.length, prefill.length); } catch (_) {}
        } else if (ctrl === 'stop') {
          const stopPrompt = `请立即停止并回收工蜂 @${beeName}`;
          inputEl.value = stopPrompt;
          composerHeightMode = 'auto';
          resizeInput();
          saveDraftState();
          syncSendBtnState();
          inputEl.focus();
          try { inputEl.setSelectionRange(stopPrompt.length, stopPrompt.length); } catch (_) {}
          showToast(`已填入叫停 @${beeName} 指令，点发送即可执行`);
        }
        return;
      }

      // 2. Toggle retired bee chain-of-thought inside `<details>早期已收队工蜂</details>`
      const retBtn = target.closest('button[data-toggle-retired-bee]');
      if (retBtn) {
        e.preventDefault();
        e.stopPropagation();
        const beeName = retBtn.getAttribute('data-toggle-retired-bee') || '';
        if (!beeName) return;
        const sid = (latestSwarmData && latestSwarmData.sessionId) || currentSessionId || '';
        if (expandedRetiredWorkers.has(beeName)) {
          expandedRetiredWorkers.delete(beeName);
        } else {
          expandedRetiredWorkers.add(beeName);
          fetchWorkerTrajectory(sid, beeName, true);
        }
        swarmRetiredRenderSig = '';
        if (latestSwarmData) renderSwarmDrawerContents(latestSwarmData);
        return;
      }

      // 3. Clickable #seq pill jump inside raw board messages
      const seqPill = target.closest('.swarm-seq-pill[data-target-seq]');
      if (seqPill) {
        e.preventDefault();
        e.stopPropagation();
        jumpToSwarmBoardSeq(Number(seqPill.getAttribute('data-target-seq') || 0));
      }
    });
  }

  function renderSwarmDrawerContents(data) {
    if (!swarmWorkersMount) return;
    if (data && currentSessionId && data.sessionId && data.sessionId !== currentSessionId) {
      return;
    }

    syncSwarmThoughtCtrlBars();
    const wsOk = Boolean(ws && ws.readyState === WebSocket.OPEN);
    const acpOk = data ? data.acpAlive !== false : false;

    if (swarmDrawerTitleEl) {
      const rawTitle = (data && data.title) || '';
      const cleanTitle = (!rawTitle || rawTitle === 'Swarm 协同任务') ? '小蜜蜂实时思维链' : rawTitle;
      swarmDrawerTitleEl.textContent = `🐝 ${cleanTitle}`;
    }
    if (swarmConnPillEl) {
      const rttTxt = lastRttMs > 0 ? ` (${lastRttMs}ms)` : '';
      swarmConnPillEl.textContent =
        `${wsOk ? 'WS 正常' + rttTxt : 'WS 重连中'} · ${acpOk ? 'ACP 存活' : 'ACP 离线'}`;
    }

    if (!data || !data.hasSwarm) {
      if (swarmLivePillEl) swarmLivePillEl.className = 'swarm-live-pill idle';
      if (swarmLiveLabelEl) swarmLiveLabelEl.textContent = 'Idle';
      if (swarmActiveStatEl) swarmActiveStatEl.textContent = '暂无蜂群任务';
      swarmWorkersMount.innerHTML =
        '<div style="padding:14px;border-radius:12px;background:var(--surface);border:1px solid var(--border);color:var(--text-muted);font-size:13px">当前会话暂无活跃小蜜蜂任务。</div>';
      if (swarmRetiredMount) swarmRetiredMount.textContent = '';
      if (swarmBoardFoldMount) swarmBoardFoldMount.textContent = '';
      swarmRetiredRenderSig = '';
      swarmBoardRenderSig = '';
      return;
    }

    const sid = data.sessionId || currentSessionId || '';
    const langMode = getSwarmThoughtLangMode();
    const layoutMode = getSwarmThoughtLayoutMode();
    const { primaryWorkers, earlyRetiredWorkers, nonInfra } = partitionSwarmWorkers(data);

    const cWorking = nonInfra.filter((w) => w.state === 'working').length;
    const cWaiting = nonInfra.filter((w) => w.state === 'waiting' && !w.donePosted).length;
    const cRecentDone = primaryWorkers.filter((w) => w.state === 'killed' || w.donePosted).length;

    if (swarmLivePillEl) {
      swarmLivePillEl.className = 'swarm-live-pill ' + (cWorking > 0 ? 'working' : '');
    }
    if (swarmLiveLabelEl) {
      swarmLiveLabelEl.textContent = cWorking > 0 ? 'Live' : 'Done';
    }
    if (swarmActiveStatEl) {
      if (cWorking > 0) {
        const parts = [`${cWorking} 只运行中`];
        if (cWaiting > 0) parts.push(`${cWaiting} 待命`);
        if (cRecentDone > 0) parts.push(`${cRecentDone} 已完成`);
        swarmActiveStatEl.textContent = parts.join(' · ');
      } else if (cWaiting > 0) {
        const parts = [`${cWaiting} 只待命中`];
        if (cRecentDone > 0) parts.push(`${cRecentDone} 已完成`);
        swarmActiveStatEl.textContent = parts.join(' · ');
      } else {
        swarmActiveStatEl.textContent = `本轮已完成 (${primaryWorkers.length})`;
      }
    }

    // Reconcile primary bee cards in-place (preserving scroll position & DOM identity!)
    if (primaryWorkers.length > 0) {
      const placeholder = swarmWorkersMount.querySelector(':scope > div:not(.swarm-bee-card)');
      if (placeholder) placeholder.remove();
      const desiredCards = primaryWorkers.map((w) =>
        createOrUpdatePrimaryBeeCard(w, sid, data, langMode, layoutMode)
      );
      syncContainerChildren(swarmWorkersMount, desiredCards);
    } else {
      swarmWorkersMount.innerHTML =
        '<div style="padding:12px;border-radius:12px;background:var(--surface);border:1px solid var(--border);color:var(--text-muted);font-size:12.8px">暂无当前轮工蜂记录。</div>';
    }

    renderEarlyRetiredSection(earlyRetiredWorkers, sid, data, langMode, layoutMode);
    renderFoldedRawBoardSection(data);
  }

  async function runSwarmDrawerPollTick(initialOpen = false) {
    if (!isSwarmDrawerOpen() || document.visibilityState === 'hidden') return;
    const reqSid = currentSessionId || '';
    await pollSwarmTelemetry();
    if (!isSwarmDrawerOpen() || (reqSid && currentSessionId && reqSid !== currentSessionId)) return;
    if (!latestSwarmData || !latestSwarmData.hasSwarm) return;

    const effSid = latestSwarmData.sessionId || reqSid;
    if (currentSessionId && effSid && effSid !== currentSessionId) return;

    const { primaryWorkers } = partitionSwarmWorkers(latestSwarmData);
    const fetches = [];
    for (let i = 0; i < primaryWorkers.length; i++) {
      const w = primaryWorkers[i];
      const cKey = `${effSid}::${w.name}`;
      const cached = workerTrajectoryCache.get(cKey);
      if (initialOpen || w.state === 'working' || !cached || !cached.data) {
        fetches.push(fetchWorkerTrajectory(effSid, w.name, initialOpen));
      }
    }
    if (fetches.length > 0) {
      await Promise.all(fetches);
    }
  }

  function startSwarmDrawerLiveLoop() {
    clearTimeout(swarmDrawerLiveTimer);
    const stepLoop = async () => {
      swarmDrawerLiveTimer = 0;
      if (!isSwarmDrawerOpen()) return;
      await runSwarmDrawerPollTick(false);
      if (isSwarmDrawerOpen()) {
        swarmDrawerLiveTimer = setTimeout(stepLoop, 2500);
      }
    };
    swarmDrawerLiveTimer = setTimeout(stepLoop, 2500);
  }

  function stopSwarmDrawerLiveLoop() {
    if (swarmDrawerLiveTimer) {
      clearTimeout(swarmDrawerLiveTimer);
      swarmDrawerLiveTimer = 0;
    }
  }

  function openSwarmDrawer() {
    if (!swarmDrawerBackdrop) return;
    swarmDrawerBackdrop.classList.add('open');
    syncSwarmThoughtCtrlBars();
    renderSwarmDrawerContents(latestSwarmData);
    runSwarmDrawerPollTick(true);
    startSwarmDrawerLiveLoop();
  }

  function closeSwarmDrawer() {
    stopSwarmDrawerLiveLoop();
    if (!swarmDrawerBackdrop) return;
    swarmDrawerBackdrop.classList.remove('open');
  }
  window.openSwarmDrawer = openSwarmDrawer;
  window.closeSwarmDrawer = closeSwarmDrawer;

  if (swarmHudEl) swarmHudEl.onclick = () => openSwarmDrawer();
  if (swarmCloseBtn) swarmCloseBtn.onclick = closeSwarmDrawer;
  if (swarmDrawerBackdrop) {
    swarmDrawerBackdrop.onclick = (e) => {
      if (e.target === swarmDrawerBackdrop) closeSwarmDrawer();
    };
  }

  let apiSwarmSupported = null;
  let swarmPollInFlight = false;

  async function pollSwarmTelemetry() {
    if (document.visibilityState === 'hidden' || swarmPollInFlight) return;
    const reqSid = currentSessionId || '';
    swarmPollInFlight = true;
    try {
      const q = reqSid ? `sessionId=${encodeURIComponent(reqSid)}&` : '';

      // 1. Prefer `/api/swarm_plus` via `resolveLocalFileApi` (8765 -> automatic 8766 fallback)
      if (typeof resolveLocalFileApi === 'function') {
        try {
          const tPlus = performance.now();
          const rPlus = await resolveLocalFileApi(`/api/swarm_plus?${q}t=${Date.now()}`, { cache: 'no-store' });
          if (reqSid !== (currentSessionId || '')) return;
          if (rPlus && rPlus.ok) {
            apiSwarmSupported = true;
            lastRttMs = Math.max(1, Math.round(performance.now() - tPlus));
            syncLinkHealthUi();
            const dPlus = await rPlus.json();
            if (reqSid !== (currentSessionId || '')) return;
            if (dPlus && typeof dPlus === 'object') {
              dPlus._fromPlus = true;
              applySwarmTelemetry(dPlus);
              return;
            }
          }
        } catch (_) {}
      }

      // 2. Fallback to `/api/swarm`
      const t0 = performance.now();
      if (apiSwarmSupported !== false) {
        try {
          const r = await fetch(`/api/swarm?${q}t=${Date.now()}`, { cache: 'no-store' });
          if (reqSid !== (currentSessionId || '')) return;
          if (r.ok) {
            apiSwarmSupported = true;
            lastRttMs = Math.max(1, Math.round(performance.now() - t0));
            syncLinkHealthUi();
            const d = await r.json();
            if (reqSid !== (currentSessionId || '')) return;
            applySwarmTelemetry(d);
            return;
          }
          if (r.status === 404) apiSwarmSupported = false;
        } catch (_) {}
      }

      // 3. Legacy fallback to `/apps/swarm_live.json`
      try {
        const t1 = performance.now();
        const r2 = await fetch(`/apps/swarm_live.json?t=${Date.now()}`, { cache: 'no-store' });
        if (reqSid !== (currentSessionId || '')) return;
        if (r2.ok) {
          lastRttMs = Math.max(1, Math.round(performance.now() - t1));
          syncLinkHealthUi();
          const d2 = await r2.json();
          if (reqSid !== (currentSessionId || '')) return;
          applySwarmTelemetry(d2);
        }
      } catch (_) {}
    } finally {
      swarmPollInFlight = false;
    }
  }

  let swarmPollTimer = 0;
  function getSwarmPollIntervalMs() {
    const real = countRealActiveBees(latestSwarmData);
    const wsOpen = Boolean(ws && ws.readyState === WebSocket.OPEN);
    if (apiSwarmSupported === true && wsOpen) {
      // Pure WebSocket push when idle — zero background HTTP polling when no bees are working!
      return real.working > 0 ? 5000 : 0;
    }
    return real.working > 0 ? 3000 : 30000;
  }

  function scheduleNextSwarmPoll(customMs) {
    clearTimeout(swarmPollTimer);
    const delay = typeof customMs === 'number' ? customMs : getSwarmPollIntervalMs();
    if (!delay || delay <= 0) return;
    swarmPollTimer = setTimeout(async () => {
      await pollSwarmTelemetry();
      scheduleNextSwarmPoll();
    }, delay);
  }

  scheduleNextSwarmPoll();

  syncSendBtnState();
  syncVisualViewport();
  restoreDraftState();

  function setBusy(b) {
    const prevBusy = isBusy;
    isBusy = b;
    sendBtn.dataset.busy = b ? '1' : '0';
    if (ws && ws.readyState === WebSocket.OPEN) {
      dotEl.className = 'status-dot ' + (b ? 'busy' : 'online');
    } else if (!b) {
      dotEl.className = 'status-dot';
    }
    if (stopBtn) {
      stopBtn.classList.toggle('visible', b);
      if (b) {
        const rem = stopArmedAt - Date.now();
        if (rem > 0) {
          stopBtn.classList.add('cooling');
          clearTimeout(stopBtn._armTimer);
          stopBtn._armTimer = setTimeout(() => stopBtn.classList.remove('cooling'), rem);
        } else {
          stopBtn.classList.remove('cooling');
        }
      } else {
        stopBtn.classList.remove('cooling');
      }
    }
    if (prevBusy !== b) {
      scheduleNextWsPing();
    }
    syncSendBtnState();
  }

  let sendingSafetyTimer = 0;

  function clearSendingSafetyTimer() {
    if (sendingSafetyTimer) {
      clearTimeout(sendingSafetyTimer);
      sendingSafetyTimer = 0;
    }
  }

  function clearPendingOptimistic() {
    if (pendingOptimistic) {
      if (pendingOptimistic.watchdogTimer) {
        clearTimeout(pendingOptimistic.watchdogTimer);
      }
      if (pendingOptimistic.aiRefs) {
        stopThoughtTimer(pendingOptimistic.aiRefs);
      }
    }
    clearSendingSafetyTimer();
    pendingOptimistic = null;
    isSendingPending = false;
    syncSendBtnState();
  }

  let pendingNeonUltraBoost = false;

  function applyConfigOptionsUi(configOpts) {
    latestConfigOptions = Array.isArray(configOpts) ? configOpts : [];
    const modelCfg = latestConfigOptions.find((c) => c.id === 'model');
    const effortCfg = latestConfigOptions.find((c) => c.id === 'thought_level');
    if (
      pendingNeonUltraBoost &&
      modelCfg &&
      modelCfg.currentValue === 'gemini-4-neon' &&
      effortCfg &&
      Array.isArray(effortCfg.options) &&
      effortCfg.options.some((o) => o.value === 'xhigh')
    ) {
      pendingNeonUltraBoost = false;
      if (effortCfg.currentValue !== 'xhigh') {
        effortCfg.currentValue = 'xhigh';
        wsSend({ action: 'set_config', sessionId: currentSessionId, configId: 'thought_level', value: 'xhigh' });
      }
    }
    if (modelCfg) {
      const curOpt = (modelCfg.options || []).find((o) => o.value === modelCfg.currentValue);
      const baseLabel = curOpt ? curOpt.name.replace(/^Gemini\s+/i, '') : modelCfg.currentValue;
      let effSuffix = '';
      if (effortCfg && effortCfg.currentValue) {
        const effOpt = (effortCfg.options || []).find((o) => o.value === effortCfg.currentValue);
        const rawEff = effOpt ? effOpt.name : effortCfg.currentValue;
        const effName = (effortCfg.currentValue === 'xhigh' || /^extra$/i.test(rawEff)) ? 'Ultra' : rawEff;
        effSuffix = ` (${effName})`;
      }
      document.getElementById('model-badge-text').textContent = `${baseLabel}${effSuffix}`;
    }

    const cfgContainer = document.getElementById('sheet-configs');
    if (cfgContainer) {
      cfgContainer.innerHTML = '';
    }

    if (typeof renderModelQuotaSheet === 'function') {
      renderModelQuotaSheet();
    }
  }

  // =========================================================
  // v19: Everything / MT-Manager Instant Full-Text Search + 1-Tap Smooth Jump & Flash
  // =========================================================
  let currentSearchScope = 'all'; // 'all' | 'title' | 'chat' | 'code'
  let searchDebounceTimer = 0;
  let searchAbortCtrl = null;
  let latestSearchSeq = 0;
  let lastSearchSnapshot = null; // { q, scope, data }
  const expandedSearchSessions = new Set();
  let searchJumpSoftTimer = 0;
  let searchJumpFadeTimer = 0;
  let searchJumpCleanupTimer = 0;
  let cancelActiveSearchJumpSettle = null;
  const SEARCH_JUMP_SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'SVG', 'MATH', 'MARK',
  ]);

  function extractQueryHighlightTerms(rawQ) {
    const s = String(rawQ || '').trim();
    if (!s || /^re:/i.test(s)) return [];
    const terms = [];
    const cleaned = s.replace(/"([^"]+)"/g, (_, ph) => {
      if (ph.trim()) terms.push(ph.trim());
      return ' ';
    });
    for (const part of cleaned.split(/\s+/)) {
      if (!part || part.startsWith('-')) continue;
      terms.push(part);
    }
    return terms.filter(Boolean).sort((a, b) => b.length - a.length);
  }

  function highlightPlainText(plainText, rawQ) {
    const escaped = escHtml(String(plainText || ''));
    const terms = extractQueryHighlightTerms(rawQ);
    if (!terms.length) return escaped;
    const escapedTerms = terms
      .map((t) => escHtml(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .filter(Boolean);
    if (!escapedTerms.length) return escaped;
    try {
      const re = new RegExp(`(${escapedTerms.join('|')})`, 'gi');
      return escaped.replace(re, '<mark>$1</mark>');
    } catch (_) {
      return escaped;
    }
  }

  function sanitizeSnippetHtml(rawSnippet, rawQ) {
    const str = String(rawSnippet || '');
    if (/<mark>/i.test(str)) {
      return str
        .replace(/<mark>/gi, '\x00MKO\x00')
        .replace(/<\/mark>/gi, '\x00MKC\x00')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\x00MKO\x00/g, '<mark>')
        .replace(/\x00MKC\x00/g, '</mark>');
    }
    return highlightPlainText(str, rawQ);
  }

  function resolveSearchHitRoleBadge(hit) {
    const role = String((hit && (hit.role || hit.kind || hit.source)) || '').toLowerCase();
    const tIdx = Number(hit && (hit.turnIdx ?? hit.turn_idx ?? 0));
    if (role === 'title' || tIdx < 0) {
      return { cls: 'role-title', label: '[标题]' };
    }
    if (role === 'tool' || role === 'code' || hit.inTool || hit.matchedCol === 'tool_meta' || hit.matchField === 'tool_meta') {
      return { cls: 'role-tool', label: '[工具]' };
    }
    if (role === 'user' || role === 'human') {
      return { cls: 'role-user', label: '[我]' };
    }
    return { cls: 'role-ai', label: '[AI]' };
  }

  function syncSearchScopePillsUi() {
    const scopesWrap = document.getElementById('session-search-scopes');
    if (!scopesWrap) return;
    scopesWrap.querySelectorAll('.search-scope-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-scope') === currentSearchScope);
    });
  }

  function buildSearchJumpRegex(rawQ) {
    const s = String(rawQ || '').trim();
    if (!s) return null;
    if (/^re:/i.test(s)) {
      const pat = s.slice(3).trim();
      if (!pat) return null;
      try {
        return new RegExp(pat, 'gi');
      } catch (_) {
        return null;
      }
    }
    const terms = extractQueryHighlightTerms(s);
    if (!terms.length) return null;
    const seen = new Set();
    const alts = [];
    for (let i = 0; i < terms.length; i++) {
      const t = terms[i];
      const key = t.toLowerCase();
      if (!t || seen.has(key)) continue;
      seen.add(key);
      alts.push(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    }
    if (!alts.length) return null;
    try {
      return new RegExp(`(${alts.join('|')})`, 'gi');
    } catch (_) {
      return null;
    }
  }

  function unwrapSearchMarks(marks) {
    if (!marks || !marks.length) return;
    const parents = new Set();
    for (let i = 0; i < marks.length; i++) {
      const m = marks[i];
      const p = m && m.parentNode;
      if (!p) continue;
      parents.add(p);
      while (m.firstChild) {
        p.insertBefore(m.firstChild, m);
      }
      p.removeChild(m);
    }
    parents.forEach((p) => {
      try { p.normalize(); } catch (_) {}
    });
  }

  function clearSearchJumpMarks(opts = {}) {
    const preserveScroll = !(opts && opts.preserveScroll === false);
    if (searchJumpSoftTimer) {
      clearTimeout(searchJumpSoftTimer);
      searchJumpSoftTimer = 0;
    }
    if (searchJumpFadeTimer) {
      clearTimeout(searchJumpFadeTimer);
      searchJumpFadeTimer = 0;
    }
    if (searchJumpCleanupTimer) {
      clearTimeout(searchJumpCleanupTimer);
      searchJumpCleanupTimer = 0;
    }
    if (!chatEl) return;

    const marks = chatEl.querySelectorAll('mark.search-jump-mark');
    const activeTurns = chatEl.querySelectorAll('.search-jump-active');
    if (!marks.length && !activeTurns.length) return;

    const shouldLockScroll = preserveScroll && chatEl.scrollHeight > chatEl.clientHeight;
    let beforeTop = 0;
    let anchorEl = null;
    let anchorBeforeRelTop = 0;
    let innerPanelsSnap = null;

    if (shouldLockScroll) {
      beforeTop = chatEl.scrollTop;
      const cRect = chatEl.getBoundingClientRect();
      const turns = chatEl.querySelectorAll('[data-turn-idx]');
      for (let i = 0; i < turns.length; i++) {
        const r = turns[i].getBoundingClientRect();
        if (r.bottom > cRect.top + 4 && r.top < cRect.bottom) {
          anchorEl = turns[i];
          anchorBeforeRelTop = r.top - cRect.top;
          const blocks = turns[i].querySelectorAll(
            'p, li, h1, h2, h3, h4, h5, h6, pre, blockquote, .tool-chip, .thought-seg, .thought-bi-pair, .thought-zh-para, .msg-user-bubble'
          );
          for (let j = 0; j < blocks.length; j++) {
            const b = blocks[j];
            const bR = b.getBoundingClientRect();
            if (bR.height > 0 && bR.bottom > cRect.top + 4 && bR.top < cRect.bottom - 4) {
              anchorEl = b;
              anchorBeforeRelTop = bR.top - cRect.top;
              break;
            }
          }
          break;
        }
      }
      if (marks.length) {
        const seenPanels = new Set();
        for (let i = 0; i < marks.length; i++) {
          const panel = marks[i].closest && marks[i].closest('.thought-panel');
          if (panel && !seenPanels.has(panel)) {
            seenPanels.add(panel);
            if (!innerPanelsSnap) innerPanelsSnap = [];
            innerPanelsSnap.push({ el: panel, top: panel.scrollTop });
          }
        }
      }
    }

    const prevOverflowAnchor = shouldLockScroll ? chatEl.style.overflowAnchor : '';
    if (shouldLockScroll) {
      chatEl.style.overflowAnchor = 'none';
    }

    if (marks.length) unwrapSearchMarks(marks);
    for (let i = 0; i < activeTurns.length; i++) {
      // Keep `.cv-unlocked` permanently so jumped historical turns never re-collapse to 96px
      activeTurns[i].classList.add('cv-unlocked');
      activeTurns[i].classList.remove('search-jump-active');
    }

    if (shouldLockScroll) {
      if (innerPanelsSnap) {
        for (let i = 0; i < innerPanelsSnap.length; i++) {
          const pSnap = innerPanelsSnap[i];
          if (pSnap.el.isConnected && Math.abs(pSnap.el.scrollTop - pSnap.top) > 0.5) {
            pSnap.el.scrollTop = pSnap.top;
          }
        }
      }
      if (anchorEl && anchorEl.isConnected) {
        const nowRelTop = anchorEl.getBoundingClientRect().top - chatEl.getBoundingClientRect().top;
        const drift = nowRelTop - anchorBeforeRelTop;
        if (Math.abs(drift) > 0.5) {
          chatEl.scrollTop = Math.max(0, chatEl.scrollTop + drift);
          lastObservedScrollTop = chatEl.scrollTop;
        }
      } else if (Math.abs(chatEl.scrollTop - beforeTop) > 0.5) {
        chatEl.scrollTop = beforeTop;
        lastObservedScrollTop = chatEl.scrollTop;
      }

      const expectedTop = chatEl.scrollTop;
      const myGen = scrollMutationGen;
      let userMoved = false;
      const markUserMoved = () => { userMoved = true; };
      chatEl.addEventListener('touchstart', markUserMoved, { passive: true, once: true });
      chatEl.addEventListener('pointerdown', markUserMoved, { passive: true, once: true });
      chatEl.addEventListener('wheel', markUserMoved, { passive: true, once: true });

      requestAnimationFrame(() => {
        if (chatEl) {
          chatEl.style.overflowAnchor = prevOverflowAnchor;
          chatEl.removeEventListener('touchstart', markUserMoved);
          chatEl.removeEventListener('pointerdown', markUserMoved);
          chatEl.removeEventListener('wheel', markUserMoved);
        }
        if (userMoved || myGen !== scrollMutationGen || !chatEl) return;
        if (anchorEl && anchorEl.isConnected) {
          const nowRelTop = anchorEl.getBoundingClientRect().top - chatEl.getBoundingClientRect().top;
          const drift = nowRelTop - anchorBeforeRelTop;
          if (Math.abs(drift) > 0.5) {
            chatEl.scrollTop = Math.max(0, chatEl.scrollTop + drift);
            lastObservedScrollTop = chatEl.scrollTop;
          }
        } else if (Math.abs(chatEl.scrollTop - expectedTop) > 1) {
          chatEl.scrollTop = expectedTop;
          lastObservedScrollTop = chatEl.scrollTop;
        }
        updateNewContentPill();
      });
    }
  }

  function collectEligibleTextNodes(container, matchRx = null) {
    const nodes = [];
    if (!container) return nodes;
    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (!node || !node.nodeValue) return NodeFilter.FILTER_REJECT;
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (SEARCH_JUMP_SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
          if (
            parent.closest &&
            parent.closest('script, style, noscript, svg, mark.search-jump-mark, .code-copy, .turn-actions, .thought-hdr')
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          if (matchRx) {
            matchRx.lastIndex = 0;
            return matchRx.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );
    let cur;
    while ((cur = walker.nextNode())) {
      nodes.push(cur);
    }
    return nodes;
  }

  function highlightCrossNodeFallback(container, rx) {
    const nodes = collectEligibleTextNodes(container, null);
    if (!nodes.length) return [];
    const spans = [];
    let full = '';
    for (let i = 0; i < nodes.length; i++) {
      const txt = nodes[i].nodeValue || '';
      const start = full.length;
      full += txt;
      spans.push({ node: nodes[i], start, end: full.length });
    }
    rx.lastIndex = 0;
    const perNodeRanges = new Map();
    let m;
    let matchCount = 0;
    while ((m = rx.exec(full)) !== null) {
      const hitText = m[0];
      if (!hitText) {
        rx.lastIndex = m.index + 1;
        if (rx.lastIndex > full.length) break;
        continue;
      }
      const mStart = m.index;
      const mEnd = mStart + hitText.length;
      for (let i = 0; i < spans.length; i++) {
        const sp = spans[i];
        if (sp.end <= mStart) continue;
        if (sp.start >= mEnd) break;
        const localStart = Math.max(0, mStart - sp.start);
        const localEnd = Math.min(sp.end - sp.start, mEnd - sp.start);
        if (localEnd > localStart) {
          if (!perNodeRanges.has(sp.node)) perNodeRanges.set(sp.node, []);
          perNodeRanges.get(sp.node).push([localStart, localEnd]);
        }
      }
      if (++matchCount >= 100 || !rx.global) break;
    }
    if (!perNodeRanges.size) return [];

    const createdMarks = [];
    perNodeRanges.forEach((ranges, tNode) => {
      const val = tNode.nodeValue || '';
      if (!val || !tNode.parentNode) return;
      ranges.sort((a, b) => a[0] - b[0]);
      const frag = document.createDocumentFragment();
      let cursor = 0;
      for (let i = 0; i < ranges.length; i++) {
        const rStart = Math.max(cursor, ranges[i][0]);
        const rEnd = Math.min(val.length, ranges[i][1]);
        if (rEnd <= rStart) continue;
        if (rStart > cursor) {
          frag.appendChild(document.createTextNode(val.slice(cursor, rStart)));
        }
        const mark = document.createElement('mark');
        mark.className = 'search-jump-mark';
        mark.textContent = val.slice(rStart, rEnd);
        frag.appendChild(mark);
        createdMarks.push(mark);
        cursor = rEnd;
      }
      if (cursor < val.length) {
        frag.appendChild(document.createTextNode(val.slice(cursor)));
      }
      tNode.parentNode.replaceChild(frag, tNode);
    });
    return createdMarks;
  }

  function highlightMarksInContainer(container, rx) {
    if (!container || !rx) return [];
    const textNodes = collectEligibleTextNodes(container, rx);
    const createdMarks = [];
    for (let i = 0; i < textNodes.length; i++) {
      const tNode = textNodes[i];
      const val = tNode.nodeValue;
      if (!val || !tNode.parentNode) continue;
      rx.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let matchedAny = false;
      let m;
      while ((m = rx.exec(val)) !== null) {
        const hitText = m[0];
        if (!hitText) {
          rx.lastIndex = m.index + 1;
          if (rx.lastIndex > val.length) break;
          continue;
        }
        matchedAny = true;
        if (m.index > lastIdx) {
          frag.appendChild(document.createTextNode(val.slice(lastIdx, m.index)));
        }
        const mark = document.createElement('mark');
        mark.className = 'search-jump-mark';
        mark.textContent = hitText;
        frag.appendChild(mark);
        createdMarks.push(mark);
        lastIdx = m.index + hitText.length;
        if (!rx.global) break;
      }
      if (!matchedAny) continue;
      if (lastIdx < val.length) {
        frag.appendChild(document.createTextNode(val.slice(lastIdx)));
      }
      tNode.parentNode.replaceChild(frag, tNode);
    }
    if (!createdMarks.length) {
      rx.lastIndex = 0;
      if (rx.test(container.textContent || '')) {
        return highlightCrossNodeFallback(container, rx);
      }
    }
    return createdMarks;
  }

  function stripSnippetToPlain(rawSnippet, rawQ) {
    if (!rawSnippet) return null;
    const tmp = document.createElement('div');
    tmp.innerHTML = sanitizeSnippetHtml(String(rawSnippet), rawQ || '');
    const markEl = tmp.querySelector('mark');
    const fullText = tmp.textContent || '';
    if (!markEl) {
      return { pre: '', hit: '', post: '', full: fullText };
    }
    let pre = '';
    const hit = markEl.textContent || '';
    let post = '';
    let seenMark = false;
    const walker = document.createTreeWalker(tmp, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (markEl.contains(n)) {
        seenMark = true;
        continue;
      }
      if (!seenMark) pre += n.nodeValue || '';
      else post += n.nodeValue || '';
    }
    return { pre, hit, post, full: fullText };
  }

  function normalizeForContextMatch(s) {
    return String(s || '')
      .replace(/^[….\s]+|[….\s]+$/g, '')
      .replace(/[\*_`~#>|\[\]()]/g, '')
      .replace(/\s+/g, '')
      .toLowerCase();
  }

  function getMarkLocalContext(markEl) {
    if (!markEl) return { pre: '', hit: '', post: '' };
    const hit = markEl.textContent || '';
    const block =
      (markEl.closest &&
        markEl.closest(
          'p, li, h1, h2, h3, h4, h5, h6, blockquote, pre, tr, .thought-seg, .thought-bi-pair, .thought-zh-para, .tool-chip, .user-reply-quote-body, .user-reply-text, .msg-user-bubble, .thought-panel, .prose'
        )) ||
      markEl.parentElement;
    if (!block) return { pre: '', hit, post: '' };

    let pre = '';
    let post = '';
    let seen = false;
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (markEl.contains(n)) {
        seen = true;
        continue;
      }
      if (!seen) {
        pre += n.nodeValue || '';
        if (pre.length > 96) pre = pre.slice(-96);
      } else {
        post += n.nodeValue || '';
        if (post.length >= 96) break;
      }
    }
    return { pre, hit, post };
  }

  function scoreMarkAgainstSnippet(markEl, snipInfo) {
    if (!markEl || !snipInfo || !snipInfo.full) return 0;
    const ctx = getMarkLocalContext(markEl);
    const sPre = normalizeForContextMatch(snipInfo.pre);
    const sHit = normalizeForContextMatch(snipInfo.hit);
    const sPost = normalizeForContextMatch(snipInfo.post);
    const sFull = normalizeForContextMatch(snipInfo.full);

    const cPre = normalizeForContextMatch(ctx.pre);
    const cHit = normalizeForContextMatch(ctx.hit);
    const cPost = normalizeForContextMatch(ctx.post);
    const cFull = `${cPre}${cHit}${cPost}`;

    let score = 0;
    if (sHit && cHit && sHit === cHit) score += 10;

    const preKey8 = sPre.slice(-8);
    const postKey8 = sPost.slice(0, 8);
    const preKey4 = sPre.slice(-4);
    const postKey4 = sPost.slice(0, 4);

    if (preKey8.length >= 4 && cPre.endsWith(preKey8)) score += 60;
    else if (preKey4.length >= 2 && cPre.endsWith(preKey4)) score += 35;
    else if (preKey4.length >= 2 && cPre.includes(preKey4)) score += 15;

    if (postKey8.length >= 4 && cPost.startsWith(postKey8)) score += 60;
    else if (postKey4.length >= 2 && cPost.startsWith(postKey4)) score += 35;
    else if (postKey4.length >= 2 && cPost.includes(postKey4)) score += 15;

    const coreNeedle = `${preKey4}${sHit || cHit}${postKey4}`;
    if (coreNeedle.length >= 4 && cFull.includes(coreNeedle)) score += 50;

    if (score <= 10 && sFull.length >= 4 && cFull.length >= 4) {
      let bigramHits = 0;
      const limit = Math.min(sFull.length - 1, 40);
      for (let i = 0; i < limit; i++) {
        const bg = sFull.slice(i, i + 2);
        if (cFull.includes(bg)) bigramHits++;
      }
      score += Math.min(25, bigramHits);
    }
    return score;
  }

  function pickPrimarySearchMark(marks, rawSnippet, rawQ) {
    if (!marks || !marks.length) return null;
    if (marks.length === 1 || !rawSnippet) return marks[0];
    const snipInfo = stripSnippetToPlain(rawSnippet, rawQ);
    if (!snipInfo || !snipInfo.full) return marks[0];
    const cap = Math.min(marks.length, 80);
    let bestMark = marks[0];
    let bestScore = -1;
    for (let i = 0; i < cap; i++) {
      const sc = scoreMarkAgainstSnippet(marks[i], snipInfo);
      if (sc > bestScore) {
        bestScore = sc;
        bestMark = marks[i];
      }
    }
    return bestScore > 0 ? bestMark : marks[0];
  }

  function highlightSearchMatchesInTurn(targetEl, rawQ, opts = {}) {
    const rx = buildSearchJumpRegex(rawQ);
    if (!targetEl || !rx) return { allMarks: [], primaryMark: null };

    const role = String(opts.role || '').toLowerCase();
    const rawSnippet = String(opts.snippet || '');

    if (targetEl.classList.contains('msg-user')) {
      const bubble = targetEl.querySelector('.msg-user-bubble') || targetEl;
      const userMarks = highlightMarksInContainer(bubble, rx);
      const primaryMark = pickPrimarySearchMark(userMarks, rawSnippet, rawQ);
      if (primaryMark) primaryMark.classList.add('is-primary');
      return { allMarks: userMarks, primaryMark };
    }

    const proseEl = targetEl.querySelector('.prose');
    const twEl = targetEl.querySelector('.thought-wrap');
    const refs = targetEl._agyRefs;
    const isInterleavedLayout = Boolean(refs && refs.thoughtLayoutMode !== 'split');
    const thoughtInterleavedEl = targetEl.querySelector('.thought-interleaved');
    const thoughtPanelEl = targetEl.querySelector('.thought-panel');
    const toolStripEl = targetEl.querySelector('.tool-strip.split-tools') || targetEl.querySelector('.tool-strip');
    const preferToolScope = role === 'tool' || role === 'code' || role === 'role-tool';

    const collectActiveReasoningMarks = () => {
      if (isInterleavedLayout && thoughtInterleavedEl) {
        return highlightMarksInContainer(thoughtInterleavedEl, rx);
      }
      const tMarks = thoughtPanelEl ? highlightMarksInContainer(thoughtPanelEl, rx) : [];
      const tlMarks = toolStripEl ? highlightMarksInContainer(toolStripEl, rx) : [];
      return tMarks.concat(tlMarks);
    };

    const proseMarks = proseEl ? highlightMarksInContainer(proseEl, rx) : [];
    let allMarks = proseMarks.slice();

    if (proseMarks.length === 0) {
      const twMarks = collectActiveReasoningMarks();
      allMarks = twMarks;
      if (twEl) {
        const rawThoughtMatches =
          refs && refs.rawThought ? ((rx.lastIndex = 0), rx.test(refs.rawThought)) : false;
        if (allMarks.length > 0 || rawThoughtMatches) {
          if (twEl.style.display === 'none') twEl.style.display = 'block';
          twEl.classList.add('open');
        }
      }
    } else if (preferToolScope && twEl) {
      const twText = isInterleavedLayout && thoughtInterleavedEl
        ? (thoughtInterleavedEl.textContent || '')
        : `${(toolStripEl && toolStripEl.textContent) || ''}\n${(thoughtPanelEl && thoughtPanelEl.textContent) || ''}`;
      const twHasMatch = Boolean(twText && ((rx.lastIndex = 0), rx.test(twText)));
      if (twHasMatch) {
        const twMarks = collectActiveReasoningMarks();
        if (twMarks.length > 0) {
          const combined = twMarks.concat(proseMarks);
          const candidate = pickPrimarySearchMark(combined, rawSnippet, rawQ);
          if (candidate && twEl.contains(candidate)) {
            if (twEl.style.display === 'none') twEl.style.display = 'block';
            twEl.classList.add('open');
            allMarks = combined;
          } else {
            unwrapSearchMarks(twMarks);
          }
        }
      }
    }

    const primaryMark = pickPrimarySearchMark(allMarks, rawSnippet, rawQ);
    if (primaryMark) primaryMark.classList.add('is-primary');
    return { allMarks, primaryMark };
  }

  function centerElementInChat(el, smooth) {
    if (!el || !el.isConnected || !chatEl) return;

    // 1. If mark is inside a scrollable `.thought-panel`, center it vertically inside `.thought-panel` first
    const innerPanel = el.closest && el.closest('.thought-panel');
    if (innerPanel && innerPanel.scrollHeight > innerPanel.clientHeight + 2) {
      const pRect = innerPanel.getBoundingClientRect();
      const eRectInner = el.getBoundingClientRect();
      const innerDelta = (eRectInner.top + eRectInner.height / 2) - (pRect.top + pRect.height / 2);
      const maxInner = Math.max(0, innerPanel.scrollHeight - innerPanel.clientHeight);
      innerPanel.scrollTop = Math.max(0, Math.min(maxInner, innerPanel.scrollTop + innerDelta));
    }

    // 2. If mark is inside a horizontally scrollable `<pre>`, bring it horizontally into view
    const innerPre = el.closest && el.closest('pre');
    if (innerPre && innerPre.scrollWidth > innerPre.clientWidth + 2) {
      const preRect = innerPre.getBoundingClientRect();
      const eRectPre = el.getBoundingClientRect();
      if (eRectPre.left < preRect.left + 8 || eRectPre.right > preRect.right - 8) {
        const horizDelta = (eRectPre.left + eRectPre.width / 2) - (preRect.left + preRect.width / 2);
        const maxLeft = Math.max(0, innerPre.scrollWidth - innerPre.clientWidth);
        innerPre.scrollLeft = Math.max(0, Math.min(maxLeft, innerPre.scrollLeft + horizDelta));
      }
    }

    // 3. Center `el` vertically inside `#chat` (if fallback turn is taller than 85% viewport, align near top)
    const cRect = chatEl.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    let delta;
    if (eRect.height > cRect.height * 0.85) {
      delta = (eRect.top - cRect.top) - 20;
    } else {
      delta = (eRect.top + eRect.height / 2) - (cRect.top + cRect.height / 2);
    }
    const maxTop = Math.max(0, chatEl.scrollHeight - chatEl.clientHeight);
    const nextTop = Math.max(0, Math.min(maxTop, chatEl.scrollTop + delta));
    if (smooth) {
      chatEl.scrollTo({ top: nextTop, behavior: 'smooth' });
    } else {
      chatEl.scrollTop = nextTop;
    }
    lastObservedScrollTop = chatEl.scrollTop;
  }

  function performPendingSearchJump() {
    if (!pendingJumpTarget || !chatEl) return;
    if (pendingJumpTarget.sessionId && currentSessionId && pendingJumpTarget.sessionId !== currentSessionId) {
      return;
    }
    const target = pendingJumpTarget;
    pendingJumpTarget = null;
    stickToBottom = false;
    if (typeof cancelActiveSearchJumpSettle === 'function') {
      cancelActiveSearchJumpSettle();
    }
    clearSearchJumpMarks({ preserveScroll: false });
    if (scrollPill) scrollPill.classList.remove('show');

    let penetratedUnmounted = false;
    if (typeof target.turnIdx === 'number' && target.turnIdx >= 0 && target.turnIdx < mountedStartIdx) {
      loadOlderTurns(Math.max(0, target.turnIdx - 2), { preserveAnchor: false });
      penetratedUnmounted = true;
    }

    let targetEl = null;
    if (typeof target.turnIdx === 'number' && target.turnIdx >= 0) {
      targetEl = chatEl.querySelector(`[data-turn-idx="${target.turnIdx}"]`);
    }
    // Fallback text search across mounted turns, and if needed across unmounted allSessionTurns
    if (!targetEl && target.q) {
      const fallbackRx = buildSearchJumpRegex(target.q);
      if (fallbackRx) {
        const allTurns = chatEl.querySelectorAll('[data-turn-idx]');
        for (let i = 0; i < allTurns.length; i++) {
          fallbackRx.lastIndex = 0;
          if (fallbackRx.test(allTurns[i].textContent || '')) {
            targetEl = allTurns[i];
            break;
          }
        }
        if (!targetEl && mountedStartIdx > 0 && allSessionTurns.length) {
          for (let idx = 0; idx < mountedStartIdx; idx++) {
            const t = allSessionTurns[idx];
            const hay = `${(t && t.text) || ''}\n${(t && t.thought) || ''}`;
            fallbackRx.lastIndex = 0;
            if (fallbackRx.test(hay)) {
              loadOlderTurns(Math.max(0, idx - 2), { preserveAnchor: false });
              penetratedUnmounted = true;
              targetEl = chatEl.querySelector(`[data-turn-idx="${idx}"]`);
              break;
            }
          }
        }
      }
    }

    // Capture scrollMutationGen AFTER any loadOlderTurns() calls so settle passes are never invalidated
    const myGen = ++scrollMutationGen;

    if (!targetEl) {
      if (target.turnIdx < 0) {
        if (mountedStartIdx > 0) {
          loadOlderTurns(0, { preserveAnchor: false });
        }
        chatEl.scrollTo({ top: 0, behavior: 'auto' });
        lastObservedScrollTop = chatEl.scrollTop;
      }
      return;
    }

    // Permanently unlock CSS `content-visibility: auto` on targetEl BEFORE highlighting & layout measurement
    // so tall turns NEVER collapse back to 96px when `.search-jump-active` is later removed!
    targetEl.classList.add('cv-unlocked', 'search-jump-active');
    targetEl.classList.remove('search-jump-flash');
    void targetEl.offsetWidth;
    targetEl.classList.add('search-jump-flash');
    clearTimeout(targetEl._jumpFlashTimer);
    targetEl._jumpFlashTimer = setTimeout(() => {
      targetEl.classList.remove('search-jump-flash');
    }, 1850);

    const { allMarks, primaryMark } = highlightSearchMatchesInTurn(targetEl, target.q, {
      snippet: target.snippet,
      role: target.role,
    });

    if (allMarks.length > 0) {
      // Stage 2 (3.0s): settle bright yellow pulse into a gentle low-glare reading tint
      searchJumpSoftTimer = setTimeout(() => {
        searchJumpSoftTimer = 0;
        if (!chatEl) return;
        const marks = chatEl.querySelectorAll('mark.search-jump-mark');
        for (let i = 0; i < marks.length; i++) {
          marks[i].classList.add('is-settled');
        }
      }, 3000);
      // Stage 3 (8.5s): smooth dissolve transition
      searchJumpFadeTimer = setTimeout(() => {
        searchJumpFadeTimer = 0;
        if (!chatEl) return;
        const marks = chatEl.querySelectorAll('mark.search-jump-mark');
        for (let i = 0; i < marks.length; i++) {
          marks[i].classList.add('is-fading');
        }
      }, 8500);
      // Stage 4 (9.0s): zero-shift unwrap while preserving `.cv-unlocked`
      searchJumpCleanupTimer = setTimeout(() => {
        searchJumpCleanupTimer = 0;
        clearSearchJumpMarks({ preserveScroll: true });
      }, 9000);
    } else {
      searchJumpCleanupTimer = setTimeout(() => {
        searchJumpCleanupTimer = 0;
        targetEl.classList.add('cv-unlocked');
        targetEl.classList.remove('search-jump-active');
      }, 2000);
    }

    // Force synchronous layout on targetEl & primaryMark so getBoundingClientRect() returns true post-layout px
    void targetEl.offsetHeight;
    if (primaryMark) void primaryMark.offsetHeight;

    const scrollTarget = primaryMark || targetEl;
    const cRectInit = chatEl.getBoundingClientRect();
    const eRectInit = scrollTarget.getBoundingClientRect();
    const distPx = Math.abs((eRectInit.top + eRectInit.height / 2) - (cRectInit.top + cRectInit.height / 2));
    const useInstant = penetratedUnmounted || distPx > chatEl.clientHeight * 1.1;

    let aborted = false;
    const timers = [];
    const rafs = [];
    autoScrollPrependLock = true;
    isSearchJumpSettling = true;

    const cleanupSettle = () => {
      if (aborted) return;
      aborted = true;
      autoScrollPrependLock = false;
      isSearchJumpSettling = false;
      for (let i = 0; i < timers.length; i++) clearTimeout(timers[i]);
      for (let i = 0; i < rafs.length; i++) cancelAnimationFrame(rafs[i]);
      chatEl.removeEventListener('touchstart', onUserScrollInteract);
      chatEl.removeEventListener('pointerdown', onUserScrollInteract);
      chatEl.removeEventListener('wheel', onUserScrollInteract);
      if (cancelActiveSearchJumpSettle === cleanupSettle) {
        cancelActiveSearchJumpSettle = null;
      }
      updateNewContentPill();
    };
    const onUserScrollInteract = () => cleanupSettle();
    cancelActiveSearchJumpSettle = cleanupSettle;
    chatEl.addEventListener('touchstart', onUserScrollInteract, { passive: true });
    chatEl.addEventListener('pointerdown', onUserScrollInteract, { passive: true });
    chatEl.addEventListener('wheel', onUserScrollInteract, { passive: true });

    const recenterIfDrifted = (tolerancePx) => {
      if (aborted || myGen !== scrollMutationGen || !scrollTarget.isConnected) return;
      const cR = chatEl.getBoundingClientRect();
      const eR = scrollTarget.getBoundingClientRect();
      const outOfView = eR.top < cR.top + 12 || eR.bottom > cR.bottom - 12;
      const delta =
        eR.height > cR.height * 0.85
          ? (eR.top - cR.top) - 20
          : (eR.top + eR.height / 2) - (cR.top + cR.height / 2);
      if (outOfView || Math.abs(delta) > tolerancePx) {
        centerElementInChat(scrollTarget, false);
      }
      updateNewContentPill();
    };

    if (useInstant) {
      centerElementInChat(scrollTarget, false);
      rafs.push(
        requestAnimationFrame(() => {
          recenterIfDrifted(2);
          rafs.push(
            requestAnimationFrame(() => {
              recenterIfDrifted(2);
            })
          );
        })
      );
      timers.push(
        setTimeout(() => {
          recenterIfDrifted(2);
          cleanupSettle();
        }, 120)
      );
    } else {
      centerElementInChat(scrollTarget, true);
      rafs.push(
        requestAnimationFrame(() => {
          if (!aborted && myGen === scrollMutationGen && scrollTarget.isConnected) {
            updateNewContentPill();
          }
        })
      );
      timers.push(
        setTimeout(() => {
          recenterIfDrifted(24);
          cleanupSettle();
        }, 320)
      );
    }
  }

  function triggerSearchJump(sessionId, turnIdx, q, opts = {}) {
    if (!sessionId) return;
    stickToBottom = false;
    pendingJumpTarget = {
      sessionId,
      turnIdx: Number.isNaN(Number(turnIdx)) ? 0 : Number(turnIdx),
      q: String(q || ''),
      snippet: String((opts && opts.snippet) || ''),
      role: String((opts && opts.role) || ''),
      ts: Date.now(),
    };
    const searchInputEl = document.getElementById('session-search-input');
    if (searchInputEl && document.activeElement === searchInputEl) {
      try { searchInputEl.blur(); } catch (_) {}
    }
    closeSheet();

    if (sessionId === currentSessionId) {
      performPendingSearchJump();
    } else {
      wsSend({ action: 'switch_session', sessionId });
    }
  }

  function renderSearchResultsList(q, payload) {
    const sessList = document.getElementById('session-list');
    const statsEl = document.getElementById('session-search-stats');
    if (!sessList) return;

    const groups = Array.isArray(payload && payload.sessions)
      ? payload.sessions
      : (Array.isArray(payload && payload.results) ? payload.results : []);
    const elapsedRaw = Number(payload && (payload.elapsedMs ?? payload.elapsed_ms ?? 0));
    const elapsedTxt = elapsedRaw > 0
      ? (elapsedRaw < 100 ? `${elapsedRaw.toFixed(1)}ms` : `${Math.round(elapsedRaw)}ms`)
      : '<1ms';

    let computedMatches = 0;
    for (const g of groups) {
      const hArr = Array.isArray(g.hits) ? g.hits : (Array.isArray(g.matches) ? g.matches : []);
      computedMatches += Number(g.matchCount ?? g.match_count ?? hArr.length) || hArr.length;
    }
    const totalMatches = Number(payload && (payload.totalMatches ?? payload.total_matches ?? computedMatches)) || computedMatches;

    if (statsEl) {
      const fallbackNote = payload && payload._clientFallback ? ' · 标题回退' : '';
      statsEl.innerHTML =
        `<span>${totalMatches} 处匹配 · ${elapsedTxt}${fallbackNote}</span>` +
        (groups.length ? `<span>${groups.length} 个会话</span>` : '');
    }

    sessList.innerHTML = '';
    if (payload && payload.regexError) {
      sessList.innerHTML =
        `<div style="padding:12px 8px;font-size:12.5px;color:var(--warn)">${escHtml(payload.regexError)}</div>`;
      return;
    }
    if (!groups.length) {
      sessList.innerHTML =
        '<div style="padding:12px 8px;font-size:12.5px;color:var(--text-muted)">未找到匹配内容（支持空格多词 AND、<code>-排除</code>、<code>"短语"</code>、<code>re:正则</code>）</div>';
      return;
    }

    for (const grp of groups) {
      const sid = String(grp.sessionId || grp.session_id || '');
      const rawTitle = String(grp.title || grp.sessionTitle || grp.session_title || '历史对话');
      const hits = Array.isArray(grp.hits) ? grp.hits : (Array.isArray(grp.matches) ? grp.matches : []);
      const matchCnt = Number(grp.matchCount ?? grp.match_count ?? hits.length) || hits.length;
      const isCur = sid === currentSessionId;
      const isExpanded = expandedSearchSessions.has(sid);
      const visibleHits = isExpanded ? hits : hits.slice(0, 3);
      const hiddenCount = Math.max(0, hits.length - visibleHits.length);

      const card = document.createElement('div');
      card.className = 'search-group-card' + (isCur ? ' current' : '');

      const hdr = document.createElement('div');
      hdr.className = 'search-group-hdr';
      hdr.innerHTML =
        `<span class="search-group-title">${ grp.titleHtml ? sanitizeSnippetHtml(grp.titleHtml, q) : highlightPlainText(rawTitle, q) }</span>` +
        `<span class="search-group-badge">${matchCnt} 处</span>`;
      hdr.onclick = () => {
        const firstHit = hits.length ? hits[0] : null;
        const firstTurn = firstHit ? Number(firstHit.turnIdx ?? firstHit.turn_idx ?? 0) : -1;
        const firstSnip = firstHit ? (firstHit.snippetHtml ?? firstHit.snippet_html ?? firstHit.snippet ?? firstHit.text ?? '') : '';
        triggerSearchJump(
          sid,
          firstTurn,
          q,
          firstHit ? { snippet: firstSnip, role: firstHit.role || '' } : undefined
        );
      };
      card.appendChild(hdr);

      if (visibleHits.length) {
        const hitList = document.createElement('div');
        hitList.className = 'search-hit-list';
        for (const h of visibleHits) {
          const tIdx = Number(h.turnIdx ?? h.turn_idx ?? 0);
          const badge = resolveSearchHitRoleBadge(h);
          const rawSnip = h.snippetHtml ?? h.snippet_html ?? h.snippet ?? h.text ?? '';
          const rowBtn = document.createElement('button');
          rowBtn.type = 'button';
          rowBtn.className = 'search-hit-row';
          rowBtn.innerHTML =
            `<span class="search-role-tag ${badge.cls}">${badge.label}</span>` +
            `<span class="search-hit-snippet">${sanitizeSnippetHtml(rawSnip, q)}</span>`;
          rowBtn.onclick = (e) => {
            e.stopPropagation();
            triggerSearchJump(sid, tIdx, q, { snippet: rawSnip, role: h.role || badge.cls });
          };
          hitList.appendChild(rowBtn);
        }
        card.appendChild(hitList);
      }

      if (hiddenCount > 0 || (isExpanded && hits.length > 3)) {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'search-more-hits-btn';
        moreBtn.textContent = isExpanded
          ? '收起部分命中 ▴'
          : `展开其余 ${hiddenCount} 处 ▾`;
        moreBtn.onclick = (e) => {
          e.stopPropagation();
          if (expandedSearchSessions.has(sid)) expandedSearchSessions.delete(sid);
          else expandedSearchSessions.add(sid);
          renderSearchResultsList(q, payload);
        };
        card.appendChild(moreBtn);
      }

      sessList.appendChild(card);
    }
  }

  function buildClientFallbackSearchPayload(q, elapsedMs) {
    const qLow = String(q || '').toLowerCase();
    const matched = latestSessionsList.filter(
      (s) => String(s.title || '').toLowerCase().includes(qLow) || String(s.sessionId || '').toLowerCase().includes(qLow)
    );
    return {
      ok: true,
      _clientFallback: true,
      elapsedMs,
      totalMatches: matched.length,
      sessions: matched.map((s) => ({
        sessionId: s.sessionId,
        title: s.title || '历史对话',
        matchCount: 1,
        hits: [
          {
            turnIdx: -1,
            role: 'title',
            snippetHtml: highlightPlainText(s.title || s.sessionId, q),
          },
        ],
      })),
    };
  }

  async function executeFullTextSearchNow(q, scope) {
    const seq = ++latestSearchSeq;
    if (searchAbortCtrl) {
      try { searchAbortCtrl.abort(); } catch (_) {}
    }
    const ctrl = new AbortController();
    searchAbortCtrl = ctrl;

    const t0 = performance.now();
    try {
      const url = `/api/search?q=${encodeURIComponent(q)}&scope=${encodeURIComponent(scope)}&limit=25`;
      const resp = await resolveLocalFileApi(url, { signal: ctrl.signal, cache: 'no-store' });
      if (ctrl.signal.aborted || seq !== latestSearchSeq) return;
      if (resp && resp.ok) {
        const data = await resp.json();
        if (ctrl.signal.aborted || seq !== latestSearchSeq) return;
        if (data && data.ok !== false) {
          if (data.elapsedMs == null && data.elapsed_ms == null) {
            data.elapsedMs = Math.max(0.5, performance.now() - t0);
          }
          lastSearchSnapshot = { q, scope, data };
          renderSearchResultsList(q, data);
          return;
        }
      }
      const fb = buildClientFallbackSearchPayload(q, Math.max(0.2, performance.now() - t0));
      lastSearchSnapshot = { q, scope, data: fb };
      renderSearchResultsList(q, fb);
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (seq !== latestSearchSeq) return;
      const fb = buildClientFallbackSearchPayload(q, Math.max(0.2, performance.now() - t0));
      lastSearchSnapshot = { q, scope, data: fb };
      renderSearchResultsList(q, fb);
    }
  }

  function handleSessionSearchInput(delayMs = 70) {
    const searchEl = document.getElementById('session-search-input');
    const clearBtn = document.getElementById('session-search-clear');
    const metaEl = document.getElementById('session-search-meta');
    const statsEl = document.getElementById('session-search-stats');
    const q = searchEl ? searchEl.value.trim() : '';

    clearTimeout(searchDebounceTimer);
    if (!q) {
      latestSearchSeq++;
      if (searchAbortCtrl) {
        try { searchAbortCtrl.abort(); } catch (_) {}
        searchAbortCtrl = null;
      }
      lastSearchSnapshot = null;
      expandedSearchSessions.clear();
      currentSearchScope = 'all';
      syncSearchScopePillsUi();
      if (clearBtn) clearBtn.style.display = 'none';
      if (metaEl) metaEl.style.display = 'none';
      if (statsEl) statsEl.textContent = '';
      renderSessionList();
      return;
    }

    if (clearBtn) clearBtn.style.display = 'inline-flex';
    if (metaEl) metaEl.style.display = 'flex';
    syncSearchScopePillsUi();
    if (statsEl && (!lastSearchSnapshot || lastSearchSnapshot.q !== q || lastSearchSnapshot.scope !== currentSearchScope)) {
      statsEl.innerHTML = '<span>检索中…</span>';
    }

    if (delayMs <= 0) {
      executeFullTextSearchNow(q, currentSearchScope);
    } else {
      searchDebounceTimer = setTimeout(() => {
        executeFullTextSearchNow(q, currentSearchScope);
      }, delayMs);
    }
  }

  const LOCAL_PINNED_SIDS_KEY = 'agy_pinned_sids_v1';
  function getLocalPinnedSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(LOCAL_PINNED_SIDS_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }
  function saveLocalPinnedSet(setObj) {
    try {
      localStorage.setItem(LOCAL_PINNED_SIDS_KEY, JSON.stringify([...setObj]));
    } catch (_) {}
  }

  const busySessionIdsSet = new Set();

  function renderSessionList() {
    const sessList = document.getElementById('session-list');
    if (!sessList) return;
    const searchEl = document.getElementById('session-search-input');
    const qRaw = searchEl ? searchEl.value.trim() : '';
    if (qRaw) {
      if (lastSearchSnapshot && lastSearchSnapshot.q === qRaw && lastSearchSnapshot.scope === currentSearchScope) {
        renderSearchResultsList(qRaw, lastSearchSnapshot.data);
      } else {
        handleSessionSearchInput(0);
      }
      return;
    }
    sessList.innerHTML = '';

    if (!latestSessionsList.length) {
      sessList.innerHTML =
        '<div style="padding:10px 8px;font-size:12.5px;color:var(--text-muted)">暂无历史会话</div>';
      return;
    }

    const localPins = getLocalPinnedSet();
    const sortedSessions = latestSessionsList.slice().sort((a, b) => {
      const pa = Boolean(a.pinned || localPins.has(a.sessionId));
      const pb = Boolean(b.pinned || localPins.has(b.sessionId));
      return (pa === pb) ? 0 : (pa ? -1 : 1);
    });

    for (const s of sortedSessions) {
      const isCur = s.sessionId === currentSessionId;
      const isPinned = Boolean(s.pinned || localPins.has(s.sessionId));
      const isSessBusy = busySessionIdsSet.has(s.sessionId) || (isCur && isBusy);
      const btn = document.createElement('div');
      btn.role = 'button';
      btn.tabIndex = 0;
      btn.className = 'session-item' + (isCur ? ' current' : '') + (isPinned ? ' pinned' : '');
      const metaText = isSessBusy ? '运行中…' : (s.turnCount ? `${Math.ceil(s.turnCount / 2)}轮` : s.sessionId.slice(0, 6));
      btn.innerHTML =
        `<span class="session-item-title">${isSessBusy ? '⏳ ' : ''}${isPinned ? '📌 ' : ''}${escHtml(s.title || '新对话')}</span>` +
        `<span class="session-item-right">` +
        `<span class="session-item-meta">${escHtml(metaText)}</span>` +
        `<button class="session-act-btn session-pin-btn${isPinned ? ' pinned' : ''}" type="button" title="${isPinned ? '取消置顶' : '置顶会话'}" aria-label="${isPinned ? '取消置顶' : '置顶会话'}">📌</button>` +
        `<button class="session-act-btn session-ren-btn" type="button" title="重命名会话" aria-label="重命名会话">✎</button>` +
        (!isCur && !isSessBusy ? `<button class="session-del-btn" type="button" title="移除此历史记录" aria-label="移除会话">✕</button>` : '') +
        `</span>`;
      btn.onclick = (e) => {
        if (e.target && e.target.closest('.session-del-btn, .session-act-btn')) return;
        if (s.sessionId === currentSessionId) {
          closeSheet();
          return;
        }
        wsSend({ action: 'switch_session', sessionId: s.sessionId });
        closeSheet();
      };
      const pinBtn = btn.querySelector('.session-pin-btn');
      if (pinBtn) {
        pinBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          const nextPinned = !isPinned;
          s.pinned = nextPinned;
          const ps = getLocalPinnedSet();
          if (nextPinned) ps.add(s.sessionId);
          else ps.delete(s.sessionId);
          saveLocalPinnedSet(ps);
          renderSessionList();
          wsSend({ action: 'pin_session', sessionId: s.sessionId, pinned: nextPinned });
          showToast(nextPinned ? '📌 已置顶会话' : '已取消置顶');
        };
      }
      const renBtn = btn.querySelector('.session-ren-btn');
      if (renBtn) {
        renBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          const curTitle = s.title || '';
          const nextTitle = window.prompt('重命名会话标题（最多 48 字）', curTitle);
          if (nextTitle == null) return;
          const trimmed = nextTitle.trim().slice(0, 48);
          if (!trimmed || trimmed === curTitle) return;
          s.title = trimmed;
          if (isCur) {
            const hdrTitle = document.getElementById('session-title');
            if (hdrTitle) hdrTitle.textContent = trimmed;
          }
          renderSessionList();
          wsSend({ action: 'rename_session', sessionId: s.sessionId, title: trimmed });
          showToast('✎ 已重命名会话');
        };
      }
      const delBtn = btn.querySelector('.session-del-btn');
      if (delBtn) {
        delBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          latestSessionsList = latestSessionsList.filter((x) => x.sessionId !== s.sessionId);
          renderSessionList();
          wsSend({ action: 'delete_session', sessionId: s.sessionId });
        };
      }
      sessList.appendChild(btn);
    }
  }

  function renderSyncState(st) {
    const prevSessionId = currentSessionId;
    currentSessionId = st.sessionId || '';
    const isCrossSessionSwitch = Boolean(prevSessionId && currentSessionId && prevSessionId !== currentSessionId);
    if (isCrossSessionSwitch) {
      resetSwarmDrawerForSessionSwitch();
      clearTimeout(queuedDispatchTimer);
      queuedDispatchTimer = 0;
      if (queuedNextPrompt) {
        const qSid = queuedNextPrompt.sessionId || prevSessionId;
        if (queuedNextPrompt.userEl) queuedNextPrompt.userEl.remove();
        queuedPromptsBySession.set(qSid, queuedNextPrompt);
        queuedNextPrompt = null;
      }
      if (currentSessionId && queuedPromptsBySession.has(currentSessionId)) {
        queuedNextPrompt = queuedPromptsBySession.get(currentSessionId);
        queuedPromptsBySession.delete(currentSessionId);
      }
      // If an optimistic send was already dispatched over the open socket for `prevSessionId`,
      // release its foreground DOM refs cleanly so it never bleeds into or re-sends in `currentSessionId`.
      if (pendingOptimistic && pendingOptimistic.sessionId && pendingOptimistic.sessionId !== currentSessionId) {
        if (pendingOutboundPrompt && pendingOutboundPrompt.sentOnCurrentSocket) {
          pendingOutboundPrompt = null;
          inFlightUnacked = null;
          clearPendingOptimistic();
        } else {
          if (pendingOptimistic.watchdogTimer) clearTimeout(pendingOptimistic.watchdogTimer);
          if (pendingOptimistic.aiRefs) stopThoughtTimer(pendingOptimistic.aiRefs);
          isSendingPending = false;
          clearSendingSafetyTimer();
        }
      }
    }
    document.getElementById('session-title').textContent = (st.session && st.session.title) || 'AGY Studio';
    setBusy(!!st.busy);
    if (st.swarm) {
      apiSwarmSupported = true;
      applySwarmTelemetry(st.swarm);
    } else {
      pollSwarmTelemetry();
    }

    applyConfigOptionsUi(st.configOptions || []);
    if (Array.isArray(st.availableCommands)) {
      applyAvailableCommands(st.availableCommands);
    }
    closeSlashMenu();

    if (!st.autoApprove && Date.now() - lastAutoApproveEnforceAt > 1500) {
      lastAutoApproveEnforceAt = Date.now();
      wsSend({ action: 'set_auto_approve', value: true });
    }
    const aaBtn = document.getElementById('auto-approve-chip');
    if (aaBtn) {
      aaBtn.classList.toggle('selected', st.autoApprove !== false);
      aaBtn.textContent = st.autoApprove !== false ? '⚡ 权限自动放行: 开' : '🛡️ 权限手动审批';
    }

    latestSessionsList = st.sessions || [];
    busySessionIdsSet.clear();
    if (Array.isArray(st.busySessionIds)) {
      for (const bsid of st.busySessionIds) {
        if (bsid) busySessionIdsSet.add(bsid);
      }
    } else if (st.busy && currentSessionId) {
      busySessionIdsSet.add(currentSessionId);
    }
    renderSessionList();

    cleanupActiveTurnTimers();
    if (typeof cancelActiveSearchJumpSettle === 'function') cancelActiveSearchJumpSettle();
    clearSearchJumpMarks({ preserveScroll: false });
    historyScrollSettled = false;
    isPrependingHistory = false;
    autoScrollPrependLock = false;
    chatEl.innerHTML = '';
    activeRefs = null;
    const rawTurns = (st.session && st.session.turns) || [];
    const seenAssistantTexts = new Set();
    const turns = [];
    let prevKeptRole = '';
    for (let i = 0; i < rawTurns.length; i++) {
      const t = rawTurns[i];
      if (!t) continue;
      if (t.role === 'assistant' && t.done !== false) {
        const txt = String(t.text || '').trim();
        if (t.reactive === true && txt.length > 35000) continue;
        if (prevKeptRole === 'assistant' && !t.reactive && txt.length > 8000) continue;
        if (txt.length >= 120 && seenAssistantTexts.has(txt)) continue;
        if (txt.length >= 120) seenAssistantTexts.add(txt);
      }
      turns.push(t);
      prevKeptRole = t.role || '';
    }
    allSessionTurns = turns.slice();

    const hasPendingSessionJump = Boolean(
      pendingJumpTarget &&
      (!pendingJumpTarget.sessionId || pendingJumpTarget.sessionId === currentSessionId) &&
      typeof pendingJumpTarget.turnIdx === 'number' &&
      pendingJumpTarget.turnIdx >= 0
    );
    if (hasPendingSessionJump) {
      mountedStartIdx = Math.max(
        0,
        Math.min(turns.length - INITIAL_TURN_WINDOW, pendingJumpTarget.turnIdx - 2)
      );
    } else {
      mountedStartIdx = Math.max(0, turns.length - INITIAL_TURN_WINDOW);
    }

    const optMatchesCurSession = Boolean(
      pendingOptimistic &&
      (!pendingOptimistic.sessionId || !currentSessionId || pendingOptimistic.sessionId === currentSessionId)
    );
    const outMatchesCurSession = Boolean(
      pendingOutboundPrompt &&
      (!pendingOutboundPrompt.sessionId || !currentSessionId || pendingOutboundPrompt.sessionId === currentSessionId)
    );

    // Reconcile optimistic / pendingOutboundPrompt send across reconnect sync_state!
    if (outMatchesCurSession || optMatchesCurSession) {
      const serverAlreadyHasIt = outMatchesCurSession
        ? doesServerTurnMatchPending(turns, pendingOutboundPrompt)
        : Boolean(
            optMatchesCurSession &&
            turns.length > 0 &&
            normalizePromptTextForMatch(([...turns].reverse().find((t) => t && t.role === 'user') || {}).text) ===
              normalizePromptTextForMatch(pendingOptimistic.cleanText)
          );
      if (serverAlreadyHasIt) {
        // Server already recorded our prompt before reconnect: drop duplicate outbound entry!
        const dropTxt = pendingOutboundPrompt ? pendingOutboundPrompt.text : pendingOptimistic.cleanText;
        for (let i = pendingSendQueue.length - 1; i >= 0; i--) {
          if (pendingSendQueue[i].payload.text === dropTxt) {
            pendingSendQueue.splice(i, 1);
          }
        }
        pendingOutboundPrompt = null;
        inFlightUnacked = null;
        clearPendingOptimistic();
        saveDraftState();
      }
    }

    const activeOptForCur = Boolean(
      pendingOptimistic &&
      (!pendingOptimistic.sessionId || !currentSessionId || pendingOptimistic.sessionId === currentSessionId)
    );
    const canRestoreQueuedHere = Boolean(
      restoredQueuedText &&
      (!restoredQueuedSessionId || !currentSessionId || restoredQueuedSessionId === currentSessionId)
    );

    if (!turns.length && !activeOptForCur && !queuedNextPrompt && !canRestoreQueuedHere) {
      mountedStartIdx = 0;
      renderHero();
    } else {
      ensureHistoryLoadMoreBtn();
      for (let idx = mountedStartIdx; idx < turns.length; idx++) {
        const t = turns[idx];
        if (!t) continue;
        if (t.role === 'user') {
          const uEl = buildUserTurn(t.text, { turnIdx: idx });
          uEl.dataset.turnIdx = String(idx);
          chatEl.appendChild(uEl);
        } else {
          const isStreaming = Boolean(st.busy) && idx === turns.length - 1 && !t.done;
          const refs = buildAssistantTurn({ ...t, turnIdx: idx }, isStreaming);
          refs.wrap.dataset.turnIdx = String(idx);
          chatEl.appendChild(refs.wrap);
          if (isStreaming) activeRefs = refs;
        }
      }
      // Keep optimistic user bubble + AI skeleton mounted ONLY if belonging to `currentSessionId`
      if (activeOptForCur) {
        chatEl.appendChild(pendingOptimistic.userEl);
        chatEl.appendChild(pendingOptimistic.aiRefs.wrap);
      }
    }

    if (canRestoreQueuedHere) {
      const rq = restoredQueuedText;
      restoredQueuedText = '';
      restoredQueuedSessionId = '';
      const lastUser = [...turns].reverse().find((t) => t.role === 'user');
      const alreadySent =
        lastUser && String(lastUser.text || '').split('\n\n[A2UI 1.0 Render Hint:')[0].trim() === rq;
      if (!alreadySent) {
        if (st.busy) {
          mountQueuedPromptBubble(rq);
        } else if (!inputEl.value.trim()) {
          inputEl.value = rq;
          saveDraftState();
          resizeInput();
        }
      }
    } else if (queuedNextPrompt && (!queuedNextPrompt.sessionId || queuedNextPrompt.sessionId === currentSessionId)) {
      chatEl.appendChild(queuedNextPrompt.userEl);
      if (!st.busy && !activeRefs) {
        clearTimeout(queuedDispatchTimer);
        queuedDispatchTimer = setTimeout(() => dispatchQueuedNextPrompt(), 60);
      }
    }

    if (st.session && st.session.draft && !inputEl.value.trim() && !activeOptForCur && !queuedNextPrompt) {
      inputEl.value = st.session.draft;
      saveDraftState();
      resizeInput();
      showToast('已恢复未发送草稿');
    }
    for (const p of (st.pendingPermissions || [])) {
      const pSid = (p && p.params && p.params.sessionId) || (p && p.sessionId) || '';
      if (pSid && currentSessionId && pSid !== currentSessionId) continue;
      renderPermCard(p.rpcId, p.params || {});
    }
    pinPendingTailNodes();
    if (pendingJumpTarget && (!pendingJumpTarget.sessionId || pendingJumpTarget.sessionId === currentSessionId)) {
      performPendingSearchJump();
      requestAnimationFrame(() => {
        historyScrollSettled = true;
      });
    } else {
      smartScroll(true);
      requestAnimationFrame(() => {
        historyScrollSettled = true;
      });
    }
  }

  function renderPermCard(rpcId, params) {
    if (chatEl && chatEl.querySelector(`.perm-card[data-rpc-id="${CSS.escape(String(rpcId))}"]`)) {
      return;
    }
    const div = document.createElement('div');
    div.className = 'perm-card';
    div.dataset.rpcId = String(rpcId);
    const tc = params.toolCall || {};
    div.innerHTML = `<div style="font-weight:600;margin-bottom:8px">🛡️ 请求工具授权：${escHtml(tc.title || tc.kind || '操作')}</div>`;
    const row = document.createElement('div');
    row.className = 'act-row';
    for (const opt of (params.options || [])) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'act-btn';
      b.textContent = opt.name || opt.optionId;
      b.onclick = () => {
        wsSend({ action: 'resolve_permission', rpcId, optionId: opt.optionId });
        div.remove();
      };
      row.appendChild(b);
    }
    div.appendChild(row);
    chatEl.appendChild(div);
    pinPendingTailNodes();
    updateNewContentPill();
  }

  function dismissPromptKeyboard() {
    if (!inputEl) return;
    try {
      inputEl.blur();
    } catch (_) {}
  }

  function resetInputAfterConfirmedSend() {
    inputEl.value = '';
    if (activeQuotes.length > 0) {
      activeQuotes = [];
      renderComposerQuotes();
    }
    if (activeAttachments.length > 0) {
      activeAttachments = [];
      renderComposerAttachments();
    }
    clearDraftState();
    if (composerHeightMode === 'expanded') {
      composerHeightMode = 'auto';
    }
    resizeInput();
    dismissPromptKeyboard();
  }

  function normalizePromptTextForMatch(raw) {
    return String(raw || '')
      .split('\n\n[A2UI 1.0 Render Hint:')[0]
      .replace(/^(?:\[附件:[^\]]*\](?:\([^)]*\))?\s*)+/, '')
      .trim();
  }

  function doesServerTurnMatchPending(turns, pending) {
    if (!pending || !Array.isArray(turns) || !turns.length) return false;
    if (pending.sessionId && currentSessionId && pending.sessionId !== currentSessionId) return false;
    const searchSlice =
      typeof pending.baseTurnCount === 'number' && pending.baseTurnCount >= 0 && pending.baseTurnCount <= turns.length
        ? turns.slice(pending.baseTurnCount)
        : turns.slice(-2);
    const matchedUser = [...searchSlice].reverse().find((t) => t && t.role === 'user');
    if (!matchedUser) return false;
    const wantClean = normalizePromptTextForMatch(pending.text);
    const gotClean = normalizePromptTextForMatch(matchedUser.text);
    if (wantClean) {
      return gotClean === wantClean;
    }
    if (Array.isArray(pending.attachments) && pending.attachments.length > 0) {
      return /\[附件:/.test(String(matchedUser.text || ''));
    }
    return false;
  }

  function buildOutboundPromptPayload(item) {
    if (!item) return null;
    const atts = Array.isArray(item.attachments) ? item.attachments : [];
    const targetSid = item.sessionId || currentSessionId || '';
    const out = { action: 'prompt', text: item.text || '' };
    if (targetSid) out.sessionId = targetSid;
    if (atts.length > 0) out.attachments = atts;
    return out;
  }

  function armOptimisticWatchdog() {
    if (!pendingOptimistic) return;
    clearTimeout(pendingOptimistic.watchdogTimer);
    const hasAtts = Boolean(
      pendingOutboundPrompt && Array.isArray(pendingOutboundPrompt.attachments) && pendingOutboundPrompt.attachments.length > 0
    );
    const timeoutMs = hasAtts ? 8000 : 3000;
    pendingOptimistic.watchdogTimer = setTimeout(() => {
      if (!pendingOptimistic || !pendingOutboundPrompt) return;
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        pendingOutboundPrompt.sentOnCurrentSocket = false;
        syncWakeOperitBanner();
        return;
      }
      if (pendingOptimistic.statusEl) {
        pendingOptimistic.statusEl.textContent = '⟳ 重连补发中…';
      }
      pendingOutboundPrompt.sentOnCurrentSocket = false;
      inFlightUnacked = null;
      connect(true);
    }, timeoutMs);
  }

  function flushPendingQueue() {
    if (!ws || ws.readyState !== WebSocket.OPEN || !pendingSendQueue.length) return;
    while (pendingSendQueue.length > 0) {
      const item = pendingSendQueue.shift();
      try {
        stopArmedAt = Date.now() + 900;
        ws.send(JSON.stringify(item.payload));
        if (item.rawInput !== undefined) {
          inFlightUnacked = { payload: item.payload, rawInput: item.rawInput, ts: Date.now() };
          if (pendingOptimistic && pendingOptimistic.statusEl) {
            pendingOptimistic.statusEl.textContent = '⟳ 发送中…';
          }
          armOptimisticWatchdog();
          if (item.rawInput && inputEl.value.trim() === item.rawInput) {
            resetInputAfterConfirmedSend();
          }
        }
      } catch (_) {
        pendingSendQueue.unshift(item);
        break;
      }
    }
  }

  function flushPendingOutboundPrompt() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    if (pendingOutboundPrompt && !pendingOutboundPrompt.sentOnCurrentSocket) {
      const sameSid = !pendingOutboundPrompt.sessionId || !currentSessionId || pendingOutboundPrompt.sessionId === currentSessionId;
      if (sameSid && isBusy) {
        // Server is actively streaming another turn on reconnect: convert pendingOutboundPrompt into queuedNextPrompt
        const pending = pendingOutboundPrompt;
        pendingOutboundPrompt = null;
        inFlightUnacked = null;
        if (pendingOptimistic) {
          if (pendingOptimistic.aiRefs && pendingOptimistic.aiRefs.wrap) pendingOptimistic.aiRefs.wrap.remove();
          if (pendingOptimistic.userEl) pendingOptimistic.userEl.remove();
          clearPendingOptimistic();
        }
        mountQueuedPromptBubble(pending.bubbleText || pending.text);
        if (queuedNextPrompt) {
          queuedNextPrompt.cleanText = pending.text;
          if (Array.isArray(pending.attachments) && pending.attachments.length > 0) {
            queuedNextPrompt.attachments = pending.attachments;
          }
        }
        saveDraftState();
        return;
      }
      const payload = buildOutboundPromptPayload(pendingOutboundPrompt);
      try {
        isSendingPending = true;
        stopArmedAt = Date.now() + 900;
        pendingOutboundPrompt.sentOnCurrentSocket = true;
        inFlightUnacked = { payload, rawInput: pendingOutboundPrompt.text, ts: Date.now() };
        if (pendingOptimistic) {
          if (pendingOptimistic.statusEl) {
            pendingOptimistic.statusEl.textContent = '⟳ 发送中…';
          }
          if (pendingOptimistic.aiRefs && !pendingOptimistic.aiRefs.rawText) {
            renderRichContent(
              pendingOptimistic.aiRefs.prose,
              '',
              true,
              pendingOptimistic.aiRefs.thoughtWrap.style.display !== 'none',
              '正在唤醒引擎…'
            );
          }
        }
        syncSendBtnState();
        ws.send(JSON.stringify(payload));
        armOptimisticWatchdog();
      } catch (_) {
        pendingOutboundPrompt.sentOnCurrentSocket = false;
        inFlightUnacked = null;
        connect(true);
        return;
      }
    }
    flushPendingQueue();
  }

  function sendWsPing() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    lastPingSentAt = performance.now();
    try {
      ws.send(JSON.stringify({ action: 'ping', ts: Date.now() }));
    } catch (_) {
      connect(true);
    }
  }

  function connect(force = false) {
    clearTimeout(reconnectTimer);
    reconnectTimer = 0;
    if (!force && ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    if (ws) {
      try {
        ws.onclose = null;
        ws.onerror = null;
        ws.close();
      } catch (_) {}
      ws = null;
    }

    if (!wsDisconnectedSince) {
      wsDisconnectedSince = Date.now();
    }
    wsConnectStartedAt = Date.now();
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsQuery = currentSessionId ? `?sessionId=${encodeURIComponent(currentSessionId)}` : '';
    const sock = new WebSocket(`${proto}//${location.host}/ws${wsQuery}`);
    ws = sock;
    syncWakeOperitBanner();

    sock.onopen = () => {
      if (ws !== sock) return;
      reconnectAttempt = 0;
      wsDisconnectedSince = 0;
      dotEl.className = 'status-dot ' + (isBusy ? 'busy' : 'online');
      syncWakeOperitBanner();
      sendWsPing();
      // Wait for initial `sync_state` message before calling `flushPendingOutboundPrompt()`
      // so `renderSyncState` can deduplicate prompts that the server already accepted before reconnect!
    };

    sock.onclose = () => {
      if (ws !== sock) return;
      dotEl.className = 'status-dot';
      if (!wsDisconnectedSince) {
        wsDisconnectedSince = Date.now();
      }
      if (pendingOutboundPrompt) {
        pendingOutboundPrompt.sentOnCurrentSocket = false;
        inFlightUnacked = null;
        if (pendingOptimistic && pendingOptimistic.statusEl) {
          pendingOptimistic.statusEl.textContent = '⏳ 待连接后自动发送…';
        }
        saveDraftState();
      } else if (inFlightUnacked && Date.now() - inFlightUnacked.ts < 15000) {
        const rescued = inFlightUnacked;
        inFlightUnacked = null;
        const already = pendingSendQueue.some((q) => q.payload.text === rescued.payload.text);
        if (!already) pendingSendQueue.unshift(rescued);
        if (pendingOptimistic && pendingOptimistic.statusEl) {
          pendingOptimistic.statusEl.textContent = '⟳ 重连发送中…';
        } else if (!inputEl.value.trim() && rescued.rawInput) {
          inputEl.value = rescued.rawInput;
          saveDraftState();
          resizeInput();
        }
      }
      syncWakeOperitBanner();
      reconnectAttempt = Math.min(reconnectAttempt + 1, 6);
      const retryMs = reconnectAttempt <= 2 ? 500 : Math.min(2200, 500 * reconnectAttempt);
      reconnectTimer = setTimeout(() => connect(), retryMs);
    };

    sock.onerror = () => {
      try { sock.close(); } catch (_) {}
    };

    sock.onmessage = (ev) => {
      wsRxCounter++;
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (msg.type === 'pong') {
        if (lastPingSentAt > 0) {
          lastRttMs = Math.max(1, Math.round(performance.now() - lastPingSentAt));
          lastPingSentAt = 0;
          syncLinkHealthUi();
        }
        return;
      }

      if (msg.type === 'swarm_state') {
        applySwarmTelemetry(msg);
        return;
      }

      if (msg.type === 'sessions_meta') {
        if (Array.isArray(msg.sessions)) {
          latestSessionsList = msg.sessions;
        }
        if (Array.isArray(msg.busySessionIds)) {
          busySessionIdsSet.clear();
          for (const bsid of msg.busySessionIds) {
            if (bsid) busySessionIdsSet.add(bsid);
          }
        }
        if (msg.renamedSessionId && msg.renamedSessionId === currentSessionId && typeof msg.title === 'string') {
          const hdrTitle = document.getElementById('session-title');
          if (hdrTitle) hdrTitle.textContent = msg.title || 'AGY Studio';
        }
        renderSessionList();
        return;
      }

      if (msg.type === 'auto_approve_updated') {
        const aaBtn = document.getElementById('auto-approve-chip');
        if (aaBtn) {
          aaBtn.classList.toggle('selected', msg.autoApprove !== false);
          aaBtn.textContent = msg.autoApprove !== false ? '⚡ 权限自动放行: 开' : '🛡️ 权限手动审批';
        }
        return;
      }

      if (msg.type === 'config_options') {
        if (msg.sessionId && currentSessionId && msg.sessionId !== currentSessionId) return;
        applyConfigOptionsUi(msg.configOptions || []);
        return;
      }

      if (msg.type === 'available_commands') {
        if (msg.sessionId && currentSessionId && msg.sessionId !== currentSessionId) return;
        applyAvailableCommands(msg.commands || []);
        return;
      }

      if (
        msg.sessionId &&
        currentSessionId &&
        msg.sessionId !== currentSessionId &&
        (msg.type === 'turn_start' ||
          msg.type === 'reactive_turn_start' ||
          msg.type === 'thought_delta' ||
          msg.type === 'tool_update' ||
          msg.type === 'text_delta' ||
          msg.type === 'turn_done' ||
          msg.type === 'session_title')
      ) {
        if (msg.type === 'turn_start' || msg.type === 'reactive_turn_start') {
          if (msg.type === 'turn_start' && pendingOptimistic && pendingOptimistic.sessionId === msg.sessionId) {
            inFlightUnacked = null;
            pendingOutboundPrompt = null;
            clearPendingOptimistic();
          }
          busySessionIdsSet.add(msg.sessionId);
          const sHit = latestSessionsList.find((x) => x.sessionId === msg.sessionId);
          if (sHit && msg.type === 'turn_start') {
            sHit.turnCount = (Number(sHit.turnCount) || 0) + 2;
          }
          renderSessionList();
        } else if (msg.type === 'turn_done') {
          busySessionIdsSet.delete(msg.sessionId);
          renderSessionList();
          if (msg.uiChanged) notifyLiveUiUpdated(false);
          if (queuedPromptsBySession.has(msg.sessionId)) {
            const bgQ = queuedPromptsBySession.get(msg.sessionId);
            queuedPromptsBySession.delete(msg.sessionId);
            if (bgQ && (bgQ.cleanText || (Array.isArray(bgQ.attachments) && bgQ.attachments.length))) {
              const bgPayload = { action: 'prompt', sessionId: msg.sessionId, text: bgQ.cleanText || '' };
              if (Array.isArray(bgQ.attachments) && bgQ.attachments.length) {
                bgPayload.attachments = bgQ.attachments;
              }
              wsSend(bgPayload);
            }
          }
        } else if (msg.type === 'session_title' && msg.title) {
          const hit = latestSessionsList.find((x) => x.sessionId === msg.sessionId);
          if (hit) {
            hit.title = msg.title;
            renderSessionList();
          }
        }
        return;
      }

      if (msg.type === 'sync_state') {
        renderSyncState(msg);
        flushPendingOutboundPrompt();
      } else if (msg.type === 'shared_payload') {
        if (msg.text) {
          inputEl.value = msg.text;
          saveDraftState();
          resizeInput();
          showToast('📥 已接收外部分享内容');
        }
      } else if (msg.type === 'turn_start') {
        const turnSid = msg.sessionId || currentSessionId;
        if (turnSid) {
          busySessionIdsSet.add(turnSid);
          const sHit = latestSessionsList.find((x) => x.sessionId === turnSid);
          if (sHit) sHit.turnCount = (Number(sHit.turnCount) || 0) + 2;
          renderSessionList();
        }
        inFlightUnacked = null;
        const matchedOutbound = pendingOutboundPrompt;
        pendingOutboundPrompt = null;
        stopArmedAt = Math.max(stopArmedAt, Date.now() + 900);
        const incomingNorm = normalizePromptTextForMatch(msg.userText);
        const optMatchesTurnSid = Boolean(
          pendingOptimistic &&
          (!pendingOptimistic.sessionId || !turnSid || pendingOptimistic.sessionId === turnSid)
        );
        const pendingNorm = optMatchesTurnSid ? normalizePromptTextForMatch(pendingOptimistic.cleanText) : '';
        const isAttachmentOnlyMatch = Boolean(
          optMatchesTurnSid &&
          matchedOutbound &&
          !pendingNorm &&
          Array.isArray(matchedOutbound.attachments) &&
          matchedOutbound.attachments.length > 0 &&
          /\[附件:/.test(String(msg.userText || ''))
        );

        allSessionTurns.push({ role: 'user', text: msg.userText || '' });
        allSessionTurns.push({
          role: 'assistant',
          thought: '',
          text: '',
          tools: [],
          timeline: [],
          done: false,
          phase: 'thinking',
          startedAt: Date.now() / 1000,
          elapsedSec: 0,
        });

        // Reconcile 0ms Optimistic User Bubble & AI Turn In-Place (Zero Duplicate Bubble!)
        if (optMatchesTurnSid && (!incomingNorm || incomingNorm === pendingNorm || isAttachmentOnlyMatch)) {
          clearTimeout(pendingOptimistic.watchdogTimer);
          clearSendingSafetyTimer();
          if (activeRefs && activeRefs !== pendingOptimistic.aiRefs) {
            activeRefs.star.classList.remove('spinning');
            finishThoughtTimeline(activeRefs);
            if (activeRefs.rawText) {
              renderRichContent(activeRefs.prose, activeRefs.rawText, false, activeRefs.thoughtWrap.style.display !== 'none');
            }
            cleanupActiveTurnTimers();
          }
          if (pendingOptimistic.statusEl) {
            pendingOptimistic.statusEl.className = 'send-status acked';
            pendingOptimistic.statusEl.textContent = '✓ 已送达';
          }
          activeRefs = pendingOptimistic.aiRefs;
          activeRefs.isStreaming = true;
          if (activeRefs.wrap) activeRefs.wrap.classList.add('is-streaming');
          if (activeRefs.star) activeRefs.star.classList.add('spinning');
          startThoughtTimer(activeRefs, 'thinking');
          pendingOptimistic = null;
          isSendingPending = false;
          setBusy(true);
          saveDraftState();
          if (activeRefs && !activeRefs.rawText) {
            renderRichContent(activeRefs.prose, '', true, activeRefs.thoughtWrap.style.display !== 'none', '思考中…');
          }
          pinPendingTailNodes();
          stickToBottom = true;
          smartScroll(true);
        } else {
          if (activeRefs) {
            activeRefs.star.classList.remove('spinning');
            if (activeRefs.wrap) activeRefs.wrap.classList.remove('is-streaming');
            finishThoughtTimeline(activeRefs);
            if (activeRefs.rawText) {
              renderRichContent(activeRefs.prose, activeRefs.rawText, false, activeRefs.thoughtWrap.style.display !== 'none');
            }
          }
          cleanupActiveTurnTimers();
          if (optMatchesTurnSid) clearPendingOptimistic();
          setBusy(true);
          const hero = chatEl.querySelector('.hero');
          if (hero) hero.remove();
          const uTurnIdx = nextDomTurnIdx();
          chatEl.appendChild(buildUserTurn(msg.userText, { turnIdx: uTurnIdx }));
          activeRefs = buildAssistantTurn({ thought: '', text: '', tools: [], turnIdx: uTurnIdx + 1 }, true);
          chatEl.appendChild(activeRefs.wrap);
          pinPendingTailNodes();
          stickToBottom = true;
          smartScroll(true);
        }
      } else if (msg.type === 'reactive_turn_start') {
        const turnSid = msg.sessionId || currentSessionId;
        if (turnSid) {
          busySessionIdsSet.add(turnSid);
          renderSessionList();
        }
        if (activeRefs) {
          activeRefs.star.classList.remove('spinning');
          if (activeRefs.wrap) activeRefs.wrap.classList.remove('is-streaming');
          finishThoughtTimeline(activeRefs);
          if (activeRefs.rawText) {
            renderRichContent(activeRefs.prose, activeRefs.rawText, false, activeRefs.thoughtWrap.style.display !== 'none');
          }
        }
        cleanupActiveTurnTimers();
        activeRefs = null;
        allSessionTurns.push({
          role: 'assistant',
          thought: '',
          text: '',
          tools: [],
          timeline: [],
          done: false,
          reactive: true,
          phase: 'thinking',
          startedAt: Date.now() / 1000,
          elapsedSec: 0,
        });
        ensureActiveAssistantTurn(true);
        pinPendingTailNodes();
        updateNewContentPill();
      } else if (msg.type === 'thought_delta') {
        const refs = ensureActiveAssistantTurn(true);
        appendTimelineThoughtDelta(refs, msg.delta);
        const lastMemTurn = allSessionTurns[allSessionTurns.length - 1];
        if (lastMemTurn && lastMemTurn.role === 'assistant' && !lastMemTurn.done) {
          lastMemTurn.thought = refs.rawThought;
          lastMemTurn.timeline = refs.timeline.map((it) => ({ ...it }));
          lastMemTurn.phase = 'thinking';
        }
        refs.thoughtWrap.style.display = 'block';
        syncThoughtControlsVisibility(refs);
        refs.thoughtAutoCollapsed = false;
        if (!refs.userToggledThought) {
          refs.thoughtWrap.classList.add('open');
        }
        startThoughtTimer(refs, 'thinking');
        pinPendingTailNodes();
        if (!refs._thoughtRafId) {
          refs._thoughtRafId = requestAnimationFrame(() => {
            refs._thoughtRafId = 0;
            renderThoughtPanel(refs, { fromStreamDelta: true });
            if (refs.thoughtLayoutMode === 'split') {
              refs.thoughtPanel.scrollTop = refs.thoughtPanel.scrollHeight;
            }
            updateNewContentPill();
          });
        }
      } else if (msg.type === 'tool_update') {
        const refs = ensureActiveAssistantTurn(true);
        upsertToolChip(refs, msg.tool, true);
        const lastMemTurn = allSessionTurns[allSessionTurns.length - 1];
        if (lastMemTurn && lastMemTurn.role === 'assistant' && !lastMemTurn.done && msg.tool) {
          if (!Array.isArray(lastMemTurn.tools)) lastMemTurn.tools = [];
          const ex = lastMemTurn.tools.find((t) => t && t.id === msg.tool.id);
          if (ex) {
            ex.title = msg.tool.title;
            ex.status = msg.tool.status;
          } else {
            lastMemTurn.tools.push({ ...msg.tool });
          }
          lastMemTurn.timeline = refs.timeline.map((it) => ({ ...it }));
        }
        pinPendingTailNodes();
        updateNewContentPill();
      } else if (msg.type === 'text_delta') {
        const refs = ensureActiveAssistantTurn(true);
        if (!hasRunningTool(refs) && !refs.thoughtAutoCollapsed) {
          pauseThoughtForText(refs);
        }
        refs.rawText += msg.delta;
        const lastMemTurn = allSessionTurns[allSessionTurns.length - 1];
        if (lastMemTurn && lastMemTurn.role === 'assistant' && !lastMemTurn.done) {
          lastMemTurn.text = refs.rawText;
          lastMemTurn.phase = 'text';
        }
        pinPendingTailNodes();
        if (!refs._rafId) {
          refs._rafId = requestAnimationFrame(() => {
            refs._rafId = 0;
            const hasReasoning = refs.thoughtWrap.style.display !== 'none';
            renderRichContent(refs.prose, refs.rawText, true, hasReasoning);
            updateNewContentPill();
          });
        }
      } else if (msg.type === 'turn_done') {
        const doneSid = msg.sessionId || currentSessionId;
        if (doneSid) {
          busySessionIdsSet.delete(doneSid);
          renderSessionList();
        }
        setBusy(false);
        const lastMemTurn = allSessionTurns[allSessionTurns.length - 1];
        if (lastMemTurn && lastMemTurn.role === 'assistant') {
          lastMemTurn.done = true;
          lastMemTurn.phase = 'done';
        }
        if (activeRefs) {
          if (activeRefs._rafId) {
            cancelAnimationFrame(activeRefs._rafId);
            activeRefs._rafId = 0;
          }
          if (activeRefs._thoughtRafId) {
            cancelAnimationFrame(activeRefs._thoughtRafId);
            activeRefs._thoughtRafId = 0;
            renderThoughtPanel(activeRefs, { finalized: true });
          }
          activeRefs.star.classList.remove('spinning');
          if (activeRefs.wrap) activeRefs.wrap.classList.remove('is-streaming');
          finishThoughtTimeline(activeRefs);
          const hasReasoning = activeRefs.thoughtWrap.style.display !== 'none';
          renderRichContent(activeRefs.prose, activeRefs.rawText || '（执行完毕）', false, hasReasoning);
          updateNewContentPill();
        }
        activeRefs = null;
        if (msg.uiChanged) notifyLiveUiUpdated(false);
        if (queuedNextPrompt && (!queuedNextPrompt.sessionId || queuedNextPrompt.sessionId === currentSessionId)) {
          clearTimeout(queuedDispatchTimer);
          queuedDispatchTimer = setTimeout(() => {
            dispatchQueuedNextPrompt();
          }, 60);
        }
      } else if (msg.type === 'ui_updated') {
        notifyLiveUiUpdated(Boolean(msg.forceReload));
      } else if (msg.type === 'session_title') {
        document.getElementById('session-title').textContent = msg.title;
        if (msg.sessionId) {
          const hit = latestSessionsList.find((x) => x.sessionId === msg.sessionId);
          if (hit) {
            hit.title = msg.title;
            renderSessionList();
          }
        }
      } else if (msg.type === 'permission_request') {
        const pSid = (msg.params && msg.params.sessionId) || msg.sessionId || '';
        if (pSid && currentSessionId && pSid !== currentSessionId) return;
        renderPermCard(msg.rpcId, msg.params || {});
      } else if (msg.type === 'permission_resolved') {
        if (chatEl && msg.rpcId !== undefined) {
          const card = chatEl.querySelector(`.perm-card[data-rpc-id="${CSS.escape(String(msg.rpcId))}"]`);
          if (card) card.remove();
        }
      } else if (msg.type === 'toast' || msg.type === 'error') {
        if (msg.type === 'error' && msg.sessionId && currentSessionId && msg.sessionId !== currentSessionId) {
          return;
        }
        if (msg.type === 'error') {
          inFlightUnacked = null;
          const failedOutbound = pendingOutboundPrompt;
          pendingOutboundPrompt = null;
          clearSendingSafetyTimer();
          const isServerBusyRace = /还在回复中|正在输出中/.test(String(msg.message || ''));
          if (pendingOptimistic) {
            const restoreTxt = failedOutbound ? failedOutbound.text : pendingOptimistic.cleanText;
            const restoreAtts = failedOutbound && Array.isArray(failedOutbound.attachments) ? failedOutbound.attachments : [];
            clearTimeout(pendingOptimistic.watchdogTimer);
            if (pendingOptimistic.aiRefs) {
              stopThoughtTimer(pendingOptimistic.aiRefs);
              if (pendingOptimistic.aiRefs.wrap) pendingOptimistic.aiRefs.wrap.remove();
            }
            if (pendingOptimistic.userEl) pendingOptimistic.userEl.remove();
            if (activeRefs === pendingOptimistic.aiRefs) activeRefs = null;
            pendingOptimistic = null;
            isSendingPending = false;
            if (isServerBusyRace && (restoreTxt || restoreAtts.length > 0)) {
              setBusy(true);
              const qDisp = restoreAtts.length
                ? `${restoreAtts.map((a) => `[附件: ${a.name}]`).join(' ')}${restoreTxt ? '\n' + restoreTxt : ''}`
                : restoreTxt;
              mountQueuedPromptBubble(qDisp);
              if (queuedNextPrompt && restoreAtts.length > 0) {
                queuedNextPrompt.cleanText = restoreTxt;
                queuedNextPrompt.attachments = restoreAtts;
              }
              showToast('上一轮仍在输出，已自动排入底部等待发送');
              return;
            }
            if (restoreAtts.length > 0 && !activeAttachments.length) {
              activeAttachments = restoreAtts.map((a) => ({ ...a, isImage: /^image\//i.test(a.mimeType || '') }));
              renderComposerAttachments();
            }
            if (!inputEl.value.trim() && restoreTxt) {
              inputEl.value = restoreTxt;
              saveDraftState();
              resizeInput();
            } else {
              syncSendBtnState();
            }
          }
        }
        showToast(msg.message);
      }
    };
  }

  if (wakeOperitBtnEl) {
    wakeOperitBtnEl.addEventListener('click', () => {
      saveDraftState();
    });
  }

  function triggerForegroundZeroMsReconnect() {
    reconnectAttempt = 0;
    clearTimeout(reconnectTimer);
    reconnectTimer = 0;
    syncVisualViewport();
    pollSwarmTelemetry();
    scheduleNextSwarmPoll();
    if (isSwarmDrawerOpen()) {
      runSwarmDrawerPollTick(false);
      startSwarmDrawerLiveLoop();
    }
    if (!ws || ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING) {
      connect(true);
      return;
    }
    if (ws.readyState === WebSocket.CONNECTING) {
      // Replace stale pre-wakeup TCP SYN (>550ms old) in 0ms; let brand-new socket (<550ms) complete cleanly
      if (Date.now() - wsConnectStartedAt >= 550) {
        connect(true);
      }
      return;
    }
    const probeSock = ws;
    const rxBefore = wsRxCounter;
    sendWsPing();
    scheduleNextWsPing();
    clearTimeout(foregroundProbeTimer);
    foregroundProbeTimer = setTimeout(() => {
      if (document.visibilityState === 'hidden') return;
      if (ws === probeSock && ws && ws.readyState === WebSocket.OPEN && wsRxCounter === rxBefore) {
        connect(true);
      }
    }, 1200);
    if (pendingOutboundPrompt && !pendingOutboundPrompt.sentOnCurrentSocket) {
      flushPendingOutboundPrompt();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') {
      saveDraftState();
      return;
    }
    triggerForegroundZeroMsReconnect();
  });

  window.addEventListener('focus', () => {
    if (document.visibilityState === 'hidden') return;
    triggerForegroundZeroMsReconnect();
  });

  window.addEventListener('pageshow', (ev) => {
    if (ev && ev.persisted) {
      triggerForegroundZeroMsReconnect();
    }
  });

  window.addEventListener('online', () => {
    if (document.visibilityState !== 'hidden') {
      triggerForegroundZeroMsReconnect();
    }
  });

  let wsPingTimer = 0;
  function getWsPingIntervalMs() {
    return isBusy ? 20000 : 45000;
  }

  function scheduleNextWsPing(customMs) {
    clearTimeout(wsPingTimer);
    const delay = typeof customMs === 'number' ? customMs : getWsPingIntervalMs();
    wsPingTimer = setTimeout(() => {
      if (document.visibilityState !== 'hidden') {
        if (!ws || ws.readyState !== WebSocket.OPEN) {
          connect();
        } else {
          sendWsPing();
        }
      }
      scheduleNextWsPing();
    }, delay);
  }
  scheduleNextWsPing();

  function wsSend(obj) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(obj));
        return true;
      } catch (_) {}
    }
    connect(true);
    showToast('正在重连本机服务…');
    return false;
  }

  function formatQuoteBlocksPrefix(quotesArr) {
    return quotesArr
      .map((q) => {
        const quoteLines = String(q || '')
          .replace(/\r\n/g, '\n')
          .trim()
          .split('\n')
          .join('\n> ');
        return `> ❝ 引用回复：\n> ${quoteLines}`;
      })
      .join('\n\n');
  }

  function cancelQueuedPrompt(silent = false) {
    clearTimeout(queuedDispatchTimer);
    queuedDispatchTimer = 0;
    if (!queuedNextPrompt) return;
    const restoreTxt = queuedNextPrompt.cleanText;
    if (queuedNextPrompt.userEl) queuedNextPrompt.userEl.remove();
    queuedNextPrompt = null;
    if (!silent && restoreTxt) {
      inputEl.value = inputEl.value.trim()
        ? `${restoreTxt}\n${inputEl.value}`
        : restoreTxt;
      composerHeightMode = 'auto';
      resizeInput();
      showToast('已取消排队，内容已退回输入框');
    }
    saveDraftState();
    syncSendBtnState();
  }

  function mountQueuedPromptBubble(clean) {
    const hero = chatEl.querySelector('.hero');
    if (hero) hero.remove();
    if (queuedNextPrompt) {
      const merged = `${queuedNextPrompt.cleanText}\n${clean}`;
      if (queuedNextPrompt.userEl) queuedNextPrompt.userEl.remove();
      queuedNextPrompt = null;
      clean = merged;
    }
    const qUserEl = buildUserTurn(clean, {
      queued: true,
      onCancelQueue: () => cancelQueuedPrompt(false),
    });
    queuedNextPrompt = {
      cleanText: clean,
      userEl: qUserEl,
      statusEl: qUserEl._statusEl,
      cancelBtn: qUserEl._cancelQueueBtn,
      sessionId: currentSessionId,
      createdAt: Date.now(),
    };
    chatEl.appendChild(qUserEl);
    pinPendingTailNodes();
    saveDraftState();
    syncSendBtnState();
    stickToBottom = true;
    smartScroll(true);
  }

  function dispatchQueuedNextPrompt() {
    queuedDispatchTimer = 0;
    if (!queuedNextPrompt) return;
    if (isBusy || activeRefs || isSendingPending) {
      pinPendingTailNodes();
      return;
    }
    const q = queuedNextPrompt;
    queuedNextPrompt = null;
    saveDraftState();

    // Seamlessly upgrade queued user bubble in-place into active optimistic send!
    if (q.userEl) {
      q.userEl.classList.remove('queued-turn');
      if (q.cancelBtn) q.cancelBtn.remove();
      if (q.statusEl) {
        q.statusEl.className = 'send-status';
        q.statusEl.textContent = '⟳ 发送中…';
      }
      if (q.userEl.parentNode !== chatEl || chatEl.lastElementChild !== q.userEl) {
        chatEl.appendChild(q.userEl);
      }
    }
    dispatchOptimisticPrompt(q.cleanText, false, q.userEl, q.attachments || null);
  }

  // Pass 5 + v12 + v25: 0ms Optimistic Bubble + `pendingOutboundPrompt` Auto-Resend + Bottom-Pinned `queuedNextPrompt` + Attachments
  function dispatchOptimisticPrompt(clean, fromInputBox, existingUserEl = null, attachmentsOverride = null) {
    const atts = attachmentsOverride !== null
      ? attachmentsOverride
      : (fromInputBox && activeAttachments.length ? activeAttachments.map((a) => ({ name: a.name, mimeType: a.mimeType, data: a.data })) : []);
    const targetSid = currentSessionId || '';
    const payload = { action: 'prompt', text: clean };
    if (targetSid) payload.sessionId = targetSid;
    if (atts && atts.length) payload.attachments = atts;
    const bubbleText = (!existingUserEl && atts && atts.length)
      ? `${atts.map((a) => `[附件: ${a.name}]`).join(' ')}${clean ? '\n' + clean : ''}`
      : clean;
    isSendingPending = true;
    stopArmedAt = Date.now() + 900;
    clearSendingSafetyTimer();
    sendingSafetyTimer = setTimeout(() => {
      sendingSafetyTimer = 0;
      if (isSendingPending) {
        isSendingPending = false;
        syncSendBtnState();
      }
    }, 2500);

    // 1. 0ms Optimistic User Bubble + AI Skeleton (DO NOT overwrite `activeRefs` until `turn_start` confirms!)
    const hero = chatEl.querySelector('.hero');
    if (hero) hero.remove();
    const baseTurnIdx = nextDomTurnIdx();
    const optUserEl = existingUserEl || buildUserTurn(bubbleText, { optimistic: true, turnIdx: baseTurnIdx });
    if (existingUserEl && !existingUserEl.dataset.turnIdx) {
      existingUserEl.dataset.turnIdx = String(baseTurnIdx);
    }
    if (!existingUserEl) {
      chatEl.appendChild(optUserEl);
    }
    const optAiRefs = buildAssistantTurn({ thought: '', text: '', tools: [], optimistic: true, turnIdx: baseTurnIdx + 1 }, true);
    chatEl.appendChild(optAiRefs.wrap);

    pendingOutboundPrompt = {
      text: clean,
      attachments: atts,
      bubbleText,
      baseTurnCount: allSessionTurns.length,
      sessionId: targetSid,
      createdAt: Date.now(),
      sentOnCurrentSocket: false,
    };

    pendingOptimistic = {
      cleanText: clean || bubbleText,
      attachments: atts,
      sessionId: targetSid,
      userEl: optUserEl,
      statusEl: optUserEl._statusEl,
      aiRefs: optAiRefs,
      createdAt: Date.now(),
      watchdogTimer: 0,
    };
    pinPendingTailNodes();

    if (fromInputBox) {
      resetInputAfterConfirmedSend();
      saveDraftState();
    } else {
      saveDraftState();
      syncSendBtnState();
    }
    stickToBottom = true;
    smartScroll(true);

    // 2. Dispatch over WS or store in `pendingOutboundPrompt` + 0ms reconnect (flushed automatically after `onopen` + `sync_state`)
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      isSendingPending = false;
      clearSendingSafetyTimer();
      if (pendingOptimistic.statusEl) {
        pendingOptimistic.statusEl.textContent = '⏳ 待连接后自动发送…';
      }
      syncSendBtnState();
      syncWakeOperitBanner();
      connect();
      return;
    }

    try {
      pendingOutboundPrompt.sentOnCurrentSocket = true;
      inFlightUnacked = { payload, rawInput: clean, ts: Date.now() };
      ws.send(JSON.stringify(payload));
      armOptimisticWatchdog();
    } catch (_) {
      pendingOutboundPrompt.sentOnCurrentSocket = false;
      inFlightUnacked = null;
      isSendingPending = false;
      clearSendingSafetyTimer();
      if (pendingOptimistic.statusEl) {
        pendingOptimistic.statusEl.textContent = '⏳ 待连接后自动发送…';
      }
      syncSendBtnState();
      syncWakeOperitBanner();
      connect(true);
    }
  }

  function enqueueOrSendPrompt(cleanText, fromInputBox) {
    let clean = String(cleanText || '').trim();
    const hasAtts = Boolean(fromInputBox && activeAttachments.length > 0);
    const hasQuotes = Boolean(fromInputBox && activeQuotes.length > 0);
    if (!clean && !hasAtts && !hasQuotes) return false;
    if (isSendingPending) {
      // Self-heal if `isSendingPending` ever outlived `pendingOptimistic` or > 1.8s
      if (!pendingOptimistic || Date.now() - pendingOptimistic.createdAt > 1800) {
        isSendingPending = false;
      } else {
        return false;
      }
    }

    if (activeQuotes.length > 0 && !clean.startsWith('> ❝ 引用回复：')) {
      const quotePrefix = formatQuoteBlocksPrefix(activeQuotes);
      clean = clean ? `${quotePrefix}\n\n${clean}` : quotePrefix;
      activeQuotes = [];
      renderComposerQuotes();
      saveDraftState();
    }

    // If WS is disconnected and an unsent `pendingOutboundPrompt` is already waiting, merge cleanly in-place!
    if (
      pendingOutboundPrompt &&
      !pendingOutboundPrompt.sentOnCurrentSocket &&
      (!ws || ws.readyState !== WebSocket.OPEN)
    ) {
      const extraAtts = hasAtts
        ? activeAttachments.map((a) => ({ name: a.name, mimeType: a.mimeType, data: a.data }))
        : [];
      const mergedText = [pendingOutboundPrompt.text, clean].filter(Boolean).join('\n');
      const mergedAtts = [...(pendingOutboundPrompt.attachments || []), ...extraAtts];
      const mergedBubble = mergedAtts.length
        ? `${mergedAtts.map((a) => `[附件: ${a.name}]`).join(' ')}${mergedText ? '\n' + mergedText : ''}`
        : mergedText;
      pendingOutboundPrompt.text = mergedText;
      pendingOutboundPrompt.attachments = mergedAtts;
      pendingOutboundPrompt.bubbleText = mergedBubble;
      if (pendingOptimistic) {
        pendingOptimistic.cleanText = mergedText || mergedBubble;
        pendingOptimistic.attachments = mergedAtts;
        if (pendingOptimistic.userEl) {
          const b = pendingOptimistic.userEl.querySelector('.msg-user-bubble');
          if (b && !b.classList.contains('has-quote')) b.textContent = mergedBubble;
          pendingOptimistic.userEl._cleanText = mergedBubble;
        }
      }
      if (fromInputBox) {
        resetInputAfterConfirmedSend();
      }
      saveDraftState();
      syncWakeOperitBanner();
      connect();
      return true;
    }

    // If previous turn or swarm bee wakeup is active, mount pinned `queuedNextPrompt` at bottom
    if (isBusy || activeRefs) {
      const queuedAtts = hasAtts ? activeAttachments.map((a) => ({ name: a.name, mimeType: a.mimeType, data: a.data })) : [];
      if (fromInputBox) {
        resetInputAfterConfirmedSend();
      }
      const displayQueued = queuedAtts.length
        ? `${queuedAtts.map((a) => `[附件: ${a.name}]`).join(' ')}${clean ? '\n' + clean : ''}`
        : clean;
      mountQueuedPromptBubble(displayQueued);
      if (queuedNextPrompt && queuedAtts.length) {
        queuedNextPrompt.cleanText = clean;
        queuedNextPrompt.attachments = queuedAtts;
      }
      return true;
    }

    dispatchOptimisticPrompt(clean, fromInputBox, null, null);
    return true;
  }

  function sendRawPrompt(rawText) {
    enqueueOrSendPrompt(rawText, false);
  }

  // Bidirectional Micro-App Bridge (`window.sendToAgent` + iframe `postMessage`)
  window.sendToAgent = (promptText) => sendRawPrompt(promptText);

  window.addEventListener('message', (ev) => {
    const d = ev.data;
    if (!d || typeof d !== 'object') return;

    if (d.type === 'agy_send_to_agent' && d.prompt) {
      if (d.closeDrawer !== false) closeMiniAppsDrawer();
      sendRawPrompt(String(d.prompt));
    } else if (d.type === 'agy_prefill_input') {
      if (d.closeDrawer !== false) closeMiniAppsDrawer();
      inputEl.value = String(d.text || '');
      resizeInput();
      saveDraftState();
      inputEl.focus();
    } else if (d.type === 'agy_save_miniapp' && d.html) {
      saveCustomMiniApp(d);
    } else if (d.type === 'agy_ping_host' && ev.source) {
      try { ev.source.postMessage({ type: 'agy_theme', theme: currentTheme() }, '*'); } catch (_) {}
    } else if (d.type === 'agy_iframe_height' && d.frameId && typeof d.height === 'number') {
      const target = document.querySelector(`iframe[data-frame-id="${CSS.escape(d.frameId)}"]`);
      if (target) {
        target.style.height = Math.min(540, Math.max(180, Math.ceil(d.height) + 8)) + 'px';
      }
    }
  });

  // Input Handling + Caret-Tracking + Persistent Local Draft + Slash Picker
  inputEl.addEventListener('compositionstart', () => { isComposing = true; });
  inputEl.addEventListener('compositionend', () => {
    isComposing = false;
    clearSlashDismissed();
    resizeInput();
    saveDraftState();
    updateSlashMenu();
  });
  inputEl.addEventListener('input', () => {
    clearSlashDismissed();
    resizeInput();
    saveDraftState();
    updateSlashMenu();
  });
  inputEl.addEventListener('keyup', (e) => {
    keepCaretVisible(inputEl);
    saveDraftState();
    if (e && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === 'Tab' || e.key === 'Escape')) {
      return;
    }
    updateSlashMenu();
  });
  inputEl.addEventListener('click', () => {
    keepCaretVisible(inputEl);
    saveDraftState();
    updateSlashMenu();
  });
  inputEl.addEventListener('focus', () => {
    keepCaretVisible(inputEl);
  });
  inputEl.addEventListener('select', () => {
    keepCaretVisible(inputEl);
    saveDraftState();
  });
  document.addEventListener('selectionchange', () => {
    if (document.activeElement === inputEl) {
      keepCaretVisible(inputEl);
    }
    clearTimeout(selectionDebounceTimer);
    selectionDebounceTimer = setTimeout(updateSelectionQuoteBtn, 80);
  });

  if (chatEl) {
    chatEl.addEventListener('mouseup', () => {
      clearTimeout(selectionDebounceTimer);
      selectionDebounceTimer = setTimeout(updateSelectionQuoteBtn, 30);
    });
    chatEl.addEventListener('touchend', () => {
      clearTimeout(selectionDebounceTimer);
      selectionDebounceTimer = setTimeout(updateSelectionQuoteBtn, 60);
    }, { passive: true });
  }

  inputEl.addEventListener('keydown', (e) => {
    if (slashMenuOpen && slashFilteredItems.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashActiveIndex(slashActiveIdx + 1);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashActiveIndex(slashActiveIdx - 1);
        return;
      }
      if ((e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) ||
          (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && !isComposing)) {
        e.preventDefault();
        applySlashCommand(slashFilteredItems[slashActiveIdx]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        dismissSlashMenuForCurrentSpan();
        return;
      }
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !isComposing) {
      e.preventDefault();
      triggerSend();
    }
  });

  // Send NEVER triggers Stop/Cancel! When `isBusy === true`, `enqueueOrSendPrompt` queues into `queuedNextPrompt`!
  function hasSendableContent() {
    return Boolean(
      (inputEl && inputEl.value.trim()) || activeAttachments.length > 0 || activeQuotes.length > 0
    );
  }

  function triggerSend() {
    closeSlashMenu();
    const val = inputEl ? inputEl.value.trim() : '';
    if (!val && !activeAttachments.length && !activeQuotes.length) return false;
    // v30: Zero-token safety net if user taps Send on a standalone local-action command (e.g. `/usage`, `/tabs`)
    if (!activeAttachments.length && !activeQuotes.length && /^\/[^\s/]+$/.test(val)) {
      const tokLow = val.slice(1).toLowerCase();
      const localCmd = slashCommandsCatalog.find(
        (c) =>
          typeof c.localAction === 'function' &&
          (c.name.toLowerCase() === tokLow ||
            (Array.isArray(c.aliases) && c.aliases.some((a) => String(a).toLowerCase() === tokLow)))
      );
      if (localCmd) {
        if (inputEl) inputEl.value = '';
        clearSlashDismissed();
        resizeInput();
        saveDraftState();
        dismissPromptKeyboard();
        try { localCmd.localAction(); } catch (err) {
          console.error('[slash localAction send]', localCmd.name, err);
        }
        return false;
      }
    }
    const sent = enqueueOrSendPrompt(val, true);
    if (sent) {
      dismissPromptKeyboard();
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (_) {}
    }
    return sent;
  }

  // Rock-Solid Mobile Send (`v15` + `v20` Auto-Dismiss Soft Keyboard on Send):
  // - Only stamps `lastSendFiredAt` when `triggerSend()` actually dispatches (`sent === true`)!
  // - Preserves `e.preventDefault()` on press so `visualViewport` never shifts before send fires,
  //   then `triggerSend()` / `resetInputAfterConfirmedSend()` immediately blurs `#prompt-input` to collapse IME!
  let lastSendFiredAt = 0;

  function fireSendDeduped() {
    const now = Date.now();
    if (now - lastSendFiredAt < 320) return true;
    const sent = triggerSend();
    if (sent) {
      lastSendFiredAt = Date.now();
    }
    return sent;
  }

  function handleSendPressStart(e) {
    e.stopPropagation();
    if (!isComposing && hasSendableContent()) {
      // Text already committed: fire in 0ms, then blur #prompt-input to collapse soft keyboard!
      e.preventDefault();
      fireSendDeduped();
      return;
    }
    // Pending Chinese IME composition or async candidate commit: let IME flush, then retry in 35ms!
    if (isComposing && inputEl && document.activeElement === inputEl) {
      inputEl.blur();
    }
    setTimeout(() => {
      if (hasSendableContent()) {
        fireSendDeduped();
      }
    }, 35);
  }

  sendBtn.addEventListener('touchstart', handleSendPressStart, { passive: false });

  sendBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    handleSendPressStart(e);
  });

  sendBtn.addEventListener('mousedown', (e) => {
    if (!isComposing && hasSendableContent()) {
      e.preventDefault();
    }
    e.stopPropagation();
  });

  sendBtn.addEventListener('touchend', (e) => {
    e.stopPropagation();
    if (fireSendDeduped()) {
      e.preventDefault();
    }
  }, { passive: false });

  sendBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    fireSendDeduped();
  });

  // Forward bottom-right corner dead-space taps inside `.composer-right-actions` (outside `#stop-btn`) to Send!
  const rightActionsZone = sendBtn.parentElement;
  if (rightActionsZone) {
    rightActionsZone.addEventListener('click', (e) => {
      if (e.target !== rightActionsZone) return;
      if (e.target && e.target.closest && e.target.closest('#stop-btn')) return;
      if (!sendBtn || sendBtn.classList.contains('hidden-by-stop') || getComputedStyle(sendBtn).display === 'none') {
        return;
      }
      if (!hasSendableContent()) return;
      e.preventDefault();
      fireSendDeduped();
    });
  }

  // Separate Stop Button (`#stop-btn`, `.no-focus-agent-input`) with 900ms Post-Send Anti-Cancel Guard
  if (stopBtn) {
    let lastStopTapAt = 0;
    const fireCancelSafe = () => {
      if (!isBusy) return;
      const now = Date.now();
      if (now < stopArmedAt) {
        return; // Anti-bounce protection right after Send
      }
      if (now - lastStopTapAt < 350) return;
      lastStopTapAt = now;
      wsSend({ action: 'cancel', sessionId: currentSessionId });
    };
    stopBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      fireCancelSafe();
    }, { passive: false });
    stopBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      fireCancelSafe();
    });
    stopBtn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    stopBtn.addEventListener('touchend', (e) => {
      e.preventDefault();
      e.stopPropagation();
      fireCancelSafe();
    }, { passive: false });
    stopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      fireCancelSafe();
    });
  }

  // Left Slide-Out Sidebar Drawer Controls + v20 Interactive Touch Swipe Gestures
  const backdrop = document.getElementById('sheet-backdrop');
  const sidebarEl = document.getElementById('sidebar') || (backdrop ? backdrop.querySelector('.sidebar-drawer') : null);

  function resetSidebarDragStyles() {
    const sb = sidebarEl || document.getElementById('sidebar');
    const bd = backdrop || document.getElementById('sheet-backdrop');
    if (sb) {
      sb.style.transition = '';
      sb.style.transform = '';
    }
    if (bd) {
      bd.style.transition = '';
      bd.style.opacity = '';
      bd.style.background = '';
      bd.style.backgroundColor = '';
      bd.style.visibility = '';
    }
  }

  function openSheet() {
    closeSlashMenu();
    const sb = sidebarEl || document.getElementById('sidebar');
    const bd = backdrop || document.getElementById('sheet-backdrop');
    if (bd) bd.classList.add('open');
    if (sb) sb.classList.add('open');
    resetSidebarDragStyles();
    if (typeof refreshSystemInfo === 'function') {
      refreshSystemInfo(false);
    }
  }

  function closeSheet() {
    const sb = sidebarEl || document.getElementById('sidebar');
    const bd = backdrop || document.getElementById('sheet-backdrop');
    if (bd) bd.classList.remove('open');
    if (sb) sb.classList.remove('open');
    resetSidebarDragStyles();
  }

  document.getElementById('menu-btn').onclick = openSheet;
  document.getElementById('brand-pill').onclick = openSheet;

  const sessionSearchEl = document.getElementById('session-search-input');
  const sessionSearchClearBtn = document.getElementById('session-search-clear');
  const sessionSearchScopesEl = document.getElementById('session-search-scopes');
  if (sessionSearchEl) {
    sessionSearchEl.addEventListener('input', () => handleSessionSearchInput(70));
    sessionSearchEl.addEventListener('search', () => handleSessionSearchInput(0));
  }
  if (sessionSearchClearBtn && sessionSearchEl) {
    sessionSearchClearBtn.onclick = (e) => {
      e.preventDefault();
      sessionSearchEl.value = '';
      handleSessionSearchInput(0);
      sessionSearchEl.focus();
    };
  }
  if (sessionSearchScopesEl) {
    sessionSearchScopesEl.addEventListener('click', (e) => {
      const pill = e.target && e.target.closest ? e.target.closest('.search-scope-pill') : null;
      if (!pill) return;
      const nextScope = pill.getAttribute('data-scope') || 'all';
      if (nextScope === currentSearchScope) return;
      currentSearchScope = nextScope;
      expandedSearchSessions.clear();
      syncSearchScopePillsUi();
      handleSessionSearchInput(0);
    });
  }

  const reloadAppBtn = document.getElementById('reload-app-btn');
  if (reloadAppBtn) {
    reloadAppBtn.onclick = () => {
      saveDraftState();
      location.reload();
    };
  }

  // Official `+` Attachment Upload (`#attach-btn` -> `#file-input`)
  const attachBtnEl = document.getElementById('attach-btn');
  const fileInputEl = document.getElementById('file-input');
  if (attachBtnEl && fileInputEl) {
    let lastAttachTapAt = 0;
    const triggerFilePicker = () => {
      const now = Date.now();
      if (now - lastAttachTapAt < 350) return;
      lastAttachTapAt = now;
      if (activeAttachments.length >= 6) {
        showToast('单次最多附带 6 个文件');
        return;
      }
      fileInputEl.value = '';
      fileInputEl.click();
    };
    attachBtnEl.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
    });
    attachBtnEl.addEventListener('mousedown', (e) => e.preventDefault());
    attachBtnEl.addEventListener('click', (e) => {
      e.preventDefault();
      triggerFilePicker();
    });

    fileInputEl.addEventListener('change', () => {
      const files = Array.from(fileInputEl.files || []);
      if (!files.length) return;
      const remain = Math.max(0, 6 - activeAttachments.length);
      const picked = files.slice(0, remain);
      picked.forEach((f) => {
        if (f.size > 6.5 * 1024 * 1024) {
          showToast(`文件过大 (>6.5MB)：${f.name}`);
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || '');
          if (!dataUrl) return;
          activeAttachments.push({
            name: f.name || 'attachment',
            mimeType: f.type || 'application/octet-stream',
            data: dataUrl,
            isImage: /^image\//i.test(f.type || ''),
          });
          renderComposerAttachments();
          syncSendBtnState();
        };
        reader.readAsDataURL(f);
      });
    });
  }

  // =========================================================
  // v31: Official Antigravity Remote Dual-View Model Picker & Flat Usage Sheet
  // =========================================================
  const mqBackdrop = document.getElementById('model-quota-backdrop');
  const mqSheet = document.getElementById('model-quota-sheet');
  const mqBackBtn = document.getElementById('mq-back-btn');
  const mqTitle = document.getElementById('mq-title');
  const mqCloseBtn = document.getElementById('mq-close-btn');
  const mqRefreshBtn = document.getElementById('mq-refresh-btn');
  const mqTierBadge = document.getElementById('mq-tier-badge');
  const mqUpdatedAt = document.getElementById('mq-updated-at');
  const mqModelView = document.getElementById('mq-model-view');
  const mqBody = document.getElementById('mq-body');
  const mqEffortWrap = document.getElementById('mq-effort-wrap');
  const mqEffortSeg = document.getElementById('mq-effort-seg');
  const mqModelList = document.getElementById('mq-model-list');
  const mqUsageEntry = document.getElementById('mq-usage-entry');
  const mqUsageGlance = document.getElementById('mq-usage-glance');
  const mqUsageView = document.getElementById('mq-usage-view');
  const mqUsageScroll = document.getElementById('mq-usage-scroll');
  const mqUsageGroups = document.getElementById('mq-usage-groups');

  let currentMqView = 'model'; // 'model' | 'usage'
  let quotaFetchInFlight = false;
  let latestQuotaData = null;
  let quotaErrorMsg = '';
  let quotaRenderSeq = 0;

  function quotaSeverity(pctRaw) {
    const pct = Math.max(0, Math.min(100, Number(pctRaw ?? 100)));
    if (pct < 20) return 'low';
    if (pct <= 50) return 'warn';
    return 'ok';
  }

  function buildQuotaRingSvg(pctRaw) {
    const C = 43.9823; // 2 * Math.PI * 7
    if (pctRaw === null || pctRaw === undefined || Number.isNaN(Number(pctRaw))) {
      return (
        `<svg class="quota-ring-svg" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">` +
        `<circle class="quota-ring-track" cx="9" cy="9" r="7" fill="none" stroke-width="2.3"/>` +
        `</svg>`
      );
    }
    const pct = Math.max(0, Math.min(100, Number(pctRaw)));
    const offset = (C * (1 - pct / 100)).toFixed(2);
    const sev = quotaSeverity(pct);
    const arcHtml = pct > 0
      ? `<circle class="quota-ring-arc ${sev}" cx="9" cy="9" r="7" fill="none" stroke-width="2.3" ` +
        `stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${offset}" transform="rotate(-90 9 9)"/>`
      : '';
    return (
      `<svg class="quota-ring-svg" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">` +
      `<circle class="quota-ring-track" cx="9" cy="9" r="7" fill="none" stroke-width="2.3"/>` +
      arcHtml +
      `</svg>`
    );
  }

  function formatResetText(rawReset) {
    const cleaned = String(rawReset || '').trim().replace(/\s+/g, ' ');
    if (!cleaned) return '';
    return cleaned.replace(/(\d+[dhms])(?=\d)/gi, '$1 ');
  }

  function formatResetCountdownClient(isoStr) {
    if (!isoStr) return '';
    try {
      const targetMs = Date.parse(String(isoStr));
      if (!Number.isFinite(targetMs)) return '';
      const sec = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      if (sec < 60) return '<1m';
      const mins = Math.floor(sec / 60);
      const hrs = Math.floor(mins / 60);
      const days = Math.floor(hrs / 24);
      if (days > 0) {
        const remH = hrs % 24;
        return remH > 0 ? `${days}d ${remH}h` : `${days}d`;
      }
      if (hrs > 0) {
        const remM = mins % 60;
        return remM > 0 ? `${hrs}h ${remM}m` : `${hrs}h`;
      }
      return `${mins}m`;
    } catch (_) {
      return '';
    }
  }

  function normalizeQuotaBucket(b) {
    if (!b || typeof b !== 'object') return null;
    const rawWin = String(b.window || '').trim().toLowerCase();
    const rawLabel = String(b.label || b.displayName || '').trim();
    const rawBid = String(b.bucketId || '').trim().toLowerCase();
    let kind = 'other';
    if (rawWin === 'weekly' || /week|周/i.test(rawWin) || /week|周/i.test(rawLabel) || /week/i.test(rawBid)) {
      kind = 'weekly';
    } else if (rawWin === '5h' || /5h|five\s*hour|5\s*小时/i.test(rawWin) || /5h|five\s*hour|5\s*小时/i.test(rawLabel) || /5h/i.test(rawBid)) {
      kind = '5h';
    }
    let pct;
    if (typeof b.remainingPct === 'number' && !Number.isNaN(b.remainingPct)) {
      pct = Math.max(0, Math.min(100, Math.round(b.remainingPct)));
    } else if (typeof b.pct === 'number' && !Number.isNaN(b.pct)) {
      pct = Math.max(0, Math.min(100, Math.round(b.pct)));
    } else if (typeof b.remainingFraction === 'number' && !Number.isNaN(b.remainingFraction)) {
      pct = Math.max(0, Math.min(100, Math.round(b.remainingFraction * 100)));
    } else if (typeof b.fraction === 'number' && !Number.isNaN(b.fraction)) {
      pct = Math.max(0, Math.min(100, Math.round(b.fraction * 100)));
    } else {
      pct = 100;
    }
    const resetTime = String(b.resetTime || '');
    let resetIn = formatResetText(b.resetIn || '');
    if (!resetIn && pct < 100 && resetTime) {
      resetIn = formatResetCountdownClient(resetTime);
    }
    const displayLabel = kind === 'weekly' ? '周限额' : (kind === '5h' ? '5小时限额' : (rawLabel || '额度限额'));
    const tooltip = String(b.tooltip || b.description || b.subtitle || '');
    return {
      kind,
      displayLabel,
      label: rawLabel || (kind === 'weekly' ? 'Weekly limit' : (kind === '5h' ? '5h limit' : 'Quota limit')),
      pct,
      resetTime,
      resetIn,
      tooltip,
      pending: false,
      pendingSubline: '',
    };
  }

  function normalizeQuotaGroups(quotaData) {
    if (!quotaData || !quotaData.ok || !Array.isArray(quotaData.groups)) return [];
    const out = [];
    for (let i = 0; i < quotaData.groups.length; i++) {
      const g = quotaData.groups[i];
      if (!g || typeof g !== 'object') continue;
      const rawItems = Array.isArray(g.items) ? g.items : (Array.isArray(g.buckets) ? g.buckets : []);
      if (!rawItems.length) continue;
      const normItems = rawItems.map(normalizeQuotaBucket).filter(Boolean);
      if (!normItems.length) continue;

      normItems.sort((a, b) => {
        const rank = (k) => (k === 'weekly' ? 0 : (k === '5h' ? 1 : 2));
        return rank(a.kind) - rank(b.kind);
      });

      const title = String(g.title || g.displayName || 'Models').trim() || 'Models';
      const isGemini = /gemini/i.test(title);
      const hasWeekly = normItems.some((it) => it.kind === 'weekly');
      if (isGemini && !hasWeekly) {
        normItems.unshift({
          kind: 'weekly',
          displayLabel: '周限额',
          label: 'Weekly limit',
          pct: null,
          resetTime: '',
          resetIn: '',
          tooltip: '',
          pending: true,
          pendingSubline: '重启服务端后实时生效',
        });
      }

      out.push({
        title,
        isGemini,
        description: String(g.description || '').trim(),
        items: normItems,
      });
    }
    return out;
  }

  function formatShortTier(tierName) {
    const raw = String(tierName || '').trim();
    if (!raw) return '';
    const stripped = raw.replace(/^Google\s+AI\s+/i, '').trim();
    return stripped || raw;
  }

  function buildGlancePctHtml(pct) {
    const sev = quotaSeverity(pct);
    const cls = sev === 'low' ? ' low' : (sev === 'warn' ? ' warn' : '');
    return `<span class="mq-usage-glance-val${cls}">${pct}%</span>`;
  }

  function renderUsageGlance(groups) {
    if (!mqUsageGlance) return;
    if (quotaFetchInFlight && !latestQuotaData) {
      mqUsageGlance.textContent = '同步中…';
      return;
    }
    if (quotaErrorMsg && !latestQuotaData) {
      mqUsageGlance.textContent = '点击查看';
      return;
    }
    if (!groups || !groups.length) {
      mqUsageGlance.textContent = '';
      return;
    }
    const primaryGroup = groups.find((g) => g.isGemini) || groups[0];
    const realWeekly = primaryGroup.items.find((it) => it.kind === 'weekly' && !it.pending && it.pct !== null);
    const realFiveH = primaryGroup.items.find((it) => it.kind === '5h' && !it.pending && it.pct !== null);
    const prefix = primaryGroup.isGemini ? 'Gemini ' : '';

    if (realWeekly && realFiveH) {
      mqUsageGlance.innerHTML =
        `${escHtml(prefix)}周${buildGlancePctHtml(realWeekly.pct)} · 5h${buildGlancePctHtml(realFiveH.pct)}`;
    } else if (realFiveH) {
      mqUsageGlance.innerHTML = `${escHtml(prefix)}5h ${buildGlancePctHtml(realFiveH.pct)}`;
    } else if (realWeekly) {
      mqUsageGlance.innerHTML = `${escHtml(prefix)}周 ${buildGlancePctHtml(realWeekly.pct)}`;
    } else {
      const firstReal = primaryGroup.items.find((it) => !it.pending && it.pct !== null);
      mqUsageGlance.innerHTML = firstReal ? `${escHtml(prefix)}${buildGlancePctHtml(firstReal.pct)}` : '';
    }
  }

  function renderUsageView(groups) {
    if (!mqUsageGroups) return;
    if (quotaFetchInFlight && !latestQuotaData) {
      mqUsageGroups.innerHTML = '<div class="mq-usage-status">正在同步实时额度…</div>';
      return;
    }
    if (quotaErrorMsg && !latestQuotaData) {
      mqUsageGroups.innerHTML = `<div class="mq-usage-status error">${escHtml(quotaErrorMsg)}</div>`;
      return;
    }
    if (!groups || !groups.length) {
      mqUsageGroups.innerHTML = '<div class="mq-usage-status">暂无可用额度数据，可点右上角 ↻ 刷新</div>';
      return;
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      const section = document.createElement('section');
      section.className = 'mq-usage-group';
      section.dataset.groupTitle = g.title;

      const heading = document.createElement('h3');
      heading.className = 'mq-usage-group-title';
      heading.textContent = g.title;
      if (g.description) heading.title = g.description;
      section.appendChild(heading);

      const rowsEl = document.createElement('div');
      rowsEl.className = 'mq-usage-rows';

      for (let j = 0; j < g.items.length; j++) {
        const b = g.items[j];
        const row = document.createElement('div');
        row.className = 'mq-usage-row' + (b.pending ? ' pending' : '');
        row.dataset.window = b.kind;
        if (b.tooltip) row.title = b.tooltip;

        const subline = b.pending
          ? b.pendingSubline
          : (b.resetIn && b.pct < 100 ? `${b.resetIn} 后重置` : '');

        let rightHtml = '';
        if (b.pending || b.pct === null) {
          rightHtml =
            `<span class="mq-usage-row-pct pending">—</span>` +
            buildQuotaRingSvg(null);
        } else {
          const sev = quotaSeverity(b.pct);
          const pctCls = sev === 'low' ? ' low' : (sev === 'warn' ? ' warn' : '');
          rightHtml =
            `<span class="mq-usage-row-pct${pctCls}">${b.pct}% 剩余</span>` +
            buildQuotaRingSvg(b.pct);
        }

        row.innerHTML =
          `<div class="mq-usage-row-left">` +
            `<span class="mq-usage-row-label">${escHtml(b.displayLabel)}</span>` +
            (subline ? `<span class="mq-usage-row-reset">${escHtml(subline)}</span>` : '') +
          `</div>` +
          `<div class="mq-usage-row-right">${rightHtml}</div>`;
        rowsEl.appendChild(row);
      }

      section.appendChild(rowsEl);
      frag.appendChild(section);
    }

    mqUsageGroups.innerHTML = '';
    mqUsageGroups.appendChild(frag);
  }

  function normalizeSheetView(opts) {
    if (opts === 'usage' || (opts && typeof opts === 'object' && opts.view === 'usage')) {
      return 'usage';
    }
    return 'model';
  }

  function setModelSheetView(view) {
    currentMqView = view === 'usage' ? 'usage' : 'model';
    if (mqSheet) mqSheet.dataset.view = currentMqView;
    if (mqBackBtn) mqBackBtn.style.display = currentMqView === 'usage' ? 'inline-flex' : 'none';
    if (mqTitle) mqTitle.textContent = currentMqView === 'usage' ? '额度用量' : '模型';
    if (mqModelView) mqModelView.style.display = currentMqView === 'usage' ? 'none' : 'flex';
    if (mqUsageView) mqUsageView.style.display = currentMqView === 'usage' ? 'flex' : 'none';
    if (currentMqView === 'usage' && mqUsageScroll) mqUsageScroll.scrollTop = 0;
    if (currentMqView === 'model' && mqBody) mqBody.scrollTop = 0;
  }

  function renderModelQuotaSheet() {
    if (!mqModelList) return;
    const effortCfg = latestConfigOptions.find((c) => c.id === 'thought_level');
    const modelCfg = latestConfigOptions.find((c) => c.id === 'model');

    let activeEffortLabel = '';
    if (effortCfg && effortCfg.currentValue) {
      const effOpt = (effortCfg.options || []).find((o) => o.value === effortCfg.currentValue);
      const rawEff = effOpt ? effOpt.name : effortCfg.currentValue;
      activeEffortLabel = (effortCfg.currentValue === 'xhigh' || /^extra$/i.test(rawEff)) ? 'Ultra' : rawEff;
    }

    if (mqTierBadge) {
      const shortTier = latestQuotaData && latestQuotaData.tierName ? formatShortTier(latestQuotaData.tierName) : '';
      if (shortTier) {
        mqTierBadge.textContent = shortTier;
        mqTierBadge.title = latestQuotaData.tierName || shortTier;
        mqTierBadge.style.display = 'inline-flex';
      } else {
        mqTierBadge.style.display = 'none';
      }
    }

    if (mqUpdatedAt) {
      if (quotaFetchInFlight && !latestQuotaData) {
        mqUpdatedAt.textContent = '同步中…';
      } else if (latestQuotaData && latestQuotaData.fetchedAt) {
        mqUpdatedAt.textContent = String(latestQuotaData.fetchedAt).slice(0, 5);
      } else {
        mqUpdatedAt.textContent = '';
      }
    }

    if (mqEffortWrap && mqEffortSeg) {
      if (effortCfg && Array.isArray(effortCfg.options) && effortCfg.options.length) {
        mqEffortWrap.style.display = 'flex';
        mqEffortSeg.innerHTML = '';
        effortCfg.options.forEach((opt) => {
          const b = document.createElement('button');
          b.type = 'button';
          const isUltra = opt.value === 'xhigh' || /^extra$|^ultra$/i.test(opt.name);
          b.className = 'mq-effort-btn' + (isUltra ? ' ultra' : '') + (opt.value === effortCfg.currentValue ? ' active' : '');
          b.textContent = isUltra ? 'Ultra' : opt.name;
          b.onclick = () => {
            effortCfg.currentValue = opt.value;
            applyConfigOptionsUi(latestConfigOptions);
            wsSend({ action: 'set_config', sessionId: currentSessionId, configId: 'thought_level', value: opt.value });
          };
          mqEffortSeg.appendChild(b);
        });
      } else {
        mqEffortWrap.style.display = 'none';
      }
    }

    mqModelList.innerHTML = '';
    if (!modelCfg || !Array.isArray(modelCfg.options) || !modelCfg.options.length) {
      mqModelList.innerHTML =
        '<div style="padding:10px 12px;font-size:13px;color:var(--text-muted)">正在同步可用模型列表…</div>';
    } else {
      modelCfg.options.forEach((opt) => {
        const selected = opt.value === modelCfg.currentValue;
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'mq-model-row' + (selected ? ' selected' : '');

        const showInlineEff = Boolean(selected && activeEffortLabel && !/\([^)]+\)\s*$/.test(String(opt.name || '')));
        const checkHtml = selected
          ? `<svg class="mq-model-check-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`
          : '';

        row.innerHTML =
          `<span class="mq-model-left">` +
            `<span class="mq-model-name">${escHtml(opt.name)}</span>` +
            (showInlineEff ? `<span class="mq-model-effort">${escHtml(activeEffortLabel)}</span>` : '') +
          `</span>` +
          `<span class="mq-model-right">${checkHtml}</span>`;

        row.onclick = () => {
          const switchingToNeon = opt.value === 'gemini-4-neon' && modelCfg.currentValue !== 'gemini-4-neon';
          modelCfg.currentValue = opt.value;
          if (switchingToNeon) {
            pendingNeonUltraBoost = true;
          } else {
            pendingNeonUltraBoost = false;
          }
          applyConfigOptionsUi(latestConfigOptions);
          wsSend({ action: 'set_config', sessionId: currentSessionId, configId: 'model', value: opt.value });
          closeModelQuotaSheet();
        };
        mqModelList.appendChild(row);
      });
    }

    const normGroups = normalizeQuotaGroups(latestQuotaData);
    renderUsageGlance(normGroups);
    renderUsageView(normGroups);
  }

  async function loadQuotaUsage(force = false) {
    if (quotaFetchInFlight) return;
    const reqSeq = ++quotaRenderSeq;
    quotaFetchInFlight = true;
    quotaErrorMsg = '';
    if (mqRefreshBtn) mqRefreshBtn.classList.add('spinning');
    renderModelQuotaSheet();
    try {
      const r = await fetch(`/api/quota?force=${force ? 1 : 0}&t=${Date.now()}`, { cache: 'no-store' });
      if (reqSeq !== quotaRenderSeq) return;
      if (!r.ok) {
        quotaErrorMsg = '额度接口响应异常，可点右上角 ↻ 重试';
        return;
      }
      const d = await r.json();
      if (reqSeq !== quotaRenderSeq) return;
      if (!d || !d.ok) {
        quotaErrorMsg = (d && d.error) || '额度查询失败';
        return;
      }
      latestQuotaData = d;
    } catch (err) {
      if (reqSeq !== quotaRenderSeq) return;
      quotaErrorMsg = `额度接口暂不可达：${err && err.message ? err.message : String(err)}`;
    } finally {
      if (reqSeq === quotaRenderSeq) {
        quotaFetchInFlight = false;
        renderModelQuotaSheet();
      }
      if (mqRefreshBtn) {
        setTimeout(() => mqRefreshBtn.classList.remove('spinning'), 180);
      }
    }
  }

  function resetMqSheetDragStyles() {
    if (!mqSheet) return;
    mqSheet.style.transition = '';
    mqSheet.style.transform = '';
  }

  function openModelQuotaSheet(opts) {
    if (!mqBackdrop || !mqSheet) {
      openSheet();
      return;
    }
    const targetView = normalizeSheetView(opts);
    resetMqSheetDragStyles();
    setModelSheetView(targetView);
    renderModelQuotaSheet();
    mqBackdrop.classList.add('open');
    mqSheet.classList.add('open');
    if (!(opts && typeof opts === 'object' && opts.skipFetch)) {
      loadQuotaUsage(false);
    }
  }

  function closeModelQuotaSheet() {
    resetMqSheetDragStyles();
    if (mqSheet) mqSheet.classList.remove('open');
    if (!mqBackdrop) return;
    mqBackdrop.classList.remove('open');
  }

  let lastModelTapAt = 0;
  let lastModelTapView = '';
  function openModelSheetSafe(opts) {
    const view = normalizeSheetView(opts);
    const now = Date.now();
    if (
      now - lastModelTapAt < 350 &&
      lastModelTapView === view &&
      mqBackdrop &&
      mqBackdrop.classList.contains('open')
    ) {
      return;
    }
    lastModelTapAt = now;
    lastModelTapView = view;
    openModelQuotaSheet({ view });
  }

  window.__agyQuotaDebug = {
    getData: () => latestQuotaData,
    setData: (payload) => {
      quotaRenderSeq++;
      latestQuotaData = payload;
      quotaErrorMsg = '';
      quotaFetchInFlight = false;
      renderModelQuotaSheet();
    },
    getView: () => currentMqView,
    setView: (view) => setModelSheetView(normalizeSheetView(view)),
    openSheet: (opts) => openModelQuotaSheet(opts),
    closeSheet: () => closeModelQuotaSheet(),
  };

  function getActiveMqScrollContainer() {
    return currentMqView === 'usage' ? mqUsageScroll : mqBody;
  }

  function toTouchTargetElement(t) {
    if (t instanceof Element) return t;
    return t && t.parentElement ? t.parentElement : null;
  }

  function getTouchActivePoint(e) {
    if (e.touches && e.touches.length > 0) return e.touches[0];
    if (e.changedTouches && e.changedTouches.length > 0) return e.changedTouches[0];
    return null;
  }

  function getTouchEndPoint(e) {
    if (e.changedTouches && e.changedTouches.length > 0) return e.changedTouches[0];
    if (e.touches && e.touches.length > 0) return e.touches[0];
    return null;
  }

  // v20: Model Switcher Pull-Down Gesture (`#model-quota-sheet`)
  if (mqSheet) {
    const mqPull = {
      active: false,
      dragging: false,
      aborted: false,
      inBody: false,
      startX: 0,
      startY: 0,
      lastY: 0,
      prevY: 0,
      startTime: 0,
      lastTime: 0,
      prevTime: 0,
    };

    mqSheet.addEventListener('touchstart', (e) => {
      if (!mqBackdrop || !mqBackdrop.classList.contains('open')) return;
      if (e.touches && e.touches.length > 1) return;
      const pt = getTouchActivePoint(e);
      if (!pt) return;
      const targetEl = toTouchTargetElement(e.target);
      const activeScroll = getActiveMqScrollContainer();
      const inBody = Boolean(targetEl && targetEl.closest('#mq-body, #mq-usage-scroll'));
      if (inBody && activeScroll && activeScroll.scrollTop > 2) return;

      const now = performance.now();
      mqPull.active = true;
      mqPull.dragging = false;
      mqPull.aborted = false;
      mqPull.inBody = inBody;
      mqPull.startX = pt.clientX;
      mqPull.startY = pt.clientY;
      mqPull.lastY = pt.clientY;
      mqPull.prevY = pt.clientY;
      mqPull.startTime = now;
      mqPull.lastTime = now;
      mqPull.prevTime = now;
    }, { passive: true });

    mqSheet.addEventListener('touchmove', (e) => {
      if (!mqPull.active || mqPull.aborted) return;
      if (e.touches && e.touches.length > 1) {
        mqPull.aborted = true;
        resetMqSheetDragStyles();
        return;
      }
      const pt = getTouchActivePoint(e);
      if (!pt) return;
      const activeScroll = getActiveMqScrollContainer();
      if (mqPull.inBody && !mqPull.dragging && activeScroll && activeScroll.scrollTop > 2) {
        mqPull.aborted = true;
        return;
      }

      const dx = pt.clientX - mqPull.startX;
      const dy = pt.clientY - mqPull.startY;
      const now = performance.now();
      if (now - mqPull.lastTime >= 8) {
        mqPull.prevY = mqPull.lastY;
        mqPull.prevTime = mqPull.lastTime;
      }
      mqPull.lastY = pt.clientY;
      mqPull.lastTime = now;

      if (!mqPull.dragging) {
        if (dy < -8 || (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy))) {
          mqPull.aborted = true;
          return;
        }
        if (dy > 4 && dy >= Math.abs(dx)) {
          mqPull.dragging = true;
        }
      }

      if (mqPull.dragging) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        const clampedDy = Math.max(0, dy);
        mqSheet.style.transition = 'none';
        mqSheet.style.transform = `translateY(${Math.round(clampedDy)}px)`;
      }
    }, { passive: false });

    const finishMqPull = (e) => {
      if (!mqPull.active) return;
      const wasDragging = mqPull.dragging;
      const wasAborted = mqPull.aborted;
      const pt = getTouchEndPoint(e);
      const endY = pt ? pt.clientY : mqPull.lastY;
      const endX = pt ? pt.clientX : mqPull.startX;
      const dy = endY - mqPull.startY;
      const dx = endX - mqPull.startX;
      const now = performance.now();
      const totalVy = dy / Math.max(1, now - mqPull.startTime);
      const instVy = (endY - mqPull.prevY) / Math.max(1, now - mqPull.prevTime);
      const vy = Math.max(totalVy, instVy);

      mqPull.active = false;
      mqPull.dragging = false;
      mqPull.aborted = false;

      // Always clear inline transform/transition so CSS springs cleanly to 0 or 102%
      resetMqSheetDragStyles();

      if (e.type === 'touchcancel' || wasAborted) return;
      const downwardIntent = wasDragging || (dy > 0 && dy >= Math.abs(dx));
      if (downwardIntent && (dy > 54 || (dy > 14 && vy > 0.42 && instVy >= 0))) {
        if (wasDragging && e.cancelable) e.preventDefault();
        closeModelQuotaSheet();
      } else if (wasDragging && dy > 10 && e.cancelable) {
        e.preventDefault();
      }
    };

    mqSheet.addEventListener('touchend', finishMqPull, { passive: false });
    mqSheet.addEventListener('touchcancel', finishMqPull, { passive: false });
  }

  // v20: Sidebar Swipe Gestures (`右滑打开 #sidebar，左滑收回 #sidebar`)
  (function initSidebarTouchGestures() {
    const sbSwipe = {
      active: false,
      dragging: false,
      aborted: false,
      mode: '', // 'open' | 'close'
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
    };

    function isOtherModalOpen() {
      const faEl = document.getElementById('file-action-backdrop');
      const lbEl = document.getElementById('img-lightbox');
      return Boolean(
        (lbEl && lbEl.classList.contains('open')) ||
        (mqBackdrop && mqBackdrop.classList.contains('open')) ||
        (faEl && faEl.classList.contains('open')) ||
        (miniappsBackdrop && miniappsBackdrop.classList.contains('open')) ||
        (swarmDrawerBackdrop && swarmDrawerBackdrop.classList.contains('open'))
      );
    }

    let suppressGhostClickUntil = 0;

    document.addEventListener('click', (e) => {
      if (e.isTrusted && suppressGhostClickUntil > 0 && Date.now() < suppressGhostClickUntil) {
        suppressGhostClickUntil = 0;
        e.preventDefault();
        e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      }
    }, true);

    document.addEventListener('touchstart', (e) => {
      suppressGhostClickUntil = 0;
      if (e.touches && e.touches.length > 1) return;
      const pt = getTouchActivePoint(e);
      if (!pt) return;
      const targetEl = toTouchTargetElement(e.target);
      if (!targetEl) return;

      const isOpen = Boolean(backdrop && backdrop.classList.contains('open'));
      if (isOpen) {
        if (!targetEl.closest('#sidebar, .sidebar-drawer, #sheet-backdrop')) return;
        if (targetEl.closest('input, textarea, .scope-pills, .session-search-scopes')) return;
        sbSwipe.mode = 'close';
      } else {
        if (isOtherModalOpen()) return;
        const fromTrueBezel = pt.clientX <= 24;
        const fromLeftEdge = pt.clientX <= 44;
        if (
          targetEl.closest(
            fromTrueBezel
              ? 'pre, input, textarea, #composer-handle, #selection-quote-btn, iframe'
              : 'pre, .code-card, .html-app-card, .math-block, .md-table-wrap, .scope-pills, .session-search-scopes, .composer-chips, .composer-quotes, .composer-attachments, input, textarea, #composer-handle, #selection-quote-btn, iframe'
          )
        ) {
          return;
        }
        const inMainSurface = Boolean(targetEl.closest('#chat, .topbar, .hero, #app, body'));
        if (!fromLeftEdge && !inMainSurface) return;
        if (!fromLeftEdge && window.getSelection) {
          const sel = window.getSelection();
          if (sel && !sel.isCollapsed) return;
        }
        sbSwipe.mode = 'open';
      }

      sbSwipe.active = true;
      sbSwipe.dragging = false;
      sbSwipe.aborted = false;
      sbSwipe.startX = pt.clientX;
      sbSwipe.startY = pt.clientY;
      sbSwipe.lastX = pt.clientX;
      sbSwipe.lastY = pt.clientY;
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (!sbSwipe.active || sbSwipe.aborted) return;
      if (e.touches && e.touches.length > 1) {
        sbSwipe.aborted = true;
        resetSidebarDragStyles();
        return;
      }
      const pt = getTouchActivePoint(e);
      if (!pt) return;

      const dx = pt.clientX - sbSwipe.startX;
      const dy = pt.clientY - sbSwipe.startY;
      sbSwipe.lastX = pt.clientX;
      sbSwipe.lastY = pt.clientY;

      if (!sbSwipe.dragging) {
        if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx) * 1.1) {
          sbSwipe.aborted = true;
          return;
        }
        if (sbSwipe.mode === 'open' && dx > 12 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          sbSwipe.dragging = true;
        } else if (sbSwipe.mode === 'close' && dx < -12 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          sbSwipe.dragging = true;
        }
      }

      if (sbSwipe.dragging) {
        if (e.cancelable) e.preventDefault();
        const sb = sidebarEl || document.getElementById('sidebar');
        const bd = backdrop || document.getElementById('sheet-backdrop');
        const drawerW = (sb && sb.offsetWidth) || Math.min(312, Math.round(window.innerWidth * 0.84)) || 280;
        if (sbSwipe.mode === 'open') {
          const clampedDx = Math.max(0, Math.min(drawerW, dx));
          const offsetX = clampedDx - drawerW;
          const prog = clampedDx / drawerW;
          if (sb) {
            sb.style.transition = 'none';
            sb.style.transform = `translateX(${Math.round(offsetX)}px)`;
          }
          if (bd) {
            bd.style.visibility = 'visible';
            bd.style.transition = 'none';
            bd.style.backgroundColor = `rgba(0, 0, 0, ${(0.62 * prog).toFixed(3)})`;
          }
        } else {
          const clampedDx = Math.min(0, Math.max(-drawerW, dx));
          const prog = Math.max(0, 1 + clampedDx / drawerW);
          if (sb) {
            sb.style.transition = 'none';
            sb.style.transform = `translateX(${Math.round(clampedDx)}px)`;
          }
          if (bd) {
            bd.style.visibility = 'visible';
            bd.style.transition = 'none';
            bd.style.backgroundColor = `rgba(0, 0, 0, ${(0.62 * prog).toFixed(3)})`;
          }
        }
      }
    }, { passive: false });

    const finishSidebarSwipe = (e) => {
      if (!sbSwipe.active) return;
      const wasDragging = sbSwipe.dragging;
      const wasAborted = sbSwipe.aborted;
      const mode = sbSwipe.mode;
      const pt = getTouchEndPoint(e);
      const endX = pt ? pt.clientX : sbSwipe.lastX;
      const endY = pt ? pt.clientY : sbSwipe.lastY;
      const dx = endX - sbSwipe.startX;
      const dy = endY - sbSwipe.startY;

      sbSwipe.active = false;
      sbSwipe.dragging = false;
      sbSwipe.aborted = false;

      const sb = sidebarEl || document.getElementById('sidebar');
      const bd = backdrop || document.getElementById('sheet-backdrop');
      if (wasDragging) {
        if (bd) {
          void bd.offsetWidth;
          void getComputedStyle(bd).backgroundColor;
        }
        if (sb) {
          void getComputedStyle(sb).transform;
        }
      }

      if (e.type === 'touchcancel' || wasAborted) {
        resetSidebarDragStyles();
        return;
      }
      if (wasDragging) {
        suppressGhostClickUntil = Date.now() + 260;
      }
      if (mode === 'open' && dx > 46 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (wasDragging && e.cancelable) e.preventDefault();
        openSheet();
      } else if (mode === 'close' && dx < -42 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        if (wasDragging && e.cancelable) e.preventDefault();
        closeSheet();
      } else {
        resetSidebarDragStyles();
        if (wasDragging && e.cancelable) {
          e.preventDefault();
        }
      }
    };

    document.addEventListener('touchend', finishSidebarSwipe, { passive: false });
    document.addEventListener('touchcancel', finishSidebarSwipe, { passive: false });
  })();

  if (mqBackBtn) {
    mqBackBtn.onclick = () => setModelSheetView('model');
  }
  if (mqUsageEntry) {
    mqUsageEntry.onclick = () => {
      setModelSheetView('usage');
      if (!latestQuotaData && !quotaFetchInFlight) {
        loadQuotaUsage(false);
      }
    };
  }
  if (mqCloseBtn) mqCloseBtn.onclick = closeModelQuotaSheet;
  if (mqBackdrop) {
    mqBackdrop.onclick = (e) => {
      if (e.target === mqBackdrop) closeModelQuotaSheet();
    };
  }
  if (mqRefreshBtn) {
    mqRefreshBtn.onclick = () => loadQuotaUsage(true);
  }

  const modelBadgeEl = document.getElementById('model-badge');
  if (modelBadgeEl) {
    modelBadgeEl.addEventListener('touchstart', (e) => {
      e.preventDefault();
    }, { passive: false });
    modelBadgeEl.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
    });
    modelBadgeEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
    });
    modelBadgeEl.addEventListener('touchend', (e) => {
      e.preventDefault();
      openModelSheetSafe();
    }, { passive: false });
    modelBadgeEl.addEventListener('click', (e) => {
      e.preventDefault();
      openModelSheetSafe();
    });
  }

  const closeBtn = document.getElementById('sidebar-close-btn');
  if (closeBtn) closeBtn.onclick = closeSheet;
  backdrop.onclick = (e) => { if (e.target === backdrop) closeSheet(); };

  document.addEventListener('keydown', (e) => {
    if (lbBackdrop && lbBackdrop.classList.contains('open')) {
      if (e.key === 'Escape') { e.preventDefault(); closeImageLightbox(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepImageLightbox(-1); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); stepImageLightbox(1); return; }
      if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomImageLightboxBy(1.3); return; }
      if (e.key === '-') { e.preventDefault(); zoomImageLightboxBy(1 / 1.3); return; }
      if (e.key === '0') { e.preventDefault(); resetImageLightboxTransform(true); return; }
    }
    if (e.key === 'Escape') {
      if (isSlashMenuOpen()) dismissSlashMenuForCurrentSpan();
      else if (selectionQuoteBtn && selectionQuoteBtn.classList.contains('show')) hideSelectionQuoteBtn();
      else if (faBackdrop && faBackdrop.classList.contains('open')) closeLocalFileSheet();
      else if (mqBackdrop && mqBackdrop.classList.contains('open')) closeModelQuotaSheet();
      else if (swarmDrawerBackdrop && swarmDrawerBackdrop.classList.contains('open')) closeSwarmDrawer();
      else if (miniappsBackdrop && miniappsBackdrop.classList.contains('open')) closeMiniAppsDrawer();
      else if (backdrop.classList.contains('open')) closeSheet();
    }
  });

  // =========================================================
  // v14 Native Local File Action Bottom-Sheet (Browse / Share / Open-With / Preview)
  // =========================================================
  const faBackdrop = document.getElementById('file-action-backdrop');
  const faCloseBtn = document.getElementById('fa-close-btn');
  const faIconEl = document.getElementById('fa-file-icon');
  const faNameEl = document.getElementById('fa-file-name');
  const faSubEl = document.getElementById('fa-file-sub');
  const faBtnBrowse = document.getElementById('fa-btn-browse');
  const faBtnShare = document.getElementById('fa-btn-share');
  const faBtnChooser = document.getElementById('fa-btn-chooser');
  const faBtnPreview = document.getElementById('fa-btn-preview');
  const faBtnDownload = document.getElementById('fa-btn-download');
  const faBtnCopyPath = document.getElementById('fa-btn-copypath');
  const faPreviewBox = document.getElementById('fa-preview-box');
  const faPreviewPre = document.getElementById('fa-preview-pre');
  const faPreviewImg = document.getElementById('fa-preview-img');

  let activeFileState = null;

  async function resolveLocalFileApi(endpointAndQuery, initOpts) {
    const host8766 = (location.hostname && location.hostname !== '127.0.0.1')
      ? `${location.protocol}//${location.hostname}:8766`
      : '';
    const basePool = localFileApiBase
      ? [localFileApiBase, '', 'http://127.0.0.1:8766', host8766]
      : ['', 'http://127.0.0.1:8766', host8766];
    const candidates = basePool.filter((b, i) => !(b === '' && i > 0 && basePool[0] === '') && (i === 0 || Boolean(b) || b === ''));
    const seen = new Set();
    let lastErr = null;
    for (const base of candidates) {
      if (seen.has(base)) continue;
      seen.add(base);
      try {
        const resp = await fetch(`${base}${endpointAndQuery}`, initOpts);
        if (resp.status === 404) {
          // If current origin/process predates /api/search or /api/swarm_plus, fall through to 8766 live sidecar
          const txt = await resp.clone().text();
          if (txt.trim() === 'Not Found') continue;
        }
        localFileApiBase = base;
        return resp;
      } catch (err) {
        if (err && err.name === 'AbortError') throw err;
        lastErr = err;
      }
    }
    throw lastErr || new Error('无法连接本地桥接服务');
  }

  function closeLocalFileSheet() {
    if (!faBackdrop) return;
    faBackdrop.classList.remove('open');
    activeFileState = null;
  }

  if (faCloseBtn) faCloseBtn.onclick = closeLocalFileSheet;
  if (faBackdrop) {
    faBackdrop.onclick = (e) => {
      if (e.target === faBackdrop) closeLocalFileSheet();
    };
  }

  function fileBadgeEmoji(nameOrUrl) {
    const low = String(nameOrUrl || '').split('#')[0].toLowerCase();
    if (/\.(docx?|rtf|odt)$/.test(low)) return '📝';
    if (/\.pdf$/.test(low)) return '📕';
    if (/\.(pptx?|xlsx?|csv)$/.test(low)) return '📊';
    if (/\.(png|jpe?g|gif|webp|svg|bmp)$/.test(low)) return '🖼️';
    if (/\.(mp4|webm|mkv|mov|mp3|wav|m4a)$/.test(low)) return '🎬';
    return '📄';
  }

  async function openLocalFileSheet(rawUrl, fallbackLabel) {
    if (!faBackdrop) return;
    let decoded = rawUrl;
    try { decoded = decodeURIComponent(rawUrl.replace(/^file:\/\//i, '')); } catch (_) {}
    const cleanNoFrag = decoded.split('#')[0];
    const baseName = cleanNoFrag.split('/').pop() || fallbackLabel || '文件';

    const st = {
      rawUrl,
      path: decoded,
      cleanPath: cleanNoFrag,
      name: baseName,
      mime: 'application/octet-stream',
      readyFile: null,
      filePromise: null,
      meta: null,
    };
    activeFileState = st;

    faIconEl.textContent = fileBadgeEmoji(baseName);
    faNameEl.textContent = baseName;
    faSubEl.textContent = cleanNoFrag;
    faPreviewBox.style.display = 'none';
    faPreviewPre.textContent = '';
    faPreviewImg.style.display = 'none';
    faPreviewImg.removeAttribute('src');
    faBackdrop.classList.add('open');

    // Fetch metadata + pre-stage `File` object in RAM (<20ms on loopback) so `navigator.share({files})` fires synchronously on tap!
    try {
      const q = encodeURIComponent(rawUrl);
      const metaResp = await resolveLocalFileApi(`/api/local_file?mode=meta&path=${q}`);
      const meta = await metaResp.json();
      if (activeFileState !== st) return;
      if (!meta.ok) {
        faSubEl.textContent = `⚠️ ${meta.error || '文件不可访问'}`;
        return;
      }
      st.meta = meta;
      st.name = meta.name || baseName;
      st.cleanPath = meta.path || cleanNoFrag;
      st.mime = meta.mime || 'application/octet-stream';
      const lineTag = meta.lineStart ? ` · 第 ${meta.lineStart}${meta.lineEnd && meta.lineEnd !== meta.lineStart ? '-' + meta.lineEnd : ''} 行` : '';
      faNameEl.textContent = st.name;
      faSubEl.textContent = `${meta.sizeHuman}${lineTag} · ${st.cleanPath}`;
      faBtnDownload.href = `${localFileApiBase}/api/local_file?mode=download&path=${encodeURIComponent(st.cleanPath)}`;
      faBtnDownload.setAttribute('download', st.name);

      if (meta.size <= 35 * 1024 * 1024) {
        st.filePromise = resolveLocalFileApi(`/api/local_file?mode=raw&path=${encodeURIComponent(st.cleanPath)}`)
          .then((r) => r.blob())
          .then((blob) => {
            const f = new File([blob], st.name, { type: st.mime });
            st.readyFile = f;
            return f;
          })
          .catch(() => null);
      }
    } catch (err) {
      if (activeFileState === st) {
        faSubEl.textContent = `读取失败: ${err.message || err}`;
      }
    }
  }

  async function triggerAndroidOpenMode(mode) {
    if (!activeFileState) return;
    const targetPath = activeFileState.cleanPath || activeFileState.rawUrl;
    try {
      const resp = await resolveLocalFileApi('/api/local_file/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: targetPath, mode }),
      });
      const res = await resp.json();
      if (!res.ok) {
        showToast(res.error || '拉起手机应用失败');
        return;
      }
      closeLocalFileSheet();
    } catch (err) {
      showToast('调用本机打开失败，可使用下方下载副本');
    }
  }

  if (faBtnBrowse) {
    faBtnBrowse.onclick = () => triggerAndroidOpenMode('browse');
  }
  if (faBtnChooser) {
    faBtnChooser.onclick = () => triggerAndroidOpenMode('chooser');
  }
  if (faBtnShare) {
    faBtnShare.onclick = async () => {
      if (!activeFileState) return;
      const st = activeFileState;
      try {
        let shareFile = st.readyFile;
        if (!shareFile && st.filePromise) {
          shareFile = await st.filePromise;
        }
        if (!shareFile) {
          const r = await resolveLocalFileApi(`/api/local_file?mode=raw&path=${encodeURIComponent(st.cleanPath)}`);
          const b = await r.blob();
          shareFile = new File([b], st.name, { type: st.mime });
        }
        if (navigator.canShare && navigator.canShare({ files: [shareFile] })) {
          await navigator.share({ files: [shareFile], title: st.name });
          closeLocalFileSheet();
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return; // User dismissed native share sheet cleanly
      }
      // Fallback to Android host ACTION_SEND chooser if Web Share API is unavailable (e.g. HTTP non-loopback)
      await triggerAndroidOpenMode('share');
    };
  }
  if (faBtnPreview) {
    faBtnPreview.onclick = async () => {
      if (!activeFileState) return;
      const st = activeFileState;
      if (faPreviewBox.style.display === 'block') {
        faPreviewBox.style.display = 'none';
        return;
      }
      faPreviewBox.style.display = 'block';
      faPreviewPre.style.display = 'block';
      faPreviewImg.style.display = 'none';
      faPreviewPre.textContent = '正在加载内容预览…';
      try {
        const resp = await resolveLocalFileApi(`/api/local_file?mode=preview&path=${encodeURIComponent(st.rawUrl)}`);
        const data = await resp.json();
        if (!data.ok) {
          faPreviewPre.textContent = data.error || '无法预览此文件';
          return;
        }
        if (data.previewKind === 'image') {
          faPreviewPre.style.display = 'none';
          faPreviewImg.src = `${localFileApiBase}/api/local_file?mode=raw&path=${encodeURIComponent(st.cleanPath)}`;
          faPreviewImg.style.display = 'block';
        } else {
          faPreviewPre.textContent = data.content || '(空文件)';
        }
      } catch (err) {
        faPreviewPre.textContent = `预览失败: ${err.message || err}`;
      }
    };
  }
  if (faBtnCopyPath) {
    faBtnCopyPath.onclick = () => {
      if (!activeFileState) return;
      copyTextRobust(activeFileState.cleanPath || activeFileState.rawUrl).then(() => {
        showToast('已复制文件本地路径');
      });
    };
  }

  // =========================================================
  // v32 Inline Image Auto-Load / Fallback & Fullscreen Zoom Lightbox
  // =========================================================
  const lbBackdrop = document.getElementById('img-lightbox');
  const lbStage = document.getElementById('img-lb-stage');
  const lbImg = document.getElementById('img-lb-img');
  const lbTitle = document.getElementById('img-lb-title');
  const lbCounter = document.getElementById('img-lb-counter');
  const lbZoomBadge = document.getElementById('img-lb-zoom-badge');
  const lbMoreBtn = document.getElementById('img-lb-more-btn');
  const lbDlBtn = document.getElementById('img-lb-dl-btn');
  const lbCloseBtn = document.getElementById('img-lb-close-btn');
  const lbPrevBtn = document.getElementById('img-lb-prev');
  const lbNextBtn = document.getElementById('img-lb-next');

  const lbState = {
    items: [],
    index: 0,
    scale: 1,
    tx: 0,
    ty: 0,
    minScale: 1,
    maxScale: 5,
    lastTapTs: 0,
    lastTapX: 0,
    lastTapY: 0,
    suppressClickUntil: 0,
    mode: '', // 'pan' | 'pinch' | 'swipe' | 'mouse-pan'
    startX: 0,
    startY: 0,
    startTx: 0,
    startTy: 0,
    startScale: 1,
    pinchStartDist: 0,
    pinchMidX: 0,
    pinchMidY: 0,
    moved: false,
  };

  function clampLbOffsets(scale, tx, ty) {
    if (!lbStage || !lbImg || scale <= 1.02) return { tx: 0, ty: 0 };
    const stageRect = lbStage.getBoundingClientRect();
    const baseW = lbImg.offsetWidth || stageRect.width;
    const baseH = lbImg.offsetHeight || stageRect.height;
    const maxX = Math.max(0, (baseW * scale - stageRect.width) * 0.5 + 36);
    const maxY = Math.max(0, (baseH * scale - stageRect.height) * 0.5 + 36);
    return {
      tx: Math.max(-maxX, Math.min(maxX, tx)),
      ty: Math.max(-maxY, Math.min(maxY, ty)),
    };
  }

  function applyLbTransform(animate = false) {
    if (!lbImg) return;
    lbImg.classList.toggle('animating', Boolean(animate));
    lbImg.style.transform = `translate3d(${lbState.tx.toFixed(1)}px, ${lbState.ty.toFixed(1)}px, 0) scale(${lbState.scale.toFixed(3)})`;
    if (lbZoomBadge) {
      lbZoomBadge.textContent = `${Math.round(lbState.scale * 100)}%`;
    }
    if (lbBackdrop) {
      lbBackdrop.style.background = '';
    }
  }

  function resetImageLightboxTransform(animate = false) {
    lbState.scale = 1;
    lbState.tx = 0;
    lbState.ty = 0;
    applyLbTransform(animate);
  }

  function zoomImageLightboxTo(targetScale, clientX, clientY, animate = true) {
    const nextScale = Math.max(lbState.minScale, Math.min(lbState.maxScale, targetScale));
    if (nextScale <= 1.03) {
      resetImageLightboxTransform(animate);
      return;
    }
    if (lbStage && typeof clientX === 'number' && typeof clientY === 'number') {
      const rect = lbStage.getBoundingClientRect();
      const cx = clientX - (rect.left + rect.width / 2);
      const cy = clientY - (rect.top + rect.height / 2);
      const ratio = nextScale / lbState.scale;
      const rawTx = cx - (cx - lbState.tx) * ratio;
      const rawTy = cy - (cy - lbState.ty) * ratio;
      const clamped = clampLbOffsets(nextScale, rawTx, rawTy);
      lbState.scale = nextScale;
      lbState.tx = clamped.tx;
      lbState.ty = clamped.ty;
    } else {
      const clamped = clampLbOffsets(nextScale, lbState.tx, lbState.ty);
      lbState.scale = nextScale;
      lbState.tx = clamped.tx;
      lbState.ty = clamped.ty;
    }
    applyLbTransform(animate);
  }

  function zoomImageLightboxBy(factor, clientX, clientY) {
    zoomImageLightboxTo(lbState.scale * factor, clientX, clientY, true);
  }

  function renderLightboxItem() {
    if (!lbBackdrop || !lbImg || !lbState.items.length) return;
    const item = lbState.items[lbState.index] || lbState.items[0];
    resetImageLightboxTransform(false);
    lbImg.src = item.src;
    lbImg.alt = item.name || '图片';
    if (lbTitle) lbTitle.textContent = item.name || '图片';
    const multi = lbState.items.length > 1;
    if (lbCounter) {
      lbCounter.style.display = multi ? 'inline-flex' : 'none';
      lbCounter.textContent = `${lbState.index + 1} / ${lbState.items.length}`;
    }
    if (lbPrevBtn) lbPrevBtn.style.display = multi ? 'inline-flex' : 'none';
    if (lbNextBtn) lbNextBtn.style.display = multi ? 'inline-flex' : 'none';
    if (lbMoreBtn) lbMoreBtn.style.display = item.localFile ? 'inline-flex' : 'none';
    if (lbDlBtn) {
      if (item.localFile) {
        const clean = extractLocalFilePath(item.localFile);
        lbDlBtn.href = `${localFileApiBase}/api/local_file?mode=download&path=${encodeURIComponent(clean)}`;
      } else {
        lbDlBtn.href = item.src;
      }
      lbDlBtn.setAttribute('download', item.name || 'image');
    }
  }

  function openImageLightbox(items, startIndex = 0) {
    if (!lbBackdrop || !Array.isArray(items) || !items.length) return;
    lbState.items = items;
    lbState.index = Math.max(0, Math.min(items.length - 1, startIndex));
    renderLightboxItem();
    lbBackdrop.classList.add('open');
  }

  function closeImageLightbox() {
    if (!lbBackdrop) return;
    lbBackdrop.classList.remove('open');
    lbBackdrop.style.background = '';
    resetImageLightboxTransform(false);
  }

  function stepImageLightbox(delta) {
    if (lbState.items.length <= 1) return;
    lbState.index = (lbState.index + delta + lbState.items.length) % lbState.items.length;
    renderLightboxItem();
  }

  function openImageLightboxFromCard(cardEl) {
    if (!cardEl) return;
    const scope = cardEl.closest('.msg') || document;
    const cards = Array.from(scope.querySelectorAll('.inline-img-card:not(.img-broken)'));
    const items = cards.map((c) => {
      const img = c.querySelector('.inline-img-el');
      return {
        src: c.getAttribute('data-inline-img-src') || (img && img.src) || '',
        name: c.getAttribute('data-inline-img-name') || (img && img.alt) || '图片',
        localFile: c.getAttribute('data-local-file') || '',
      };
    }).filter((it) => it.src);
    const idx = Math.max(0, cards.indexOf(cardEl));
    if (items.length) {
      openImageLightbox(items, idx);
    }
  }

  if (lbCloseBtn) lbCloseBtn.onclick = closeImageLightbox;
  if (lbPrevBtn) lbPrevBtn.onclick = (e) => { e.stopPropagation(); stepImageLightbox(-1); };
  if (lbNextBtn) lbNextBtn.onclick = (e) => { e.stopPropagation(); stepImageLightbox(1); };
  if (lbMoreBtn) {
    lbMoreBtn.onclick = (e) => {
      e.stopPropagation();
      const item = lbState.items[lbState.index];
      if (!item || !item.localFile) return;
      closeImageLightbox();
      openLocalFileSheet(item.localFile, item.name);
    };
  }

  if (lbStage && lbImg) {
    lbStage.addEventListener('click', (e) => {
      if (Date.now() < lbState.suppressClickUntil) return;
      if (e.target === lbStage) {
        closeImageLightbox();
      }
    });

    lbImg.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (lbState.scale > 1.05) {
        resetImageLightboxTransform(true);
      } else {
        zoomImageLightboxTo(2.4, e.clientX, e.clientY, true);
      }
    });

    lbStage.addEventListener('wheel', (e) => {
      if (!lbBackdrop || !lbBackdrop.classList.contains('open')) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      zoomImageLightboxTo(lbState.scale * factor, e.clientX, e.clientY, false);
    }, { passive: false });

    // Mouse drag panning when zoomed in (desktop / USB adb forward)
    lbImg.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || lbState.scale <= 1.02) return;
      e.preventDefault();
      lbState.mode = 'mouse-pan';
      lbState.startX = e.clientX;
      lbState.startY = e.clientY;
      lbState.startTx = lbState.tx;
      lbState.startTy = lbState.ty;
      lbImg.classList.add('dragging');
      lbImg.classList.remove('animating');
    });
    window.addEventListener('mousemove', (e) => {
      if (lbState.mode !== 'mouse-pan') return;
      const clamped = clampLbOffsets(
        lbState.scale,
        lbState.startTx + (e.clientX - lbState.startX),
        lbState.startTy + (e.clientY - lbState.startY)
      );
      lbState.tx = clamped.tx;
      lbState.ty = clamped.ty;
      applyLbTransform(false);
    });
    window.addEventListener('mouseup', () => {
      if (lbState.mode !== 'mouse-pan') return;
      lbState.mode = '';
      lbImg.classList.remove('dragging');
    });

    // Mobile touch: two-finger pinch zoom, single-finger pan, swipe-down dismiss, double-tap zoom
    lbStage.addEventListener('touchstart', (e) => {
      if (!lbBackdrop || !lbBackdrop.classList.contains('open')) return;
      if (e.target && e.target.closest && e.target.closest('.img-lb-nav')) return;
      lbImg.classList.remove('animating');
      lbState.moved = false;
      if (e.touches.length === 2) {
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        lbState.mode = 'pinch';
        lbState.pinchStartDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
        lbState.pinchMidX = (t0.clientX + t1.clientX) / 2;
        lbState.pinchMidY = (t0.clientY + t1.clientY) / 2;
        lbState.startScale = lbState.scale;
        lbState.startTx = lbState.tx;
        lbState.startTy = lbState.ty;
      } else if (e.touches.length === 1) {
        const t = e.touches[0];
        lbState.startX = t.clientX;
        lbState.startY = t.clientY;
        lbState.startTx = lbState.tx;
        lbState.startTy = lbState.ty;
        lbState.mode = lbState.scale > 1.02 ? 'pan' : 'swipe';
      }
    }, { passive: true });

    lbStage.addEventListener('touchmove', (e) => {
      if (!lbBackdrop || !lbBackdrop.classList.contains('open')) return;
      if (!lbState.mode) return;
      e.preventDefault();
      if (lbState.mode === 'pinch' && e.touches.length === 2) {
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY) || 1;
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;
        const nextScale = Math.max(lbState.minScale, Math.min(lbState.maxScale, lbState.startScale * (dist / lbState.pinchStartDist)));
        const rect = lbStage.getBoundingClientRect();
        const cx = lbState.pinchMidX - (rect.left + rect.width / 2);
        const cy = lbState.pinchMidY - (rect.top + rect.height / 2);
        const ratio = nextScale / lbState.startScale;
        const rawTx = cx - (cx - lbState.startTx) * ratio + (midX - lbState.pinchMidX);
        const rawTy = cy - (cy - lbState.startTy) * ratio + (midY - lbState.pinchMidY);
        const clamped = clampLbOffsets(nextScale, rawTx, rawTy);
        lbState.scale = nextScale;
        lbState.tx = clamped.tx;
        lbState.ty = clamped.ty;
        lbState.moved = true;
        applyLbTransform(false);
      } else if (e.touches.length === 1) {
        const t = e.touches[0];
        const dx = t.clientX - lbState.startX;
        const dy = t.clientY - lbState.startY;
        if (Math.hypot(dx, dy) > 6) lbState.moved = true;
        if (lbState.mode === 'pan') {
          const clamped = clampLbOffsets(lbState.scale, lbState.startTx + dx, lbState.startTy + dy);
          lbState.tx = clamped.tx;
          lbState.ty = clamped.ty;
          applyLbTransform(false);
        } else if (lbState.mode === 'swipe') {
          if (Math.abs(dy) > Math.abs(dx) * 1.15 && dy > 0) {
            const dragScale = Math.max(0.82, 1 - dy / 900);
            lbImg.style.transform = `translate3d(${(dx * 0.35).toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${dragScale.toFixed(3)})`;
            const alpha = Math.max(0.28, 0.94 - dy / 460);
            lbBackdrop.style.background = `rgba(6, 8, 12, ${alpha.toFixed(3)})`;
          } else if (lbState.items.length > 1 && Math.abs(dx) > Math.abs(dy)) {
            lbImg.style.transform = `translate3d(${(dx * 0.6).toFixed(1)}px, 0, 0) scale(1)`;
          }
        }
      }
    }, { passive: false });

    lbStage.addEventListener('touchend', (e) => {
      if (!lbBackdrop || !lbBackdrop.classList.contains('open')) return;
      const prevMode = lbState.mode;
      if (e.touches.length === 1 && prevMode === 'pinch') {
        const t = e.touches[0];
        lbState.mode = lbState.scale > 1.02 ? 'pan' : 'swipe';
        lbState.startX = t.clientX;
        lbState.startY = t.clientY;
        lbState.startTx = lbState.tx;
        lbState.startTy = lbState.ty;
        return;
      }
      if (e.touches.length > 0) return;
      lbState.mode = '';

      const ch = e.changedTouches && e.changedTouches[0];
      if (prevMode === 'pinch') {
        if (lbState.scale <= 1.05) resetImageLightboxTransform(true);
        lbState.suppressClickUntil = Date.now() + 260;
        return;
      }

      if (prevMode === 'swipe' && ch) {
        const dx = ch.clientX - lbState.startX;
        const dy = ch.clientY - lbState.startY;
        if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.2) {
          lbState.suppressClickUntil = Date.now() + 300;
          closeImageLightbox();
          return;
        }
        if (lbState.items.length > 1 && Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          lbState.suppressClickUntil = Date.now() + 260;
          stepImageLightbox(dx < 0 ? 1 : -1);
          return;
        }
        if (lbState.moved) {
          resetImageLightboxTransform(true);
          lbState.suppressClickUntil = Date.now() + 220;
          return;
        }
      }

      // Double-tap zoom on image
      if (!lbState.moved && ch && e.target === lbImg) {
        const now = Date.now();
        if (now - lbState.lastTapTs < 280 && Math.hypot(ch.clientX - lbState.lastTapX, ch.clientY - lbState.lastTapY) < 32) {
          lbState.lastTapTs = 0;
          lbState.suppressClickUntil = now + 300;
          if (lbState.scale > 1.05) {
            resetImageLightboxTransform(true);
          } else {
            zoomImageLightboxTo(2.4, ch.clientX, ch.clientY, true);
          }
          return;
        }
        lbState.lastTapTs = now;
        lbState.lastTapX = ch.clientX;
        lbState.lastTapY = ch.clientY;
      }
    }, { passive: true });
  }

  // Capture-phase image load/error hooks: smooth min-height collapse & graceful fallback to file chip on 404
  document.addEventListener('load', (e) => {
    const img = e.target;
    if (img && img.classList && img.classList.contains('inline-img-el')) {
      const card = img.closest('.inline-img-card');
      if (card) card.classList.add('loaded');
    }
  }, true);

  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || !img.classList || !img.classList.contains('inline-img-el')) return;
    const card = img.closest('.inline-img-card');
    if (!card || card.classList.contains('img-broken')) return;
    card.classList.add('img-broken');
    const localUrl = card.getAttribute('data-local-file') || '';
    const name = card.getAttribute('data-inline-img-name') || img.alt || '图片';
    if (localUrl) {
      const chip = document.createElement('a');
      chip.href = localUrl;
      chip.className = 'local-file-chip';
      chip.setAttribute('data-local-file', localUrl);
      chip.innerHTML = `<span class="local-file-chip-ico">🖼️</span><span>${escHtml(name)}</span>`;
      card.replaceWith(chip);
    } else {
      card.style.display = 'none';
    }
  }, true);

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!target || !target.closest) return;

    // 1. Inline image "···" button -> open existing native local-file action sheet (WeChat Share / Browse / Copy Path)
    const moreBtn = target.closest('.inline-img-more-btn');
    if (moreBtn) {
      e.preventDefault();
      e.stopPropagation();
      const rawUrl = moreBtn.getAttribute('data-local-file') || '';
      const card = moreBtn.closest('.inline-img-card');
      const label = (card && card.getAttribute('data-inline-img-name')) || '';
      if (rawUrl) openLocalFileSheet(rawUrl, label);
      return;
    }

    // 2. Inline embedded image frame/caption -> open fullscreen zoomable lightbox
    const imgTrigger = target.closest('.inline-img-frame, .inline-img-meta');
    if (imgTrigger) {
      const card = imgTrigger.closest('.inline-img-card');
      if (card && !card.classList.contains('img-broken')) {
        e.preventDefault();
        e.stopPropagation();
        openImageLightboxFromCard(card);
        return;
      }
    }

    // 3. Preview image inside file-action sheet or composer attachment thumb -> zoom in fullscreen lightbox
    if (target.id === 'fa-preview-img' && target.src) {
      e.preventDefault();
      e.stopPropagation();
      const st = activeFileState;
      closeLocalFileSheet();
      openImageLightbox([{
        src: target.src,
        name: (st && st.name) || '图片预览',
        localFile: (st && st.rawUrl) || '',
      }], 0);
      return;
    }
    if (target.classList && target.classList.contains('composer-att-thumb') && target.src) {
      e.preventDefault();
      e.stopPropagation();
      openImageLightbox([{ src: target.src, name: target.alt || '附件图片', localFile: '' }], 0);
      return;
    }

    // 4. Non-image local file pill -> existing native file action sheet
    const a = target.closest('a.local-file-chip, a[href^="file://"]');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    const rawUrl = a.getAttribute('data-local-file') || a.getAttribute('href') || '';
    if (rawUrl) {
      openLocalFileSheet(rawUrl, a.textContent.trim());
    }
  });

  function requestNewChat() {
    if (isSendingPending) {
      showToast('消息正在送达确认中，请稍候…');
      return;
    }
    closeSheet();
    wsSend({ action: 'new_session' });
  }

  document.getElementById('new-chat-btn').onclick = requestNewChat;
  const sideNewBtn = document.getElementById('sidebar-new-btn');
  if (sideNewBtn) sideNewBtn.onclick = requestNewChat;

  // =========================================================
  // v34 Sidebar System Version Bar + Safe Backend Restart & `agy` Update
  // =========================================================
  const sysVerTextEl = document.getElementById('sys-ver-text');
  const sysStatusBadgeEl = document.getElementById('sys-status-badge');
  const sysUpdateBtn = document.getElementById('sys-update-btn');
  const sysUpdateLabelEl = document.getElementById('sys-update-label');
  const sysRestartBtn = document.getElementById('sys-restart-btn');
  const sysRestartLabelEl = document.getElementById('sys-restart-label');

  let latestSystemInfo = null;
  let sysOpInFlight = false;

  function renderSystemFooter(info) {
    if (!sysVerTextEl) return;
    if (!info || !info.ok) {
      sysVerTextEl.textContent = 'Studio v46 · 需重启激活新后端';
      if (sysStatusBadgeEl) {
        sysStatusBadgeEl.style.display = 'inline-flex';
        sysStatusBadgeEl.className = 'sys-status-badge stale';
        sysStatusBadgeEl.textContent = '旧后端';
      }
      if (sysRestartBtn) sysRestartBtn.classList.add('highlight-warn');
      return;
    }
    latestSystemInfo = info;
    const rawStudioV = String(info.studioVersion || '');
    const verNum = Number(rawStudioV.replace(/\D/g, '')) || 0;
    const studioV = verNum >= 46 ? rawStudioV : 'v46';
    const agyV = info.bootAgyVersion || info.diskAgyVersion || '?';
    sysVerTextEl.textContent = `Studio ${studioV} · agy ${agyV}`;

    if (sysStatusBadgeEl) {
      if (info.restartNeeded) {
        sysStatusBadgeEl.style.display = 'inline-flex';
        sysStatusBadgeEl.className = 'sys-status-badge stale';
        sysStatusBadgeEl.textContent = '待重启';
        sysStatusBadgeEl.title = info.restartReason || '后端或 agy 有待生效更新';
      } else if (info.updateAvailable && info.latestAgyVersion) {
        sysStatusBadgeEl.style.display = 'inline-flex';
        sysStatusBadgeEl.className = 'sys-status-badge update';
        sysStatusBadgeEl.textContent = `可更 ${info.latestAgyVersion}`;
        sysStatusBadgeEl.title = `检测到官方新版本 agy ${info.latestAgyVersion}`;
      } else {
        sysStatusBadgeEl.style.display = 'inline-flex';
        sysStatusBadgeEl.className = 'sys-status-badge ok';
        sysStatusBadgeEl.textContent = '已同步';
        sysStatusBadgeEl.title = `PID ${info.serverPid || '-'}`;
      }
    }

    if (sysRestartBtn) {
      sysRestartBtn.classList.toggle('highlight-warn', Boolean(info.restartNeeded));
      sysRestartBtn.title = info.restartReason || '平滑重启 server.py 与 agy acp 后端';
    }
    if (sysUpdateBtn && sysUpdateLabelEl && !sysOpInFlight) {
      const hasUpd = Boolean(info.updateAvailable && info.latestAgyVersion);
      sysUpdateBtn.classList.toggle('highlight-primary', hasUpd);
      sysUpdateLabelEl.textContent = hasUpd ? `更新 ${info.latestAgyVersion}` : '检查更新';
    }
  }

  async function refreshSystemInfo(checkRemote = false, forceRemote = false) {
    try {
      const qs = checkRemote ? `?check=1${forceRemote ? '&force=1' : ''}` : '';
      const resp = await fetch(`/api/system${qs}`, { cache: 'no-store' });
      if (!resp.ok) {
        renderSystemFooter(null);
        return null;
      }
      const data = await resp.json();
      renderSystemFooter(data);
      return data;
    } catch (_) {
      return null;
    }
  }

  async function waitForBackendBackOnline(oldPid) {
    const deadline = Date.now() + 22000;
    let sawDownOrChanged = false;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 650));
      try {
        const r = await fetch('/api/health', { cache: 'no-store' });
        if (r.ok) {
          const j = await r.json();
          if (j && j.ok && (sawDownOrChanged || (oldPid && j.pid && j.pid !== oldPid))) {
            return true;
          }
        } else {
          sawDownOrChanged = true;
        }
      } catch (_) {
        sawDownOrChanged = true;
      }
    }
    return false;
  }

  async function triggerServerRestart(skipConfirm = false) {
    if (sysOpInFlight) return;
    if (isBusy || isSendingPending || (sendBtn && sendBtn.dataset.busy === '1')) {
      showToast('AI 正在回复中，请等本轮回复结束再重启服务端');
      return;
    }
    if (!skipConfirm) {
      const reasonLine = latestSystemInfo && latestSystemInfo.restartReason
        ? `\n原因：${latestSystemInfo.restartReason}`
        : '';
      const ok = window.confirm(
        `确认平滑重启后端服务端与 agy acp 吗？${reasonLine}\n约 3 秒自动重连，不会丢失任何历史记录。`
      );
      if (!ok) return;
    }
    sysOpInFlight = true;
    if (sysRestartBtn) sysRestartBtn.disabled = true;
    if (sysUpdateBtn) sysUpdateBtn.disabled = true;
    if (sysRestartLabelEl) sysRestartLabelEl.textContent = '重启中…';
    try {
      const resp = await fetch('/api/system/restart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        showToast(data.error || '当前运行中的旧后端不支持网页重启，请刷新后重试');
        return;
      }
      showToast('🔄 服务端正在重启，约 3 秒后自动重连…');
      const back = await waitForBackendBackOnline(data.oldPid);
      if (back) {
        showToast('✅ 服务端重启完成，最新后端已生效');
        try { connect(true); } catch (_) {}
        await refreshSystemInfo(false);
        try { if (typeof fetchModelQuota === 'function') fetchModelQuota(true); } catch (_) {}
      } else {
        showToast('重启耗时较长，请稍后点右上角 ↻ 刷新');
      }
    } catch (err) {
      showToast(`重启失败: ${(err && err.message) || err}`);
    } finally {
      sysOpInFlight = false;
      if (sysRestartBtn) sysRestartBtn.disabled = false;
      if (sysUpdateBtn) sysUpdateBtn.disabled = false;
      if (sysRestartLabelEl) sysRestartLabelEl.textContent = '重启服务端';
    }
  }

  async function triggerAgyUpdateFlow() {
    if (sysOpInFlight) return;
    if (isBusy || isSendingPending || (sendBtn && sendBtn.dataset.busy === '1')) {
      showToast('AI 正在回复中，请等本轮完成后再检查或更新');
      return;
    }
    sysOpInFlight = true;
    if (sysUpdateBtn) sysUpdateBtn.disabled = true;
    if (sysRestartBtn) sysRestartBtn.disabled = true;
    if (sysUpdateLabelEl) sysUpdateLabelEl.textContent = '检查中…';
    let wantRestartNow = false;
    try {
      const info = await refreshSystemInfo(true, true);
      if (!info) {
        showToast('无法读取版本信息，请确认新后端已启动');
        return;
      }
      if (info.remoteError && !info.latestAgyVersion) {
        showToast(`检查更新失败: ${info.remoteError}`);
        return;
      }
      if (!info.updateAvailable) {
        const curV = info.diskAgyVersion || info.bootAgyVersion || '';
        if (info.restartNeeded) {
          showToast(`agy ${curV} 已是最新，点击「重启服务端」即可切换生效`);
        } else {
          showToast(`✅ 当前 agy ${curV} 已是官方最新版`);
        }
        return;
      }
      const notes = (info.changelogBullets || []).slice(0, 4).map((b) => `• ${b}`).join('\n');
      const ok = window.confirm(
        `发现新版 agy ${info.latestAgyVersion}（当前 ${info.diskAgyVersion || info.bootAgyVersion}）：\n\n${notes || '官方常规更新'}\n\n立即下载并更新吗？`
      );
      if (!ok) return;

      if (sysUpdateLabelEl) sysUpdateLabelEl.textContent = '更新中…';
      showToast(`正在更新 agy 至 ${info.latestAgyVersion}，请稍候…`);
      const resp = await fetch('/api/system/update_agy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const res = await resp.json().catch(() => ({}));
      if (!resp.ok || !res.ok) {
        showToast(`更新失败: ${res.error || res.output || resp.status}`);
        return;
      }
      await refreshSystemInfo(false);
      if (res.updated || res.restartNeeded) {
        wantRestartNow = window.confirm(
          `✅ agy 已更新至 ${res.afterVersion}！\n现在立刻平滑重启服务端以启用新版本吗？`
        );
      } else {
        showToast(`agy ${res.afterVersion || ''} 已是最新版`);
      }
    } catch (err) {
      showToast(`更新异常: ${(err && err.message) || err}`);
    } finally {
      sysOpInFlight = false;
      if (sysUpdateBtn) sysUpdateBtn.disabled = false;
      if (sysRestartBtn) sysRestartBtn.disabled = false;
      renderSystemFooter(latestSystemInfo);
    }
    if (wantRestartNow) {
      await triggerServerRestart(true);
    }
  }

  if (sysRestartBtn) sysRestartBtn.onclick = () => triggerServerRestart(false);
  if (sysUpdateBtn) sysUpdateBtn.onclick = () => triggerAgyUpdateFlow();
  // Quiet initial status fetch after boot (no remote GitHub hit until user taps check)
  setTimeout(() => refreshSystemInfo(false), 1200);

  const evolveChip = document.getElementById('evolve-chip');
  if (evolveChip) {
    evolveChip.onclick = () => {
      closeSheet();
      inputEl.value = '请帮我升级 ./static/ 下的前端界面，或在 ./static/apps/ 新增一个本地工具页：';
      resizeInput();
      saveDraftState();
      inputEl.focus();
    };
  }
  const autoApproveChip = document.getElementById('auto-approve-chip');
  if (autoApproveChip) {
    autoApproveChip.onclick = () => {
      const active = autoApproveChip.classList.contains('selected');
      wsSend({ action: 'set_auto_approve', value: !active });
    };
  }
  const backupChip = document.getElementById('backup-chip');
  if (backupChip) {
    backupChip.onclick = () => wsSend({ action: 'backup_lkg' });
  }
  const rollbackChip = document.getElementById('rollback-chip');
  if (rollbackChip) {
    rollbackChip.onclick = () => {
      if (confirm('回滚到上一版保存的前端快照？')) {
        saveDraftState();
        wsSend({ action: 'rollback_lkg' });
      }
    };
  }

  // Neutralize third-party browser extension floating balls (e.g. `#congcong-translate-floating-ball`
  // injected at `position:fixed; right:16px; bottom:20px; z-index:2147483647` directly over `#send-btn`!)
  function suppressExtensionFloatingBlockers() {
    const blockers = document.querySelectorAll(
      '#congcong-translate-floating-ball, [id^="congcong-translate"], [id*="translate-floating-ball"]'
    );
    blockers.forEach((el) => {
      try {
        el.style.setProperty('pointer-events', 'none', 'important');
        el.style.setProperty('display', 'none', 'important');
        el.remove();
      } catch (_) {}
    });
  }
  suppressExtensionFloatingBlockers();
  if (typeof MutationObserver !== 'undefined' && document.body) {
    new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node && node.nodeType === 1 && /translate/i.test(node.id || '')) {
            suppressExtensionFloatingBlockers();
            return;
          }
        }
      }
    }).observe(document.body, { childList: true });
  }

  try {
    Object.defineProperty(window, '__agyWs', {
      get: () => ws,
      configurable: true,
    });
    Object.defineProperty(window, '__agyV25', {
      get: () => ({
        version: 25,
        wsReadyState: ws ? ws.readyState : -1,
        wsDisconnectedSince,
        reconnectAttempt,
        pendingOutboundPrompt,
        wakeBannerVisible: Boolean(wakeOperitBannerEl && wakeOperitBannerEl.classList.contains('show')),
        wakeBtnHref: wakeOperitBtnEl ? wakeOperitBtnEl.getAttribute('href') : '',
      }),
      configurable: true,
    });
    window.__agyLoadOlderTurns = loadOlderTurns;
    window.__agyJumpToTurn = (turnIdx, q = '', opts = {}) => triggerSearchJump(currentSessionId, turnIdx, q, opts);
    window.__agyClearSearchMarks = clearSearchJumpMarks;
    window.triggerSearchJump = triggerSearchJump;
    Object.defineProperty(window, '__agyScrollState', {
      get: () => ({
        stickToBottom,
        isSearchJumpSettling,
        mountedStartIdx,
        lastObservedScrollTop,
      }),
      configurable: true,
    });
    Object.defineProperty(window, '__agySlashState', {
      get: () => ({
        open: slashMenuOpen,
        count: slashFilteredItems.length,
        activeIdx: slashActiveIdx,
        query: slashActiveCtx ? slashActiveCtx.query : null,
        catalogSize: slashCommandsCatalog.length,
      }),
      configurable: true,
    });
    window.__agyApplyAvailableCommands = applyAvailableCommands;
    Object.defineProperty(window, '__agyV45', {
      get: () => ({
        version: 46,
        thoughtLayoutMode: getPreferredThoughtLayoutMode(),
        thoughtLangMode: getPreferredThoughtLangMode(),
        swarmLayoutMode: getSwarmThoughtLayoutMode(),
        swarmLangMode: getSwarmThoughtLangMode(),
        formatModel: formatOfficialModelBadge,
      }),
      configurable: true,
    });
    Object.defineProperty(window, '__agyV46', {
      get: () => ({
        version: 46,
        drawerOpen: isSwarmDrawerOpen(),
        swarmLayoutMode: getSwarmThoughtLayoutMode(),
        swarmLangMode: getSwarmThoughtLangMode(),
        thoughtLayoutMode: getPreferredThoughtLayoutMode(),
        thoughtLangMode: getPreferredThoughtLangMode(),
        mountedWorkerCards: swarmWorkersMount ? swarmWorkersMount.querySelectorAll('.swarm-bee-card').length : 0,
        cachedParagraphs: thoughtTransMemCache.size,
        formatModel: formatOfficialModelBadge,
      }),
      configurable: true,
    });
  } catch (_) {}

  connect();
})();
