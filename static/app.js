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
  const ICON_QUEUE_CLOCK = `<svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`;
  const ICON_STEER_NOW = `<svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`;
  const ICON_QUEUE_UNDO = `<svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>`;
  const ICON_FORK_EDIT = `<svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
  const ICON_BRANCH = `<svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>`;
  const ICON_CHEVRON_LEFT = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`;
  const ICON_CHEVRON_RIGHT = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;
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

  // =========================================================
  // v72: Optional Pluggable WebUI TTS Reader Loader (Default OFF / Zero Overhead)
  // Full TTS engine lives in /plugins/tts_reader.js and is only loaded when enabled.
  // =========================================================
  const TTS_PLUGIN_STORAGE_KEY = 'agy_plugin_tts_reader';
  const TTS_PLUGIN_SCRIPT_URL = '/plugins/tts_reader.js?v=72';
  const TTS_LOCAL_VOICE_ORIGIN = 'http://127.0.0.1:8769';
  let ttsReaderPlugin = null;
  let ttsPluginLoadPromise = null;

  function getSafeLatestSystemInfo() {
    try { return latestSystemInfo || null; } catch (_) { return null; }
  }

  function getSafeActiveRefs() {
    try { return activeRefs || null; } catch (_) { return null; }
  }

  function getSafeCurrentSessionId() {
    try { return currentSessionId || ''; } catch (_) { return ''; }
  }

  function isVoiceHoldBusyNow() {
    try { return Boolean(voiceRecActive || voiceRecStarting); } catch (_) { return false; }
  }

  function isVoiceBubblePlayingNow() {
    try { return Boolean(activeVoicePlayback); } catch (_) { return false; }
  }

  function isLiveCallBusyOrActiveNow() {
    try { return Boolean(liveCallActive || liveCallBusy); } catch (_) { return false; }
  }

  function isLocalhostHost() {
    const h = String(location.hostname || '').toLowerCase();
    return h === '127.0.0.1' || h === 'localhost' || h === '::1';
  }

  function isTtsPluginEnabled() {
    try {
      return localStorage.getItem(TTS_PLUGIN_STORAGE_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function sendLightweightRemoteTtsStop() {
    const sysInfo = getSafeLatestSystemInfo();
    const useServer = Boolean(sysInfo && sysInfo.ttsApi);
    const run = async () => {
      if (useServer) {
        try {
          const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const tid = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, 1200) : 0;
          try {
            const r = await fetch('/api/tts/stop', { method: 'POST', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
            if (r && r.ok) return;
          } finally {
            if (tid) clearTimeout(tid);
          }
        } catch (_) {}
      }
      if (isLocalhostHost()) {
        try {
          await fetch(`${TTS_LOCAL_VOICE_ORIGIN}/tts/stop`, { method: 'POST', cache: 'no-store', body: '' });
          return;
        } catch (_) {
          try {
            await fetch(`${TTS_LOCAL_VOICE_ORIGIN}/tts/stop`, { method: 'POST', mode: 'no-cors', body: '' });
          } catch (_) {}
        }
      }
    };
    return run().catch(() => {});
  }

  // Unified mutual-exclusion stop hook (Mode 1 hold-to-talk, voice bubble playback, Mode 3 Live)
  function stopActiveTts(silent = false, opts = {}) {
    if (ttsReaderPlugin && typeof ttsReaderPlugin.stop === 'function') {
      return ttsReaderPlugin.stop(silent, opts);
    }
    if (opts && opts.forceRemoteStop && !opts.skipRemoteStop) {
      return sendLightweightRemoteTtsStop();
    }
    return Promise.resolve();
  }

  function buildTtsPluginHost() {
    return {
      getLatestSystemInfo: getSafeLatestSystemInfo,
      getActiveRefs: getSafeActiveRefs,
      getCurrentSessionId: getSafeCurrentSessionId,
      isLiveCallBusyOrActive: isLiveCallBusyOrActiveNow,
      isVoiceHoldBusy: isVoiceHoldBusyNow,
      isVoiceBubblePlaying: isVoiceBubblePlayingNow,
      stopActiveVoicePlayback: () => {
        if (typeof stopActiveVoicePlayback === 'function') stopActiveVoicePlayback();
      },
      onRemoteLiveDetected: () => {
        if (!liveCallActive) {
          renderLiveCallUi(true, false);
          scheduleLiveStatusPoll(true);
        }
      },
      refreshSystemInfo: (checkRemote) => (
        typeof refreshSystemInfo === 'function' ? refreshSystemInfo(checkRemote) : Promise.resolve(null)
      ),
      stripFollowupSuggestions: (txt) => (
        typeof stripFollowupSuggestions === 'function' ? stripFollowupSuggestions(txt) : String(txt || '')
      ),
      showToast: (msg) => {
        if (typeof showToast === 'function') showToast(msg);
      },
      getAllAiActionBars: () => Array.from(document.querySelectorAll('#chat .msg-ai .turn-actions.ai')),
    };
  }

  function ensureTtsPluginScriptLoaded() {
    if (window.AgyTtsReaderPlugin && typeof window.AgyTtsReaderPlugin.create === 'function') {
      return Promise.resolve(window.AgyTtsReaderPlugin);
    }
    if (ttsPluginLoadPromise) return ttsPluginLoadPromise;
    ttsPluginLoadPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = TTS_PLUGIN_SCRIPT_URL;
      s.async = true;
      s.dataset.agyPlugin = 'tts_reader';
      s.onload = () => {
        if (window.AgyTtsReaderPlugin && typeof window.AgyTtsReaderPlugin.create === 'function') {
          resolve(window.AgyTtsReaderPlugin);
        } else {
          ttsPluginLoadPromise = null;
          reject(new Error('tts_reader plugin factory missing'));
        }
      };
      s.onerror = () => {
        ttsPluginLoadPromise = null;
        s.remove();
        reject(new Error('failed to load tts_reader.js'));
      };
      document.head.appendChild(s);
    });
    return ttsPluginLoadPromise;
  }

  async function mountTtsPluginIfEnabled(opts = {}) {
    if (!isTtsPluginEnabled()) {
      if (ttsReaderPlugin) {
        try { ttsReaderPlugin.unmount(); } catch (_) {}
        ttsReaderPlugin = null;
      }
      return false;
    }
    try {
      const factory = await ensureTtsPluginScriptLoaded();
      if (!isTtsPluginEnabled()) return false;
      if (!ttsReaderPlugin) {
        ttsReaderPlugin = factory.create(buildTtsPluginHost());
      }
      ttsReaderPlugin.mount();
      if (!opts.silent && typeof showToast === 'function') {
        showToast('已启用网页语音朗读插件');
      }
      return true;
    } catch (_) {
      if (!opts.silent && typeof showToast === 'function') {
        showToast('网页语音朗读插件加载失败');
      }
      return false;
    }
  }

  async function setTtsPluginEnabled(enabled, opts = {}) {
    const on = Boolean(enabled);
    try {
      localStorage.setItem(TTS_PLUGIN_STORAGE_KEY, on ? '1' : '0');
    } catch (_) {}
    if (on) {
      await mountTtsPluginIfEnabled({ silent: Boolean(opts.silent) });
    } else {
      if (ttsReaderPlugin) {
        try { ttsReaderPlugin.unmount(); } catch (_) {}
        ttsReaderPlugin = null;
      }
      if (!opts.silent && typeof showToast === 'function') {
        showToast('已关闭网页语音朗读（输入 /tts 可再次开启）');
      }
    }
  }

  (function bindTtsPluginControls() {
    window.addEventListener('storage', (ev) => {
      if (ev && ev.key === TTS_PLUGIN_STORAGE_KEY) {
        mountTtsPluginIfEnabled({ silent: true });
      }
    });
    if (isTtsPluginEnabled()) {
      mountTtsPluginIfEnabled({ silent: true });
    }
  })();

  // =========================================================
  // v57: Unified AGY Live Real-Time Duplex Voice Call Toggle
  // =========================================================
  let liveCallActive = false;
  let liveCallBusy = false;
  let livePollTimer = null;

  function renderLiveCallUi(active, dialing = false) {
    const prevActive = liveCallActive;
    liveCallActive = Boolean(active);
    if (liveCallActive && !prevActive) {
      // Mode 3 (Live) preempts Mode 1 (hold-to-talk / voice bubble) & Mode 2 (WebUI TTS)
      if (isVoiceHoldBusyNow() && typeof cancelOrFinishVoiceHold === 'function') {
        try { cancelOrFinishVoiceHold(true); } catch (_) {}
      }
      if (typeof stopActiveVoicePlayback === 'function') {
        try { stopActiveVoicePlayback(); } catch (_) {}
      }
      stopActiveTts(true, { skipRemoteStop: true, abortCurrentTurn: true });
    }
    const btn = document.getElementById('live-call-btn');
    const pill = document.getElementById('live-now-pill');
    const lbl = document.getElementById('live-now-label');
    if (btn) {
      btn.classList.toggle('live-call-on', liveCallActive);
      btn.classList.toggle('live-dialing', Boolean(dialing && !liveCallActive));
      btn.setAttribute('aria-pressed', liveCallActive ? 'true' : 'false');
      btn.title = liveCallActive
        ? 'AGY Live 实时通话中（点击立即挂断）'
        : (dialing ? '正在呼叫 AGY Live…' : 'AGY Live 实时语音通话（点击拨通）');
    }
    if (pill) {
      pill.classList.toggle('show', liveCallActive);
    }
    if (lbl && liveCallActive) {
      lbl.textContent = 'Live 通话中 · 挂断';
    }
  }

  function scheduleLiveStatusPoll(activeOrDialing) {
    if (livePollTimer) {
      clearInterval(livePollTimer);
      livePollTimer = null;
    }
    if (activeOrDialing) {
      livePollTimer = setInterval(() => {
        syncLiveCallStatus(true);
      }, 2600);
    }
  }

  async function syncLiveCallStatus(silent = true) {
    try {
      const sysInfo = getSafeLatestSystemInfo();
      if (sysInfo && sysInfo.liveApi) {
        const resp = await fetch('/api/live/status', { cache: 'no-store' });
        if (resp.ok) {
          const d = await resp.json();
          const on = Boolean(d && d.liveActive);
          renderLiveCallUi(on, false);
          if (!on && !liveCallBusy) scheduleLiveStatusPoll(false);
          return on;
        }
      }
      if (isLocalhostHost()) {
        const resp = await fetch(`${TTS_LOCAL_VOICE_ORIGIN}/health`, { cache: 'no-store' });
        if (resp.ok) {
          const h = await resp.json();
          const on = Boolean(h && h.liveActive);
          renderLiveCallUi(on, false);
          if (!on && !liveCallBusy) scheduleLiveStatusPoll(false);
          return on;
        }
      }
    } catch (_) {
      if (!silent) renderLiveCallUi(false, false);
    }
    return false;
  }

  async function toggleLiveVoiceCall() {
    if (liveCallBusy) return;
    liveCallBusy = true;
    const wantOff = liveCallActive;
    if (!wantOff) {
      if (isVoiceHoldBusyNow() && typeof cancelOrFinishVoiceHold === 'function') {
        try { cancelOrFinishVoiceHold(true); } catch (_) {}
      }
      if (typeof stopActiveVoicePlayback === 'function') {
        try { stopActiveVoicePlayback(); } catch (_) {}
      }
      const ttsStopWait = stopActiveTts(true, { forceRemoteStop: true, abortCurrentTurn: true });
      renderLiveCallUi(false, true);
      scheduleLiveStatusPoll(true);
      if (typeof showToast === 'function') showToast('正在拨通 AGY Live 实时语音…');
      try { await Promise.race([ttsStopWait, new Promise((r) => setTimeout(r, 250))]); } catch (_) {}
    } else {
      renderLiveCallUi(false, false);
    }
    try {
      let handled = false;
      const sysInfo = getSafeLatestSystemInfo();
      if (sysInfo && sysInfo.liveApi) {
        const ep = wantOff ? '/api/live/off' : '/api/live/on';
        const resp = await fetch(ep, { method: 'POST', cache: 'no-store' });
        if (resp.ok) {
          const d = await resp.json().catch(() => ({}));
          const nowOn = !wantOff && Boolean(d.ok);
          renderLiveCallUi(nowOn, false);
          scheduleLiveStatusPoll(nowOn);
          if (typeof showToast === 'function') {
            showToast(wantOff ? '已挂断实时语音通话' : 'AGY Live 已接通，直接开口说话（双击悬浮字幕亦可挂断）');
          }
          handled = true;
        }
      }
      if (!handled && isLocalhostHost()) {
        const ep = wantOff ? `${TTS_LOCAL_VOICE_ORIGIN}/live/off` : `${TTS_LOCAL_VOICE_ORIGIN}/live/on`;
        const resp = await fetch(ep, { method: 'POST', cache: 'no-store' });
        const d = await resp.json().catch(() => ({}));
        if (resp.ok && d && d.ok) {
          if (wantOff) {
            renderLiveCallUi(false, false);
            scheduleLiveStatusPoll(false);
            if (typeof showToast === 'function') showToast('已挂断实时语音通话');
          } else {
            // Wait ~2s for rsh-voice bridge to spawn rsh-live and connect 8770
            for (let i = 0; i < 7; i++) {
              await new Promise((r) => setTimeout(r, 450));
              const on = await syncLiveCallStatus(true);
              if (on) break;
            }
            scheduleLiveStatusPoll(liveCallActive);
            if (typeof showToast === 'function') {
              showToast(
                liveCallActive
                  ? 'AGY Live 已接通，直接开口说话（双击悬浮字幕亦可挂断）'
                  : (d.bridgeOnline === false ? '语音桥接守护未启动，请先运行 rsh-voice on' : '已发送呼叫请求…')
              );
            }
          }
          handled = true;
        }
      }
      if (!handled) {
        renderLiveCallUi(false, false);
        scheduleLiveStatusPoll(false);
        if (typeof showToast === 'function') {
          showToast('本地语音伴侣未唤醒，请点桌面 AGY Voice 图标或运行 rsh-live on');
        }
      }
    } catch (_) {
      renderLiveCallUi(false, false);
      scheduleLiveStatusPoll(false);
      if (typeof showToast === 'function') showToast('语音服务连接失败');
    } finally {
      liveCallBusy = false;
    }
  }

  (function bindGlobalLiveControls() {
    const liveBtn = document.getElementById('live-call-btn');
    if (liveBtn) liveBtn.onclick = () => toggleLiveVoiceCall();
    const livePill = document.getElementById('live-now-pill');
    if (livePill) livePill.onclick = () => { if (liveCallActive) toggleLiveVoiceCall(); };
    setTimeout(() => {
      syncLiveCallStatus(true).then((on) => {
        if (on) scheduleLiveStatusPoll(true);
      });
    }, 600);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        syncLiveCallStatus(true).then((on) => {
          if (on) scheduleLiveStatusPoll(true);
        });
      }
    });
  })();

  function buildCopyActionBar(kind, getTextFn) {
    const bar = document.createElement('div');
    bar.className = 'turn-actions ' + kind;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'turn-action-btn no-focus-agent-input';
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

    if (kind === 'ai') {
      bar._getTtsText = getTextFn;
      if (ttsReaderPlugin && typeof ttsReaderPlugin.attachTurnButton === 'function') {
        bar._ttsBtn = ttsReaderPlugin.attachTurnButton(bar, getTextFn);
      }
    }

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

  // =========================================================
  // Offline Lazy-Loaded obsidianmd/pele Mermaid Diagram Renderer
  // =========================================================
  let peleLoadPromise = null;

  function loadPeleEngine() {
    if (typeof window !== 'undefined' && window.pele && typeof window.pele.mount === 'function') {
      return Promise.resolve(window.pele);
    }
    if (peleLoadPromise) return peleLoadPromise;
    peleLoadPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-pele-vendor="1"]');
      if (existing) {
        existing.addEventListener('load', () => {
          if (window.pele && typeof window.pele.mount === 'function') resolve(window.pele);
          else { peleLoadPromise = null; reject(new Error('pele global missing')); }
        }, { once: true });
        existing.addEventListener('error', () => {
          peleLoadPromise = null;
          reject(new Error('Failed to load pele.global.js'));
        }, { once: true });
        return;
      }
      const sc = document.createElement('script');
      sc.src = '/vendor/pele/pele.global.js?v=1.13.0';
      sc.async = true;
      sc.dataset.peleVendor = '1';
      sc.onload = () => {
        if (window.pele && typeof window.pele.mount === 'function') {
          resolve(window.pele);
        } else {
          peleLoadPromise = null;
          reject(new Error('pele global missing'));
        }
      };
      sc.onerror = () => {
        peleLoadPromise = null;
        sc.remove();
        reject(new Error('Failed to load /vendor/pele/pele.global.js'));
      };
      document.head.appendChild(sc);
    });
    return peleLoadPromise;
  }

  function scanFencedCodeBlocks(rawText) {
    const src = String(rawText || '');
    const blocks = [];
    const len = src.length;
    let pos = 0;

    while (pos < len) {
      let nlIdx = src.indexOf('\n', pos);
      let lineEnd = nlIdx === -1 ? len : nlIdx;
      const line = src.slice(pos, lineEnd);

      const openM = line.match(/^[ \t]*(`{3,}|~{3,})(.*)$/);
      if (openM) {
        const fence = openM[1];
        const fenceChar = fence[0];
        const fenceLen = fence.length;
        const rawInfo = openM[2] || '';
        // CommonMark: backtick fence info string cannot contain backticks (prevents inline ```` ```mermaid ```` at col 0)
        if (fenceChar !== '`' || !rawInfo.includes('`')) {
          const info = rawInfo.trim();
          const lang = (info.split(/\s+/)[0] || '').trim();
          const bodyStart = nlIdx === -1 ? len : nlIdx + 1;
          let scan = bodyStart;
          let closed = false;
          let bodyEnd = len;
          let blockEnd = len;

          while (scan <= len) {
            if (scan === len) {
              bodyEnd = len;
              blockEnd = len;
              break;
            }
            const nextNl = src.indexOf('\n', scan);
            const curLineEnd = nextNl === -1 ? len : nextNl;
            const curLine = src.slice(scan, curLineEnd);
            const closeM = curLine.match(/^[ \t]*(`{3,}|~{3,})[ \t]*$/);
            if (closeM && closeM[1][0] === fenceChar && closeM[1].length >= fenceLen) {
              closed = true;
              bodyEnd = scan > bodyStart ? scan - 1 : bodyStart;
              blockEnd = nextNl === -1 ? len : nextNl;
              break;
            }
            if (nextNl === -1) {
              bodyEnd = len;
              blockEnd = len;
              break;
            }
            scan = nextNl + 1;
          }

          blocks.push({
            start: pos,
            end: blockEnd,
            info,
            lang,
            body: bodyEnd > bodyStart ? src.slice(bodyStart, bodyEnd) : '',
            closed,
          });
          pos = blockEnd < len && src[blockEnd] === '\n' ? blockEnd + 1 : blockEnd;
          continue;
        }
      }

      if (nlIdx === -1) break;
      pos = nlIdx + 1;
    }

    return blocks;
  }

  function parseFollowupLine(rawLine) {
    let line = String(rawLine || '').trim();
    if (!line) return null;
    line = line.replace(/^(?:[-*•]|\d+[.)])\s+/, '').trim();
    if (!line) return null;
    const sepMatch = line.match(/^([^|｜]+)[|｜](.+)$/);
    let label = '';
    let prompt = '';
    if (sepMatch) {
      label = sepMatch[1].trim().replace(/^["'`「『【\[]+|["'`」』】\]]+$/g, '').trim();
      prompt = sepMatch[2].trim();
    } else {
      prompt = line;
      label = line.length > 18 ? line.slice(0, 17).trim() + '…' : line;
    }
    if (!prompt) return null;
    if (!label) label = prompt.length > 18 ? prompt.slice(0, 17).trim() + '…' : prompt;
    return { label, prompt };
  }

  const SYS_MSG_INTRO_CANON =
    'The following is a <SYSTEM_MESSAGE> not actually sent by the user. ' +
    'It is provided by the system as important information to pay attention to.';
  const SYS_MSG_TAG_OPEN = '<SYSTEM_MESSAGE>';
  const SWARM_TUI_PREFIX = 'Run /swarm board (default shortcut ';

  const RE_SYS_TAG_BLOCK = /[ \t]*<SYSTEM_MESSAGE>[\s\S]*?<\/SYSTEM_MESSAGE>[ \t]*/g;
  const RE_FORK_NOTICE_BLOCK = /[ \t]*<fork_notice\b[^>]*>[\s\S]*?<\/fork_notice>[ \t]*/gi;
  const RE_SYS_INTRO_STREAM =
    /[ \t]*The following is a <SYSTEM_MESSAGE> not actually sent by the user\.\s*It is provided by the system as important information to pay attention to\.[ \t]*/g;
  const RE_SYS_INTRO_FINAL =
    /[ \t]*The following is a <SYSTEM_MESSAGE> not actually sent by the user\.(?:\s*It is provided by the system as important information to pay attention to\.|\s*It is provided by the system[^\n]*|[^\n]*(?:sender=system|priority=|\[Message\]|timestamp=|\d{2}:\d{2}:\d{2}Z)[^\n]*)?[ \t]*/g;
  const RE_SYS_MANGLED_RESIDUE =
    /(:::|^|\n)[ \t]*(?:\[Message\]\s+timestamp=)?(?:[0-9][0-9T:\-.Z]*)?[ \t]*sender=system[ \t]+priority=(?:MESSAGE_PRIORITY_[A-Z_]+)?[^\n]*(?:\n[ \t]*(?:<\/?SYSTEM_)?MESSAGE>[ \t]*)?/g;
  const RE_SWARM_TUI_LINE =
    /^[ \t]*Run \/swarm board \(default shortcut [^)\n]+\) to open the live board\.[ \t]*$/gm;
  const RE_SYS_UNCLOSED_TAIL_FINAL =
    /[ \t]*<SYSTEM_MESSAGE>[ \t]*(?:\n[ \t]*(?:\[Message\]|\[board\]|Reminder:|You have just started|\[quota\]|\[timer\])[\s\S]*|[ \t]*)$/;
  const RE_STARTS_WITH_SYS =
    /^[ \t\n]*(?:<SYSTEM_MESSAGE>|The following is a <SYSTEM_MESSAGE>|Run \/swarm board \(default shortcut )/;

  function maskInlineCodeSpansForFilter(text) {
    if (!text || !text.includes('`')) return { masked: text, spans: [] };
    const spans = [];
    const lines = text.split('\n');
    const outLines = new Array(lines.length);
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      if (!line.includes('`')) {
        outLines[li] = line;
        continue;
      }
      let out = '';
      let i = 0;
      const n = line.length;
      while (i < n) {
        if (line[i] !== '`') {
          out += line[i++];
          continue;
        }
        let openEnd = i;
        while (openEnd < n && line[openEnd] === '`') openEnd++;
        const ticks = openEnd - i;
        let j = openEnd;
        let matchEnd = -1;
        while (j < n) {
          if (line[j] !== '`') {
            j++;
            continue;
          }
          let closeEnd = j;
          while (closeEnd < n && line[closeEnd] === '`') closeEnd++;
          if (closeEnd - j === ticks) {
            matchEnd = closeEnd;
            break;
          }
          j = closeEnd;
        }
        if (matchEnd !== -1) {
          const idx = spans.length;
          spans.push(line.slice(i, matchEnd));
          out += `\x00SMIC_${idx}\x00`;
          i = matchEnd;
        } else {
          out += line.slice(i, openEnd);
          i = openEnd;
        }
      }
      outLines[li] = out;
    }
    return { masked: outLines.join('\n'), spans };
  }

  function unmaskInlineCodeSpansForFilter(text, spans) {
    if (!spans || !spans.length) return text;
    return text.replace(/\x00SMIC_(\d+)\x00/g, (_, idx) => spans[Number(idx)] || '');
  }

  function findPartialSysTailHoldLen(text) {
    let maxHold = 0;
    const targets = [SYS_MSG_INTRO_CANON, SYS_MSG_TAG_OPEN];
    for (let t = 0; t < targets.length; t++) {
      const target = targets[t];
      const lim = Math.min(text.length, target.length - 1);
      for (let k = lim; k > maxHold; k--) {
        if (target.startsWith(text.slice(text.length - k))) {
          maxHold = k;
          break;
        }
      }
    }
    return maxHold;
  }

  function stripInternalSystemMessages(rawMd, isStreaming = false) {
    const norm = String(rawMd || '').replace(/\r\n/g, '\n');
    if (!norm) return '';

    const fenced = scanFencedCodeBlocks(norm);
    const segs = [];
    let cursor = 0;
    for (let i = 0; i < fenced.length; i++) {
      const blk = fenced[i];
      if (blk.start > cursor) {
        segs.push({ fenced: false, text: norm.slice(cursor, blk.start) });
      }
      segs.push({ fenced: true, text: norm.slice(blk.start, blk.end) });
      cursor = blk.end;
    }
    if (cursor < norm.length) {
      segs.push({ fenced: false, text: norm.slice(cursor) });
    }

    const outParts = [];
    const lastIdx = segs.length - 1;
    for (let idx = 0; idx < segs.length; idx++) {
      const seg = segs[idx];
      if (seg.fenced) {
        outParts.push(seg.text);
        continue;
      }
      const isTail = idx === lastIdx;
      const startedWithSys = idx === 0 && RE_STARTS_WITH_SYS.test(seg.text);
      const { masked: initialMasked, spans } = maskInlineCodeSpansForFilter(seg.text);
      let masked = initialMasked;

      if (isStreaming && isTail) {
        const lastNl = masked.lastIndexOf('\n');
        const tailLine = masked.slice(lastNl + 1);
        const btPos = tailLine.indexOf('`');
        if (btPos !== -1) {
          const afterBt = tailLine.slice(btPos + 1);
          const needles = [SYS_MSG_TAG_OPEN, 'The following is a ', SWARM_TUI_PREFIX];
          let cutRel = -1;
          for (let ni = 0; ni < needles.length; ni++) {
            const p = afterBt.indexOf(needles[ni]);
            if (p !== -1 && (cutRel === -1 || p < cutRel)) cutRel = p;
          }
          if (cutRel !== -1) {
            masked = masked.slice(0, lastNl + 1 + btPos + 1 + cutRel);
          } else {
            const holdBt = findPartialSysTailHoldLen(afterBt);
            if (holdBt > 0) masked = masked.slice(0, masked.length - holdBt);
          }
        }
      }

      const beforeClean = masked;
      if (isStreaming) {
        masked = masked.replace(RE_SYS_INTRO_STREAM, '');
      } else {
        masked = masked.replace(RE_SYS_INTRO_FINAL, '');
        masked = masked.replace(RE_SYS_MANGLED_RESIDUE, '$1');
      }
      masked = masked.replace(RE_SYS_TAG_BLOCK, '');
      masked = masked.replace(RE_FORK_NOTICE_BLOCK, '');
      masked = masked.replace(RE_SWARM_TUI_LINE, '');
      if (!isStreaming && isTail) {
        masked = masked.replace(RE_SYS_UNCLOSED_TAIL_FINAL, '');
      }

      let removedAny = masked !== beforeClean;

      if (isStreaming && isTail) {
        const holdLen = findPartialSysTailHoldLen(masked);
        if (holdLen > 0) {
          masked = masked.slice(0, masked.length - holdLen);
        }
        let unclosedPos = masked.indexOf(SYS_MSG_TAG_OPEN);
        if (unclosedPos !== -1) {
          if (masked.slice(0, unclosedPos).endsWith('The following is a ')) {
            unclosedPos -= 'The following is a '.length;
          }
          masked = masked.slice(0, unclosedPos);
          removedAny = true;
        }
        const lastNl = masked.lastIndexOf('\n');
        const lastLine = masked.slice(lastNl + 1);
        const lstripped = lastLine.replace(/^[ \t]+/, '');
        if (
          lstripped &&
          (lstripped.startsWith(SWARM_TUI_PREFIX) || SWARM_TUI_PREFIX.startsWith(lstripped))
        ) {
          masked = masked.slice(0, lastNl + 1);
        }
        const holdLen2 = findPartialSysTailHoldLen(masked);
        if (holdLen2 > 0) {
          masked = masked.slice(0, masked.length - holdLen2);
        }
      }

      if (removedAny) {
        masked = masked.replace(/\n{3,}/g, '\n\n');
        if (startedWithSys) {
          masked = masked.replace(/^\n+/, '');
        }
        if (isTail && !isStreaming) {
          masked = masked.replace(/[ \t\n]+$/, '');
        }
      }

      if (isStreaming && isTail) {
        masked = masked.replace(/[ \t\n]+$/, '');
      }

      outParts.push(unmaskInlineCodeSpansForFilter(masked, spans));
    }
    return outParts.join('');
  }

  function extractFollowupSuggestions(rawMd, isStreaming = false) {
    const normMd = stripInternalSystemMessages(rawMd, isStreaming);
    if (!normMd) return { cleanMd: '', suggestions: [] };

    const fenced = scanFencedCodeBlocks(normMd);
    const isInsideFence = (idx) => {
      for (let i = 0; i < fenced.length; i++) {
        if (idx >= fenced[i].start && idx < fenced[i].end) return true;
      }
      return false;
    };

    const suggestions = [];
    const seenPrompts = new Set();
    const removeRanges = [];
    const len = normMd.length;
    let pos = 0;

    while (pos < len) {
      const nlIdx = normMd.indexOf('\n', pos);
      const lineEnd = nlIdx === -1 ? len : nlIdx;
      const line = normMd.slice(pos, lineEnd);

      if (!isInsideFence(pos) && /^[ \t]*:::agy-next[ \t]*$/i.test(line)) {
        const blockStart = pos;
        const bodyStart = nlIdx === -1 ? len : nlIdx + 1;
        let scan = bodyStart;
        let blockEnd = len;
        const bodyLines = [];

        while (scan < len) {
          const nextNl = normMd.indexOf('\n', scan);
          const curEnd = nextNl === -1 ? len : nextNl;
          const curLine = normMd.slice(scan, curEnd);
          if (/^[ \t]*:::[ \t]*$/.test(curLine)) {
            blockEnd = nextNl === -1 ? len : nextNl + 1;
            break;
          }
          bodyLines.push(curLine);
          if (nextNl === -1) {
            blockEnd = len;
            break;
          }
          scan = nextNl + 1;
        }

        for (let li = 0; li < bodyLines.length && suggestions.length < 3; li++) {
          const parsed = parseFollowupLine(bodyLines[li]);
          if (parsed && !seenPrompts.has(parsed.prompt)) {
            seenPrompts.add(parsed.prompt);
            suggestions.push(parsed);
          }
        }
        removeRanges.push([blockStart, blockEnd]);
        pos = blockEnd;
        continue;
      }

      if (nlIdx === -1) break;
      pos = nlIdx + 1;
    }

    let cleanMd = normMd;
    if (removeRanges.length) {
      let rebuilt = '';
      let cursor = 0;
      for (let i = 0; i < removeRanges.length; i++) {
        const [rs, re] = removeRanges[i];
        rebuilt += normMd.slice(cursor, rs);
        cursor = re;
      }
      rebuilt += normMd.slice(cursor);
      cleanMd = rebuilt.replace(/\n{3,}/g, '\n\n').trimEnd();
    }

    // Suppress partial trailing `::` / `:::agy-next` prefix while streaming so raw tag never flashes
    if (isStreaming && !removeRanges.length && cleanMd) {
      const lastNl = cleanMd.lastIndexOf('\n');
      const tailStart = lastNl === -1 ? 0 : lastNl + 1;
      const tailLine = cleanMd.slice(tailStart);
      if (
        !isInsideFence(tailStart) &&
        /^[ \t]*:{2,3}(?:a(?:g(?:y(?:-?(?:n(?:e(?:x(?:t)?)?)?)?)?)?)?)?[ \t]*$/i.test(tailLine)
      ) {
        cleanMd = cleanMd.slice(0, lastNl === -1 ? 0 : lastNl).trimEnd();
      }
    }

    return { cleanMd, suggestions };
  }

  function stripFollowupSuggestions(rawMd) {
    return extractFollowupSuggestions(rawMd, false).cleanMd;
  }

  function applyFollowupSuggestionToComposer(item, btnEl) {
    if (!item || !item.prompt || !inputEl) return;
    const promptText = String(item.prompt).trim();
    if (!promptText) return;
    const curVal = String(inputEl.value || '');
    const curLines = curVal.split('\n').map((s) => s.trim()).filter(Boolean);
    if (curLines.includes(promptText)) {
      showToast('该指令已在输入框中');
      return;
    }
    inputEl.value = curVal.trim() ? `${curVal.replace(/\s+$/, '')}\n${promptText}` : promptText;
    resizeInput();
    saveDraftState();
    syncSendBtnState();
    if (btnEl) btnEl.classList.add('picked');
    showToast('已填入输入框，可修改或继续点选');
  }

  function renderFollowupBar(barEl, suggestions, isStreaming) {
    if (!barEl) return;
    if (isStreaming || !Array.isArray(suggestions) || !suggestions.length) {
      if (barEl._lastSig !== '') {
        barEl._lastSig = '';
        barEl.innerHTML = '';
        barEl.style.display = 'none';
      }
      return;
    }
    const sig = suggestions.map((s) => `${s.label}\x00${s.prompt}`).join('\x01');
    if (barEl._lastSig === sig) {
      barEl.style.display = 'flex';
      return;
    }
    barEl._lastSig = sig;
    barEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < suggestions.length; i++) {
      const item = suggestions[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'followup-pill no-focus-agent-input';
      btn.dataset.followupPrompt = item.prompt;
      btn.title = item.prompt;
      const glyph = document.createElement('span');
      glyph.className = 'followup-pill-glyph';
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = '↳';
      const lbl = document.createElement('span');
      lbl.className = 'followup-pill-label';
      lbl.textContent = item.label;
      btn.appendChild(glyph);
      btn.appendChild(lbl);
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        applyFollowupSuggestionToComposer(item, btn);
      };
      frag.appendChild(btn);
    }
    barEl.appendChild(frag);
    barEl.style.display = 'flex';
  }

  function extractInlineCodeSpans(rawLine, inlineCodes) {
    const s = String(rawLine || '');
    const len = s.length;
    let out = '';
    let i = 0;

    while (i < len) {
      if (s[i] !== '`') {
        out += s[i++];
        continue;
      }
      let openEnd = i;
      while (openEnd < len && s[openEnd] === '`') openEnd++;
      const tickCount = openEnd - i;

      let j = openEnd;
      let matchStart = -1;
      let matchEnd = -1;
      while (j < len) {
        if (s[j] !== '`') {
          j++;
          continue;
        }
        let closeEnd = j;
        while (closeEnd < len && s[closeEnd] === '`') closeEnd++;
        if (closeEnd - j === tickCount) {
          matchStart = j;
          matchEnd = closeEnd;
          break;
        }
        j = closeEnd;
      }

      if (matchStart !== -1) {
        let code = s.slice(openEnd, matchStart);
        if (code.length >= 2 && code[0] === ' ' && code[code.length - 1] === ' ' && /[^ ]/.test(code)) {
          code = code.slice(1, -1);
        }
        const idx = inlineCodes.length;
        inlineCodes.push(`<code class="inline-code">${escHtml(code)}</code>`);
        out += `\x00IC_${idx}\x00`;
        i = matchEnd;
      } else {
        out += s.slice(i, openEnd);
        i = openEnd;
      }
    }
    return out;
  }

  function buildMermaidWidget() {
    const card = document.createElement('div');
    card.className = 'mermaid-card';

    const bar = document.createElement('div');
    bar.className = 'code-card-bar mermaid-card-bar';

    const titleWrap = document.createElement('span');
    titleWrap.className = 'mermaid-card-title-wrap';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'mermaid-card-title';
    titleSpan.textContent = '◇ mermaid';
    const metaSpan = document.createElement('span');
    metaSpan.className = 'mermaid-card-meta';
    titleWrap.appendChild(titleSpan);
    titleWrap.appendChild(metaSpan);

    const actions = document.createElement('div');
    actions.className = 'code-bar-actions';

    const diagramBtn = document.createElement('button');
    diagramBtn.type = 'button';
    diagramBtn.className = 'code-bar-btn';
    diagramBtn.textContent = '图表';

    const sourceBtn = document.createElement('button');
    sourceBtn.type = 'button';
    sourceBtn.className = 'code-bar-btn active';
    sourceBtn.textContent = '</> 源码';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-bar-btn';
    copyBtn.textContent = '复制';

    actions.appendChild(diagramBtn);
    actions.appendChild(sourceBtn);
    actions.appendChild(copyBtn);
    bar.appendChild(titleWrap);
    bar.appendChild(actions);

    const stageWrap = document.createElement('div');
    stageWrap.className = 'mermaid-stage-wrap is-measuring';

    const stageEl = document.createElement('div');
    stageEl.className = 'mermaid-stage pele';
    stageWrap.appendChild(stageEl);

    const errorNote = document.createElement('div');
    errorNote.className = 'mermaid-error-note';
    errorNote.style.display = 'none';

    const preEl = document.createElement('pre');
    preEl.className = 'mermaid-source';
    const codeEl = document.createElement('code');
    preEl.appendChild(codeEl);

    card.appendChild(bar);
    card.appendChild(stageWrap);
    card.appendChild(errorNote);
    card.appendChild(preEl);

    let inst = null;
    let destroyed = false;
    let userMode = 'auto'; // 'auto' | 'diagram' | 'source'
    let hasValidRender = false;
    let lastErrorText = '';
    let latestSource = '';
    let submittedSource = '';
    let isClosed = false;
    let isStreaming = false;
    let pendingTimer = null;
    let mountRequested = false;

    function syncVisualState() {
      if (destroyed) return;
      const showDiagram =
        userMode === 'diagram'
          ? (hasValidRender || Boolean(inst))
          : (userMode === 'auto' && hasValidRender);

      stageWrap.classList.toggle('is-streaming', Boolean(isStreaming && !isClosed));

      if (showDiagram) {
        stageWrap.classList.remove('is-measuring', 'is-hidden');
        preEl.style.display = 'none';
        diagramBtn.classList.add('active');
        sourceBtn.classList.remove('active');
      } else {
        preEl.style.display = 'block';
        if (userMode === 'source') {
          stageWrap.classList.remove('is-measuring');
          stageWrap.classList.add('is-hidden');
        } else {
          stageWrap.classList.remove('is-hidden');
          stageWrap.classList.add('is-measuring');
        }
        sourceBtn.classList.add('active');
        diagramBtn.classList.remove('active');
      }

      if (lastErrorText && (!isStreaming || isClosed) && !showDiagram) {
        errorNote.textContent = `语法暂未解析：${lastErrorText}`;
        errorNote.style.display = 'block';
      } else {
        errorNote.style.display = 'none';
      }

      if (!hasValidRender) {
        if (isStreaming && !isClosed) metaSpan.textContent = '生成中…';
        else if (lastErrorText) metaSpan.textContent = '源码回退';
        else if (latestSource.trim()) metaSpan.textContent = '渲染中…';
        else metaSpan.textContent = '';
      }
    }

    function formatErrLine(err) {
      const msg = err instanceof Error ? err.message : String(err || '');
      return msg.split('\n').map((s) => s.trim()).filter(Boolean)[0] || '图表语法未完成';
    }

    function mountOrUpdateNow() {
      pendingTimer = null;
      if (destroyed) return;
      const src = latestSource.trim();
      if (!src) {
        syncVisualState();
        return;
      }
      if (inst) {
        if (submittedSource !== src) {
          submittedSource = src;
          inst.update(src);
        }
        syncVisualState();
        return;
      }
      if (mountRequested) return;
      mountRequested = true;
      loadPeleEngine()
        .then((peleApi) => {
          mountRequested = false;
          if (destroyed) return;
          const curSrc = latestSource.trim();
          if (!curSrc) return;
          submittedSource = curSrc;
          inst = peleApi.mount(stageEl, curSrc, {
            zoom: 'auto',
            links: false,
            images: false,
            autoDirection: true,
            directionBreakpoint: 640,
            onRender: (res) => {
              if (destroyed) return;
              const wasFirst = !hasValidRender;
              hasValidRender = true;
              lastErrorText = '';
              if (res && res.type) {
                metaSpan.textContent = String(res.type);
              }
              syncVisualState();
              if (wasFirst && inst) {
                requestAnimationFrame(() => {
                  if (!destroyed && inst) {
                    try { inst.refresh(); } catch (_) {}
                  }
                });
              }
            },
            onError: (err) => {
              if (destroyed) return;
              lastErrorText = formatErrLine(err);
              syncVisualState();
            },
          });
          // Sync if source advanced while script was loading
          if (latestSource.trim() && latestSource.trim() !== submittedSource && inst) {
            submittedSource = latestSource.trim();
            inst.update(submittedSource);
          }
          syncVisualState();
        })
        .catch((err) => {
          mountRequested = false;
          if (destroyed) return;
          lastErrorText = formatErrLine(err);
          syncVisualState();
        });
    }

    diagramBtn.onclick = () => {
      userMode = 'diagram';
      mountOrUpdateNow();
      syncVisualState();
      if (inst) {
        requestAnimationFrame(() => {
          if (!destroyed && inst) {
            try { inst.refresh(); } catch (_) {}
          }
        });
      }
    };

    sourceBtn.onclick = () => {
      userMode = 'source';
      syncVisualState();
    };

    copyBtn.onclick = () => {
      copyTextRobust(latestSource).then(() => {
        copyBtn.textContent = '已复制';
        setTimeout(() => { copyBtn.textContent = '复制'; }, 1400);
      });
    };

    card.__updateMermaid = (rawBody, opts = {}) => {
      if (destroyed) return;
      const cleanBody = String(rawBody || '').replace(/\n$/, '');
      isClosed = Boolean(opts.closed);
      isStreaming = Boolean(opts.streaming);
      if (cleanBody !== latestSource) {
        latestSource = cleanBody;
        codeEl.textContent = cleanBody;
      }
      if (!latestSource.trim()) {
        syncVisualState();
        return;
      }
      if (isStreaming && !isClosed) {
        if (!pendingTimer) {
          pendingTimer = setTimeout(mountOrUpdateNow, 80);
        }
        syncVisualState();
      } else {
        if (pendingTimer) {
          clearTimeout(pendingTimer);
          pendingTimer = null;
        }
        mountOrUpdateNow();
      }
    };

    card.__destroyMermaid = () => {
      destroyed = true;
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        pendingTimer = null;
      }
      if (inst) {
        try { inst.destroy(); } catch (_) {}
        inst = null;
      }
    };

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
    // v74 power: with coalesced (66-260ms) render slots a single slot can carry hundreds of new
    // codepoints; cap the fade wave at ~4 spans per text node instead of one span per 5 chars,
    // which cut style/layerize work proportionally while still reading as a soft wave.
    const step = Math.max(STREAM_CHUNK_CODEPOINTS, Math.ceil(cps.length / 4));
    if (cps.length <= step) return [str];
    const out = [];
    for (let i = 0; i < cps.length; i += step) {
      out.push(cps.slice(i, i + step).join(''));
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
      if (p && p.closest('.code-card-bar, .code-card pre, .mermaid-card, .katex, .math-block, .inline-img-bar, button, summary')) continue;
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
    if (!rawMd || !String(rawMd).trim()) {
      streamMap.clear();
      if (isStreaming && !hasReasoningVisible) {
        const label = customPlaceholder || '思考中…';
        const ph = getOrUpdateMdNode(
          mdMap,
          'placeholder',
          `<span data-stream-placeholder="1" style="color:var(--text-muted);font-size:14px">${escHtml(label)}</span>`,
          false
        );
        syncContainerChildren(container, [ph]);
      } else {
        mdMap.delete('placeholder');
        syncContainerChildren(container, []);
      }
      const ownerWrapEmpty = container && container.parentElement && container.parentElement._agyRefs ? container.parentElement : null;
      if (ownerWrapEmpty && ownerWrapEmpty._agyRefs && ownerWrapEmpty._agyRefs.followupBar) {
        renderFollowupBar(ownerWrapEmpty._agyRefs.followupBar, [], isStreaming);
      }
      return;
    }

    const extracted = extractFollowupSuggestions(rawMd, isStreaming);
    const normMd = extracted.cleanMd;
    const ownerWrap = container && container.parentElement && container.parentElement._agyRefs ? container.parentElement : null;
    if (ownerWrap && ownerWrap._agyRefs && ownerWrap._agyRefs.followupBar) {
      renderFollowupBar(ownerWrap._agyRefs.followupBar, extracted.suggestions, isStreaming);
    }
    if (!normMd || !normMd.trim()) {
      streamMap.clear();
      if (isStreaming && !hasReasoningVisible) {
        const label = customPlaceholder || '思考中…';
        const ph = getOrUpdateMdNode(
          mdMap,
          'placeholder',
          `<span data-stream-placeholder="1" style="color:var(--text-muted);font-size:14px">${escHtml(label)}</span>`,
          false
        );
        syncContainerChildren(container, [ph]);
      } else {
        mdMap.delete('placeholder');
        syncContainerChildren(container, []);
      }
      return;
    }
    const desiredNodes = [];
    const fencedBlocks = scanFencedCodeBlocks(normMd);
    const rAfBatch = { chunkIndex: 0 };
    let lastIdx = 0;
    let segIdx = 0;

    for (let bi = 0; bi < fencedBlocks.length; bi++) {
      const blk = fencedBlocks[bi];
      const lowLang = blk.lang.toLowerCase();
      const isLegacySpec = blk.closed && lowLang === 'a2ui';
      const isLiveHtml = blk.closed && isRunnableHtmlSnippet(blk.lang, blk.body);
      const isMermaid = lowLang === 'mermaid';

      if (!isLegacySpec && !isLiveHtml && !isMermaid) {
        continue;
      }

      const before = normMd.slice(lastIdx, blk.start);
      if (before.trim()) {
        desiredNodes.push(
          getOrUpdateMdNode(mdMap, `md-${segIdx}`, markdownToHtml(before), isStreaming, streamMap, rAfBatch, seedExistingStream)
        );
      }

      let widgetEl;
      if (isMermaid) {
        const cacheKey = `mermaid::${segIdx}`;
        widgetEl = widgetMap.get(cacheKey);
        if (!widgetEl) {
          widgetEl = buildMermaidWidget();
          widgetMap.set(cacheKey, widgetEl);
        }
        widgetEl.__updateMermaid(blk.body, { closed: blk.closed, streaming: Boolean(isStreaming) });
      } else {
        const cacheKey = `${segIdx}::${blk.lang}::${blk.body.trim()}`;
        widgetEl = widgetMap.get(cacheKey);
        if (!widgetEl) {
          widgetEl = isLegacySpec ? buildLegacySpecCard(blk.body.trim()) : buildRunnableHtmlWidget(blk.body);
          widgetMap.set(cacheKey, widgetEl);
        }
      }
      desiredNodes.push(widgetEl);
      segIdx++;
      lastIdx = blk.end;
    }

    const tail = normMd.slice(lastIdx);
    if (tail.trim()) {
      desiredNodes.push(
        getOrUpdateMdNode(mdMap, `md-${segIdx}`, markdownToHtml(tail), isStreaming, streamMap, rAfBatch, seedExistingStream)
      );
    }

    const desiredSet = new Set(desiredNodes);
    for (const [k, el] of widgetMap.entries()) {
      if (!desiredSet.has(el) && typeof el.__destroyMermaid === 'function') {
        el.__destroyMermaid();
        widgetMap.delete(k);
      }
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

  // v74 power-saving: streaming re-parses the whole reply on every render, so cache the two
  // expensive pure functions (hljs highlight / KaTeX renderToString) in small LRU maps.
  const HLJS_MEMO = new Map();
  const KATEX_MEMO = new Map();
  function memoLruGet(map, key) {
    const v = map.get(key);
    if (v !== undefined) {
      map.delete(key);
      map.set(key, v);
    }
    return v;
  }
  function memoLruSet(map, key, val, max) {
    map.set(key, val);
    if (map.size > max) map.delete(map.keys().next().value);
  }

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
        const memoKey = cleanCode.length < 120000 ? `${norm}\x00${cleanCode}` : '';
        const hit = memoKey ? memoLruGet(HLJS_MEMO, memoKey) : undefined;
        if (hit !== undefined) {
          codeHtml = hit;
          langCls = ` class="hljs language-${escHtml(norm)}"`;
        } else {
          try {
            codeHtml = window.hljs.highlight(cleanCode, { language: norm, ignoreIllegals: true }).value;
            langCls = ` class="hljs language-${escHtml(norm)}"`;
            if (memoKey) memoLruSet(HLJS_MEMO, memoKey, codeHtml, 160);
          } catch (_) {}
        }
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
    const katexMemoKey = `${displayMode ? 'D' : 'I'}\x00${clean}`;
    const katexHit = memoLruGet(KATEX_MEMO, katexMemoKey);
    if (katexHit !== undefined) return katexHit;
    if (typeof window !== 'undefined' && window.katex && typeof window.katex.renderToString === 'function') {
      try {
        const rendered = window.katex.renderToString(clean, {
          displayMode: Boolean(displayMode),
          throwOnError: false,
          strict: false,
          trust: false,
        });
        const wrapped = displayMode
          ? `<div class="math-block">${rendered}</div>`
          : `<span class="math-inline">${rendered}</span>`;
        memoLruSet(KATEX_MEMO, katexMemoKey, wrapped, 300);
        return wrapped;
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
    // 1. Protect inline code spans FIRST on raw text (CommonMark multi-backtick compliant so ```` ```mermaid ```` stays intact)
    const inlineCodes = [];
    let raw = extractInlineCodeSpans(rawLine, inlineCodes);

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
    const normMd = String(md || '').replace(/\r\n/g, '\n');
    const codeBlocks = [];
    const fenced = scanFencedCodeBlocks(normMd);
    let text = '';
    if (fenced.length) {
      let curPos = 0;
      for (let fi = 0; fi < fenced.length; fi++) {
        const blk = fenced[fi];
        text += normMd.slice(curPos, blk.start);
        const i = codeBlocks.length;
        codeBlocks.push(buildCodeCardHtml(blk.info, blk.body));
        text += `\x00CB_${i}\x00`;
        curPos = blk.end;
      }
      text += normMd.slice(curPos);
    } else {
      text = normMd;
    }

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

  const RETIRED_MINIAPP_IDS = new Set(['swarm-monitor', 'arsenal-launchpad', 'canvas-lab']);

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
  let latestContextUsage = null;
  let apiContextSupported = null;
  let ctxFetchSeq = 0;
  let ctxBarScale = 'window'; // 'window' | 'used'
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

  function isBenignAbortError(err) {
    if (!err) return false;
    if (typeof err === 'string') {
      return /^(request\s+)?(cancel(led|ed)?|abort(ed)?|user\s+aborted|已取消)$/i.test(err.trim());
    }
    if (typeof err === 'object') {
      if (err.cancelled === true || err.canceled === true || err.aborted === true) return true;
      if (err.stopReason === 'cancelled' || err.stopReason === 'canceled') return true;
      const name = String(err.name || '').trim();
      if (name === 'AbortError' || name === 'CancelledError') return true;
      if (err.code === -32800 || err.code === 'ERR_CANCELED' || err.code === 'ABORT_ERR') return true;
      const msg = String(err.message || err.reason || '').trim();
      if (msg && /^(request\s+)?(cancel(led|ed)?|abort(ed)?|user\s+aborted|已取消)$/i.test(msg)) {
        return true;
      }
    }
    return false;
  }

  function formatClientError(err, fallback = '未知异常') {
    if (err === null || err === undefined) return fallback;
    if (typeof err === 'string') {
      const trimmed = err.trim();
      if (!trimmed) return fallback;
      if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
        try {
          const parsed = JSON.parse(trimmed);
          const extracted = formatClientError(parsed, '');
          if (extracted) return extracted;
        } catch (_) {}
      }
      return trimmed;
    }
    if (typeof err === 'number' || typeof err === 'boolean') {
      return String(err);
    }
    if (typeof err === 'object') {
      const prefixes = [];
      if (err.code !== undefined && err.code !== null && String(err.code).trim() !== '') {
        prefixes.push(`code=${String(err.code).trim()}`);
      }
      if (
        err.status !== undefined &&
        err.status !== null &&
        String(err.status).trim() !== '' &&
        String(err.status).trim() !== String(err.code || '').trim()
      ) {
        const stTxt = String(err.statusText || '').trim();
        prefixes.push(`HTTP ${String(err.status).trim()}${stTxt ? ' ' + stTxt : ''}`);
      }

      let primary = '';
      for (const key of ['message', 'detail', 'reason', 'error', 'description']) {
        const val = err[key];
        if (val === undefined || val === null) continue;
        if (typeof val === 'object') {
          const nested = formatClientError(val, '');
          if (nested) {
            primary = nested;
            break;
          }
        } else {
          const s = String(val).trim();
          if (s && s !== '[object Object]') {
            if (s.startsWith('{') && s.endsWith('}')) {
              const nested = formatClientError(s, '');
              primary = nested || s;
            } else {
              primary = s;
            }
            break;
          }
        }
      }

      let dataTxt = '';
      if (err.data !== undefined && err.data !== null) {
        dataTxt = formatClientError(err.data, '');
      }

      let body = primary;
      if (body && dataTxt && !body.includes(dataTxt)) {
        body = `${body} (${dataTxt})`;
      } else if (!body && dataTxt) {
        body = dataTxt;
      }

      const name = String(err.name || '').trim();
      if (!body && name && name !== 'Error' && name !== 'Object') {
        body = name === 'TimeoutError' ? 'TimeoutError（请求超时）' : name;
      }

      if (body && prefixes.length) {
        return `${prefixes.join(' ')}: ${body}`;
      }
      if (body) return body;
      if (prefixes.length) return prefixes.join(' ');

      try {
        const dumped = JSON.stringify(err);
        if (dumped && dumped !== '{}' && dumped !== '[]' && dumped !== 'null') {
          return dumped.slice(0, 320);
        }
      } catch (_) {}
      return fallback;
    }
    const str = String(err).trim();
    return str && str !== '[object Object]' ? str : fallback;
  }

  function normalizeErrorDeltaText(delta) {
    if (typeof delta !== 'string' || !delta) return '';
    const m = delta.match(/^(\s*)⚠️\s*请求异常:\s*`([^`]*)`(\s*)$/);
    if (!m) return delta;
    const lead = m[1] || '';
    const inner = (m[2] || '').trim();
    const trail = m[3] || '';
    if (!inner) {
      return `${lead}⚠️ 请求等待超时（旧后端 30 分钟固定超时已触发；如后台仍在输出请稍候，空闲时点侧边栏「重启服务端」启用新版修复）${trail}`;
    }
    if (inner.startsWith('{') && inner.endsWith('}')) {
      const pretty = formatClientError(inner, inner).replace(/`/g, "'");
      return `${lead}⚠️ 请求异常: \`${pretty}\`${trail}`;
    }
    return delta;
  }

  window.__agyErrorUtils = Object.freeze({
    formatClientError,
    isBenignAbortError,
    normalizeErrorDeltaText,
  });
  window.__agyRenderUtils = Object.freeze({
    renderRichContent,
    markdownToHtml,
    scanFencedCodeBlocks,
    stripInternalSystemMessages,
    extractFollowupSuggestions,
    stripFollowupSuggestions,
    renderFollowupBar,
  });

  function showToast(msg) {
    const text = typeof msg === 'string' ? msg.trim() : formatClientError(msg, '');
    if (!text) return;
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = text;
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
      // v76: Support leading remote slash command followed by `> ❝ 引用回复：` blocks
      // e.g. `/swarm 帮我分析\n\n> ❝ 引用回复：\n> 原文...`
      const slashQuoteMatch = normalized.match(/^(\/[a-zA-Z][a-zA-Z0-9_-]*(?:[^\n]*)?)\n+(> ❝\s*引用(?:\s*AI)?\s*回复[：:][\s\S]*)$/);
      if (slashQuoteMatch) {
        const parsedAfter = parseLeadingUserQuotes(slashQuoteMatch[2]);
        if (parsedAfter.quotes.length > 0) {
          const mergedBody = [slashQuoteMatch[1].trim(), parsedAfter.body].filter(Boolean).join('\n\n');
          return { quotes: parsedAfter.quotes, body: mergedBody };
        }
      }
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

  // =========================================================
  // v71: WeChat-Style Voice Bubble Player & Transcript Card
  // =========================================================
  let activeVoicePlayback = null;
  const VOICE_PLAY_SVG = '<svg class="voice-ico-play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z"/></svg>';
  const VOICE_PAUSE_SVG = '<svg class="voice-ico-pause" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/></svg>';
  const VOICE_RETRY_SVG = '<svg class="voice-ico-retry" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';
  const voiceRetryInFlightIds = new Set();

  function formatVoiceDuration(sec) {
    const s = Math.max(1, Math.round(Number(sec) || 1));
    if (s < 60) return `${s}"`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  }

  function formatVoiceRecTimer(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  }

  function normalizeVoicePeaks(rawPeaks, count = 18) {
    const src = [];
    if (Array.isArray(rawPeaks)) {
      for (const v of rawPeaks) {
        const n = Number(v);
        if (!Number.isNaN(n) && Number.isFinite(n)) {
          src.push(Math.max(0.14, Math.min(1, n)));
        }
      }
    }
    const base = src.length
      ? src
      : [0.24, 0.42, 0.68, 0.52, 0.84, 0.74, 0.46, 0.62, 0.9, 0.58, 0.72, 0.44, 0.66, 0.8, 0.5, 0.36, 0.54, 0.28];
    if (base.length === count) return base;
    const out = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.round((i * (base.length - 1)) / Math.max(1, count - 1));
      out.push(base[Math.max(0, Math.min(base.length - 1, idx))]);
    }
    return out;
  }

  function paintVoiceWaveProgress(bars, ratio) {
    if (!bars || !bars.length) return;
    const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
    const litCount = clamped <= 0 ? 0 : Math.ceil(clamped * bars.length);
    for (let i = 0; i < bars.length; i++) {
      bars[i].classList.toggle('played', i < litCount);
    }
  }

  function stopActiveVoicePlayback() {
    if (!activeVoicePlayback) return;
    const cur = activeVoicePlayback;
    activeVoicePlayback = null;
    if (cur.rafId) {
      cancelAnimationFrame(cur.rafId);
      cur.rafId = 0;
    }
    try {
      cur.audioEl.pause();
    } catch (_) {}
    if (cur.playBtn) {
      cur.playBtn.classList.remove('playing');
      cur.playBtn.setAttribute('aria-label', '播放语音');
    }
    if (cur.durEl) {
      cur.durEl.textContent = formatVoiceDuration(cur.totalSec);
    }
    paintVoiceWaveProgress(cur.bars, 0);
  }

  function summarizeVoiceTranscriptError(errDetail) {
    const raw = String(errDetail || '').trim();
    if (!raw) return '可重新生成底稿';
    const low = raw.toLowerCase();
    if (
      low.includes('unexpected_eof') ||
      low.includes('eof occurred') ||
      low.includes('ssl') ||
      low.includes('connection aborted') ||
      low.includes('connection reset') ||
      low.includes('connection refused') ||
      low.includes('remote end closed') ||
      low.includes('proxy')
    ) {
      return '网络/SSL 中断';
    }
    if (low.includes('timed out') || low.includes('timeout')) return '请求超时';
    if (low.includes('http 429') || low.includes('quota') || low.includes('rate')) return '接口限流';
    if (low.includes('http 500') || low.includes('http 502') || low.includes('http 503') || low.includes('http 504')) {
      return '服务临时异常';
    }
    if (low.includes('http 401') || low.includes('http 403') || low.includes('gemini_api_key')) return '密钥或权限异常';
    if (low.includes('audio file missing')) return '原声文件缺失';
    return '转写失败 · 可重转';
  }

  function updateVoiceTranscriptCard(cardEl, transcript, status, errDetail = '') {
    if (!cardEl) return;
    const clean = String(transcript || '').trim();
    const st = String(status || (clean ? 'done' : 'pending')).toLowerCase();
    const errText = String(errDetail || '').trim();
    cardEl.innerHTML = '';
    cardEl.classList.remove('pending', 'muted-note', 'is-retryable');
    cardEl.removeAttribute('role');
    cardEl.removeAttribute('tabindex');
    cardEl.removeAttribute('aria-label');
    cardEl.removeAttribute('title');
    cardEl._toggleable = false;
    cardEl._retryable = false;
    cardEl._toggleLabelEl = null;

    if (st === 'pending' && !clean) {
      cardEl.classList.add('pending');
      cardEl.classList.remove('expanded');
      const row = document.createElement('div');
      row.className = 'voice-transcript-pending-row';
      const dot = document.createElement('span');
      dot.className = 'voice-transcript-dot';
      dot.setAttribute('aria-hidden', 'true');
      const lbl = document.createElement('span');
      lbl.textContent = '后台生成精准底稿中…';
      row.appendChild(dot);
      row.appendChild(lbl);
      cardEl.appendChild(row);
      return;
    }

    if (clean) {
      const txtEl = document.createElement('div');
      txtEl.className = 'voice-transcript-text';
      txtEl.textContent = clean;
      cardEl.appendChild(txtEl);

      const isLong = clean.length > 36 || clean.includes('\n');
      const foot = document.createElement('div');
      foot.className = 'voice-transcript-foot';
      const leftTag = document.createElement('span');
      leftTag.textContent = '原声底稿';
      foot.appendChild(leftTag);

      if (isLong) {
        const tog = document.createElement('span');
        tog.className = 'voice-transcript-toggle';
        tog.textContent = cardEl.classList.contains('expanded') ? '收起 ▴' : '展开 ▾';
        foot.appendChild(tog);
        cardEl._toggleLabelEl = tog;
        cardEl._toggleable = true;
      } else {
        cardEl._toggleLabelEl = null;
        cardEl._toggleable = true;
      }
      cardEl.appendChild(foot);
      return;
    }

    cardEl.classList.add('muted-note');
    cardEl.classList.remove('expanded');
    if (st === 'error') {
      cardEl.classList.add('is-retryable');
      cardEl._retryable = true;
      cardEl.setAttribute('role', 'button');
      cardEl.setAttribute('tabindex', '0');
      cardEl.setAttribute('aria-label', '底稿转写暂不可用，点击重新转写');
      if (errText) cardEl.title = errText;

      const msgEl = document.createElement('div');
      msgEl.className = 'voice-transcript-err-msg';
      msgEl.textContent = '底稿转写暂不可用（原声已保留）';
      cardEl.appendChild(msgEl);

      const foot = document.createElement('div');
      foot.className = 'voice-transcript-foot';
      const reasonEl = document.createElement('span');
      reasonEl.className = 'voice-transcript-err-reason';
      reasonEl.textContent = summarizeVoiceTranscriptError(errText);
      const retryEl = document.createElement('span');
      retryEl.className = 'voice-transcript-retry-btn';
      retryEl.innerHTML = `${VOICE_RETRY_SVG}<span>重新转写</span>`;
      foot.appendChild(reasonEl);
      foot.appendChild(retryEl);
      cardEl.appendChild(foot);
      return;
    }

    cardEl.textContent = '（未检测到清晰语音）';
  }

  async function requestVoiceTranscriptRetry(userEl, cardEl) {
    if (!userEl || !cardEl) return false;
    const vn = userEl._voiceNote && typeof userEl._voiceNote === 'object' ? userEl._voiceNote : null;
    const vid = String((vn && vn.id) || userEl.dataset.voiceId || '').trim();
    const sid = String(currentSessionId || '').trim();
    if (!vid || !sid) {
      showToast('未找到语音标识，请刷新页面后重试');
      return false;
    }
    if (voiceRetryInFlightIds.has(vid) || (vn && vn.transcriptStatus === 'pending')) {
      return false;
    }
    if (!isVoiceRetrySupportedNow()) {
      showToast('后端更新待生效，请空闲时点侧边栏「重启服务端」后再重新转写');
      return false;
    }

    const prevStatus = (vn && vn.transcriptStatus) || 'error';
    const prevErr = (vn && vn.transcriptError) || '';
    voiceRetryInFlightIds.add(vid);
    applyVoiceTranscriptUpdate(vid, '', 'pending', '', '');
    try {
      const resp = await fetch('/api/voice/retry_transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, voiceId: vid }),
      });
      let data = null;
      try {
        data = await resp.json();
      } catch (_) {}
      if (!resp.ok || !data || !data.ok) {
        voiceRetryInFlightIds.delete(vid);
        if (resp.status === 404 && (!data || !data.error)) {
          serverSupportsVoiceRetry = false;
          applyVoiceTranscriptUpdate(vid, '', prevStatus, '', prevErr);
          showToast('后端尚未重启生效，请空闲时点侧边栏「重启服务端」后再试');
          return false;
        }
        applyVoiceTranscriptUpdate(vid, '', prevStatus, '', prevErr);
        showToast((data && data.error) || '发起重新转写失败，请稍后重试');
        return false;
      }
      return true;
    } catch (_) {
      voiceRetryInFlightIds.delete(vid);
      applyVoiceTranscriptUpdate(vid, '', prevStatus, '', prevErr);
      showToast('连接服务端失败，请稍后重试');
      return false;
    }
  }

  function upgradeVoiceTurnElement(userEl, serverVoiceNote) {
    if (!userEl || !serverVoiceNote || typeof serverVoiceNote !== 'object') return;
    const prevVn = userEl._voiceNote || {};
    const merged = {
      ...prevVn,
      ...serverVoiceNote,
      localBlobUrl: prevVn.localBlobUrl || serverVoiceNote.localBlobUrl || '',
    };
    userEl._voiceNote = merged;
    if (merged.id) userEl.dataset.voiceId = String(merged.id);
    const audioEl = userEl.querySelector('.voice-audio-el');
    if (audioEl && merged.url) {
      if (audioEl.paused) {
        audioEl.src = merged.url;
      } else {
        audioEl.dataset.pendingServerUrl = merged.url;
      }
    }
    const cardEl = userEl.querySelector('.voice-transcript-card');
    if (cardEl && (merged.transcript || (merged.transcriptStatus && merged.transcriptStatus !== 'pending'))) {
      updateVoiceTranscriptCard(cardEl, merged.transcript, merged.transcriptStatus, merged.transcriptError || '');
    }
  }

  function applyVoiceTranscriptUpdate(voiceId, transcript, status, model, errDetail = '') {
    const vid = String(voiceId || '').trim();
    if (!vid) return;
    const clean = String(transcript || '').trim();
    const st = String(status || (clean ? 'done' : 'empty'));
    const errText = st === 'error' ? String(errDetail || '').trim() : '';
    if (st !== 'pending') {
      voiceRetryInFlightIds.delete(vid);
    }
    for (let i = allSessionTurns.length - 1; i >= 0; i--) {
      const t = allSessionTurns[i];
      if (t && t.role === 'user' && t.voiceNote && t.voiceNote.id === vid) {
        t.voiceNote.transcript = clean;
        t.voiceNote.transcriptStatus = st;
        if (model) t.voiceNote.transcriptModel = model;
        if (errText) t.voiceNote.transcriptError = errText;
        else delete t.voiceNote.transcriptError;
        break;
      }
    }
    if (!chatEl) return;
    const target = chatEl.querySelector(`.msg-user[data-voice-id="${CSS.escape(vid)}"]`);
    if (!target) return;
    if (target._voiceNote) {
      target._voiceNote.transcript = clean;
      target._voiceNote.transcriptStatus = st;
      if (model) target._voiceNote.transcriptModel = model;
      if (errText) target._voiceNote.transcriptError = errText;
      else delete target._voiceNote.transcriptError;
    }
    const cardEl = target.querySelector('.voice-transcript-card');
    if (cardEl) {
      updateVoiceTranscriptCard(cardEl, clean, st, errText);
    }
    if (clean) {
      target._cleanText = clean;
    }
  }

  function appendTextWithSessionRefChips(container, rawText) {
    const str = String(rawText || '');
    const re = /@\[([^\]\n]{1,60})\]/g;
    let last = 0;
    let m;
    let matched = false;
    while ((m = re.exec(str)) !== null) {
      matched = true;
      if (m.index > last) {
        container.appendChild(document.createTextNode(str.slice(last, m.index)));
      }
      const chip = document.createElement('span');
      chip.className = 'user-session-ref-chip';
      chip.textContent = `@${m[1]}`;
      chip.title = `跨会话引用：${m[1]}`;
      container.appendChild(chip);
      last = m.index + m[0].length;
    }
    if (!matched) {
      container.textContent = str;
    } else if (last < str.length) {
      container.appendChild(document.createTextNode(str.slice(last)));
    }
  }

  function attachUserTurnForkButton(userEl, userOrd) {
    if (!userEl || typeof userOrd !== 'number' || Number.isNaN(userOrd) || userOrd < 0) return null;
    userEl.dataset.userOrd = String(userOrd);
    if (userEl._voiceNote) return null;
    const actionBar = userEl._actionBar || userEl.querySelector('.turn-actions.user');
    if (!actionBar) return null;
    const existing = actionBar.querySelector('.turn-fork-btn');
    if (existing) {
      existing._userOrd = userOrd;
      return existing;
    }
    const forkBtn = document.createElement('button');
    forkBtn.type = 'button';
    forkBtn.className = 'turn-action-btn turn-fork-btn no-focus-agent-input';
    forkBtn._userOrd = userOrd;
    forkBtn.innerHTML = `${ICON_FORK_EDIT}<span>编辑重发</span>`;
    forkBtn.title = '撤回/编辑此条并从此处开新分支重发（仅回溯上下文，不撤销已改磁盘文件）';
    forkBtn.setAttribute('aria-label', '编辑分叉重发');
    forkBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleInlineTurnForkEditor(userEl, forkBtn._userOrd, forkBtn);
    };
    const copyBtn = actionBar.querySelector('.turn-action-btn');
    if (copyBtn && copyBtn.parentNode) {
      copyBtn.parentNode.insertBefore(forkBtn, copyBtn);
    } else {
      actionBar.appendChild(forkBtn);
    }
    return forkBtn;
  }

  function attachAssistantTurnBranchButton(refs, userOrdOverride = null) {
    if (!refs || !refs.copyBar) return null;
    let ord = typeof userOrdOverride === 'number' && !Number.isNaN(userOrdOverride)
      ? userOrdOverride
      : (typeof refs.userOrd === 'number' && !Number.isNaN(refs.userOrd) ? refs.userOrd : null);
    if (ord === null) {
      const uCnt = allSessionTurns.filter((x) => x && x.role === 'user').length;
      if (uCnt <= 0) return null;
      ord = uCnt - 1;
    }
    if (ord < 0) return null;
    refs.userOrd = ord;
    const copyBar = refs.copyBar;
    const existing = copyBar.querySelector('.turn-fork-btn');
    if (existing) {
      existing._userOrd = ord;
      return existing;
    }
    let leftWrap = copyBar.querySelector('.turn-ai-left-actions');
    if (!leftWrap) {
      leftWrap = document.createElement('div');
      leftWrap.className = 'turn-ai-left-actions';
      const origCopyBtn = copyBar.querySelector('.turn-action-btn:not(.turn-tts-btn)');
      if (origCopyBtn) leftWrap.appendChild(origCopyBtn);
      copyBar.insertBefore(leftWrap, copyBar.firstChild);
    }
    const branchBtn = document.createElement('button');
    branchBtn.type = 'button';
    branchBtn.className = 'turn-action-btn turn-fork-btn no-focus-agent-input';
    branchBtn._userOrd = ord;
    branchBtn.innerHTML = `${ICON_BRANCH}<span>开分支</span>`;
    branchBtn.title = '从此条回复之后开平行对话分支（仅继承上下文，不撤销磁盘文件）';
    branchBtn.setAttribute('aria-label', '从此处开新分支');
    branchBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      requestForkTurn({
        sessionId: currentSessionId,
        turnIndex: branchBtn._userOrd + 1,
        switchOnly: true,
        triggerBtn: branchBtn,
      });
    };
    leftWrap.appendChild(branchBtn);
    return branchBtn;
  }

  function buildUserTurn(userText, opts = {}) {
    const cleanUser = String(userText || '').split('\n\n[A2UI 1.0 Render Hint:')[0];
    const vn = opts.voiceNote && typeof opts.voiceNote === 'object' ? { ...opts.voiceNote } : null;
    const u = document.createElement('div');
    u.className = 'msg-user';
    if (typeof opts.turnIdx === 'number' && !Number.isNaN(opts.turnIdx)) {
      u.dataset.turnIdx = String(opts.turnIdx);
    }
    const bubble = document.createElement('div');
    bubble.className = 'msg-user-bubble';

    if (vn) {
      bubble.classList.add('has-voice');
      u._voiceNote = vn;
      if (vn.id) u.dataset.voiceId = String(vn.id);

      const durSec = Math.max(0.6, Number(vn.durationSec) || 1);
      const peaks = normalizeVoicePeaks(vn.peaks, 18);
      const row = document.createElement('div');
      row.className = 'voice-bubble-row';
      const scaledW = Math.round(Math.min(260, Math.max(156, 156 + Math.log1p(durSec) * 28)));
      row.style.width = `${scaledW}px`;

      const audioEl = document.createElement('audio');
      audioEl.className = 'voice-audio-el';
      audioEl.preload = 'metadata';
      if (vn.url) audioEl.src = vn.url;
      else if (vn.localBlobUrl) audioEl.src = vn.localBlobUrl;

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'voice-play-btn no-focus-agent-input';
      playBtn.setAttribute('aria-label', '播放语音');
      playBtn.innerHTML = `${VOICE_PLAY_SVG}${VOICE_PAUSE_SVG}`;

      const wfEl = document.createElement('div');
      wfEl.className = 'voice-waveform no-focus-agent-input';
      wfEl.setAttribute('role', 'slider');
      wfEl.setAttribute('aria-label', '语音波形进度');
      const barEls = [];
      for (const pk of peaks) {
        const bar = document.createElement('span');
        bar.className = 'voice-wf-bar';
        bar.style.height = `${Math.round(5 + pk * 17)}px`;
        wfEl.appendChild(bar);
        barEls.push(bar);
      }

      const durEl = document.createElement('span');
      durEl.className = 'voice-duration';
      durEl.textContent = formatVoiceDuration(durSec);

      const syncEntryProgress = (entry) => {
        if (!entry || activeVoicePlayback !== entry) return;
        const total = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : durSec;
        const cur = Number.isFinite(audioEl.currentTime) ? audioEl.currentTime : 0;
        const ratio = total > 0 ? Math.min(1, cur / total) : 0;
        paintVoiceWaveProgress(barEls, ratio);
        const rem = Math.max(0, total - cur);
        durEl.textContent = rem > 0.3 ? formatVoiceDuration(rem) : formatVoiceDuration(total);
        if (!audioEl.paused && !audioEl.ended) {
          entry.rafId = requestAnimationFrame(() => syncEntryProgress(entry));
        }
      };

      const startPlayback = (seekRatio = null) => {
        if (isLiveCallBusyOrActiveNow()) {
          showToast('Live 实时通话进行中，暂不播放语音条');
          return;
        }
        const alreadyMine = activeVoicePlayback && activeVoicePlayback.audioEl === audioEl;
        if (!alreadyMine) {
          stopActiveVoicePlayback();
        }
        if (typeof stopActiveTts === 'function') {
          try { stopActiveTts(true, { forceRemoteStop: true, abortCurrentTurn: true }); } catch (_) {}
        }
        if (!audioEl.src) {
          const fallbackSrc = (u._voiceNote && (u._voiceNote.url || u._voiceNote.localBlobUrl)) || '';
          if (fallbackSrc) audioEl.src = fallbackSrc;
        }
        const entry = { audioEl, playBtn, bars: barEls, durEl, totalSec: durSec, rafId: 0 };
        activeVoicePlayback = entry;
        playBtn.classList.add('playing');
        playBtn.setAttribute('aria-label', '暂停语音');
        if (seekRatio !== null && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
          audioEl.currentTime = Math.max(0, Math.min(audioEl.duration - 0.05, seekRatio * audioEl.duration));
        }
        const p = audioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (activeVoicePlayback === entry) syncEntryProgress(entry);
          }).catch(() => {
            if (u._voiceNote && u._voiceNote.localBlobUrl && audioEl.src !== u._voiceNote.localBlobUrl) {
              audioEl.src = u._voiceNote.localBlobUrl;
              audioEl.play().then(() => {
                if (activeVoicePlayback === entry) syncEntryProgress(entry);
              }).catch(() => {
                stopActiveVoicePlayback();
                showToast('音频播放失败，请稍后重试');
              });
            } else {
              stopActiveVoicePlayback();
              showToast('音频加载失败（如刚更新后端请空闲时点「重启服务端」）');
            }
          });
        } else {
          syncEntryProgress(entry);
        }
      };

      audioEl.addEventListener('ended', () => {
        if (activeVoicePlayback && activeVoicePlayback.audioEl === audioEl) {
          stopActiveVoicePlayback();
        }
        if (audioEl.dataset.pendingServerUrl) {
          audioEl.src = audioEl.dataset.pendingServerUrl;
          delete audioEl.dataset.pendingServerUrl;
        }
      });
      audioEl.addEventListener('pause', () => {
        if (audioEl.dataset.pendingServerUrl) {
          audioEl.src = audioEl.dataset.pendingServerUrl;
          delete audioEl.dataset.pendingServerUrl;
        }
        if (activeVoicePlayback && activeVoicePlayback.audioEl === audioEl && !audioEl.ended) {
          if (activeVoicePlayback.rafId) {
            cancelAnimationFrame(activeVoicePlayback.rafId);
            activeVoicePlayback.rafId = 0;
          }
          playBtn.classList.remove('playing');
          playBtn.setAttribute('aria-label', '播放语音');
        }
      });
      audioEl.addEventListener('error', () => {
        if (u._voiceNote && u._voiceNote.localBlobUrl && audioEl.src !== u._voiceNote.localBlobUrl) {
          audioEl.src = u._voiceNote.localBlobUrl;
        }
      });

      playBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (activeVoicePlayback && activeVoicePlayback.audioEl === audioEl && !audioEl.paused) {
          audioEl.pause();
          return;
        }
        startPlayback(null);
      });

      wfEl.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const rect = wfEl.getBoundingClientRect();
        const ratio = rect.width > 0 ? Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) : 0;
        paintVoiceWaveProgress(barEls, ratio);
        if (activeVoicePlayback && activeVoicePlayback.audioEl === audioEl && !audioEl.paused) {
          const total = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : durSec;
          audioEl.currentTime = ratio * total;
        } else {
          startPlayback(ratio);
        }
      });

      row.appendChild(audioEl);
      row.appendChild(playBtn);
      row.appendChild(wfEl);
      row.appendChild(durEl);
      bubble.appendChild(row);

      const strippedExtra = cleanUser.replace(/^\[语音条\s*\d+(?:\.\d+)?s?\]\s*/i, '').trim();
      if (strippedExtra) {
        const extraEl = document.createElement('div');
        extraEl.className = 'voice-extra-text';
        extraEl.textContent = strippedExtra;
        bubble.appendChild(extraEl);
      }
    } else {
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
          appendTextWithSessionRefChips(bodyEl, parsed.body);
          bubble.appendChild(bodyEl);
        }
      } else {
        appendTextWithSessionRefChips(bubble, cleanUser);
      }
    }

    u.appendChild(bubble);

    if (vn) {
      const trCard = document.createElement('div');
      trCard.className = 'voice-transcript-card';
      updateVoiceTranscriptCard(
        trCard,
        vn.transcript || '',
        vn.transcriptStatus || (vn.transcript ? 'done' : 'pending'),
        vn.transcriptError || ''
      );
      const handleTrCardActivate = (e) => {
        const sel = window.getSelection ? window.getSelection() : null;
        if (sel && !sel.isCollapsed && String(sel).trim().length > 0) return;
        if (trCard._retryable) {
          e.preventDefault();
          e.stopPropagation();
          requestVoiceTranscriptRetry(u, trCard);
          return;
        }
        if (!trCard._toggleable) return;
        e.stopPropagation();
        const nextExp = !trCard.classList.contains('expanded');
        trCard.classList.toggle('expanded', nextExp);
        if (trCard._toggleLabelEl) {
          trCard._toggleLabelEl.textContent = nextExp ? '收起 ▴' : '展开 ▾';
        }
      };
      trCard.addEventListener('click', handleTrCardActivate);
      trCard.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && trCard._retryable) {
          handleTrCardActivate(e);
        }
      });
      u.appendChild(trCard);
    }

    const actionBar = buildCopyActionBar('user', () => {
      if (u._voiceNote && String(u._voiceNote.transcript || '').trim()) {
        return String(u._voiceNote.transcript).trim();
      }
      return u._cleanText || cleanUser;
    });
    if (opts.queued) {
      u.classList.add('queued-turn');
      const copyBtn = actionBar.querySelector('.turn-action-btn');
      const stSpan = document.createElement('span');
      stSpan.className = 'send-status queued';
      stSpan.title = '当前回复结束后自动发送';
      stSpan.innerHTML = `${ICON_QUEUE_CLOCK}<span>排队等待中</span>`;
      actionBar.insertBefore(stSpan, actionBar.firstChild);
      u._statusEl = stSpan;

      const btnGroup = document.createElement('div');
      btnGroup.className = 'queue-btn-group';
      if (typeof opts.onSteerNow === 'function') {
        const steerBtn = document.createElement('button');
        steerBtn.type = 'button';
        steerBtn.className = 'queue-steer-btn no-focus-agent-input';
        steerBtn.innerHTML = `${ICON_STEER_NOW}<span>立即发送</span>`;
        steerBtn.title = '不等排队、不断后台小蜜蜂，立即插入当前对话发送';
        steerBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          opts.onSteerNow();
        };
        btnGroup.appendChild(steerBtn);
        u._steerQueueBtn = steerBtn;
      }
      if (typeof opts.onCancelQueue === 'function') {
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'queue-cancel-btn no-focus-agent-input';
        cancelBtn.innerHTML = `${ICON_QUEUE_UNDO}<span>撤回</span>`;
        cancelBtn.title = '取消排队并退回输入框';
        cancelBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          opts.onCancelQueue();
        };
        btnGroup.appendChild(cancelBtn);
        u._cancelQueueBtn = cancelBtn;
      }
      if (copyBtn) {
        btnGroup.appendChild(copyBtn);
      }
      actionBar.appendChild(btnGroup);
    } else if (opts.optimistic) {
      const stSpan = document.createElement('span');
      stSpan.className = 'send-status';
      stSpan.textContent = '⟳ 发送中…';
      actionBar.insertBefore(stSpan, actionBar.firstChild);
      u._statusEl = stSpan;
    } else {
      // v85: Optional `< 1/2 >` sibling branch switcher + restrained monochrome inline edit-fork button
      const branchNav = opts.branchNav && Array.isArray(opts.branchNav.siblings) && opts.branchNav.siblings.length > 1
        ? opts.branchNav
        : null;
      if (branchNav) {
        const navPill = document.createElement('div');
        navPill.className = 'branch-nav-pill no-focus-agent-input';
        navPill.setAttribute('role', 'group');
        navPill.setAttribute('aria-label', `平行分支切换（第 ${branchNav.activeIdx + 1} / ${branchNav.siblings.length} 分支）`);

        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'branch-nav-btn no-focus-agent-input';
        prevBtn.innerHTML = ICON_CHEVRON_LEFT;
        prevBtn.title = '切换到上一个平行分支';
        prevBtn.setAttribute('aria-label', '上一个分支');
        prevBtn.disabled = branchNav.activeIdx <= 0;
        prevBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          const target = branchNav.siblings[branchNav.activeIdx - 1];
          if (target && target.sessionId && target.sessionId !== currentSessionId) {
            wsSend({ action: 'switch_session', sessionId: target.sessionId });
          }
        };

        const lbl = document.createElement('span');
        lbl.className = 'branch-nav-label';
        lbl.textContent = `${branchNav.activeIdx + 1}/${branchNav.siblings.length}`;

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'branch-nav-btn no-focus-agent-input';
        nextBtn.innerHTML = ICON_CHEVRON_RIGHT;
        nextBtn.title = '切换到下一个平行分支';
        nextBtn.setAttribute('aria-label', '下一个分支');
        nextBtn.disabled = branchNav.activeIdx >= branchNav.siblings.length - 1;
        nextBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          const target = branchNav.siblings[branchNav.activeIdx + 1];
          if (target && target.sessionId && target.sessionId !== currentSessionId) {
            wsSend({ action: 'switch_session', sessionId: target.sessionId });
          }
        };

        navPill.appendChild(prevBtn);
        navPill.appendChild(lbl);
        navPill.appendChild(nextBtn);
        actionBar.insertBefore(navPill, actionBar.firstChild);
      }

      if (typeof opts.userOrd === 'number' && opts.userOrd >= 0 && !vn) {
        u._actionBar = actionBar;
        attachUserTurnForkButton(u, opts.userOrd);
      }
    }
    u._actionBar = actionBar;
    u._cleanText = (vn && String(vn.transcript || '').trim()) || cleanUser;
    if (typeof opts.userOrd === 'number' && opts.userOrd >= 0) {
      u.dataset.userOrd = String(opts.userOrd);
    }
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

  function clearProseWaitingPlaceholder(refs) {
    if (!refs || !refs.prose) return;
    if (String(refs.rawText || '').trim()) return;
    const hasReasoning = Boolean(refs.thoughtWrap && refs.thoughtWrap.style.display !== 'none');
    if (hasReasoning || !refs.isStreaming) {
      renderRichContent(refs.prose, '', Boolean(refs.isStreaming), hasReasoning);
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
    const hasVisibleText = Boolean(String(refs.rawText || '').trim());
    if (refs.isStreaming && !hasVisibleText && refs.thoughtWrap && refs.prose) {
      if (refs.thoughtWrap.style.display === 'none') {
        const phSpan = refs.prose.querySelector('[data-stream-placeholder], span');
        if (phSpan && !/休眠|唤醒/.test(phSpan.textContent || '')) {
          phSpan.textContent = `等待模型深度推演… ${sec}s`;
          if (phSpan.parentElement && '_lastHtml' in phSpan.parentElement) {
            phSpan.parentElement._lastHtml = phSpan.parentElement.innerHTML;
          }
        }
      } else if (refs.prose.childElementCount > 0) {
        clearProseWaitingPlaceholder(refs);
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

  function pauseThoughtForText(refs, opts = {}) {
    const isEmptyGuard = Boolean(opts && opts.emptyGuard);
    if (!refs || (!isEmptyGuard && hasRunningTool(refs))) return;
    const wasRunning = Boolean(refs._timerId);
    stopThoughtTimer(refs);
    refs.thoughtWrap.classList.remove('streaming');
    if (refs.thoughtWrap.style.display !== 'none') {
      const computedSec = wasRunning && refs.startedAt
        ? Math.max(refs.elapsedSec || 1, Math.round((Date.now() - refs.startedAt) / 1000))
        : (refs.elapsedSec || 0);
      const sec = isEmptyGuard && refs.elapsedSec > 0 ? refs.elapsedSec : computedSec;
      refs.elapsedSec = sec;
      if (isEmptyGuard) {
        refs.thoughtLabel.textContent = sec > 0 ? `已完成思考 (用时 ${sec}s)` : '已完成思考';
      } else {
        refs.thoughtLabel.textContent = sec > 0 ? `正在生成回复… (已思考 ${sec}s)` : '正在生成回复…';
      }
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
    const hasVisibleInitialText = Boolean(String(turn.text || '').trim());
    const hasInitialRunningTool = initialTools.some(
      (t) => t && t.status !== 'completed' && t.status !== 'failed' && t.status !== 'error'
    );
    const isEmptyGuardPaused = Boolean(
      streaming && turn.emptyGuardPaused && !hasInitialRunningTool && turn.phase === 'text'
    );
    if (streaming && isEmptyGuardPaused) star.classList.remove('spinning');
    const serverStartedMs = turn.startedAt
      ? (turn.startedAt < 1e11 ? Math.round(turn.startedAt * 1000) : Math.round(turn.startedAt))
      : 0;
    const savedSec = Number(turn.elapsedSec) || 0;
    const liveSec = (streaming && serverStartedMs > 0)
      ? Math.max(savedSec, Math.max(1, Math.round((Date.now() - serverStartedMs) / 1000)))
      : savedSec;
    const isActivelyReasoning = Boolean(
      streaming && !isEmptyGuardPaused && (
        !hasVisibleInitialText ||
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
      } else if (isEmptyGuardPaused) {
        const dispSec = savedSec > 0 ? savedSec : (hasInitialReasoning ? liveSec : 0);
        thoughtLabel.textContent = dispSec > 0 ? `已完成思考 (用时 ${dispSec}s)` : '已完成思考';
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

    // v74: bottom "收起思考" so a long chain can be folded without scrolling back to its header.
    const thoughtFoot = document.createElement('div');
    thoughtFoot.className = 'thought-foot no-focus-agent-input';
    const thoughtFootBtn = document.createElement('button');
    thoughtFootBtn.type = 'button';
    thoughtFootBtn.className = 'thought-foot-btn no-focus-agent-input';
    thoughtFootBtn.setAttribute('aria-label', '收起思考链');
    thoughtFootBtn.innerHTML = `${ICON_CHEVRON}<span>收起思考</span>`;
    thoughtFoot.appendChild(thoughtFootBtn);
    thoughtWrap.appendChild(thoughtFoot);

    const prose = document.createElement('div');
    prose.className = 'prose';
    const seedExistingStream = Boolean(streaming && hasVisibleInitialText);
    renderRichContent(
      prose,
      turn.text || '',
      streaming,
      hasInitialReasoning,
      turn.optimistic ? '正在唤醒引擎…' : '',
      seedExistingStream
    );

    const copyBar = buildCopyActionBar('ai', () => stripFollowupSuggestions(refs.rawText) || stripInternalSystemMessages(prose.textContent || '', false));
    const followupBar = document.createElement('div');
    followupBar.className = 'followup-bar';
    followupBar.setAttribute('role', 'group');
    followupBar.setAttribute('aria-label', '下一步推进建议');
    followupBar.style.display = 'none';
    renderFollowupBar(followupBar, extractFollowupSuggestions(turn.text || '', streaming).suggestions, streaming);

    wrap.appendChild(hdr);
    wrap.appendChild(thoughtWrap);
    wrap.appendChild(prose);
    wrap.appendChild(copyBar);
    wrap.appendChild(followupBar);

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
      copyBar,
      userOrd: typeof turn.userOrd === 'number' && !Number.isNaN(turn.userOrd) ? turn.userOrd : null,
      ttsBtn: copyBar._ttsBtn || null,
      followupBar,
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
        refs._thoughtDirty = false;
        renderThoughtPanel(refs, {
          finalized: !refs.isStreaming,
          forceFetch: (refs.thoughtLangMode || 'orig') !== 'orig',
        });
      }
    };

    thoughtFootBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      collapseFoldableFromFoot({
        scroller: chatEl,
        footEl: thoughtFootBtn,
        headEl: thoughtHdr,
        collapse: () => {
          refs.userToggledThought = true;
          thoughtWrap.classList.remove('open');
        },
      });
      if (chatEl) lastObservedScrollTop = chatEl.scrollTop;
    });
    if (hasInitialReasoning) observeFoldableLength(thoughtWrap);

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

    if (!streaming && typeof refs.userOrd === 'number' && refs.userOrd >= 0) {
      attachAssistantTurnBranchButton(refs, refs.userOrd);
    }
    return refs;
  }

  function upsertToolChip(refs, tool, isLiveStream = true) {
    if (!refs || !tool) return;
    const tid = String(tool.id || '');
    if (!tid) return;
    refs.thoughtWrap.style.display = 'block';
    clearProseWaitingPlaceholder(refs);
    observeFoldableLength(refs.thoughtWrap);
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

  // =========================================================
  // v74 Power-Aware Streaming Render Scheduler
  // ---------------------------------------------------------
  // Old path: one full Markdown parse + DOM reconcile per rAF (60-120 renders/s on a 120Hz OLED).
  // New path: coalesce deltas into adaptive slots (>=66ms, grows with measured render cost, max
  // 260ms), drop to 1.2s while the streaming bubble is scrolled off-screen, and skip thought
  // DOM work entirely while the thinking chain is collapsed (rendered on expand).
  // =========================================================
  const STREAM_RENDER_MIN_MS = 66;
  const STREAM_RENDER_MAX_MS = 260;
  const STREAM_RENDER_OFFSCREEN_MS = 1200;
  let streamViewIO = null;

  function ensureStreamViewObserved(refs) {
    if (!refs || !refs.wrap || refs._ioObserved || typeof IntersectionObserver !== 'function') return;
    if (!streamViewIO) {
      streamViewIO = new IntersectionObserver((entries) => {
        for (const en of entries) {
          const r = en.target && en.target._agyRefs;
          if (!r) continue;
          const wasOff = r._inView === false;
          r._inView = en.isIntersecting;
          // Came back on screen with a slow off-screen slot pending -> render promptly.
          if (wasOff && en.isIntersecting) {
            if (r._rafTimer) rescheduleStreamRenderSoon(r, 'text');
            if (r._thoughtRafTimer) rescheduleStreamRenderSoon(r, 'thought');
          }
        }
      }, { root: chatEl || null, rootMargin: '240px 0px 240px 0px' });
    }
    refs._ioObserved = true;
    streamViewIO.observe(refs.wrap);
  }

  function unobserveStreamView(refs) {
    if (!refs || !refs._ioObserved || !streamViewIO || !refs.wrap) return;
    try { streamViewIO.unobserve(refs.wrap); } catch (_) {}
    refs._ioObserved = false;
  }

  function streamSlotKeys(kind) {
    return kind === 'thought'
      ? { flag: '_thoughtRafId', timer: '_thoughtRafTimer', frame: '_thoughtRafFrame', cost: '_thoughtRenderCost', at: '_thoughtRenderAt', fn: '_thoughtRenderFn' }
      : { flag: '_rafId', timer: '_rafTimer', frame: '_rafFrame', cost: '_textRenderCost', at: '_textRenderAt', fn: '_textRenderFn' };
  }

  function cancelStreamRender(refs, kind) {
    if (!refs) return false;
    const k = streamSlotKeys(kind);
    const had = Boolean(refs[k.flag]);
    if (refs[k.timer]) clearTimeout(refs[k.timer]);
    if (refs[k.frame]) cancelAnimationFrame(refs[k.frame]);
    refs[k.timer] = 0;
    refs[k.frame] = 0;
    refs[k.flag] = 0;
    return had;
  }

  function runStreamSlot(refs, kind) {
    const k = streamSlotKeys(kind);
    refs[k.timer] = 0;
    refs[k.frame] = requestAnimationFrame(() => {
      refs[k.frame] = 0;
      refs[k.flag] = 0;
      const fn = refs[k.fn];
      if (typeof fn !== 'function') return;
      const t0 = performance.now();
      fn();
      const t1 = performance.now();
      const prev = refs[k.cost] || 0;
      refs[k.cost] = prev ? prev * 0.7 + (t1 - t0) * 0.3 : (t1 - t0);
      refs[k.at] = t1;
    });
  }

  function scheduleStreamRender(refs, kind, fn) {
    if (!refs) return;
    const k = streamSlotKeys(kind);
    refs[k.fn] = fn;
    if (refs[k.flag]) return;
    refs[k.flag] = 1;
    ensureStreamViewObserved(refs);
    let interval = Math.min(STREAM_RENDER_MAX_MS, Math.max(STREAM_RENDER_MIN_MS, (refs[k.cost] || 0) * 4));
    if (refs._inView === false) interval = STREAM_RENDER_OFFSCREEN_MS;
    // Debug/benchmark knob: window.__agyLegacyStreamRender = true restores per-frame rendering.
    if (window.__agyLegacyStreamRender === true) interval = 0;
    const wait = Math.max(0, (refs[k.at] || 0) + interval - performance.now());
    if (wait <= 4) {
      runStreamSlot(refs, kind);
    } else {
      refs[k.timer] = setTimeout(() => runStreamSlot(refs, kind), wait);
    }
  }

  function rescheduleStreamRenderSoon(refs, kind) {
    const k = streamSlotKeys(kind);
    if (!refs[k.timer]) return;
    clearTimeout(refs[k.timer]);
    runStreamSlot(refs, kind);
  }

  // =========================================================
  // v74 Bottom Fold for long thinking chains (main #chat + #swarm-drawer worker cards)
  // ---------------------------------------------------------
  // One shared ResizeObserver flags hosts taller than ~half a screen with `.is-long`; CSS only
  // shows the bottom "收起" button for open + long hosts. Hosts drop out of the observer as soon
  // as they disconnect (size goes to 0), so re-rendered history does not leak.
  // =========================================================
  let foldableLongRO = null;
  function foldableLongThresholdPx() {
    return Math.max(360, Math.round((window.innerHeight || 800) * 0.5));
  }
  function observeFoldableLength(hostEl) {
    if (!hostEl || hostEl._agyFoldObserved) return;
    if (typeof ResizeObserver !== 'function') {
      hostEl.classList.add('is-long');
      return;
    }
    if (!foldableLongRO) {
      foldableLongRO = new ResizeObserver((entries) => {
        const limit = foldableLongThresholdPx();
        for (const en of entries) {
          const host = en.target;
          if (!host.isConnected) {
            foldableLongRO.unobserve(host);
            host._agyFoldObserved = false;
            continue;
          }
          const h = en.contentRect ? en.contentRect.height : host.offsetHeight;
          const isLong = h > limit;
          if (host.classList.contains('is-long') !== isLong) host.classList.toggle('is-long', isLong);
        }
      });
    }
    hostEl._agyFoldObserved = true;
    foldableLongRO.observe(hostEl);
  }

  // Collapse from the bottom button and keep the (now collapsed) header exactly where the finger
  // tapped, so the reader never gets thrown somewhere unrelated in a long transcript.
  function collapseFoldableFromFoot({ scroller, footEl, headEl, collapse }) {
    const footTop = footEl ? footEl.getBoundingClientRect().top : 0;
    collapse();
    if (!scroller || !headEl || !footEl) return;
    const headTop = headEl.getBoundingClientRect().top;
    const scRect = scroller.getBoundingClientRect();
    // Never park the header under the sticky top edge of the scroller.
    const targetTop = Math.max(scRect.top + 8, Math.min(footTop, scRect.bottom - 60));
    const delta = headTop - targetTop;
    if (Math.abs(delta) > 1) scroller.scrollTop += delta;
  }

  function cleanupActiveTurnTimers() {
    if (!activeRefs) return;
    stopThoughtTimer(activeRefs);
    cancelStreamRender(activeRefs, 'text');
    cancelStreamRender(activeRefs, 'thought');
    unobserveStreamView(activeRefs);
    if (activeRefs._transDebounceTimer) {
      clearTimeout(activeRefs._transDebounceTimer);
      activeRefs._transDebounceTimer = 0;
    }
    if (ttsReaderPlugin && typeof ttsReaderPlugin.cleanupTurnTimers === 'function') {
      ttsReaderPlugin.cleanupTurnTimers(activeRefs);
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
      const turnUserOrds = computeTurnUserOrdinals(allSessionTurns);
      const cpByOrd = buildCompactionsByUserOrd(latestContextUsage);
      const branchSwitchersMap = computeBranchSwitchersForSession(currentSessionId);
      for (let idx = nextStart; idx < mountedStartIdx; idx++) {
        const t = allSessionTurns[idx];
        if (!t) continue;
        const zeroUserOrd = Math.max(0, (turnUserOrds[idx] || 1) - 1);
        if (t.role === 'user') {
          const uEl = buildUserTurn(t.text, {
            turnIdx: idx,
            userOrd: zeroUserOrd,
            branchNav: branchSwitchersMap.get(zeroUserOrd) || null,
            voiceNote: t.voiceNote || null,
          });
          uEl.dataset.turnIdx = String(idx);
          frag.appendChild(uEl);
        } else {
          const isFirstAiForOrd = idx === 0 || (allSessionTurns[idx - 1] && allSessionTurns[idx - 1].role === 'user');
          if (isFirstAiForOrd) {
            appendCompactionDividersForOrd(frag, cpByOrd.get(turnUserOrds[idx]));
          }
          const refs = buildAssistantTurn({ ...t, turnIdx: idx, userOrd: zeroUserOrd }, false);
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
    const curUserCnt = allSessionTurns.filter((x) => x && x.role === 'user').length;
    const curZeroOrd = curUserCnt > 0 ? curUserCnt - 1 : null;
    activeRefs = buildAssistantTurn({ thought: '', text: '', tools: [], reactive: isReactive, turnIdx: nextDomTurnIdx(), userOrd: curZeroOrd }, true);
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
  const RESTART_WAKE_GRACE_MS = 18000;
  const RESTART_GRACE_STORAGE_KEY = 'agy_expected_restart_until_v1';
  let expectedRestartUntil = (() => {
    try {
      const saved = Number(sessionStorage.getItem(RESTART_GRACE_STORAGE_KEY) || 0);
      return Number.isFinite(saved) && saved > Date.now() ? saved : 0;
    } catch (_) {
      return 0;
    }
  })();
  let hadExpectedRestartThisOffline = expectedRestartUntil > Date.now();
  let sawOfflineDuringExpectedRestart = expectedRestartUntil > Date.now();

  function markExpectedServerRestart(graceMs = RESTART_WAKE_GRACE_MS) {
    const until = Date.now() + Math.max(3000, Number(graceMs) || RESTART_WAKE_GRACE_MS);
    expectedRestartUntil = until;
    hadExpectedRestartThisOffline = true;
    sawOfflineDuringExpectedRestart = !(ws && ws.readyState === WebSocket.OPEN);
    try { sessionStorage.setItem(RESTART_GRACE_STORAGE_KEY, String(until)); } catch (_) {}
    if (wakeOperitBannerEl) wakeOperitBannerEl.classList.remove('show');
    syncWakeOperitBanner();
  }

  function clearExpectedServerRestart() {
    expectedRestartUntil = 0;
    hadExpectedRestartThisOffline = false;
    sawOfflineDuringExpectedRestart = false;
    try { sessionStorage.removeItem(RESTART_GRACE_STORAGE_KEY); } catch (_) {}
  }
  const ACTIVE_SESSION_STORAGE_KEY = 'agy_active_sid_v1';
  let foregroundProbeTimer = 0;
  let wsRxCounter = 0;
  let currentSessionId = (() => {
    try {
      const saved = String(sessionStorage.getItem(ACTIVE_SESSION_STORAGE_KEY) || '').trim();
      return /^[A-Za-z0-9._-]{1,128}$/.test(saved) ? saved : '';
    } catch (_) {
      return '';
    }
  })();
  let pendingSharedFocusSid = '';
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
  const WS_PONG_TIMEOUT_MS = 5000;
  let wsPongTimeoutTimer = 0;
  let wsPongPendingSock = null;
  const BG_QUEUE_ACK_TIMEOUT_MS = 8000;
  let latestSwarmData = null;
  let lastAutoApproveEnforceAt = 0;
  let serverSupportsSteer = false;
  let serverSupportsSlashOrder = false;
  let serverSupportsVoiceRetry = false;
  let serverSupportsFork = false;
  let serverSupportsSessionRef = false;
  let latestTreeBranches = [];
  let pendingForkInFlight = false;
  let pendingForkResetFn = null;
  let lastForegroundStreamAt = 0;

  function isSteerSupportedNow() {
    return Boolean(serverSupportsSteer || (typeof latestSystemInfo === 'object' && latestSystemInfo && latestSystemInfo.steerApi));
  }

  function isSlashOrderSupportedNow() {
    return Boolean(serverSupportsSlashOrder || (typeof latestSystemInfo === 'object' && latestSystemInfo && latestSystemInfo.slashOrderApi));
  }

  function isVoiceRetrySupportedNow() {
    return Boolean(serverSupportsVoiceRetry || (typeof latestSystemInfo === 'object' && latestSystemInfo && latestSystemInfo.voiceRetryApi));
  }

  function isForkSupportedNow() {
    return Boolean(serverSupportsFork || (typeof latestSystemInfo === 'object' && latestSystemInfo && latestSystemInfo.forkApi));
  }

  function isSessionRefSupportedNow() {
    return Boolean(serverSupportsSessionRef || (typeof latestSystemInfo === 'object' && latestSystemInfo && latestSystemInfo.sessionRefApi));
  }

  function getMergedBranchPool() {
    const byId = new Map();
    if (Array.isArray(latestSessionsList)) {
      for (const s of latestSessionsList) {
        if (s && s.sessionId) byId.set(s.sessionId, { ...s });
      }
    }
    if (Array.isArray(latestTreeBranches)) {
      for (const b of latestTreeBranches) {
        if (!b || !b.sessionId) continue;
        const prev = byId.get(b.sessionId) || {};
        byId.set(b.sessionId, { ...prev, ...b });
      }
    }
    return byId;
  }

  function computeBranchSwitchersForSession(curSid, overridePool = null) {
    const map = new Map();
    const sid = String(curSid || '').trim();
    if (!sid) return map;
    const byId = overridePool instanceof Map ? overridePool : getMergedBranchPool();
    if (!byId.has(sid)) return map;

    // Build parent -> forkTurnIndex -> direct children[]
    const childrenByParentTurn = new Map();
    for (const item of byId.values()) {
      const pSid = String(item.parentSessionId || '').trim();
      const fIdx = typeof item.forkTurnIndex === 'number' && !Number.isNaN(item.forkTurnIndex) ? item.forkTurnIndex : null;
      if (!pSid || fIdx === null || fIdx < 0 || pSid === item.sessionId) continue;
      if (!childrenByParentTurn.has(pSid)) childrenByParentTurn.set(pSid, new Map());
      const byTurn = childrenByParentTurn.get(pSid);
      if (!byTurn.has(fIdx)) byTurn.set(fIdx, []);
      byTurn.get(fIdx).push(item);
    }
    for (const byTurn of childrenByParentTurn.values()) {
      for (const arr of byTurn.values()) {
        arr.sort((a, b) => (Number(a.forkCreatedAt) || 0) - (Number(b.forkCreatedAt) || 0) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
      }
    }

    // Build root -> ... -> curSid ancestry chain
    const chain = [];
    const seen = new Set();
    let walk = sid;
    while (walk && !seen.has(walk) && byId.has(walk)) {
      seen.add(walk);
      const node = byId.get(walk);
      chain.unshift(node);
      const p = String(node.parentSessionId || '').trim();
      walk = p && byId.has(p) ? p : '';
    }

    for (let i = 0; i < chain.length; i++) {
      const node = chain[i];
      const nextNode = i + 1 < chain.length ? chain[i + 1] : null;
      const hopK = nextNode && typeof nextNode.forkTurnIndex === 'number' ? nextNode.forkTurnIndex : Infinity;
      const byTurn = childrenByParentTurn.get(node.sessionId);
      if (!byTurn) continue;
      for (const [k, kids] of byTurn.entries()) {
        if (!kids.length) continue;
        if (k > hopK) continue;
        const siblings = [node, ...kids];
        let activeIdx = 0;
        if (nextNode && k === hopK) {
          const foundIdx = siblings.findIndex((x) => x.sessionId === nextNode.sessionId);
          activeIdx = foundIdx >= 0 ? foundIdx : 0;
        }
        map.set(k, { turnIndex: k, siblings, activeIdx });
      }
    }
    return map;
  }

  function resetPendingForkUi() {
    pendingForkInFlight = false;
    if (typeof pendingForkResetFn === 'function') {
      try { pendingForkResetFn(); } catch (_) {}
      pendingForkResetFn = null;
    }
  }

  function requestForkTurn(opts = {}) {
    if (pendingForkInFlight) return false;
    if (!isForkSupportedNow()) {
      showToast('空闲时点侧边栏「重启服务端」即可激活按轮分叉与对话树');
      return false;
    }
    if (isBusy || isSendingPending || activeRefs) {
      showToast('当前会话正在回复中，请先点击「停止」后再编辑重发或开分支');
      return false;
    }
    const targetSid = String(opts.sessionId || currentSessionId || '').trim();
    const turnIndex = Number(opts.turnIndex);
    if (!targetSid || !Number.isInteger(turnIndex) || turnIndex < 0) {
      showToast('无法识别分叉轮次');
      return false;
    }
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      showToast('引擎连接中，请稍后重试');
      connect(true);
      return false;
    }
    const switchOnly = Boolean(opts.switchOnly);
    const newPrompt = switchOnly ? '' : String(opts.newPrompt || '').trim();
    if (!switchOnly && !newPrompt) {
      showToast('请输入修改后的内容再重发');
      return false;
    }
    const payload = {
      action: 'fork_turn',
      sessionId: targetSid,
      turnIndex,
      switchOnly,
    };
    if (!switchOnly) {
      payload.newPrompt = newPrompt;
      const refs = typeof extractReferencedSessionsFromText === 'function'
        ? extractReferencedSessionsFromText(newPrompt)
        : [];
      if (refs.length) payload.referencedSessions = refs;
    }

    pendingForkInFlight = true;
    const triggerBtn = opts.triggerBtn || null;
    const prevHtml = triggerBtn ? triggerBtn.innerHTML : '';
    const prevText = triggerBtn ? triggerBtn.textContent : '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      if (opts.busyLabel) triggerBtn.textContent = opts.busyLabel;
    }
    const safetyTimer = setTimeout(() => {
      if (pendingForkInFlight) {
        resetPendingForkUi();
      }
    }, 15000);
    pendingForkResetFn = () => {
      clearTimeout(safetyTimer);
      if (triggerBtn) {
        triggerBtn.disabled = false;
        if (prevHtml) triggerBtn.innerHTML = prevHtml;
        else if (prevText) triggerBtn.textContent = prevText;
      }
      if (typeof opts.onReset === 'function') opts.onReset();
    };

    try {
      ws.send(JSON.stringify(payload));
      showToast(switchOnly ? '正在开启平行分支…' : '正在回溯上下文并开新分支重发…');
      return true;
    } catch (_) {
      resetPendingForkUi();
      showToast('发送分叉请求失败，请重试');
      return false;
    }
  }

  function toggleInlineTurnForkEditor(userEl, userOrd, triggerBtn) {
    if (!userEl) return;
    const existing = userEl.querySelector('.turn-fork-editor');
    if (existing) {
      existing.remove();
      if (triggerBtn) triggerBtn.classList.remove('is-active');
      return;
    }
    // Close any other open inline fork editors in `#chat`
    if (chatEl) {
      chatEl.querySelectorAll('.turn-fork-editor').forEach((ed) => ed.remove());
      chatEl.querySelectorAll('.turn-fork-btn.is-active').forEach((b) => b.classList.remove('is-active'));
    }
    if (triggerBtn) triggerBtn.classList.add('is-active');

    const box = document.createElement('div');
    box.className = 'turn-fork-editor no-focus-agent-input';
    const ta = document.createElement('textarea');
    ta.className = 'turn-fork-textarea';
    ta.value = String(userEl._cleanText || '').trim();
    ta.placeholder = '修改此轮提问并开新分支重发…';
    ta.setAttribute('aria-label', '编辑此轮消息以分叉重发');

    const footer = document.createElement('div');
    footer.className = 'turn-fork-footer';
    const note = document.createElement('span');
    note.className = 'turn-fork-note';
    note.textContent = '仅回溯上下文，不撤销磁盘改动';
    note.title = '仅回溯对话上下文，不撤销已改动的本地磁盘文件';

    const btns = document.createElement('div');
    btns.className = 'turn-fork-btns';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'turn-fork-cancel no-focus-agent-input';
    cancelBtn.textContent = '取消';
    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'turn-fork-submit no-focus-agent-input';
    submitBtn.textContent = '分叉重发';

    const closeEditor = () => {
      box.remove();
      if (triggerBtn) triggerBtn.classList.remove('is-active');
    };
    const doSubmit = () => {
      const nextText = ta.value.trim();
      if (!nextText) {
        showToast('请输入修改后的内容');
        ta.focus();
        return;
      }
      requestForkTurn({
        sessionId: currentSessionId,
        turnIndex: userOrd,
        newPrompt: nextText,
        switchOnly: false,
        triggerBtn: submitBtn,
        busyLabel: '分叉中…',
        onReset: () => {
          submitBtn.textContent = '分叉重发';
        },
      });
    };

    cancelBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeEditor();
    };
    submitBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      doSubmit();
    };
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeEditor();
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) {
        e.preventDefault();
        doSubmit();
      }
    });

    btns.appendChild(cancelBtn);
    btns.appendChild(submitBtn);
    footer.appendChild(note);
    footer.appendChild(btns);
    box.appendChild(ta);
    box.appendChild(footer);
    userEl.appendChild(box);
    setTimeout(() => {
      try {
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      } catch (_) {}
    }, 0);
  }

  function hasBackgroundBeesOrSubagentsWorking() {
    if (latestSwarmData && latestSwarmData.counts && Number(latestSwarmData.counts.working) > 0) {
      return true;
    }
    if (activeRefs && Array.isArray(activeRefs.tools)) {
      return activeRefs.tools.some((t) => {
        if (!t) return false;
        const st = String(t.status || '').toLowerCase();
        if (st !== 'in_progress' && st !== 'running' && st !== 'pending') return false;
        const sig = `${t.title || ''} ${t.name || ''}`.toLowerCase();
        return /subagent|swarm|schedule|timer|background|task/.test(sig);
      });
    }
    return false;
  }

  function canAutoSteerBackgroundWait() {
    if (!isSteerSupportedNow()) return false;
    if (!hasBackgroundBeesOrSubagentsWorking()) return false;
    if (!activeRefs || !activeRefs.rawText || !activeRefs.rawText.trim()) return false;
    if (Date.now() - lastForegroundStreamAt < 900) return false;
    return true;
  }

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
    if (typeof syncMentionMenuMaxHeight === 'function') {
      syncMentionMenuMaxHeight();
    }
  }

  let activeAttachments = []; // [{ name, mimeType, data, url, path, fileName, serverFile, size, isImage, fromShare, sessionId }]
  const dismissedSharedFilesBySession = new Map();
  const lastAppliedServerDraftBySession = new Map();
  let latestConfigOptions = [];
  let latestSessionsList = [];

  function isValidAttachmentRecord(att) {
    if (!att || typeof att !== 'object') return false;
    const hasData = typeof att.data === 'string' && att.data.length > 0;
    const hasServerFile = typeof att.serverFile === 'string' && att.serverFile.length > 0;
    return hasData || hasServerFile;
  }

  function isSafeAttachmentUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return false;
    if (s.startsWith('/api/uploads/') && !s.includes('..') && !s.includes('\\')) return true;
    if (/^data:image\/(?:png|jpeg|jpg|webp|gif|bmp|avif);base64,/i.test(s)) return true;
    return false;
  }

  function serializeAttachmentForSend(att) {
    const out = {
      name: String((att && att.name) || 'attachment'),
      mimeType: String((att && (att.mimeType || att.mime)) || 'application/octet-stream'),
    };
    if (att && typeof att.data === 'string' && att.data.length > 0) {
      out.data = att.data;
    }
    if (att && typeof att.serverFile === 'string' && att.serverFile.length > 0) {
      out.serverFile = att.serverFile;
      out.fileName = att.fileName || att.serverFile;
    }
    if (att && isSafeAttachmentUrl(att.url)) {
      out.url = att.url;
    }
    if (att && typeof att.path === 'string' && att.path.length > 0) {
      out.path = att.path;
    }
    if (att && typeof att.size === 'number' && att.size > 0) {
      out.size = att.size;
    }
    return out;
  }

  function normalizeIncomingSharedAttachment(raw, targetSid = '') {
    if (!raw || typeof raw !== 'object') return null;
    let fileName = String(raw.fileName || raw.serverFile || '').trim();
    const rawUrl = String(raw.url || '').trim();
    if (!fileName && rawUrl.startsWith('/api/uploads/')) {
      fileName = rawUrl.slice('/api/uploads/'.length).split('?')[0].trim();
    }
    if (fileName.includes('/') || fileName.includes('\\') || fileName.includes('..')) {
      fileName = '';
    }
    const safeUrl = isSafeAttachmentUrl(rawUrl)
      ? rawUrl
      : (fileName ? `/api/uploads/${encodeURIComponent(fileName)}` : '');
    const rawData = typeof raw.data === 'string' && isSafeAttachmentUrl(raw.data) ? raw.data : '';
    if (!fileName && !rawData) return null;
    const mimeType = String(raw.mimeType || raw.mime || 'application/octet-stream').trim();
    const name = String(raw.name || fileName || '附件').trim().slice(0, 80);
    const size = Number(raw.size) || 0;
    const pathStr = String(raw.path || '').trim();
    return {
      name,
      mimeType,
      data: rawData,
      url: safeUrl,
      path: pathStr,
      fileName,
      serverFile: fileName,
      size,
      isImage: /^image\//i.test(mimeType),
      fromShare: true,
      sessionId: String(targetSid || currentSessionId || '').trim(),
    };
  }

  function mergeSharedAttachmentsIntoComposer(rawList, opts = {}) {
    if (!Array.isArray(rawList) || !rawList.length) {
      return { addedCount: 0, imageCount: 0, clipped: false };
    }
    const targetSid = String(opts.sessionId || currentSessionId || '').trim();
    const dismissedSet = targetSid ? dismissedSharedFilesBySession.get(targetSid) : null;
    const existingKeys = new Set();
    for (const a of activeAttachments) {
      if (!a) continue;
      if (a.serverFile) existingKeys.add(`f:${a.serverFile}`);
      if (a.url) existingKeys.add(`u:${a.url}`);
      if (a.path) existingKeys.add(`p:${a.path}`);
    }
    let addedCount = 0;
    let imageCount = 0;
    let clipped = false;
    for (const raw of rawList) {
      const norm = normalizeIncomingSharedAttachment(raw, targetSid);
      if (!norm) continue;
      if (norm.serverFile && dismissedSet && dismissedSet.has(norm.serverFile)) {
        if (opts.source === 'sync') continue;
        dismissedSet.delete(norm.serverFile);
      }
      const dup =
        (norm.serverFile && existingKeys.has(`f:${norm.serverFile}`)) ||
        (norm.url && existingKeys.has(`u:${norm.url}`)) ||
        (norm.path && existingKeys.has(`p:${norm.path}`));
      if (dup) continue;
      if (activeAttachments.length >= MAX_ATTACHMENTS) {
        clipped = true;
        break;
      }
      activeAttachments.push(norm);
      if (norm.serverFile) existingKeys.add(`f:${norm.serverFile}`);
      if (norm.url) existingKeys.add(`u:${norm.url}`);
      if (norm.path) existingKeys.add(`p:${norm.path}`);
      addedCount++;
      if (norm.isImage) imageCount++;
    }
    if (addedCount > 0) {
      renderComposerAttachments();
      syncSendBtnState();
    }
    return { addedCount, imageCount, clipped };
  }

  function appendSharedDraftText(incomingText) {
    const clean = String(incomingText || '').trim();
    if (!clean || !inputEl) return false;
    const cur = String(inputEl.value || '').trim();
    if (!cur) {
      inputEl.value = clean;
    } else if (cur === clean || cur.includes(clean)) {
      return false;
    } else {
      inputEl.value = `${inputEl.value.replace(/\s+$/, '')}\n${clean}`;
    }
    saveDraftState();
    resizeInput();
    syncSendBtnState();
    return true;
  }

  function focusComposerForSharedDraft({ scrollChat = true } = {}) {
    if (!inputEl) return;
    if (typeof voiceInputMode !== 'undefined' && voiceInputMode && typeof setVoiceInputMode === 'function') {
      setVoiceInputMode(false);
    }
    const attBox = document.getElementById('composer-attachments');
    if (attBox && activeAttachments.length > 0) {
      attBox.classList.add('has-items');
      attBox.scrollTop = attBox.scrollHeight;
    }
    resizeInput();
    if (scrollChat) {
      stickToBottom = true;
      smartScroll(true);
    }
    if (document.visibilityState === 'hidden') {
      pendingSharedFocusSid = currentSessionId || '';
      return;
    }
    pendingSharedFocusSid = '';
    const applyFocus = () => {
      if (!inputEl || document.visibilityState === 'hidden') return;
      try {
        inputEl.focus({ preventScroll: true });
      } catch (_) {
        try { inputEl.focus(); } catch (__) {}
      }
      try {
        const endPos = (inputEl.value || '').length;
        inputEl.setSelectionRange(endPos, endPos);
        inputEl.scrollTop = inputEl.scrollHeight;
        keepCaretVisible(inputEl);
      } catch (_) {}
      if (typeof syncVisualViewport === 'function') syncVisualViewport();
      if (scrollChat) {
        stickToBottom = true;
        smartScroll(true);
      }
    };
    applyFocus();
    requestAnimationFrame(applyFocus);
  }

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
      const thumbSrc = (typeof att.data === 'string' && att.data)
        ? att.data
        : (isSafeAttachmentUrl(att.url) ? att.url : '');
      if (att.isImage && thumbSrc) {
        const img = document.createElement('img');
        img.className = 'composer-att-thumb';
        img.src = thumbSrc;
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
        const [removed] = activeAttachments.splice(idx, 1);
        if (removed && removed.serverFile) {
          const sidForRm = String(removed.sessionId || currentSessionId || '').trim();
          if (sidForRm) {
            let ds = dismissedSharedFilesBySession.get(sidForRm);
            if (!ds) {
              ds = new Set();
              dismissedSharedFilesBySession.set(sidForRm, ds);
            }
            ds.add(removed.serverFile);
            wsSend({ action: 'clear_shared_draft', sessionId: sidForRm, fileName: removed.serverFile });
          }
        }
        renderComposerAttachments();
        syncSendBtnState();
      };
      chip.appendChild(rm);
      box.appendChild(chip);
    });
    box.scrollTop = box.scrollHeight;
    resizeInput();
    syncComposerDockMetrics();
    if (typeof syncSlashMenuMaxHeight === 'function') {
      syncSlashMenuMaxHeight();
    }
    if (typeof syncMentionMenuMaxHeight === 'function') {
      syncMentionMenuMaxHeight();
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
    if (typeof syncMentionMenuMaxHeight === 'function') {
      syncMentionMenuMaxHeight();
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
    if (t.closest('#composer-handle, #voice-hold-btn, #selection-quote-btn, #img-lightbox')) return;
    const scrollable = t.closest(
      '#chat, #prompt-input, #composer-quotes, #composer-attachments, .slash-menu-list, .mention-menu-list, .turn-fork-textarea, .mq-body, .mq-usage-scroll, .mq-ctx-cp-list, .mq-page, .file-action-sheet, .user-reply-quote-body, .thought-panel, .sidebar-sessions-wrap, .session-search-scopes, .sidebar-footer, .miniapps-grid-view, .swarm-drawer-body, .swarm-ctrl-strip, .composer-chips, .math-block, .md-table-wrap, pre'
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
      const inExpectedRestart = expectedRestartUntil > Date.now();
      if (inExpectedRestart) {
        linkHealthEl.className = 'link-health-tag busy';
        linkHealthEl.textContent = '重启中…';
        return;
      }
      linkHealthEl.className = 'link-health-tag offline';
      const longOffline = wsDisconnectedSince > 0 && (Date.now() - wsDisconnectedSince) >= 2000;
      if (pendingOutboundPrompt) {
        linkHealthEl.textContent = longOffline ? '待唤醒 · 已暂存' : '重连补发中';
      } else {
        linkHealthEl.textContent = longOffline ? '待唤醒' : '重连中';
      }
      return;
    }
    if (expectedRestartUntil > Date.now() && !sawOfflineDuringExpectedRestart) {
      linkHealthEl.className = 'link-health-tag busy';
      linkHealthEl.textContent = '重启中…';
      return;
    }
    if (isSendingPending || pendingOutboundPrompt) {
      linkHealthEl.className = 'link-health-tag busy';
      linkHealthEl.textContent = '发送中';
      return;
    }
    if (isBusy) {
      linkHealthEl.className = 'link-health-tag busy';
      if (queuedNextPrompt) {
        linkHealthEl.textContent = '思考 · 已排队';
      } else if (hasBackgroundBeesOrSubagentsWorking()) {
        linkHealthEl.textContent = isSteerSupportedNow() ? '后台可直聊' : '后台运行中';
      } else {
        linkHealthEl.textContent = '思考中';
      }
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
      if (sawOfflineDuringExpectedRestart || expectedRestartUntil <= Date.now()) {
        clearExpectedServerRestart();
      }
      if (wakeOperitBannerEl) wakeOperitBannerEl.classList.remove('show');
      syncLinkHealthUi();
      return;
    }
    if (!wsDisconnectedSince) {
      wsDisconnectedSince = Date.now();
    }
    const nowMs = Date.now();
    if (expectedRestartUntil > nowMs) {
      // Intentional sidebar server restart in progress: stay quiet during grace window
      sawOfflineDuringExpectedRestart = true;
      if (wakeOperitBannerEl) wakeOperitBannerEl.classList.remove('show');
      wakeBannerTimer = setTimeout(syncWakeOperitBanner, Math.max(120, expectedRestartUntil - nowMs + 50));
      syncLinkHealthUi();
      return;
    }
    const offlineMs = nowMs - wsDisconnectedSince;
    if (offlineMs < 2000) {
      if (wakeOperitBannerEl) wakeOperitBannerEl.classList.remove('show');
      wakeBannerTimer = setTimeout(syncWakeOperitBanner, Math.max(40, 2000 - offlineMs + 25));
      syncLinkHealthUi();
      return;
    }
    const hasQueued = Boolean(pendingOutboundPrompt || pendingSendQueue.length > 0);
    const restartTimedOut = Boolean(hadExpectedRestartThisOffline);
    if (wakeOperitBannerEl) {
      if (wakeOperitTitleEl) {
        wakeOperitTitleEl.textContent = restartTimedOut
          ? '服务端重启耗时较长'
          : (hasQueued ? '消息已暂存 · 本机引擎休眠中' : '本机引擎连接已中断');
      }
      if (wakeOperitTipEl) {
        wakeOperitTipEl.textContent = restartTimedOut
          ? '若长时间未自动恢复，可点按钮拉起 Operit；切回将自动重连'
          : (hasQueued
              ? '若长时间未自动重连，可点按钮拉起 Operit，切回将自动发送'
              : '若长时间未自动重连，可点按钮拉起 Operit；发送会自动暂存补发');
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
    if (typeof syncSwarmShortcutBtnState === 'function') syncSwarmShortcutBtnState();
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
    if (typeof syncMentionMenuMaxHeight === 'function') {
      syncMentionMenuMaxHeight();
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
  // Zero-Data-Loss Draft State + Independent Cross-Session Queue Persistence (v76)
  // =========================================================
  const DRAFT_STATE_KEY = 'agy_draft_state_v3';
  const QUEUED_PROMPTS_STORAGE_KEY = 'agy_queued_prompts_v1';
  const QUEUE_STORAGE_MAX_ATT_BYTES = 1200000;
  const QUEUE_ENTRY_MAX_AGE_MS = 7 * 24 * 3600 * 1000;

  function generateClientMsgId() {
    const ts36 = Date.now().toString(36);
    const rnd = Math.random().toString(36).slice(2, 8);
    return `m_${ts36}_${rnd}`;
  }

  function sanitizeQueueAttachmentsForStorage(atts, allowData = true) {
    if (!Array.isArray(atts) || !atts.length) return [];
    const out = [];
    for (let i = 0; i < atts.length && i < 6; i++) {
      const a = atts[i];
      if (!a || typeof a !== 'object') continue;
      const item = {
        name: String(a.name || `file_${i}`),
        mimeType: String(a.mimeType || 'application/octet-stream'),
      };
      if (a.kind) item.kind = String(a.kind);
      if (a.voiceId) item.voiceId = String(a.voiceId);
      if (a.durationSec !== undefined) item.durationSec = Number(a.durationSec) || 1;
      if (Array.isArray(a.peaks)) item.peaks = a.peaks.slice(0, 32);
      if (typeof a.serverFile === 'string' && a.serverFile.length > 0) {
        item.serverFile = a.serverFile;
        item.fileName = String(a.fileName || a.serverFile);
      }
      if (isSafeAttachmentUrl(a.url)) item.url = a.url;
      if (typeof a.path === 'string' && a.path.length > 0) item.path = a.path;
      if (typeof a.size === 'number' && a.size > 0) item.size = a.size;
      if (a.fromShare) item.fromShare = true;
      if (allowData && typeof a.data === 'string' && a.data.length > 0) {
        item.data = a.data;
      } else if (a.data || a._omittedData) {
        item._omittedData = true;
      }
      out.push(item);
    }
    return out;
  }

  function sanitizeVoiceNoteForStorage(vn) {
    if (!vn || typeof vn !== 'object') return null;
    const out = {};
    for (const k of ['id', 'fileName', 'url', 'mimeType', 'durationSec', 'transcript', 'transcriptStatus', 'transcriptModel', 'audioSentToModel']) {
      if (vn[k] !== undefined) out[k] = vn[k];
    }
    if (Array.isArray(vn.peaks)) out.peaks = vn.peaks.slice(0, 32);
    return Object.keys(out).length ? out : null;
  }

  function serializeQueueEntryForStorage(entry, allowAttData = true) {
    if (!entry || typeof entry !== 'object') return null;
    const cleanText = String(entry.cleanText || '').trim();
    const attachments = sanitizeQueueAttachmentsForStorage(entry.attachments, allowAttData);
    const voiceNote = sanitizeVoiceNoteForStorage(entry.voiceNote);
    if (!cleanText && !attachments.length && !voiceNote) return null;
    const rec = {
      cleanText,
      attachments,
      voiceNote,
      ts: Number(entry.createdAt || entry.ts) || Date.now(),
    };
    if (entry.clientMsgId) {
      rec.clientMsgId = String(entry.clientMsgId).trim().slice(0, 64);
    }
    if (typeof entry.baseTurnCount === 'number' && entry.baseTurnCount >= 0) {
      rec.baseTurnCount = entry.baseTurnCount;
    }
    if (Array.isArray(entry.referencedSessions) && entry.referencedSessions.length) {
      rec.referencedSessions = entry.referencedSessions
        .filter((r) => r && r.sessionId)
        .slice(0, 3)
        .map((r) => ({ sessionId: String(r.sessionId), title: String(r.title || '') }));
    }
    return rec;
  }

  function readPersistedQueuedPromptsMap() {
    try {
      const raw = localStorage.getItem(QUEUED_PROMPTS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const now = Date.now();
      const cleaned = {};
      for (const [sid, rec] of Object.entries(parsed)) {
        const cleanSid = String(sid || '').trim();
        if (!cleanSid || !rec || typeof rec !== 'object') continue;
        const ts = Number(rec.ts) || 0;
        if (ts > 0 && now - ts > QUEUE_ENTRY_MAX_AGE_MS) continue;
        const cleanText = String(rec.cleanText || '').trim();
        const atts = Array.isArray(rec.attachments) ? rec.attachments : [];
        const vn = rec.voiceNote && typeof rec.voiceNote === 'object' ? rec.voiceNote : null;
        if (!cleanText && !atts.length && !vn) continue;
        cleaned[cleanSid] = {
          cleanText,
          attachments: atts,
          voiceNote: vn,
          ts: ts || now,
          ...(rec.clientMsgId ? { clientMsgId: String(rec.clientMsgId).trim().slice(0, 64) } : {}),
          ...(typeof rec.baseTurnCount === 'number' && rec.baseTurnCount >= 0 ? { baseTurnCount: rec.baseTurnCount } : {}),
          ...(Array.isArray(rec.referencedSessions) && rec.referencedSessions.length ? { referencedSessions: rec.referencedSessions.slice(0, 3) } : {}),
        };
      }
      return cleaned;
    } catch (_) {
      return {};
    }
  }

  function writePersistedQueuedPromptsMap(map) {
    try {
      const entries = Object.entries(map || {}).filter(([sid, rec]) => Boolean(sid && rec));
      if (!entries.length) {
        localStorage.removeItem(QUEUED_PROMPTS_STORAGE_KEY);
        return true;
      }
      let totalAttBytes = 0;
      for (const [, rec] of entries) {
        if (Array.isArray(rec.attachments)) {
          for (const a of rec.attachments) {
            if (a && typeof a.data === 'string') totalAttBytes += a.data.length;
          }
        }
      }
      const allowData = totalAttBytes <= QUEUE_STORAGE_MAX_ATT_BYTES;
      const toWrite = {};
      for (const [sid, rec] of entries) {
        const ser = serializeQueueEntryForStorage(rec, allowData);
        if (ser) toWrite[sid] = ser;
      }
      if (!Object.keys(toWrite).length) {
        localStorage.removeItem(QUEUED_PROMPTS_STORAGE_KEY);
        return true;
      }
      try {
        localStorage.setItem(QUEUED_PROMPTS_STORAGE_KEY, JSON.stringify(toWrite));
        return true;
      } catch (_) {
        // QuotaExceededError fallback: strip heavy base64 payloads, keep text + attachment/voice metadata!
        const metaOnly = {};
        for (const [sid, rec] of entries) {
          const ser = serializeQueueEntryForStorage(rec, false);
          if (ser) metaOnly[sid] = ser;
        }
        try {
          if (Object.keys(metaOnly).length) {
            localStorage.setItem(QUEUED_PROMPTS_STORAGE_KEY, JSON.stringify(metaOnly));
          } else {
            localStorage.removeItem(QUEUED_PROMPTS_STORAGE_KEY);
          }
          return true;
        } catch (_) {
          return false;
        }
      }
    } catch (_) {
      return false;
    }
  }

  function upsertPersistedQueuedPrompt(sid, entry) {
    const cleanSid = String(sid || '').trim();
    if (!cleanSid) return false;
    const ser = serializeQueueEntryForStorage(entry, true);
    if (!ser) return deletePersistedQueuedPrompt(cleanSid);
    const map = readPersistedQueuedPromptsMap();
    map[cleanSid] = ser;
    return writePersistedQueuedPromptsMap(map);
  }

  function deletePersistedQueuedPrompt(sid) {
    const cleanSid = String(sid || '').trim();
    if (!cleanSid) return false;
    const map = readPersistedQueuedPromptsMap();
    if (!(cleanSid in map)) return true;
    delete map[cleanSid];
    return writePersistedQueuedPromptsMap(map);
  }

  function syncAllQueuedPromptsToStorage() {
    const map = readPersistedQueuedPromptsMap();
    let touched = false;
    if (queuedNextPrompt) {
      const qSid = String(queuedNextPrompt.sessionId || currentSessionId || '').trim();
      if (qSid) {
        const ser = serializeQueueEntryForStorage(queuedNextPrompt, true);
        if (ser) {
          map[qSid] = ser;
          touched = true;
        }
      }
    }
    for (const [sid, entry] of queuedPromptsBySession.entries()) {
      const cleanSid = String(sid || '').trim();
      if (!cleanSid || !entry) continue;
      const ser = serializeQueueEntryForStorage(entry, true);
      if (ser) {
        map[cleanSid] = ser;
        touched = true;
      }
    }
    if (touched) {
      writePersistedQueuedPromptsMap(map);
    }
  }

  function restorePersistedQueuedPrompts() {
    const map = readPersistedQueuedPromptsMap();
    for (const [sid, rec] of Object.entries(map)) {
      if (!sid || queuedPromptsBySession.has(sid)) continue;
      if (queuedNextPrompt && queuedNextPrompt.sessionId === sid) continue;
      queuedPromptsBySession.set(sid, {
        cleanText: rec.cleanText || '',
        attachments: Array.isArray(rec.attachments) ? rec.attachments : [],
        voiceNote: rec.voiceNote || null,
        userEl: null,
        statusEl: null,
        steerBtn: null,
        cancelBtn: null,
        sessionId: sid,
        clientMsgId: rec.clientMsgId || generateClientMsgId(),
        createdAt: rec.ts || Date.now(),
        baseTurnCount: typeof rec.baseTurnCount === 'number' ? rec.baseTurnCount : null,
        referencedSessions: Array.isArray(rec.referencedSessions) ? rec.referencedSessions.slice(0, 3) : [],
        dispatchingAt: 0,
        ackTimer: 0,
        wasDispatched: false,
        restoredFromStorage: true,
        pausedByError: false,
        retryCount: 0,
      });
    }
  }

  function syncQueuedPromptsFromStorageEvent(ev) {
    if (!ev) return;
    if (ev.key !== null && ev.key !== QUEUED_PROMPTS_STORAGE_KEY) return;
    let nextMap = {};
    if (ev.key === QUEUED_PROMPTS_STORAGE_KEY) {
      if (typeof ev.newValue === 'string' && ev.newValue.trim()) {
        try {
          const parsed = JSON.parse(ev.newValue);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            nextMap = parsed;
          }
        } catch (_) {
          nextMap = readPersistedQueuedPromptsMap();
        }
      } else if (ev.newValue === null || ev.newValue === '') {
        nextMap = {};
      } else {
        nextMap = readPersistedQueuedPromptsMap();
      }
    }

    let changedUi = false;
    if (queuedNextPrompt) {
      const qSid = String(queuedNextPrompt.sessionId || currentSessionId || '').trim();
      if (qSid && !Object.prototype.hasOwnProperty.call(nextMap, qSid)) {
        clearTimeout(queuedDispatchTimer);
        queuedDispatchTimer = 0;
        if (queuedNextPrompt.ackTimer) {
          clearTimeout(queuedNextPrompt.ackTimer);
          queuedNextPrompt.ackTimer = 0;
        }
        if (queuedNextPrompt.userEl) queuedNextPrompt.userEl.remove();
        queuedNextPrompt = null;
        queuedPromptsBySession.delete(qSid);
        changedUi = true;
      } else if (qSid && nextMap[qSid] && typeof nextMap[qSid] === 'object') {
        const remoteRec = nextMap[qSid];
        const remoteMid = String(remoteRec.clientMsgId || '').trim();
        const remoteClean = String(remoteRec.cleanText || '').trim();
        const remoteTs = Number(remoteRec.ts) || 0;
        const differs =
          (remoteMid && queuedNextPrompt.clientMsgId && remoteMid !== queuedNextPrompt.clientMsgId) ||
          (remoteTs > Number(queuedNextPrompt.createdAt || 0) && remoteClean !== String(queuedNextPrompt.cleanText || '').trim());
        if (differs) {
          clearTimeout(queuedDispatchTimer);
          queuedDispatchTimer = 0;
          if (queuedNextPrompt.ackTimer) {
            clearTimeout(queuedNextPrompt.ackTimer);
            queuedNextPrompt.ackTimer = 0;
          }
          if (queuedNextPrompt.userEl) queuedNextPrompt.userEl.remove();
          queuedNextPrompt = null;
          mountQueuedPromptBubble(remoteClean, {
            attachments: Array.isArray(remoteRec.attachments) ? remoteRec.attachments : [],
            voiceNote: remoteRec.voiceNote || null,
            sessionId: qSid,
            clientMsgId: remoteMid || generateClientMsgId(),
            skipPersist: true,
          });
          changedUi = true;
        }
      }
    }

    for (const [sid, bgQ] of Array.from(queuedPromptsBySession.entries())) {
      if (!Object.prototype.hasOwnProperty.call(nextMap, sid)) {
        if (bgQ && bgQ.ackTimer) {
          clearTimeout(bgQ.ackTimer);
          bgQ.ackTimer = 0;
        }
        queuedPromptsBySession.delete(sid);
        changedUi = true;
      } else if (bgQ && nextMap[sid] && typeof nextMap[sid] === 'object') {
        const remoteRec = nextMap[sid];
        const remoteMid = String(remoteRec.clientMsgId || '').trim();
        const remoteClean = String(remoteRec.cleanText || '').trim();
        const remoteTs = Number(remoteRec.ts) || 0;
        const differs =
          (remoteMid && bgQ.clientMsgId && remoteMid !== bgQ.clientMsgId) ||
          (remoteTs > Number(bgQ.createdAt || 0) && remoteClean !== String(bgQ.cleanText || '').trim());
        if (differs) {
          if (bgQ.ackTimer) {
            clearTimeout(bgQ.ackTimer);
            bgQ.ackTimer = 0;
          }
          bgQ.cleanText = remoteClean;
          bgQ.attachments = Array.isArray(remoteRec.attachments) ? remoteRec.attachments : [];
          bgQ.voiceNote = remoteRec.voiceNote || null;
          bgQ.clientMsgId = remoteMid || generateClientMsgId();
          bgQ.createdAt = remoteTs || Date.now();
          bgQ.dispatchingAt = 0;
          bgQ.wasDispatched = false;
          bgQ.retryCount = 0;
          bgQ.pausedByError = false;
        }
      }
    }

    if (changedUi && typeof syncSendBtnState === 'function') {
      syncSendBtnState();
    }
    if (typeof syncClientQueueCountToServer === 'function') {
      syncClientQueueCountToServer();
    }
  }
  window.addEventListener('storage', syncQueuedPromptsFromStorageEvent);

  function saveDraftState() {
    if (!inputEl) return;
    // Rescue unacknowledged optimistic/pendingOutbound text if page unloads mid-turn
    // (Skip voice-only optimistic turns so `[语音条 Xs]` never overwrites `#prompt-input` / `localStorage` draft!)
    // Cross-session queued prompts are persisted independently in `agy_queued_prompts_v1` and NEVER wiped here!
    // v85: Skip rescue from queued-origin sends (`fromQueuedSid`) because they are already safely
    // persisted in `agy_queued_prompts_v1` — never pollute or clobber the user's live draft!
    const optRescueText =
      isSendingPending && pendingOptimistic && !pendingOptimistic.voiceNote && !pendingOptimistic.fromQueuedSid
        ? pendingOptimistic.cleanText
        : '';
    const outRescueText =
      pendingOutboundPrompt && !pendingOutboundPrompt.voiceNote && !pendingOutboundPrompt.fromQueuedSid
        ? pendingOutboundPrompt.text
        : '';
    const val = inputEl.value || outRescueText || optRescueText;
    const hasQuotes = Array.isArray(activeQuotes) && activeQuotes.length > 0;
    if (!val && !hasQuotes) {
      try {
        localStorage.removeItem(DRAFT_STATE_KEY);
        localStorage.removeItem('agy_draft');
      } catch (_) {}
      return;
    }
    const persistedRefs =
      typeof pendingSessionRefsMap !== 'undefined' && pendingSessionRefsMap.size > 0
        ? Array.from(pendingSessionRefsMap.values()).slice(0, 8)
        : [];
    const payload = {
      value: val,
      quotes: hasQuotes ? activeQuotes.slice() : [],
      sessionRefs: persistedRefs,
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
    // Only clears composer draft (`agy_draft_state_v3`), NEVER touches `agy_queued_prompts_v1`!
    try {
      localStorage.removeItem(DRAFT_STATE_KEY);
      localStorage.removeItem('agy_draft');
    } catch (_) {}
  }

  function restoreDraftState() {
    restorePersistedQueuedPrompts();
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

    // Legacy migration from v75 `agy_draft_state_v3.queuedText`
    if (restored && restored.queuedText) {
      const legacyText = String(restored.queuedText).trim();
      const legacySid = String(restored.queuedSessionId || '').trim();
      if (legacyText) {
        if (legacySid && !queuedPromptsBySession.has(legacySid)) {
          const migrated = {
            cleanText: legacyText,
            attachments: [],
            voiceNote: null,
            userEl: null,
            statusEl: null,
            steerBtn: null,
            cancelBtn: null,
            sessionId: legacySid,
            createdAt: Number(restored.ts) || Date.now(),
            baseTurnCount: null,
            dispatchingAt: 0,
            ackTimer: 0,
            wasDispatched: false,
            restoredFromStorage: true,
            pausedByError: false,
            retryCount: 0,
          };
          queuedPromptsBySession.set(legacySid, migrated);
          upsertPersistedQueuedPrompt(legacySid, migrated);
        } else if (!legacySid && !queuedNextPrompt) {
          restoredQueuedText = legacyText;
          restoredQueuedSessionId = '';
        }
      }
    }

    if (restored && Array.isArray(restored.quotes) && restored.quotes.length && !activeQuotes.length) {
      activeQuotes = restored.quotes.map((q) => String(q || '').trim()).filter(Boolean);
      renderComposerQuotes();
    }
    if (restored && Array.isArray(restored.sessionRefs) && typeof pendingSessionRefsMap !== 'undefined') {
      for (const r of restored.sessionRefs) {
        if (r && r.sessionId && r.title) {
          pendingSessionRefsMap.set(String(r.title).toLowerCase(), {
            sessionId: String(r.sessionId),
            title: String(r.title),
          });
        }
      }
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

  window.addEventListener('beforeunload', () => {
    saveDraftState();
    syncAllQueuedPromptsToStorage();
  });
  window.addEventListener('pagehide', () => {
    saveDraftState();
    syncAllQueuedPromptsToStorage();
  });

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
    {
      name: 'tts',
      group: '本机工具',
      aliases: ['朗读', '播报', '语音朗读'],
      description: '开关网页语音朗读插件',
      getDescription: () => `网页语音朗读插件（当前：${isTtsPluginEnabled() ? '已开启 · 点此关闭' : '已关闭 · 点此开启'}）`,
      localAction: () => setTtsPluginEnabled(!isTtsPluginEnabled()),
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
      aliases: ['youtube', '语音', '配音'],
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
    getDescription: typeof c.getDescription === 'function' ? c.getDescription : null,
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
      getDescription: typeof c.getDescription === 'function' ? c.getDescription : null,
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
      const descText = typeof cmd.getDescription === 'function' ? cmd.getDescription() : (cmd.description || '');
      btn.innerHTML =
        `<span class="slash-item-top">` +
          `<span class="slash-cmd-chip">${highlightSlashCmdName(cmd.name, query)}</span>` +
          badgesHtml +
        `</span>` +
        `<span class="slash-cmd-desc">${escHtml(descText)}</span>`;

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
    if (typeof closeMentionMenu === 'function') closeMentionMenu();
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

  // v80: `#slash-btn` repurposed into 1-tap `/swarm ` shortcut toggle (typing `/` in `#prompt-input` still opens `#slash-menu`)
  function syncSwarmShortcutBtnState() {
    if (!slashBtnEl || !inputEl) return;
    const hasSwarm = /^\s*\/swarm(?:\s|$)/i.test(inputEl.value || '');
    slashBtnEl.classList.toggle('active', hasSwarm);
    slashBtnEl.setAttribute('aria-pressed', hasSwarm ? 'true' : 'false');
  }

  function toggleSwarmShortcutPrefix() {
    if (!inputEl) return;
    // If voice hold-to-talk mode is currently hiding `#prompt-input`, exit back to text mode cleanly
    if (composerDockEl && composerDockEl.classList.contains('voice-input-mode')) {
      const voiceToggle = document.getElementById('voice-mode-toggle-btn');
      if (voiceToggle) voiceToggle.click();
    }
    const raw = inputEl.value || '';
    const wasFocused = document.activeElement === inputEl;
    const prevCaret = typeof inputEl.selectionStart === 'number' ? inputEl.selectionStart : raw.length;
    const swarmMatch = raw.match(/^(\s*)\/swarm(?:\s+|$)/i);

    let nextVal = raw;
    let nextCaret = prevCaret;
    if (swarmMatch) {
      // Toggle off: strip leading `/swarm ` cleanly while preserving user text
      const removedLen = swarmMatch[0].length;
      nextVal = raw.slice(removedLen);
      nextCaret = Math.max(0, prevCaret - removedLen);
    } else {
      // Conflict guard: never blindly prepend `/swarm ` in front of another slash command (e.g. `/compact`, `/tts`, `/plan`)
      const otherSlash = raw.match(/^\s*(\/[a-zA-Z][a-zA-Z0-9_-]*)(?:\s|$)/);
      if (otherSlash) {
        showToast(`已有 ${otherSlash[1]} 命令，未叠加 /swarm`);
        syncSwarmShortcutBtnState();
        return;
      }
      const trimmedLead = raw.replace(/^\s+/, '');
      const leadRemoved = raw.length - trimmedLead.length;
      const prefix = '/swarm ';
      nextVal = prefix + trimmedLead;
      nextCaret = trimmedLead
        ? Math.max(prefix.length, prevCaret - leadRemoved + prefix.length)
        : prefix.length;
    }

    inputEl.value = nextVal;
    clearSlashDismissed();
    if (slashMenuOpen) closeSlashMenu();
    resizeInput();
    syncSwarmShortcutBtnState();
    syncSendBtnState();
    saveDraftState();

    // Focus ergonomics: keep focus if already focused, or focus when empty so user can start typing immediately;
    // do not force-pop mobile keyboard when toggling `/swarm ` onto already-drafted unfocused text.
    if (wasFocused || (!swarmMatch && !raw.trim())) {
      try {
        inputEl.focus({ preventScroll: true });
        inputEl.setSelectionRange(nextCaret, nextCaret);
      } catch (_) {}
      keepCaretVisible(inputEl);
    }
  }

  if (slashBtnEl && inputEl) {
    slashBtnEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
    });
    slashBtnEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleSwarmShortcutPrefix();
    });
    syncSwarmShortcutBtnState();
  }

  document.addEventListener('pointerdown', (e) => {
    if (!slashMenuOpen) return;
    const t = e.target;
    if (t instanceof Element && t.closest('#slash-menu, #prompt-input')) return;
    closeSlashMenu();
  }, true);

  // =========================================================
  // v85: Cross-Session Reference (`@`) Picker & Context Resolver
  // =========================================================
  const mentionMenuEl = document.getElementById('mention-menu');
  const mentionMenuListEl = document.getElementById('mention-menu-list');
  const mentionMenuCountEl = document.getElementById('mention-menu-count');
  const mentionMenuCloseEl = document.getElementById('mention-menu-close');

  const pendingSessionRefsMap = new Map(); // lowerSanitizedTitle -> { sessionId, title }
  let mentionMenuOpen = false;
  let mentionActiveCtx = null; // { start, end, query }
  let mentionFilteredItems = [];
  let mentionActiveIdx = 0;
  let mentionDismissedKey = '';

  function sanitizeMentionTitle(raw) {
    return String(raw || '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\[/g, '(')
      .replace(/\]/g, ')')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 56);
  }

  function clearMentionDismissed() {
    mentionDismissedKey = '';
  }

  function detectMentionContext(value, caretPos) {
    const val = String(value || '');
    const pos = Math.max(0, Math.min(val.length, typeof caretPos === 'number' ? caretPos : val.length));
    const before = val.slice(0, pos);
    const after = val.slice(pos);

    const lastNl = before.lastIndexOf('\n');
    const lineBefore = before.slice(lastNl + 1);
    const m = /(?:^|\s)(@[^\s@\[\]]*)$/.exec(lineBefore);
    if (!m) return null;

    const token = m[1];
    const tailMatch = /^[^\s@\[\]]*/.exec(after);
    const tailLen = tailMatch ? tailMatch[0].length : 0;
    const start = pos - token.length;
    const end = pos + tailLen;
    return {
      start,
      end,
      query: token.slice(1),
    };
  }

  function filterMentionSessions(query) {
    const q = String(query || '').trim().toLowerCase();
    const pool = Array.isArray(latestSessionsList) ? latestSessionsList : [];
    const scored = [];
    for (let i = 0; i < pool.length; i++) {
      const s = pool[i];
      if (!s || !s.sessionId) continue;
      if (currentSessionId && s.sessionId === currentSessionId) continue;
      const srvAuth = Object.prototype.hasOwnProperty.call(s, 'customTitle');
      const title = resolveEffectiveSessionTitle(s.sessionId, s.title, s.customTitle, srvAuth);
      const tLow = title.toLowerCase();
      const idLow = String(s.sessionId).toLowerCase();
      let score = 0;
      if (!q) {
        score = 50;
      } else if (tLow === q) {
        score = 100;
      } else if (tLow.startsWith(q)) {
        score = 88;
      } else if (tLow.includes(q)) {
        score = 68;
      } else if (idLow.startsWith(q)) {
        score = 45;
      }
      if (score > 0) {
        scored.push({
          sessionId: s.sessionId,
          title,
          turnCount: Number(s.turnCount) || 0,
          updatedAt: String(s.updatedAt || ''),
          isBranch: Boolean(s.parentSessionId),
          pinned: Boolean(s.pinned),
          score,
          idx: i,
        });
      }
    }
    scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
    return scored.slice(0, 18);
  }

  function highlightMentionTitle(title, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return escHtml(title);
    const idx = title.toLowerCase().indexOf(q);
    if (idx < 0) return escHtml(title);
    return (
      escHtml(title.slice(0, idx)) +
      '<mark>' +
      escHtml(title.slice(idx, idx + q.length)) +
      '</mark>' +
      escHtml(title.slice(idx + q.length))
    );
  }

  function syncMentionMenuMaxHeight() {
    if (!mentionMenuEl || !mentionMenuOpen) return;
    const topbarBottom = topbarEl ? topbarEl.getBoundingClientRect().bottom : 52;
    const dockTop = composerDockEl ? composerDockEl.getBoundingClientRect().top : 0;
    const capsuleTop = composerCapsuleEl ? composerCapsuleEl.getBoundingClientRect().top : dockTop;
    const anchorTop = Math.min(dockTop > 0 ? dockTop - 8 : capsuleTop - 10, capsuleTop - 10);
    const availH = Math.floor(anchorTop - topbarBottom - 4);
    const clampedH = availH >= 136 ? Math.min(260, availH) : Math.max(84, availH);
    mentionMenuEl.style.maxHeight = clampedH + 'px';
  }

  function setMentionActiveIndex(nextIdx, scrollIntoView = true) {
    if (!mentionMenuListEl || !mentionFilteredItems.length) return;
    const len = mentionFilteredItems.length;
    mentionActiveIdx = ((nextIdx % len) + len) % len;
    const rows = mentionMenuListEl.querySelectorAll('.slash-menu-item');
    for (let i = 0; i < rows.length; i++) {
      const isAct = i === mentionActiveIdx;
      rows[i].classList.toggle('active', isAct);
      rows[i].setAttribute('aria-selected', isAct ? 'true' : 'false');
    }
    if (scrollIntoView && rows[mentionActiveIdx]) {
      try {
        rows[mentionActiveIdx].scrollIntoView({ block: 'nearest' });
      } catch (_) {}
    }
  }

  function closeMentionMenu() {
    if (!mentionMenuOpen && (!mentionMenuEl || !mentionMenuEl.classList.contains('open'))) return;
    mentionMenuOpen = false;
    mentionActiveCtx = null;
    mentionFilteredItems = [];
    mentionActiveIdx = 0;
    if (mentionMenuEl) {
      mentionMenuEl.classList.remove('open');
      mentionMenuEl.setAttribute('aria-hidden', 'true');
      mentionMenuEl.style.maxHeight = '';
    }
    if (composerDockEl && !slashMenuOpen) composerDockEl.classList.remove('slash-open');
  }

  function dismissMentionMenuForCurrentSpan() {
    if (inputEl && mentionActiveCtx) {
      mentionDismissedKey = `${inputEl.value}\x00${mentionActiveCtx.start}:${mentionActiveCtx.end}`;
    } else if (inputEl) {
      mentionDismissedKey = `${inputEl.value}\x00${inputEl.selectionStart}`;
    }
    closeMentionMenu();
  }

  function applyMentionSession(item) {
    if (!item || !item.sessionId || !inputEl) return;
    const cleanTitle = sanitizeMentionTitle(item.title || item.sessionId.slice(0, 8));
    if (!cleanTitle) return;
    pendingSessionRefsMap.set(cleanTitle.toLowerCase(), {
      sessionId: item.sessionId,
      title: cleanTitle,
    });

    const val = inputEl.value || '';
    const caret = typeof inputEl.selectionStart === 'number' ? inputEl.selectionStart : val.length;
    const ctx = mentionActiveCtx || detectMentionContext(val, caret);
    const start = ctx ? ctx.start : caret;
    const end = ctx ? ctx.end : caret;
    const before = val.slice(0, start);
    const after = val.slice(end);
    const needsSpace = !after.startsWith(' ');
    const insertion = `@[${cleanTitle}]${needsSpace ? ' ' : ''}`;
    const nextVal = before + insertion + after;
    const nextCaret = before.length + insertion.length;

    inputEl.value = nextVal;
    clearMentionDismissed();
    closeMentionMenu();

    try {
      inputEl.focus({ preventScroll: true });
      inputEl.setSelectionRange(nextCaret, nextCaret);
    } catch (_) {}
    resizeInput();
    keepCaretVisible(inputEl);
    saveDraftState();
  }

  function renderMentionMenu(items, query) {
    if (!mentionMenuEl || !mentionMenuListEl) return;
    mentionFilteredItems = items;
    mentionActiveIdx = 0;
    if (mentionMenuCountEl) {
      mentionMenuCountEl.textContent = `${items.length} 个`;
    }
    const frag = document.createDocumentFragment();
    if (!items.length) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'mention-empty-row';
      emptyEl.textContent = query ? `未找到匹配「${query}」的其他会话` : '暂无可引用的其他历史会话';
      frag.appendChild(emptyEl);
    } else {
      for (let i = 0; i < items.length; i++) {
        const s = items[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'slash-menu-item mention-menu-item' + (i === 0 ? ' active' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.dataset.mentionSid = s.sessionId;
        const turnsN = s.turnCount ? Math.ceil(s.turnCount / 2) : 0;
        const metaParts = [];
        if (s.isBranch) metaParts.push('分支');
        if (turnsN > 0) metaParts.push(`${turnsN}轮`);
        const metaTxt = metaParts.join(' · ');
        btn.innerHTML =
          `<span class="slash-item-top">` +
            `<span class="mention-sess-title">${highlightMentionTitle(s.title, query)}</span>` +
            `<span class="slash-item-badges">` +
              (s.pinned ? `<span class="slash-cmd-alias">置顶</span>` : '') +
              (metaTxt ? `<span class="mention-sess-meta">${escHtml(metaTxt)}</span>` : '') +
            `</span>` +
          `</span>`;
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          applyMentionSession(s);
        });
        frag.appendChild(btn);
      }
    }
    mentionMenuListEl.innerHTML = '';
    mentionMenuListEl.appendChild(frag);
    mentionMenuListEl.scrollTop = 0;

    mentionMenuOpen = true;
    mentionMenuEl.classList.add('open');
    mentionMenuEl.setAttribute('aria-hidden', 'false');
    if (composerDockEl) composerDockEl.classList.add('slash-open');
    syncMentionMenuMaxHeight();
  }

  function updateMentionMenu(opts = {}) {
    if (!inputEl || !mentionMenuEl) return;
    if (slashMenuOpen) {
      closeMentionMenu();
      return;
    }
    const forceOpen = Boolean(opts && opts.forceOpen);
    const val = inputEl.value || '';
    const caret = typeof inputEl.selectionStart === 'number' ? inputEl.selectionStart : val.length;
    const ctx = detectMentionContext(val, caret);
    if (!ctx) {
      closeMentionMenu();
      return;
    }
    const spanKey = `${val}\x00${ctx.start}:${ctx.end}`;
    if (!forceOpen && mentionDismissedKey && mentionDismissedKey === spanKey) {
      closeMentionMenu();
      return;
    }
    const items = filterMentionSessions(ctx.query);
    if (!items.length && !forceOpen && ctx.query) {
      closeMentionMenu();
      return;
    }
    mentionActiveCtx = ctx;
    renderMentionMenu(items, ctx.query);
  }

  function extractReferencedSessionsFromText(rawText) {
    const str = String(rawText || '');
    if (!str.includes('@[')) return [];
    // Skip fenced code blocks
    const stripped = str.replace(/```[\s\S]*?```/g, '');
    const re = /@\[([^\]\n]{1,60})\]/g;
    const out = [];
    const seen = new Set();
    let m;
    while ((m = re.exec(stripped)) !== null) {
      if (out.length >= 3) break;
      const wanted = String(m[1] || '').trim();
      if (!wanted) continue;
      const key = wanted.toLowerCase();
      let found = pendingSessionRefsMap.get(key) || null;
      if (!found && Array.isArray(latestSessionsList)) {
        for (const s of latestSessionsList) {
          if (!s || !s.sessionId || s.sessionId === currentSessionId) continue;
          const srvAuth = Object.prototype.hasOwnProperty.call(s, 'customTitle');
          const eff = sanitizeMentionTitle(resolveEffectiveSessionTitle(s.sessionId, s.title, s.customTitle, srvAuth));
          if (eff.toLowerCase() === key) {
            found = { sessionId: s.sessionId, title: eff };
            break;
          }
        }
      }
      if (found && found.sessionId && found.sessionId !== currentSessionId && !seen.has(found.sessionId)) {
        seen.add(found.sessionId);
        out.push({ sessionId: found.sessionId, title: found.title || wanted });
      }
    }
    return out;
  }

  if (mentionMenuCloseEl) {
    mentionMenuCloseEl.addEventListener('mousedown', (e) => e.preventDefault());
    mentionMenuCloseEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dismissMentionMenuForCurrentSpan();
    });
  }

  document.addEventListener('pointerdown', (e) => {
    if (!mentionMenuOpen) return;
    const t = e.target;
    if (t instanceof Element && t.closest('#mention-menu, #prompt-input')) return;
    closeMentionMenu();
  }, true);

  function hotSwapStylesheet() {
    const link = document.getElementById('main-stylesheet') || document.querySelector('link[rel="stylesheet"]');
    if (link) {
      link.href = '/styles.css?t=' + Date.now();
    }
  }

  function notifyLiveUiUpdated(forceReload = false) {
    saveDraftState();
    syncAllQueuedPromptsToStorage();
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
      syncAllQueuedPromptsToStorage();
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
  const swarmCardOpenPref = new Map(); // v74: `${sid}::${workerName}` -> user-chosen open(true)/folded(false)
  let swarmLastPrimaryCount = 1;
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
      'carbon', 'neon', 'hydrogen', 'boron', 'helium', 'lithium', 'beryllium', 'oxygen', 'nitrogen', 'fluorine',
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

  function createOrUpdatePrimaryBeeCard(w, sid, data, langMode, layoutMode, primaryCount = 1) {
    const stateKey = `${sid}::${w.name}`;
    let st = swarmCardStates.get(stateKey);
    if (!st) {
      const cardEl = document.createElement('div');
      cardEl.className = 'swarm-bee-card';
      cardEl.dataset.workerCard = w.name;

      const hdrEl = document.createElement('div');
      hdrEl.className = 'swarm-bee-hdr';
      hdrEl.dataset.beeToggle = w.name;
      hdrEl.setAttribute('role', 'button');
      hdrEl.setAttribute('tabindex', '0');
      cardEl.appendChild(hdrEl);

      const previewEl = document.createElement('div');
      previewEl.className = 'swarm-bee-preview';
      previewEl.dataset.beeToggle = w.name;
      cardEl.appendChild(previewEl);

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

      const footEl = document.createElement('div');
      footEl.className = 'swarm-bee-foot';
      const footBtn = document.createElement('button');
      footBtn.type = 'button';
      footBtn.className = 'swarm-bee-foot-btn thought-foot-btn no-focus-agent-input';
      footBtn.dataset.beeFold = w.name;
      footBtn.innerHTML = `${ICON_CHEVRON}<span>收起 @${escHtml(w.name)}</span>`;
      footEl.appendChild(footBtn);
      cardEl.appendChild(footEl);
      observeFoldableLength(cardEl);

      st = {
        cardEl,
        hdrEl,
        previewEl,
        timelineEl,
        interleavedEl,
        splitPanelEl,
        splitToolsEl,
        emptyEl,
        hdrSig: '',
        sig: '',
        previewTxt: null,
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
    let statusText = '待命中';
    if (w.state === 'working') {
      statusCls = 'working';
      statusText = effStepCount > 0 ? `思考执行中 · Step ${effStepCount}` : '思考执行中';
    } else if (w.state === 'killed' || w.donePosted) {
      statusCls = 'done';
      statusText = effStepCount > 0 ? `已完成 · Step ${effStepCount}` : '已完成';
    } else {
      statusCls = 'waiting';
      statusText = effStepCount > 0 ? `待命监听 · Step ${effStepCount}` : '待命监听';
    }

    // v74: open/collapsed state. User choice wins; default keeps only live bees (or a lone bee) open.
    const userPref = swarmCardOpenPref.get(stateKey);
    const isOpen = typeof userPref === 'boolean' ? userPref : (w.state === 'working' || primaryCount <= 1);
    st.cardEl.classList.toggle('is-open', isOpen);

    const hdrSig = `${w.state}:${fullModel}:${statusCls}:${statusText}:${isStalled ? 1 : 0}:${isOpen ? 1 : 0}`;
    if (st.hdrSig !== hdrSig) {
      st.hdrSig = hdrSig;
      st.cardEl.classList.toggle('working', w.state === 'working');
      st.cardEl.classList.toggle('done', statusCls === 'done');
      st.cardEl.classList.toggle('stalled', isStalled);
      st.hdrEl.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

      const stallHtml = isStalled ? `<span class="swarm-stall-warn">疑似卡住</span>` : '';
      const askBtnHtml = w.state !== 'killed'
        ? `<button class="swarm-ctrl-btn ask" type="button" data-bee-ctrl="ask" data-bee-name="${escHtml(w.name)}" title="向 @${escHtml(w.name)} 追问或补充指令" aria-label="向 @${escHtml(w.name)} 追问">💬</button>`
        : '';
      const stopBtnHtml = w.state === 'working'
        ? `<button class="swarm-ctrl-btn stop" type="button" data-bee-ctrl="stop" data-bee-name="${escHtml(w.name)}" title="停止并回收工蜂 @${escHtml(w.name)}">叫停</button>`
        : '';

      st.hdrEl.innerHTML =
        `<div class="swarm-bee-hdr-left">` +
        `<div class="swarm-bee-line1">` +
        `<span class="swarm-bee-dot ${statusCls}" aria-hidden="true"></span>` +
        `<span class="swarm-bee-name">@${escHtml(w.name)}</span>` +
        `<span class="swarm-model-pill${isNeon ? ' neon' : ''}">${escHtml(fullModel)}</span>` +
        `</div>` +
        `<div class="swarm-bee-line2">` +
        `<span class="swarm-state-pill ${statusCls}">${escHtml(statusText)}</span>` +
        `<span class="swarm-active-ago" style="display:none"></span>` +
        stallHtml +
        `</div>` +
        `</div>` +
        `<div class="swarm-bee-ctrls">${askBtnHtml}${stopBtnHtml}` +
        `<span class="swarm-bee-chevron" aria-hidden="true">${ICON_CHEVRON}</span></div>`;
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

    // Collapsed: one quiet line of "what it is doing / what it was asked to do" instead of the chain.
    if (!isOpen) {
      const planTask = data && data.plan && data.plan.tasks && data.plan.tasks[w.name]
        ? String(data.plan.tasks[w.name]).replace(/\s+/g, ' ').trim()
        : '';
      const action = resolveBeeActionSummary(w, data && data.board, data && data.plan);
      const pv = w.state === 'working' ? (action || planTask) : (planTask || action);
      if (st.previewTxt !== pv) {
        st.previewTxt = pv;
        st.previewEl.textContent = pv || '点击展开思维链';
      }
      // Power-saving: no timeline DOM work for folded cards; sig stays stale so opening re-renders.
      return st.cardEl;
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
      createOrUpdatePrimaryBeeCard(w, sid, latestSwarmData, langMode, layoutMode, swarmLastPrimaryCount);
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

      // 2. v74: fold / unfold a primary bee card (header row, collapsed preview line, or bottom fold button)
      const foldBtn = target.closest('button[data-bee-fold]');
      const toggleEl = foldBtn ? null : target.closest('[data-bee-toggle]');
      if (foldBtn || toggleEl) {
        const beeName = (foldBtn ? foldBtn.getAttribute('data-bee-fold') : toggleEl.getAttribute('data-bee-toggle')) || '';
        const cardEl = (foldBtn || toggleEl).closest('.swarm-bee-card');
        if (!beeName || !cardEl) return;
        // Let text selection inside the header finish without toggling.
        const sel = window.getSelection && window.getSelection();
        if (!foldBtn && sel && !sel.isCollapsed && cardEl.contains(sel.anchorNode)) return;
        e.preventDefault();
        e.stopPropagation();
        const sid = (latestSwarmData && latestSwarmData.sessionId) || currentSessionId || '';
        const key = `${sid}::${beeName}`;
        const willOpen = foldBtn ? false : !cardEl.classList.contains('is-open');
        swarmCardOpenPref.set(key, willOpen);
        const st = swarmCardStates.get(key);
        const rerender = () => {
          if (st) st.hdrSig = '';
          updateSingleSwarmWorkerCard(beeName);
        };
        if (foldBtn && st) {
          collapseFoldableFromFoot({
            scroller: swarmDrawerBodyEl,
            footEl: foldBtn,
            headEl: st.hdrEl,
            collapse: rerender,
          });
        } else {
          rerender();
          if (willOpen) fetchWorkerTrajectory(sid, beeName, false);
        }
        return;
      }

      // 3. Toggle retired bee chain-of-thought inside `<details>早期已收队工蜂</details>`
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

  if (swarmDrawerBodyEl) {
    swarmDrawerBodyEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const t = e.target;
      if (t && t.matches && t.matches('.swarm-bee-hdr[data-bee-toggle]')) {
        e.preventDefault();
        t.click();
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
      const fullTxt = `${wsOk ? 'WS 正常' + rttTxt : 'WS 重连中'} · ${acpOk ? 'ACP 存活' : 'ACP 离线'}`;
      // v74: compact chip so the swarm title is not truncated; full detail stays in the tooltip.
      const shortTxt = !wsOk ? '重连中' : (!acpOk ? 'ACP 离线' : (lastRttMs > 0 ? `${lastRttMs}ms` : '已连接'));
      if (swarmConnPillEl.textContent !== shortTxt) swarmConnPillEl.textContent = shortTxt;
      swarmConnPillEl.title = fullTxt;
      swarmConnPillEl.setAttribute('aria-label', fullTxt);
      swarmConnPillEl.className = `link-health-tag swarm-conn-chip ${wsOk && acpOk ? 'online' : 'offline'}`;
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
      swarmLastPrimaryCount = primaryWorkers.length;
      const desiredCards = primaryWorkers.map((w) =>
        createOrUpdatePrimaryBeeCard(w, sid, data, langMode, layoutMode, primaryWorkers.length)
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
      // v74: folded finished bees fetch their trajectory lazily on unfold.
      const cardSt = swarmCardStates.get(cKey);
      const folded = Boolean(cardSt && cardSt.cardEl && !cardSt.cardEl.classList.contains('is-open'));
      if (folded && w.state !== 'working') continue;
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

  function setBusy(b, opts) {
    const syncList = !opts || opts.syncList !== false;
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
        if (typeof stopBtn._resetCancelUi === 'function') {
          stopBtn._resetCancelUi();
        }
      }
    }
    if (prevBusy !== b) {
      scheduleNextWsPing();
      if (syncList && currentSessionId) {
        if (!b) busySessionIdsSet.delete(currentSessionId);
        renderSessionList();
      }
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
      let baseLabel = curOpt ? curOpt.name.replace(/^Gemini\s+/i, '') : modelCfg.currentValue;
      const orchMatch = String(baseLabel || '').match(/^Orchestrator\s*\(([^)]+)\)$/i);
      if (orchMatch) {
        baseLabel = `Orchestrator · ${orchMatch[1].trim()}`;
      }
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
            'p, li, h1, h2, h3, h4, h5, h6, pre, blockquote, .tool-chip, .thought-seg, .thought-bi-pair, .thought-zh-para, .msg-user-bubble, .voice-transcript-text'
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
            parent.closest('script, style, noscript, svg, mark.search-jump-mark, .code-copy, .turn-actions, .followup-bar, .thought-hdr')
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
          'p, li, h1, h2, h3, h4, h5, h6, blockquote, pre, tr, .thought-seg, .thought-bi-pair, .thought-zh-para, .tool-chip, .user-reply-quote-body, .user-reply-text, .msg-user-bubble, .voice-transcript-text, .thought-panel, .prose'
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
      const trCard = targetEl.querySelector('.voice-transcript-card');
      const trText = trCard ? trCard.querySelector('.voice-transcript-text') : null;
      const trMarks = trText ? highlightMarksInContainer(trText, rx) : [];
      if (trMarks.length && trCard) {
        trCard.classList.add('expanded');
        if (trCard._toggleLabelEl) trCard._toggleLabelEl.textContent = '收起 ▴';
      }
      const allUserMarks = userMarks.concat(trMarks);
      const primaryMark = pickPrimarySearchMark(allUserMarks, rawSnippet, rawQ);
      if (primaryMark) primaryMark.classList.add('is-primary');
      return { allMarks: allUserMarks, primaryMark };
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
      const rawTitle = resolveEffectiveSessionTitle(
        sid,
        String(grp.title || grp.sessionTitle || grp.session_title || '历史对话'),
        grp.customTitle
      );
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

  // v72: pins are server-authoritative (sessions_history.json `pinned`), so every browser /
  // port-mapped PC sees the same list. The old per-browser `agy_pinned_sids_v1` union made
  // "unpin on device A" never propagate to device B; drop it once.
  try { localStorage.removeItem('agy_pinned_sids_v1'); } catch (_) {}
  const LOCAL_CUSTOM_TITLES_KEY = 'agy_custom_titles_v1';
  let editingSessionId = '';
  let editingSessionDraft = '';
  let sessionMenuOpenSid = '';
  let sessionDelArmSid = '';
  let sessionDelArmTimer = 0;
  let recentSessionsExpanded = false;
  let recentCollapseResetTimer = 0;

  const SESSION_ICON_ATTRS = 'width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const SESSION_ICONS = {
    more: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
    chevron: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    pin: `<svg ${SESSION_ICON_ATTRS}><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`,
    pinOff: `<svg ${SESSION_ICON_ATTRS}><path d="M12 17v5"/><path d="M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89"/><path d="m2 2 20 20"/><path d="M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11"/></svg>`,
    edit: `<svg ${SESSION_ICON_ATTRS}><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>`,
    trash: `<svg ${SESSION_ICON_ATTRS}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
    branch: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4v10a4 4 0 0 0 4 4h8"/><path d="m15 15 3 3-3 3"/></svg>`,
  };

  function disarmSessionDelete() {
    clearTimeout(sessionDelArmTimer);
    sessionDelArmTimer = 0;
    sessionDelArmSid = '';
  }

  function requestSessionsMetaRefresh() {
    // Older servers ignore unknown actions silently; newer ones reply with a fresh `sessions_meta`.
    try {
      if (ws && ws.readyState === WebSocket.OPEN) wsSend({ action: 'list_sessions' });
    } catch (_) {}
  }

  function getLocalCustomTitles() {
    try {
      const raw = localStorage.getItem(LOCAL_CUSTOM_TITLES_KEY);
      if (!raw) {
        const seeded = {
          '97bc43fd-210d-4baa-acd8-cffc72f3b8c1': '健康',
          '4cde9a45-770a-4a0d-8102-9b5ef45192b8': 'ai 录音笔',
        };
        localStorage.setItem(LOCAL_CUSTOM_TITLES_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
    } catch (_) {
      return {};
    }
  }
  function setLocalCustomTitle(sid, title) {
    if (!sid) return;
    try {
      const map = getLocalCustomTitles();
      const trimmed = String(title || '').trim().slice(0, 48);
      if (trimmed) {
        map[sid] = trimmed;
      } else {
        delete map[sid];
      }
      localStorage.setItem(LOCAL_CUSTOM_TITLES_KEY, JSON.stringify(map));
    } catch (_) {}
  }
  function resolveEffectiveSessionTitle(sid, fallbackTitle, serverCustomTitle, serverAuthoritative = false) {
    const srvCustom = String(serverCustomTitle || '').trim();
    if (sid && srvCustom) {
      const map = getLocalCustomTitles();
      if (map[sid] !== srvCustom) {
        setLocalCustomTitle(sid, srvCustom);
      }
      return srvCustom;
    }
    if (sid && serverAuthoritative) {
      // Server explicitly says "no custom title": drop any stale per-browser nickname.
      const map = getLocalCustomTitles();
      if (map[sid]) setLocalCustomTitle(sid, '');
      return String(fallbackTitle || '').trim() || '新对话';
    }
    if (sid) {
      const map = getLocalCustomTitles();
      if (map[sid]) return map[sid];
    }
    return String(fallbackTitle || '').trim() || '新对话';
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

    let prevCaretStart = null;
    let prevCaretEnd = null;
    let prevHadFocus = false;
    if (editingSessionId) {
      const activeInp = sessList.querySelector('.session-rename-input');
      if (activeInp) {
        editingSessionDraft = activeInp.value;
        prevHadFocus = document.activeElement === activeInp;
        prevCaretStart = activeInp.selectionStart;
        prevCaretEnd = activeInp.selectionEnd;
      }
    }

    sessList.innerHTML = '';

    if (!latestSessionsList.length) {
      sessList.innerHTML =
        '<div style="padding:10px 8px;font-size:12.5px;color:var(--text-muted)">暂无历史会话</div>';
      return;
    }

    const sortedSessions = latestSessionsList.slice().sort((a, b) => {
      const pa = Boolean(a.pinned);
      const pb = Boolean(b.pinned);
      if (pa !== pb) return pa ? -1 : 1;
      if (pa && pb) return (Number(b.pinnedAt) || 0) - (Number(a.pinnedAt) || 0);
      return 0;
    });
    if (sessionMenuOpenSid && !sortedSessions.some((x) => x.sessionId === sessionMenuOpenSid)) {
      sessionMenuOpenSid = '';
      disarmSessionDelete();
    }
    const orderSessionsAsTree = (items) => {
      const byId = new Map();
      const childrenByParent = new Map();
      for (const s of items) {
        if (s && s.sessionId) byId.set(s.sessionId, s);
      }
      const roots = [];
      for (const s of items) {
        if (!s || !s.sessionId) continue;
        const pSid = String(s.parentSessionId || '').trim();
        if (pSid && pSid !== s.sessionId && byId.has(pSid)) {
          if (!childrenByParent.has(pSid)) childrenByParent.set(pSid, []);
          childrenByParent.get(pSid).push(s);
        } else {
          roots.push(s);
        }
      }
      const ordered = [];
      const visited = new Set();
      const visit = (node, depth) => {
        if (!node || visited.has(node.sessionId)) return;
        visited.add(node.sessionId);
        const visualDepth = depth > 0 ? depth : (node.parentSessionId ? 1 : 0);
        ordered.push({ session: node, depth: visualDepth });
        const kids = childrenByParent.get(node.sessionId) || [];
        for (const k of kids) visit(k, Math.min(2, visualDepth + 1));
      };
      for (const r of roots) visit(r, 0);
      for (const s of items) {
        if (s && !visited.has(s.sessionId)) visit(s, s.parentSessionId ? 1 : 0);
      }
      return ordered;
    };

    const pinnedSessions = orderSessionsAsTree(sortedSessions.filter((x) => Boolean(x.pinned)));
    const recentSessions = orderSessionsAsTree(sortedSessions.filter((x) => !x.pinned));
    const hasPinnedGroup = pinnedSessions.length > 0;
    const recentHasBusy = recentSessions.some(
      ({ session: x }) => busySessionIdsSet.has(x.sessionId) || (x.sessionId === currentSessionId && isBusy)
    );
    const showRecentItems = recentSessionsExpanded;

    const appendSessionRow = (s, branchDepth = 0) => {
      const isCur = s.sessionId === currentSessionId;
      const isPinned = Boolean(s.pinned);
      const isBranch = branchDepth > 0 || Boolean(s.parentSessionId);
      const isSessBusy = busySessionIdsSet.has(s.sessionId) || (isCur && isBusy);
      const srvAuthoritative = Object.prototype.hasOwnProperty.call(s, 'customTitle');
      const displayTitle = resolveEffectiveSessionTitle(s.sessionId, s.title, s.customTitle, srvAuthoritative);
      s.title = displayTitle;
      const isEditing = editingSessionId === s.sessionId;
      const isMenuOpen = !isEditing && sessionMenuOpenSid === s.sessionId;

      const btn = document.createElement('div');
      btn.role = 'button';
      btn.tabIndex = isEditing ? -1 : 0;
      btn.dataset.sid = s.sessionId;
      btn.className = 'session-item' + (isCur ? ' current' : '') + (isPinned ? ' pinned' : '') +
        (isBranch ? ' is-branch' : '') + (branchDepth >= 2 ? ' branch-depth-2' : '') +
        (isEditing ? ' editing' : '') + (isMenuOpen ? ' menu-open' : '') + (isSessBusy ? ' busy' : '');

      if (isEditing) {
        const row = document.createElement('div');
        row.className = 'session-rename-row';
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'session-rename-input';
        inp.maxLength = 48;
        inp.value = editingSessionDraft;
        inp.placeholder = '输入会话昵称…';
        inp.setAttribute('aria-label', '编辑会话昵称');

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'session-act-btn session-ren-save';
        saveBtn.title = '保存昵称';
        saveBtn.setAttribute('aria-label', '保存昵称');
        saveBtn.textContent = '✓';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'session-act-btn session-ren-cancel';
        cancelBtn.title = '取消重命名';
        cancelBtn.setAttribute('aria-label', '取消重命名');
        cancelBtn.textContent = '✕';

        const commitRename = () => {
          const trimmed = inp.value.trim().slice(0, 48);
          editingSessionId = '';
          editingSessionDraft = '';
          if (!trimmed) {
            renderSessionList();
            return;
          }
          s.title = trimmed;
          s.customTitle = trimmed;
          setLocalCustomTitle(s.sessionId, trimmed);
          if (isCur) {
            const hdrTitle = document.getElementById('session-title');
            if (hdrTitle) hdrTitle.textContent = trimmed;
          }
          renderSessionList();
          wsSend({ action: 'rename_session', sessionId: s.sessionId, title: trimmed });
          showToast('✎ 已保存会话昵称');
        };

        const cancelRename = () => {
          editingSessionId = '';
          editingSessionDraft = '';
          renderSessionList();
        };

        inp.addEventListener('input', () => {
          editingSessionDraft = inp.value;
        });
        inp.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' && !ev.isComposing) {
            ev.preventDefault();
            ev.stopPropagation();
            commitRename();
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopPropagation();
            cancelRename();
          }
        });
        saveBtn.onclick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          commitRename();
        };
        cancelBtn.onclick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          cancelRename();
        };
        row.onclick = (ev) => ev.stopPropagation();
        row.appendChild(inp);
        row.appendChild(saveBtn);
        row.appendChild(cancelBtn);
        btn.appendChild(row);
        sessList.appendChild(btn);

        setTimeout(() => {
          try {
            if (prevHadFocus) {
              inp.focus();
              if (typeof prevCaretStart === 'number' && typeof prevCaretEnd === 'number') {
                inp.setSelectionRange(prevCaretStart, prevCaretEnd);
              }
            } else {
              inp.focus();
              inp.select();
            }
          } catch (_) {}
        }, 0);
        return;
      }

      const turnsN = s.turnCount ? Math.ceil(s.turnCount / 2) : 0;
      const metaHtml = isSessBusy
        ? '<i class="session-busy-dot" aria-hidden="true"></i>运行中'
        : (turnsN ? `${turnsN} 轮` : '');
      const canDelete = !isCur && !isSessBusy;
      const delArmed = canDelete && sessionDelArmSid === s.sessionId;
      btn.innerHTML =
        `<div class="session-row">` +
        (isBranch ? `<span class="session-branch-ico" title="对话分支">${SESSION_ICONS.branch}</span>` : '') +
        `<span class="session-item-title">${escHtml(displayTitle)}</span>` +
        (metaHtml ? `<span class="session-item-meta">${metaHtml}</span>` : '') +
        `<button class="session-more-btn" type="button" title="更多操作" aria-label="更多操作" aria-expanded="${isMenuOpen ? 'true' : 'false'}">${SESSION_ICONS.more}</button>` +
        `</div>` +
        (isMenuOpen
          ? `<div class="session-tray" role="menu">` +
            `<button class="session-tray-btn" type="button" role="menuitem" data-act="pin">${isPinned ? SESSION_ICONS.pinOff : SESSION_ICONS.pin}<span>${isPinned ? '取消置顶' : '置顶'}</span></button>` +
            `<button class="session-tray-btn" type="button" role="menuitem" data-act="rename">${SESSION_ICONS.edit}<span>重命名</span></button>` +
            (canDelete
              ? `<button class="session-tray-btn danger${delArmed ? ' armed' : ''}" type="button" role="menuitem" data-act="del">${SESSION_ICONS.trash}<span>${delArmed ? '再点确认' : '删除'}</span></button>`
              : '') +
            `</div>`
          : '');
      btn.onclick = (e) => {
        if (e.target && e.target.closest('.session-more-btn, .session-tray, .session-rename-row')) return;
        editingSessionId = '';
        editingSessionDraft = '';
        sessionMenuOpenSid = '';
        disarmSessionDelete();
        if (s.sessionId === currentSessionId) {
          closeSheet();
          return;
        }
        wsSend({ action: 'switch_session', sessionId: s.sessionId });
        closeSheet();
      };
      const moreBtn = btn.querySelector('.session-more-btn');
      if (moreBtn) {
        moreBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          sessionMenuOpenSid = isMenuOpen ? '' : s.sessionId;
          disarmSessionDelete();
          renderSessionList();
        };
      }
      const tray = btn.querySelector('.session-tray');
      if (tray) {
        tray.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          const actBtn = e.target && e.target.closest('.session-tray-btn');
          if (!actBtn) return;
          const act = actBtn.dataset.act;
          if (act === 'pin') {
            const nextPinned = !isPinned;
            s.pinned = nextPinned;
            s.pinnedAt = nextPinned ? Date.now() / 1000 : 0;
            sessionMenuOpenSid = '';
            disarmSessionDelete();
            renderSessionList();
            wsSend({ action: 'pin_session', sessionId: s.sessionId, pinned: nextPinned });
            showToast(nextPinned ? '已置顶' : '已取消置顶');
          } else if (act === 'rename') {
            sessionMenuOpenSid = '';
            disarmSessionDelete();
            editingSessionId = s.sessionId;
            editingSessionDraft = displayTitle;
            prevHadFocus = false;
            renderSessionList();
          } else if (act === 'del' && canDelete) {
            if (sessionDelArmSid !== s.sessionId) {
              disarmSessionDelete();
              sessionDelArmSid = s.sessionId;
              sessionDelArmTimer = setTimeout(() => {
                sessionDelArmSid = '';
                sessionDelArmTimer = 0;
                renderSessionList();
              }, 3200);
              renderSessionList();
              return;
            }
            disarmSessionDelete();
            sessionMenuOpenSid = '';
            setLocalCustomTitle(s.sessionId, '');
            latestSessionsList = latestSessionsList.filter((x) => x.sessionId !== s.sessionId);
            renderSessionList();
            wsSend({ action: 'delete_session', sessionId: s.sessionId });
            showToast('已从列表移除');
          }
        };
      }
      sessList.appendChild(btn);
    };

    if (hasPinnedGroup) {
      const pinLbl = document.createElement('div');
      pinLbl.className = 'session-group-label';
      pinLbl.textContent = '置顶';
      sessList.appendChild(pinLbl);
      for (const { session: s, depth } of pinnedSessions) appendSessionRow(s, depth);
    }

    if (recentSessions.length) {
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.id = 'session-recent-toggle';
      toggleBtn.className = 'session-group-toggle' + (showRecentItems ? ' expanded' : '') + (hasPinnedGroup ? '' : ' first');
      toggleBtn.setAttribute('aria-expanded', showRecentItems ? 'true' : 'false');
      toggleBtn.innerHTML =
        `<span class="session-group-toggle-left">` +
        `<span>最近</span>` +
        `<span class="session-group-count">${recentSessions.length}</span>` +
        (!showRecentItems && recentHasBusy ? `<i class="session-busy-dot" aria-hidden="true" title="有运行中的最近会话"></i>` : '') +
        `</span>` +
        `<span class="session-group-chevron">${SESSION_ICONS.chevron}</span>`;
      toggleBtn.onclick = () => {
        recentSessionsExpanded = !recentSessionsExpanded;
        if (!recentSessionsExpanded) {
          if (sessionMenuOpenSid && recentSessions.some(({ session: x }) => x.sessionId === sessionMenuOpenSid)) {
            sessionMenuOpenSid = '';
            disarmSessionDelete();
          }
          if (editingSessionId && recentSessions.some(({ session: x }) => x.sessionId === editingSessionId)) {
            editingSessionId = '';
            editingSessionDraft = '';
          }
        }
        renderSessionList();
      };
      sessList.appendChild(toggleBtn);
      if (showRecentItems) {
        for (const { session: s, depth } of recentSessions) appendSessionRow(s, depth);
      }
    }
  }

  function renderSyncState(st) {
    const prevSessionId = currentSessionId;
    currentSessionId = st.sessionId || '';
    try {
      if (currentSessionId) sessionStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, currentSessionId);
      else sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    } catch (_) {}
    const isCrossSessionSwitch = Boolean(prevSessionId && currentSessionId && prevSessionId !== currentSessionId);
    if (isCrossSessionSwitch) {
      pendingSharedFocusSid = '';
      stopActiveVoicePlayback();
      resetSwarmDrawerForSessionSwitch();
      if (activeAttachments.some((a) => a && a.fromShare && a.sessionId && a.sessionId !== currentSessionId)) {
        activeAttachments = activeAttachments.filter((a) => !(a && a.fromShare && a.sessionId && a.sessionId !== currentSessionId));
        renderComposerAttachments();
      }
      clearTimeout(queuedDispatchTimer);
      queuedDispatchTimer = 0;
      if (queuedNextPrompt) {
        const qSid = queuedNextPrompt.sessionId || prevSessionId;
        if (queuedNextPrompt.userEl) queuedNextPrompt.userEl.remove();
        queuedNextPrompt.sessionId = qSid;
        queuedPromptsBySession.set(qSid, queuedNextPrompt);
        upsertPersistedQueuedPrompt(qSid, queuedNextPrompt);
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
    } else if (!queuedNextPrompt && currentSessionId && queuedPromptsBySession.has(currentSessionId)) {
      // Initial page boot or same-session reconnect: hydrate persisted queue for `currentSessionId`
      queuedNextPrompt = queuedPromptsBySession.get(currentSessionId);
      queuedPromptsBySession.delete(currentSessionId);
    }
    document.getElementById('session-title').textContent = resolveEffectiveSessionTitle(
      currentSessionId,
      (st.session && st.session.title) || 'AGY Studio',
      st.session && st.session.customTitle
    );
    if (st.steerApi) serverSupportsSteer = true;
    if (st.slashOrderApi) serverSupportsSlashOrder = true;
    if (st.voiceRetryApi) serverSupportsVoiceRetry = true;
    if (st.forkApi) serverSupportsFork = true;
    if (st.sessionRefApi) serverSupportsSessionRef = true;
    if (st.portalInboxApi) portalInboxApiSupported = true;
    latestTreeBranches = Array.isArray(st.treeBranches) ? st.treeBranches : [];
    resetPendingForkUi();
    voiceRetryInFlightIds.clear();
    if (st.contextApi) apiContextSupported = true;
    if (st.blackoutApi) {
      blackoutApiSupported = true;
      if (typeof renderBlackoutControl === 'function') renderBlackoutControl();
    }
    if (st.autoSleepApi) {
      autoSleepApiSupported = true;
    }
    if (st.autoSleep && typeof st.autoSleep === 'object' && typeof applyAutoSleepState === 'function') {
      applyAutoSleepState(st.autoSleep);
    } else if (typeof renderAutoSleepControl === 'function') {
      renderAutoSleepControl();
    }
    if (typeof renderPortalInboxControl === 'function') {
      renderPortalInboxControl();
    }
    if (isCrossSessionSwitch) {
      latestContextUsage = null;
    }
    if (st.contextUsage && typeof st.contextUsage === 'object') {
      apiContextSupported = true;
      latestContextUsage = st.contextUsage;
    } else if (apiContextSupported === null && !st.contextApi) {
      apiContextSupported = false;
      latestContextUsage = null;
    }
    renderContextPill();
    renderContextDetailCard();
    setBusy(!!st.busy, { syncList: false });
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
    if (typeof closeMentionMenu === 'function') closeMentionMenu();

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

    if (ttsReaderPlugin && typeof ttsReaderPlugin.beforeSyncRebuild === 'function') {
      ttsReaderPlugin.beforeSyncRebuild(activeRefs, prevSessionId);
    }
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
        const ackedQSid =
          (pendingOutboundPrompt && pendingOutboundPrompt.fromQueuedSid) ||
          (pendingOptimistic && pendingOptimistic.fromQueuedSid) ||
          '';
        if (ackedQSid) {
          deletePersistedQueuedPrompt(ackedQSid);
        }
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

    // Reconcile foreground `queuedNextPrompt` if it was already accepted by the server before reconnect/switch!
    if (queuedNextPrompt && (!queuedNextPrompt.sessionId || queuedNextPrompt.sessionId === currentSessionId)) {
      const canCheckTurnAck = Boolean(
        queuedNextPrompt.wasDispatched ||
        queuedNextPrompt.dispatchingAt > 0 ||
        (typeof queuedNextPrompt.baseTurnCount === 'number' &&
          queuedNextPrompt.baseTurnCount >= 0 &&
          turns.length > queuedNextPrompt.baseTurnCount)
      );
      if (canCheckTurnAck && doesServerTurnsContainQueued(turns, queuedNextPrompt)) {
        if (queuedNextPrompt.ackTimer) clearTimeout(queuedNextPrompt.ackTimer);
        if (queuedNextPrompt.userEl) queuedNextPrompt.userEl.remove();
        const confirmedSid = queuedNextPrompt.sessionId || currentSessionId;
        queuedNextPrompt = null;
        if (confirmedSid) deletePersistedQueuedPrompt(confirmedSid);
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
      const turnUserOrds = computeTurnUserOrdinals(turns);
      const cpByOrd = buildCompactionsByUserOrd(latestContextUsage);
      const branchSwitchersMap = computeBranchSwitchersForSession(currentSessionId);
      for (let idx = mountedStartIdx; idx < turns.length; idx++) {
        const t = turns[idx];
        if (!t) continue;
        const zeroUserOrd = Math.max(0, (turnUserOrds[idx] || 1) - 1);
        if (t.role === 'user') {
          const uEl = buildUserTurn(t.text, {
            turnIdx: idx,
            userOrd: zeroUserOrd,
            branchNav: branchSwitchersMap.get(zeroUserOrd) || null,
            voiceNote: t.voiceNote || null,
          });
          uEl.dataset.turnIdx = String(idx);
          chatEl.appendChild(uEl);
        } else {
          const isFirstAiForOrd = idx === 0 || (turns[idx - 1] && turns[idx - 1].role === 'user');
          if (isFirstAiForOrd) {
            appendCompactionDividersForOrd(chatEl, cpByOrd.get(turnUserOrds[idx]));
          }
          const isStreaming = Boolean(st.busy) && idx === turns.length - 1 && !t.done;
          const refs = buildAssistantTurn({ ...t, turnIdx: idx, userOrd: zeroUserOrd }, isStreaming);
          refs.wrap.dataset.turnIdx = String(idx);
          chatEl.appendChild(refs.wrap);
          if (isStreaming) {
            if (ttsReaderPlugin && typeof ttsReaderPlugin.afterSyncStreamingRebuild === 'function') {
              ttsReaderPlugin.afterSyncStreamingRebuild(refs, idx, isCrossSessionSwitch);
            }
            activeRefs = refs;
          }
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
        lastUser && normalizePromptTextForMatch(lastUser.text) === normalizePromptTextForMatch(rq);
      if (!alreadySent) {
        // v76: Never drop restored queued prompt when `!st.busy && inputEl.value.trim()`!
        // Always mount into `queuedNextPrompt` (persisted in `agy_queued_prompts_v1`) and auto-dispatch if idle.
        mountQueuedPromptBubble(rq);
        if (!st.busy && !activeRefs && !isSendingPending && !pendingOutboundPrompt && !activeOptForCur) {
          clearTimeout(queuedDispatchTimer);
          queuedDispatchTimer = setTimeout(() => dispatchQueuedNextPrompt(), 60);
        }
      }
    } else if (queuedNextPrompt && (!queuedNextPrompt.sessionId || queuedNextPrompt.sessionId === currentSessionId)) {
      ensureQueuedBubbleDom(queuedNextPrompt);
      chatEl.appendChild(queuedNextPrompt.userEl);
      if (
        !st.busy &&
        !activeRefs &&
        !isSendingPending &&
        !pendingOutboundPrompt &&
        !activeOptForCur &&
        !queuedNextPrompt.pausedByError
      ) {
        clearTimeout(queuedDispatchTimer);
        queuedDispatchTimer = setTimeout(() => dispatchQueuedNextPrompt(), 60);
      }
    }

    if (st.session && !activeOptForCur && !queuedNextPrompt) {
      const hasSrvPendingList = Array.isArray(st.session.pendingAttachments);
      const pendingAtts = hasSrvPendingList ? st.session.pendingAttachments : [];
      if (hasSrvPendingList && activeAttachments.length > 0) {
        const srvFiles = new Set(
          pendingAtts
            .map((x) => String((x && (x.fileName || x.serverFile)) || '').trim())
            .filter(Boolean)
        );
        const beforeLen = activeAttachments.length;
        activeAttachments = activeAttachments.filter((a) => {
          if (!a || !a.fromShare || !a.serverFile) return true;
          if (a.sessionId && currentSessionId && a.sessionId !== currentSessionId) return false;
          return srvFiles.has(a.serverFile);
        });
        if (activeAttachments.length !== beforeLen) {
          renderComposerAttachments();
          syncSendBtnState();
        }
      }
      const attMerge = pendingAtts.length
        ? mergeSharedAttachmentsIntoComposer(pendingAtts, { sessionId: currentSessionId, source: 'sync' })
        : { addedCount: 0 };
      let draftRestored = false;
      const srvDraft = String(st.session.draft || '').trim();
      if (srvDraft && srvDraft !== lastAppliedServerDraftBySession.get(currentSessionId)) {
        lastAppliedServerDraftBySession.set(currentSessionId, srvDraft);
        draftRestored = appendSharedDraftText(srvDraft);
      } else if (!srvDraft && currentSessionId) {
        lastAppliedServerDraftBySession.delete(currentSessionId);
      }
      if ((attMerge.addedCount > 0 || draftRestored) && !isCrossSessionSwitch) {
        focusComposerForSharedDraft({ scrollChat: true });
      }
      if (attMerge.addedCount > 0 && draftRestored) {
        showToast(`📥 已恢复 ${attMerge.addedCount} 个待发分享附件与草稿`);
      } else if (attMerge.addedCount > 0) {
        showToast(attMerge.addedCount > 1 ? `📥 已恢复 ${attMerge.addedCount} 个待发分享附件` : '📥 已恢复待发分享附件');
      } else if (draftRestored) {
        showToast('已恢复未发送草稿');
      }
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
    flushIdleBackgroundQueues();
    if (typeof syncClientQueueCountToServer === 'function') {
      syncClientQueueCountToServer(true);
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
    if (currentSessionId) {
      dismissedSharedFilesBySession.delete(currentSessionId);
      lastAppliedServerDraftBySession.delete(currentSessionId);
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
      if (matchedUser.voiceNote && pending.voiceNote) return true;
      return /\[附件:|\[语音条\s/.test(String(matchedUser.text || ''));
    }
    return false;
  }

  function buildOutboundPromptPayload(item) {
    if (!item) return null;
    const atts = Array.isArray(item.attachments) ? item.attachments : [];
    const targetSid = item.sessionId || currentSessionId || '';
    if (!item.clientMsgId) {
      item.clientMsgId = generateClientMsgId();
    }
    const out = { action: 'prompt', text: item.text || '', clientMsgId: item.clientMsgId };
    if (targetSid) out.sessionId = targetSid;
    if (atts.length > 0) out.attachments = atts;
    if (item.steer) out.steer = true;
    const refs = Array.isArray(item.referencedSessions) && item.referencedSessions.length
      ? item.referencedSessions
      : extractReferencedSessionsFromText(item.text || '');
    if (refs.length > 0) out.referencedSessions = refs;
    return out;
  }

  function armOptimisticWatchdog() {
    if (!pendingOptimistic) return;
    clearTimeout(pendingOptimistic.watchdogTimer);
    const hasAtts = Boolean(
      pendingOutboundPrompt && Array.isArray(pendingOutboundPrompt.attachments) && pendingOutboundPrompt.attachments.length > 0
    );
    const hasVoice = Boolean(pendingOutboundPrompt && pendingOutboundPrompt.voiceNote);
    const timeoutMs = hasVoice ? 12000 : hasAtts ? 8000 : 3000;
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
        mountQueuedPromptBubble(pending.text || '', {
          attachments: Array.isArray(pending.attachments) ? pending.attachments : [],
          voiceNote: pending.voiceNote || null,
          clientMsgId: pending.clientMsgId || generateClientMsgId(),
        });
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

  function clearWsPongTimeout() {
    if (wsPongTimeoutTimer) {
      clearTimeout(wsPongTimeoutTimer);
      wsPongTimeoutTimer = 0;
    }
    wsPongPendingSock = null;
  }

  function sendWsPing(customTimeoutMs, opts = null) {
    const sock = ws;
    if (!sock || sock.readyState !== WebSocket.OPEN) return false;
    const timeoutMs =
      typeof customTimeoutMs === 'number' && customTimeoutMs > 0 ? customTimeoutMs : WS_PONG_TIMEOUT_MS;
    lastPingSentAt = performance.now();
    clearWsPongTimeout();
    wsPongPendingSock = sock;
    wsPongTimeoutTimer = setTimeout(() => {
      wsPongTimeoutTimer = 0;
      if (ws === sock && wsPongPendingSock === sock && sock.readyState === WebSocket.OPEN) {
        wsPongPendingSock = null;
        lastPingSentAt = 0;
        try { sock.close(); } catch (_) {}
        connect(true);
      } else {
        wsPongPendingSock = null;
      }
    }, timeoutMs);
    try {
      const pingPayload = {
        action: 'ping',
        ts: Date.now(),
        visible: document.visibilityState !== 'hidden',
      };
      if (currentSessionId) pingPayload.sessionId = currentSessionId;
      if (opts && opts.foreground) pingPayload.foreground = true;
      if (opts && opts.syncDraft) pingPayload.syncDraft = true;
      sock.send(JSON.stringify(pingPayload));
      return true;
    } catch (_) {
      clearWsPongTimeout();
      connect(true);
      return false;
    }
  }

  function connect(force = false) {
    clearTimeout(reconnectTimer);
    reconnectTimer = 0;
    if (!force && ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    clearWsPongTimeout();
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
    const visParam = document.visibilityState === 'hidden' ? '0' : '1';
    const wsQuery = currentSessionId
      ? `?sessionId=${encodeURIComponent(currentSessionId)}&visible=${visParam}`
      : `?visible=${visParam}`;
    const sock = new WebSocket(`${proto}//${location.host}/ws${wsQuery}`);
    ws = sock;
    syncWakeOperitBanner();

    sock.onopen = () => {
      if (ws !== sock) return;
      reconnectAttempt = 0;
      wsDisconnectedSince = 0;
      dotEl.className = 'status-dot ' + (isBusy ? 'busy' : 'online');
      syncWakeOperitBanner();
      sendWsPing(undefined, { foreground: document.visibilityState !== 'hidden' });
      // Wait for initial `sync_state` message before calling `flushPendingOutboundPrompt()`
      // so `renderSyncState` can deduplicate prompts that the server already accepted before reconnect!
    };

    sock.onclose = () => {
      if (ws !== sock) return;
      clearWsPongTimeout();
      dotEl.className = 'status-dot';
      if (!wsDisconnectedSince) {
        wsDisconnectedSince = Date.now();
      }
      // Reset in-flight background queue dispatch windows on disconnect (NEVER delete queued entries!)
      for (const [, bgQ] of queuedPromptsBySession.entries()) {
        if (!bgQ) continue;
        if (bgQ.ackTimer) {
          clearTimeout(bgQ.ackTimer);
          bgQ.ackTimer = 0;
        }
        bgQ.dispatchingAt = 0;
        bgQ.retryCount = 0;
      }
      syncAllQueuedPromptsToStorage();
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
      if (ws !== sock) return;
      wsRxCounter++;
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (msg.type === 'pong') {
        clearWsPongTimeout();
        if (lastPingSentAt > 0) {
          lastRttMs = Math.max(1, Math.round(performance.now() - lastPingSentAt));
          lastPingSentAt = 0;
          syncLinkHealthUi();
        }
        const pongSid = String(msg.sessionId || '').trim();
        const hasDraftFields =
          Array.isArray(msg.pendingAttachments) || typeof msg.draft === 'string';
        if (
          hasDraftFields &&
          (!pongSid || !currentSessionId || pongSid === currentSessionId) &&
          !pendingOptimistic &&
          !queuedNextPrompt
        ) {
          const pSid = pongSid || currentSessionId || '';
          const pAtts = Array.isArray(msg.pendingAttachments) ? msg.pendingAttachments : [];
          const attRes = pAtts.length
            ? mergeSharedAttachmentsIntoComposer(pAtts, { sessionId: pSid, source: 'sync' })
            : { addedCount: 0, clipped: false };
          const srvDraft = String(msg.draft || '').trim();
          let textAdded = false;
          if (srvDraft && srvDraft !== lastAppliedServerDraftBySession.get(pSid)) {
            lastAppliedServerDraftBySession.set(pSid, srvDraft);
            textAdded = appendSharedDraftText(srvDraft);
          } else if (!srvDraft && pSid) {
            lastAppliedServerDraftBySession.delete(pSid);
          }
          if (attRes.addedCount > 0 || textAdded) {
            focusComposerForSharedDraft({ scrollChat: true });
            if (attRes.addedCount > 0 && textAdded) {
              showToast(`📥 已恢复 ${attRes.addedCount} 个待发分享附件与草稿`);
            } else if (attRes.addedCount > 0) {
              showToast(attRes.addedCount > 1 ? `📥 已恢复 ${attRes.addedCount} 个待发分享附件` : '📥 已恢复待发分享附件');
            } else if (textAdded) {
              showToast('已恢复未发送草稿');
            }
          }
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
          if (
            isBusy &&
            currentSessionId &&
            !busySessionIdsSet.has(currentSessionId) &&
            !isSendingPending &&
            !pendingOptimistic &&
            !activeRefs
          ) {
            setBusy(false, { syncList: false });
          }
        }
        if (msg.renamedSessionId && typeof msg.title === 'string') {
          if (msg.customTitle !== undefined) {
            setLocalCustomTitle(msg.renamedSessionId, msg.customTitle);
          } else if (msg.title) {
            setLocalCustomTitle(msg.renamedSessionId, msg.title);
          }
          if (msg.renamedSessionId === currentSessionId) {
            const hdrTitle = document.getElementById('session-title');
            if (hdrTitle) hdrTitle.textContent = msg.title || 'AGY Studio';
          }
        }
        renderSessionList();
        flushIdleBackgroundQueues();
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

      if (msg.type === 'blackout_state') {
        blackoutApiSupported = true;
        blackoutActive = Boolean(
          msg.blackout ||
          msg.state === 'blackout' ||
          msg.state === 'backlight_zero'
        );
        if (typeof renderBlackoutControl === 'function') {
          renderBlackoutControl();
        }
        return;
      }

      if (msg.type === 'auto_sleep_state') {
        if (typeof applyAutoSleepState === 'function') {
          applyAutoSleepState(msg);
        }
        if (msg.triggering) {
          showToast('💤 全部任务已空闲，正在自动真息屏…');
        }
        return;
      }

      if (msg.type === 'portal_inbox_state') {
        if (typeof applyPortalInboxState === 'function') {
          applyPortalInboxState(msg);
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

      if (msg.type === 'context_usage') {
        if (msg.sessionId && currentSessionId && msg.sessionId !== currentSessionId) return;
        if (msg.contextUsage && typeof msg.contextUsage === 'object') {
          applyContextUsage(msg.contextUsage, { fromSyncState: false });
        }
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
          msg.type === 'session_title' ||
          msg.type === 'voice_transcript_ready')
      ) {
        if (msg.type === 'turn_start' || msg.type === 'reactive_turn_start') {
          if (msg.type === 'turn_start' && pendingOptimistic && pendingOptimistic.sessionId === msg.sessionId) {
            const ackedQSid =
              (pendingOutboundPrompt && pendingOutboundPrompt.fromQueuedSid) ||
              (pendingOptimistic && pendingOptimistic.fromQueuedSid) ||
              '';
            if (ackedQSid) deletePersistedQueuedPrompt(ackedQSid);
            inFlightUnacked = null;
            pendingOutboundPrompt = null;
            clearPendingOptimistic();
          }
          if (msg.type === 'turn_start' && queuedPromptsBySession.has(msg.sessionId)) {
            const bgQ = queuedPromptsBySession.get(msg.sessionId);
            if (bgQ && bgQ.pendingCompactSplit) {
              // Step 1 pure `/compact` just started in background: strip `/compact` and wait for turn_done to send follow-up!
              if (bgQ.ackTimer) {
                clearTimeout(bgQ.ackTimer);
                bgQ.ackTimer = 0;
              }
              bgQ.cleanText = stripLeadingCompactFromText(bgQ.cleanText);
              bgQ.pendingCompactSplit = false;
              bgQ.dispatchingAt = 0;
              bgQ.wasDispatched = false;
              bgQ.dispatchBaseTurnCount = 0;
              bgQ.retryCount = 0;
              upsertPersistedQueuedPrompt(msg.sessionId, bgQ);
            } else if (bgQ && (bgQ.dispatchingAt > 0 || doesTurnTextMatchQueued(msg.userText, bgQ))) {
              // Server ACKed our background queued prompt: now safe to delete from RAM + localStorage!
              if (bgQ.ackTimer) {
                clearTimeout(bgQ.ackTimer);
                bgQ.ackTimer = 0;
              }
              queuedPromptsBySession.delete(msg.sessionId);
              deletePersistedQueuedPrompt(msg.sessionId);
              if (typeof syncClientQueueCountToServer === 'function') syncClientQueueCountToServer();
            }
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
            dispatchBackgroundQueuedPrompt(msg.sessionId);
          }
        } else if (msg.type === 'session_title' && msg.title) {
          const effT = resolveEffectiveSessionTitle(msg.sessionId, msg.title);
          const hit = latestSessionsList.find((x) => x.sessionId === msg.sessionId);
          if (hit) {
            hit.title = effT;
            renderSessionList();
          }
        }
        return;
      }

      if (msg.type === 'sync_state') {
        renderSyncState(msg);
        flushPendingOutboundPrompt();
      } else if (msg.type === 'shared_payload') {
        if (msg.sessionId && currentSessionId && msg.sessionId !== currentSessionId) return;
        const shareSid = msg.sessionId || currentSessionId || '';
        const incomingAtts = Array.isArray(msg.attachments) ? msg.attachments : [];
        const attRes = mergeSharedAttachmentsIntoComposer(incomingAtts, {
          sessionId: shareSid,
          source: msg.source || 'share',
        });
        const incomingText = String(msg.text || '').trim();
        const textAdded = appendSharedDraftText(incomingText);
        if (incomingText && shareSid) {
          lastAppliedServerDraftBySession.set(shareSid, incomingText);
        }
        if (attRes.addedCount > 0 || textAdded || incomingAtts.length > 0 || incomingText) {
          focusComposerForSharedDraft({ scrollChat: true });
        }
        const clipNote = attRes.clipped ? `（已达 ${MAX_ATTACHMENTS} 个上限）` : '';
        if (attRes.addedCount > 0 && textAdded) {
          showToast(
            (msg.source === 'screencap'
              ? '📸 已接收截屏与文本'
              : `📥 已接收 ${attRes.addedCount} 个分享附件与文本`) + clipNote
          );
        } else if (attRes.addedCount > 0) {
          showToast(
            (msg.source === 'screencap'
              ? '📸 已接收截屏，可直接提问发送'
              : (attRes.addedCount > 1 ? `📥 已接收 ${attRes.addedCount} 个分享附件` : '📥 已接收分享附件')) + clipNote
          );
        } else if (textAdded) {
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
        const ackedQueuedSid =
          (pendingOutboundPrompt && pendingOutboundPrompt.fromQueuedSid) ||
          (pendingOptimistic && pendingOptimistic.fromQueuedSid) ||
          '';
        if (ackedQueuedSid && (!turnSid || ackedQueuedSid === turnSid)) {
          deletePersistedQueuedPrompt(ackedQueuedSid);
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
          Array.isArray(matchedOutbound.attachments) &&
          matchedOutbound.attachments.length > 0 &&
          (Boolean(msg.voiceNote && pendingOptimistic.voiceNote) ||
            (!pendingNorm && /\[附件:|\[语音条\s/.test(String(msg.userText || ''))))
        );

        const memUserTurn = { role: 'user', text: msg.userText || '' };
        if (msg.voiceNote && typeof msg.voiceNote === 'object') {
          memUserTurn.voiceNote = { ...msg.voiceNote };
        }
        allSessionTurns.push(memUserTurn);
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
        const uZeroOrd = Math.max(0, allSessionTurns.filter((x) => x && x.role === 'user').length - 1);
        if (optMatchesTurnSid && (!incomingNorm || incomingNorm === pendingNorm || isAttachmentOnlyMatch)) {
          clearTimeout(pendingOptimistic.watchdogTimer);
          clearSendingSafetyTimer();
          if (msg.voiceNote && pendingOptimistic.userEl) {
            upgradeVoiceTurnElement(pendingOptimistic.userEl, msg.voiceNote);
          }
          if (pendingOptimistic.userEl) {
            attachUserTurnForkButton(pendingOptimistic.userEl, uZeroOrd);
          }
          if (activeRefs && activeRefs !== pendingOptimistic.aiRefs) {
            activeRefs.star.classList.remove('spinning');
            if (activeRefs.wrap) activeRefs.wrap.classList.remove('is-streaming');
            finishThoughtTimeline(activeRefs);
            if (activeRefs.rawText) {
              renderRichContent(activeRefs.prose, activeRefs.rawText, false, activeRefs.thoughtWrap.style.display !== 'none');
            }
            attachAssistantTurnBranchButton(activeRefs);
            cleanupActiveTurnTimers();
          }
          if (pendingOptimistic.statusEl) {
            pendingOptimistic.statusEl.className = 'send-status acked';
            pendingOptimistic.statusEl.textContent = '✓ 已送达';
          }
          activeRefs = pendingOptimistic.aiRefs;
          activeRefs.userOrd = uZeroOrd;
          activeRefs.isStreaming = true;
          if (activeRefs.wrap) activeRefs.wrap.classList.add('is-streaming');
          if (activeRefs.star) activeRefs.star.classList.add('spinning');
          startThoughtTimer(activeRefs, 'thinking');
          pendingOptimistic = null;
          isSendingPending = false;
          setBusy(true);
          saveDraftState();
          if (activeRefs && !String(activeRefs.rawText || '').trim()) {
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
            attachAssistantTurnBranchButton(activeRefs);
          }
          cleanupActiveTurnTimers();
          if (optMatchesTurnSid) clearPendingOptimistic();
          setBusy(true);
          const hero = chatEl.querySelector('.hero');
          if (hero) hero.remove();
          const uTurnIdx = nextDomTurnIdx();
          chatEl.appendChild(buildUserTurn(msg.userText, { turnIdx: uTurnIdx, userOrd: uZeroOrd, voiceNote: msg.voiceNote || null }));
          activeRefs = buildAssistantTurn({ thought: '', text: '', tools: [], turnIdx: uTurnIdx + 1, userOrd: uZeroOrd }, true);
          chatEl.appendChild(activeRefs.wrap);
          pinPendingTailNodes();
          stickToBottom = true;
          smartScroll(true);
        }
      } else if (msg.type === 'voice_transcript_ready') {
        applyVoiceTranscriptUpdate(msg.voiceId, msg.transcript, msg.status, msg.model, msg.error || '');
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
          attachAssistantTurnBranchButton(activeRefs);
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
        lastForegroundStreamAt = Date.now();
        const refs = ensureActiveAssistantTurn(true);
        if (ttsReaderPlugin && typeof ttsReaderPlugin.onThoughtOrTool === 'function') {
          ttsReaderPlugin.onThoughtOrTool(refs);
        }
        appendTimelineThoughtDelta(refs, msg.delta);
        const lastMemTurn = allSessionTurns[allSessionTurns.length - 1];
        if (lastMemTurn && lastMemTurn.role === 'assistant' && !lastMemTurn.done) {
          lastMemTurn.thought = refs.rawThought;
          lastMemTurn.timeline = refs.timeline.map((it) => ({ ...it }));
          lastMemTurn.phase = 'thinking';
          lastMemTurn.emptyGuardPaused = false;
        }
        refs.thoughtWrap.style.display = 'block';
        clearProseWaitingPlaceholder(refs);
        observeFoldableLength(refs.thoughtWrap);
        syncThoughtControlsVisibility(refs);
        refs.thoughtAutoCollapsed = false;
        if (!refs.userToggledThought) {
          refs.thoughtWrap.classList.add('open');
        }
        startThoughtTimer(refs, 'thinking');
        pinPendingTailNodes();
        scheduleStreamRender(refs, 'thought', () => {
          // Collapsed chain: skip the DOM work now; the expand handlers render it on open.
          if (!refs.thoughtWrap.classList.contains('open')) {
            refs._thoughtDirty = true;
            return;
          }
          refs._thoughtDirty = false;
          renderThoughtPanel(refs, { fromStreamDelta: true });
          if (refs.thoughtLayoutMode === 'split') {
            refs.thoughtPanel.scrollTop = refs.thoughtPanel.scrollHeight;
          }
          updateNewContentPill();
        });
      } else if (msg.type === 'tool_update') {
        const refs = ensureActiveAssistantTurn(true);
        if (ttsReaderPlugin && typeof ttsReaderPlugin.onThoughtOrTool === 'function') {
          ttsReaderPlugin.onThoughtOrTool(refs);
        }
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
          lastMemTurn.emptyGuardPaused = false;
        }
        pinPendingTailNodes();
        updateNewContentPill();
      } else if (msg.type === 'text_delta') {
        const deltaText = normalizeErrorDeltaText(msg.delta);
        if (!deltaText) return;
        const hasExistingVisibleText = Boolean(activeRefs && String(activeRefs.rawText || '').trim());
        if (!hasExistingVisibleText && !deltaText.trim()) {
          return;
        }
        lastForegroundStreamAt = Date.now();
        const refs = ensureActiveAssistantTurn(true);
        const isEmptyGuardNotice = Boolean(msg.emptyGuard);
        if (isEmptyGuardNotice) {
          const srvSec = Number(msg.elapsedSec) || 0;
          if (srvSec > 0) refs.elapsedSec = srvSec;
          pauseThoughtForText(refs, { emptyGuard: true });
          if (refs.star) refs.star.classList.remove('spinning');
        } else if (!hasRunningTool(refs) && !refs.thoughtAutoCollapsed) {
          pauseThoughtForText(refs);
        }
        refs.rawText += deltaText;
        if (ttsReaderPlugin && typeof ttsReaderPlugin.onTextDelta === 'function') {
          ttsReaderPlugin.onTextDelta(refs);
        }
        const lastMemTurn = allSessionTurns[allSessionTurns.length - 1];
        if (lastMemTurn && lastMemTurn.role === 'assistant' && !lastMemTurn.done) {
          lastMemTurn.text = refs.rawText;
          lastMemTurn.phase = 'text';
          if (isEmptyGuardNotice) {
            lastMemTurn.emptyGuardTriggered = true;
            lastMemTurn.emptyGuardPaused = true;
            if (refs.elapsedSec > 0) lastMemTurn.elapsedSec = refs.elapsedSec;
          } else if (deltaText.trim()) {
            lastMemTurn.emptyGuardPaused = false;
          }
        }
        pinPendingTailNodes();
        scheduleStreamRender(refs, 'text', () => {
          const hasReasoning = refs.thoughtWrap.style.display !== 'none';
          renderRichContent(refs.prose, refs.rawText, true, hasReasoning);
          updateNewContentPill();
        });
      } else if (msg.type === 'turn_done') {
        const doneSid = msg.sessionId || currentSessionId;
        if (doneSid) busySessionIdsSet.delete(doneSid);
        setBusy(false, { syncList: false });
        renderSessionList();
        const lastMemTurn = allSessionTurns[allSessionTurns.length - 1];
        if (lastMemTurn && lastMemTurn.role === 'assistant') {
          lastMemTurn.done = true;
          lastMemTurn.phase = 'done';
        }
        const finishedRefs = activeRefs;
        if (finishedRefs) {
          cancelStreamRender(finishedRefs, 'text');
          if (cancelStreamRender(finishedRefs, 'thought') || finishedRefs._thoughtDirty) {
            finishedRefs._thoughtDirty = false;
            renderThoughtPanel(finishedRefs, { finalized: true });
          }
          unobserveStreamView(finishedRefs);
          finishedRefs.star.classList.remove('spinning');
          if (finishedRefs.wrap) finishedRefs.wrap.classList.remove('is-streaming');
          finishThoughtTimeline(finishedRefs);
          const hasReasoning = finishedRefs.thoughtWrap.style.display !== 'none';
          const finalDisplayMd = stripInternalSystemMessages(finishedRefs.rawText, false).trim()
            ? finishedRefs.rawText
            : (hasReasoning ? '' : '（执行完毕）');
          renderRichContent(finishedRefs.prose, finalDisplayMd, false, hasReasoning);
          attachAssistantTurnBranchButton(finishedRefs);
          updateNewContentPill();
        }
        if (ttsReaderPlugin && typeof ttsReaderPlugin.cleanupTurnTimers === 'function') {
          ttsReaderPlugin.cleanupTurnTimers(finishedRefs);
        }
        activeRefs = null;
        if (ttsReaderPlugin && typeof ttsReaderPlugin.onTurnDone === 'function') {
          ttsReaderPlugin.onTurnDone(finishedRefs, doneSid);
        }
        if (msg.contextUsage && typeof msg.contextUsage === 'object') {
          applyContextUsage(msg.contextUsage, { fromSyncState: false });
        }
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
        const effT = resolveEffectiveSessionTitle(msg.sessionId || currentSessionId, msg.title);
        document.getElementById('session-title').textContent = effT;
        if (msg.sessionId) {
          const hit = latestSessionsList.find((x) => x.sessionId === msg.sessionId);
          if (hit) {
            hit.title = effT;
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
          const errSid = msg.sessionId;
          if (queuedPromptsBySession.has(errSid)) {
            const bgQ = queuedPromptsBySession.get(errSid);
            if (bgQ) {
              if (bgQ.ackTimer) {
                clearTimeout(bgQ.ackTimer);
                bgQ.ackTimer = 0;
              }
              bgQ.dispatchingAt = 0;
              bgQ.pendingCompactSplit = false;
              const bgRawErr = String(msg.message || '');
              const bgBusyRace = /还在回复中|正在输出中/.test(bgRawErr);
              if (bgBusyRace) {
                busySessionIdsSet.add(errSid);
                renderSessionList();
              } else if (!isBenignAbortError(msg) && !isBenignAbortError(msg.message)) {
                bgQ.pausedByError = true;
                bgQ.lastError = bgRawErr;
                const sHit = latestSessionsList.find((x) => x.sessionId === errSid);
                const sLabel = (sHit && sHit.title) || errSid.slice(0, 6);
                showToast(`后台会话「${sLabel}」排队发送暂缓：${formatClientError(bgRawErr, '请求异常')}`);
              }
              upsertPersistedQueuedPrompt(errSid, bgQ);
            }
          }
          return;
        }
        if (msg.type === 'error') {
          if (msg.forkFailed) {
            resetPendingForkUi();
          }
          inFlightUnacked = null;
          const failedOutbound = pendingOutboundPrompt;
          pendingOutboundPrompt = null;
          clearSendingSafetyTimer();
          const rawErrMsg = String(msg.message || '');
          const isServerBusyRace = /还在回复中|正在输出中/.test(rawErrMsg);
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
              mountQueuedPromptBubble(restoreTxt || '', {
                attachments: restoreAtts,
                voiceNote: failedOutbound && failedOutbound.voiceNote ? failedOutbound.voiceNote : null,
                clientMsgId: (failedOutbound && failedOutbound.clientMsgId) || generateClientMsgId(),
              });
              showToast('上一轮仍在输出，已自动排入底部等待发送');
              return;
            }
            if (restoreAtts.length > 0) {
              const existingKeys = new Set(activeAttachments.map((a) => `${a.name || ''}:${a.size || 0}:${a.serverFile || ''}`));
              let addedAtt = false;
              for (const a of restoreAtts) {
                if (activeAttachments.length >= MAX_ATTACHMENTS) break;
                const k = `${a.name || ''}:${a.size || 0}:${a.serverFile || ''}`;
                if (existingKeys.has(k)) continue;
                existingKeys.add(k);
                activeAttachments.push({
                  ...a,
                  isImage: /^image\//i.test(a.mimeType || a.mime || ''),
                });
                addedAtt = true;
              }
              if (addedAtt) renderComposerAttachments();
            }
            if (restoreTxt) {
              const curDraft = String(inputEl.value || '');
              if (!curDraft.trim()) {
                inputEl.value = restoreTxt;
              } else if (!curDraft.includes(restoreTxt)) {
                // v85: Never overwrite user's active new draft; merge failed prompt ahead of live draft!
                inputEl.value = `${restoreTxt}\n${curDraft}`;
              }
              saveDraftState();
              resizeInput();
            } else {
              syncSendBtnState();
            }
          }
          if (isBenignAbortError(msg) || isBenignAbortError(msg.error) || isBenignAbortError(msg.message)) {
            return;
          }
          const formattedErr = formatClientError(
            msg.message || msg.error || { code: msg.code, status: msg.status, detail: msg.detail, reason: msg.reason },
            '请求异常（服务端未返回错误详情）'
          );
          showToast(formattedErr);
          return;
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
    if (pendingSharedFocusSid && (!currentSessionId || pendingSharedFocusSid === currentSessionId)) {
      focusComposerForSharedDraft({ scrollChat: true });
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
    sendWsPing(undefined, { foreground: true, syncDraft: true });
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
      if (ws && ws.readyState === WebSocket.OPEN && currentSessionId) {
        try {
          ws.send(JSON.stringify({ action: 'active_session', sessionId: currentSessionId, visible: false }));
        } catch (_) {}
      }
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

  // =========================================================
  // v76: Official Remote Slash Command + Quote + Attachment Coordinator (Zero Conflict with Local `/tts`)
  // =========================================================
  const OFFICIAL_REMOTE_SLASH_SET = new Set([
    'compact', 'swarm', 'plan', 'goal', 'schedule', 'grill-me', 'boost',
    'teamwork', 'browser', 'learn', 'btw', 'review', 'clear', 'reset', 'help',
  ]);

  function isLocalOnlySlashToken(tok) {
    const low = String(tok || '').trim().replace(/^\/+/, '').toLowerCase();
    if (!low) return false;
    if (low === 'tts' || low === '朗读' || low === '播报' || low === '语音朗读') return true;
    return slashCommandsCatalog.some(
      (c) =>
        typeof c.localAction === 'function' &&
        (String(c.name || '').toLowerCase() === low ||
          (Array.isArray(c.aliases) && c.aliases.some((a) => String(a || '').toLowerCase() === low)))
    );
  }

  function isKnownRemoteSlashToken(tok) {
    const low = String(tok || '').trim().replace(/^\/+/, '').toLowerCase();
    if (!low || isLocalOnlySlashToken(low)) return false;
    if (OFFICIAL_REMOTE_SLASH_SET.has(low)) return true;
    return slashCommandsCatalog.some(
      (c) => typeof c.localAction !== 'function' && String(c.name || '').toLowerCase() === low
    );
  }

  function hasOddUnclosedBackticks(line) {
    let inSpan = 0;
    const s = String(line || '');
    let i = 0;
    while (i < s.length) {
      if (s[i] === '`') {
        let j = i;
        while (j < s.length && s[j] === '`') j++;
        const run = j - i;
        if (inSpan === 0) inSpan = run;
        else if (run === inSpan) inSpan = 0;
        i = j;
      } else {
        i++;
      }
    }
    return inSpan !== 0;
  }

  function extractTrailingCompactOutsideCode(rawText) {
    const normalized = String(rawText || '').replace(/\r\n/g, '\n');
    const lines = normalized.split('\n');
    let lastIdx = lines.length - 1;
    while (lastIdx >= 0 && !lines[lastIdx].trim()) lastIdx--;
    if (lastIdx < 0) return { matched: false, body: normalized.trim() };

    let inFence = false;
    let fenceChar = '';
    let fenceLen = 0;
    for (let idx = 0; idx <= lastIdx; idx++) {
      const ln = lines[idx];
      const mFence = /^[ \t]{0,3}(`{3,}|~{3,})(.*)$/.exec(ln);
      if (mFence) {
        const marker = mFence[1];
        const restAfter = mFence[2];
        if (!inFence) {
          if (!(marker[0] === '`' && restAfter.includes('`'))) {
            inFence = true;
            fenceChar = marker[0];
            fenceLen = marker.length;
            if (idx === lastIdx) return { matched: false, body: normalized.trim() };
            continue;
          }
        } else if (marker[0] === fenceChar && marker.length >= fenceLen && !restAfter.trim()) {
          inFence = false;
          fenceChar = '';
          fenceLen = 0;
          if (idx === lastIdx) return { matched: false, body: normalized.trim() };
          continue;
        }
      }
      if (idx === lastIdx) {
        if (inFence) return { matched: false, body: normalized.trim() };
        if (/^\s*>/.test(ln)) return { matched: false, body: normalized.trim() };
        const mTail = /^(.*?)(?:^|(?<=\s))\/compact[ \t]*$/i.exec(ln);
        if (!mTail) return { matched: false, body: normalized.trim() };
        const prefixPart = mTail[1];
        if (hasOddUnclosedBackticks(prefixPart)) return { matched: false, body: normalized.trim() };
        const prefixClean = prefixPart.replace(/[ \t]+$/, '');
        const kept = lines.slice(0, lastIdx);
        if (prefixClean) kept.push(prefixClean);
        return { matched: true, body: kept.join('\n').trim() };
      }
    }
    return { matched: false, body: normalized.trim() };
  }

  function stripLeadingCompactFromText(rawText) {
    const s = String(rawText || '').trim();
    const m = /^\/compact(?:\s+([\s\S]*))?$/i.exec(s);
    if (m) return String(m[1] || '').trim();
    const tail = extractTrailingCompactOutsideCode(s);
    if (tail.matched) return tail.body;
    return s;
  }

  function prepareOutgoingPromptWithSlash(rawBody, quotesArr = [], attachmentsArr = []) {
    const bodyTrim = String(rawBody || '').trim();
    const quotes = Array.isArray(quotesArr) ? quotesArr.filter((q) => String(q || '').trim()) : [];
    const atts = Array.isArray(attachmentsArr) ? attachmentsArr.slice() : [];
    const quotePrefix = quotes.length > 0 && !bodyTrim.startsWith('> ❝ 引用回复：') ? formatQuoteBlocksPrefix(quotes) : '';

    let leadingCmd = '';
    let cmdRest = '';
    const leadMatch = /^(\/[a-zA-Z][a-zA-Z0-9_-]*)(?=\s|$)([\s\S]*)$/.exec(bodyTrim);
    if (leadMatch && isKnownRemoteSlashToken(leadMatch[1])) {
      leadingCmd = leadMatch[1];
      cmdRest = String(leadMatch[2] || '').trim();
    } else if (!leadMatch || !isLocalOnlySlashToken(leadMatch[1])) {
      const tailCompact = extractTrailingCompactOutsideCode(bodyTrim);
      if (tailCompact.matched) {
        leadingCmd = '/compact';
        cmdRest = tailCompact.body;
      }
    }

    if (leadingCmd.toLowerCase() === '/compact') {
      const hasAtts = atts.length > 0;
      const followUpBody =
        quotePrefix && cmdRest ? `${quotePrefix}\n\n${cmdRest}` : (quotePrefix || cmdRest);
      if (!followUpBody && !hasAtts) {
        return { mode: 'single', text: '/compact', attachments: [], isCompact: true, leadingCmd: '/compact' };
      }
      if (hasAtts) {
        // Idempotent 2-step split: pure `/compact` runs first (zero attachment prefix interference even on legacy backend),
        // then remaining body + quotes + attachments auto-send immediately on turn_done with `/compact` stripped!
        return {
          mode: 'split_compact',
          firstText: '/compact',
          followUpText: followUpBody,
          followUpAttachments: atts,
          isCompact: true,
          leadingCmd: '/compact',
        };
      }
      // Text-only or Quote + `/compact`: `agy acp` natively executes CHECKPOINT first then answers `<extra>` in one turn!
      const singleCompactText = cmdRest
        ? (quotePrefix ? `/compact ${cmdRest}\n\n${quotePrefix}` : `/compact ${cmdRest}`)
        : `/compact \n${quotePrefix}`;
      return { mode: 'single', text: singleCompactText, attachments: [], isCompact: true, leadingCmd: '/compact' };
    }

    if (leadingCmd) {
      // Official remote slash command (e.g. `/swarm`, `/plan`, `/goal`, ...): keep `/cmd` FIRST, quote block AFTER!
      const textOut = quotePrefix
        ? (cmdRest ? `${leadingCmd} ${cmdRest}\n\n${quotePrefix}` : `${leadingCmd} \n${quotePrefix}`)
        : bodyTrim;
      return { mode: 'single', text: textOut, attachments: atts, isCompact: false, leadingCmd };
    }

    const normalText = quotePrefix ? (bodyTrim ? `${quotePrefix}\n\n${bodyTrim}` : quotePrefix) : bodyTrim;
    return { mode: 'single', text: normalText, attachments: atts, isCompact: false, leadingCmd: '' };
  }

  function isCompactWithAttachmentsEntry(entry) {
    if (!entry || !Array.isArray(entry.attachments) || !entry.attachments.length) return false;
    const validAtts = entry.attachments.filter((a) => isValidAttachmentRecord(a));
    if (!validAtts.length) return false;
    const plan = prepareOutgoingPromptWithSlash(entry.cleanText || '', [], validAtts);
    return plan.mode === 'split_compact';
  }

  function formatQueuedDisplayText(clean, atts = [], voiceNote = null) {
    if (voiceNote) {
      const dur = Math.max(1, Math.round(Number(voiceNote.durationSec) || 1));
      const tag = `[语音条 ${dur}s]`;
      return clean ? `${tag}\n${clean}` : tag;
    }
    const list = Array.isArray(atts) ? atts : [];
    if (list.length > 0) {
      const hdr = list.map((a) => `[附件: ${(a && a.name) || 'file'}]`).join(' ');
      return clean ? `${hdr}\n${clean}` : hdr;
    }
    return String(clean || '');
  }

  function doesTurnTextMatchQueued(turnText, qEntry) {
    if (!qEntry) return false;
    const want = normalizePromptTextForMatch(qEntry.cleanText || '');
    const got = normalizePromptTextForMatch(turnText || '');
    if (want) return got === want;
    if (qEntry.voiceNote) return /\[语音条\s/.test(String(turnText || ''));
    if (Array.isArray(qEntry.attachments) && qEntry.attachments.length > 0) {
      return /\[附件:/.test(String(turnText || ''));
    }
    return false;
  }

  function doesServerTurnsContainQueued(turns, qEntry) {
    if (!qEntry || !Array.isArray(turns) || !turns.length) return false;
    const startIdx =
      typeof qEntry.baseTurnCount === 'number' && qEntry.baseTurnCount >= 0 && qEntry.baseTurnCount <= turns.length
        ? qEntry.baseTurnCount
        : Math.max(0, turns.length - 4);
    for (let i = turns.length - 1; i >= startIdx; i--) {
      const t = turns[i];
      if (!t || t.role !== 'user') continue;
      if (doesTurnTextMatchQueued(t.text, qEntry)) return true;
    }
    return false;
  }

  function ensureQueuedBubbleDom(q) {
    if (!q) return null;
    if (q.userEl && q.userEl.nodeType === 1) return q.userEl;
    const disp = formatQueuedDisplayText(q.cleanText || '', q.attachments || [], q.voiceNote || null);
    const qUserEl = buildUserTurn(disp, {
      queued: true,
      voiceNote: q.voiceNote || null,
      onSteerNow: () => steerQueuedPromptNow(),
      onCancelQueue: () => cancelQueuedPrompt(false),
    });
    q.userEl = qUserEl;
    q.statusEl = qUserEl._statusEl;
    q.steerBtn = qUserEl._steerQueueBtn;
    q.cancelBtn = qUserEl._cancelQueueBtn;
    return qUserEl;
  }

  function preserveComposerDraftAcrossQueuePop(fn) {
    const snapValue = inputEl ? inputEl.value : '';
    const snapHadFocus = Boolean(inputEl && document.activeElement === inputEl);
    const snapStart = inputEl && typeof inputEl.selectionStart === 'number' ? inputEl.selectionStart : snapValue.length;
    const snapEnd = inputEl && typeof inputEl.selectionEnd === 'number' ? inputEl.selectionEnd : snapValue.length;
    const snapQuotes = activeQuotes.slice();
    const snapAtts = activeAttachments.slice();
    try {
      return fn();
    } finally {
      let restoredDraft = false;
      if (inputEl && snapValue && inputEl.value !== snapValue) {
        inputEl.value = snapValue;
        restoredDraft = true;
      }
      if (snapQuotes.length && !activeQuotes.length) {
        activeQuotes = snapQuotes;
        renderComposerQuotes();
        restoredDraft = true;
      }
      if (snapAtts.length && !activeAttachments.length) {
        activeAttachments = snapAtts;
        renderComposerAttachments();
        restoredDraft = true;
      }
      if (restoredDraft) {
        resizeInput();
        saveDraftState();
        syncSendBtnState();
      }
      if (snapHadFocus && inputEl && document.activeElement !== inputEl) {
        try {
          inputEl.focus({ preventScroll: true });
          inputEl.setSelectionRange(snapStart, snapEnd);
        } catch (_) {}
      }
    }
  }

  function cancelQueuedPrompt(silent = false) {
    clearTimeout(queuedDispatchTimer);
    queuedDispatchTimer = 0;
    const curSid = currentSessionId || '';
    if (!queuedNextPrompt) {
      if (curSid && queuedPromptsBySession.has(curSid)) {
        const stray = queuedPromptsBySession.get(curSid);
        if (stray && stray.ackTimer) clearTimeout(stray.ackTimer);
        queuedPromptsBySession.delete(curSid);
        deletePersistedQueuedPrompt(curSid);
        syncSendBtnState();
        if (typeof syncClientQueueCountToServer === 'function') syncClientQueueCountToServer();
      }
      return;
    }
    const q = queuedNextPrompt;
    if (q.ackTimer) clearTimeout(q.ackTimer);
    const restoreTxt = q.cleanText;
    const restoreAtts = Array.isArray(q.attachments)
      ? q.attachments.filter((a) => isValidAttachmentRecord(a) && a.kind !== 'voice_note')
      : [];
    const restoreRefs = Array.isArray(q.referencedSessions) ? q.referencedSessions : [];
    const targetSid = q.sessionId || currentSessionId;
    if (q.userEl) q.userEl.remove();
    queuedNextPrompt = null;
    if (targetSid) {
      const bgEntry = queuedPromptsBySession.get(targetSid);
      if (bgEntry && bgEntry.ackTimer) clearTimeout(bgEntry.ackTimer);
      queuedPromptsBySession.delete(targetSid);
      deletePersistedQueuedPrompt(targetSid);
    }
    if (!silent) {
      let restoredAnything = false;
      let mergedWithDraft = false;
      for (const r of restoreRefs) {
        if (r && r.sessionId && r.title) {
          pendingSessionRefsMap.set(String(r.title).toLowerCase(), {
            sessionId: String(r.sessionId),
            title: String(r.title),
          });
        }
      }
      if (restoreAtts.length > 0) {
        const existingKeys = new Set(activeAttachments.map((a) => `${a.name || ''}:${a.size || 0}:${a.serverFile || ''}`));
        for (const a of restoreAtts) {
          if (activeAttachments.length >= MAX_ATTACHMENTS) break;
          const k = `${a.name || ''}:${a.size || 0}:${a.serverFile || ''}`;
          if (existingKeys.has(k)) continue;
          existingKeys.add(k);
          activeAttachments.push({
            ...a,
            isImage: /^image\//i.test(a.mimeType || a.mime || ''),
          });
          restoredAnything = true;
        }
        if (restoredAnything) renderComposerAttachments();
      }
      if (restoreTxt) {
        const curDraft = String(inputEl.value || '');
        if (curDraft.trim()) {
          mergedWithDraft = true;
          if (!curDraft.includes(restoreTxt)) {
            inputEl.value = `${restoreTxt}\n${curDraft}`;
          }
        } else {
          inputEl.value = restoreTxt;
        }
        composerHeightMode = 'auto';
        resizeInput();
        restoredAnything = true;
      }
      if (restoredAnything) {
        showToast(mergedWithDraft ? '已取消排队，内容已与当前草稿合并' : '已取消排队，内容已退回输入框');
      }
    }
    saveDraftState();
    syncSendBtnState();
    if (typeof syncClientQueueCountToServer === 'function') syncClientQueueCountToServer();
  }

  async function steerQueuedPromptNow() {
    clearTimeout(queuedDispatchTimer);
    queuedDispatchTimer = 0;
    if (!queuedNextPrompt) return;
    if (!isSteerSupportedNow() && typeof refreshSystemInfo === 'function') {
      try {
        await Promise.race([
          refreshSystemInfo(false),
          new Promise((res) => setTimeout(res, 500)),
        ]);
      } catch (_) {}
    }
    if (!isSteerSupportedNow()) {
      showToast('空闲时点侧边栏「重启服务端」即可激活不断小蜜蜂直接插话');
      return;
    }
    if (!queuedNextPrompt || isSendingPending) return;
    const q = queuedNextPrompt;
    if (q.ackTimer) clearTimeout(q.ackTimer);
    queuedNextPrompt = null;
    const qSid = q.sessionId || currentSessionId;
    if (qSid) queuedPromptsBySession.delete(qSid);
    saveDraftState();
    if (typeof syncClientQueueCountToServer === 'function') syncClientQueueCountToServer();
    const validAtts = Array.isArray(q.attachments)
      ? q.attachments.filter((a) => isValidAttachmentRecord(a))
      : [];
    if (q.userEl) {
      q.userEl.classList.remove('queued-turn');
      if (q.steerBtn) q.steerBtn.remove();
      if (q.cancelBtn) q.cancelBtn.remove();
      if (q.statusEl) {
        q.statusEl.className = 'send-status';
        q.statusEl.textContent = '⟳ 发送中…';
      }
      if (q.userEl.parentNode !== chatEl || chatEl.lastElementChild !== q.userEl) {
        chatEl.appendChild(q.userEl);
      }
    }
    preserveComposerDraftAcrossQueuePop(() => {
      dispatchOptimisticPrompt(q.cleanText, false, q.userEl, validAtts.length ? validAtts : null, {
        steer: true,
        voiceNote: q.voiceNote || null,
        fromQueuedSid: qSid,
        clientMsgId: q.clientMsgId || generateClientMsgId(),
        referencedSessions: Array.isArray(q.referencedSessions) && q.referencedSessions.length
          ? q.referencedSessions
          : extractReferencedSessionsFromText(q.cleanText || ''),
      });
    });
  }

  function mountQueuedPromptBubble(clean, extraOpts = null) {
    const hero = chatEl.querySelector('.hero');
    if (hero) hero.remove();
    const voiceNote = extraOpts && extraOpts.voiceNote ? extraOpts.voiceNote : null;
    const incomingAtts = extraOpts && Array.isArray(extraOpts.attachments) ? extraOpts.attachments.slice() : [];
    const targetSid = (extraOpts && extraOpts.sessionId) || currentSessionId || '';
    let nextClean = voiceNote ? '' : String(clean || '').trim();
    let mergedAtts = incomingAtts;
    let mergedExisting = false;
    const incomingRefs = extraOpts && Array.isArray(extraOpts.referencedSessions)
      ? extraOpts.referencedSessions.slice(0, 3)
      : extractReferencedSessionsFromText(nextClean);
    let mergedRefs = incomingRefs;
    if (queuedNextPrompt && !voiceNote && !queuedNextPrompt.voiceNote) {
      const prevRefs = Array.isArray(queuedNextPrompt.referencedSessions) ? queuedNextPrompt.referencedSessions : [];
      const refSeen = new Set();
      mergedRefs = [];
      for (const r of [...prevRefs, ...incomingRefs]) {
        if (!r || !r.sessionId || refSeen.has(r.sessionId)) continue;
        refSeen.add(r.sessionId);
        mergedRefs.push(r);
        if (mergedRefs.length >= 3) break;
      }
      mergedExisting = true;
      const prevClean = String(queuedNextPrompt.cleanText || '').trim();
      nextClean = [prevClean, nextClean].filter(Boolean).join('\n');
      const prevAtts = Array.isArray(queuedNextPrompt.attachments) ? queuedNextPrompt.attachments : [];
      mergedAtts = [...prevAtts, ...incomingAtts].slice(0, 6);
      if (queuedNextPrompt.userEl) queuedNextPrompt.userEl.remove();
      if (queuedNextPrompt.ackTimer) clearTimeout(queuedNextPrompt.ackTimer);
      queuedNextPrompt = null;
    } else if (queuedNextPrompt && voiceNote) {
      if (queuedNextPrompt.userEl) queuedNextPrompt.userEl.remove();
      if (queuedNextPrompt.ackTimer) clearTimeout(queuedNextPrompt.ackTimer);
      queuedNextPrompt = null;
    }
    const displayText = formatQueuedDisplayText(nextClean, mergedAtts, voiceNote);
    const qUserEl = buildUserTurn(displayText, {
      queued: true,
      voiceNote,
      onSteerNow: () => steerQueuedPromptNow(),
      onCancelQueue: () => cancelQueuedPrompt(false),
    });
    const nextClientMsgId = (!mergedExisting && extraOpts && extraOpts.clientMsgId)
      ? String(extraOpts.clientMsgId).trim().slice(0, 64)
      : generateClientMsgId();
    queuedNextPrompt = {
      cleanText: nextClean,
      attachments: mergedAtts,
      voiceNote,
      referencedSessions: mergedRefs,
      userEl: qUserEl,
      statusEl: qUserEl._statusEl,
      steerBtn: qUserEl._steerQueueBtn,
      cancelBtn: qUserEl._cancelQueueBtn,
      sessionId: targetSid,
      clientMsgId: nextClientMsgId,
      createdAt: Date.now(),
      baseTurnCount: allSessionTurns.length,
      dispatchingAt: 0,
      ackTimer: 0,
      wasDispatched: false,
      pausedByError: false,
      retryCount: 0,
    };
    chatEl.appendChild(qUserEl);
    pinPendingTailNodes();
    if (targetSid && !(extraOpts && extraOpts.skipPersist)) {
      upsertPersistedQueuedPrompt(targetSid, queuedNextPrompt);
    }
    saveDraftState();
    syncSendBtnState();
    if (typeof syncClientQueueCountToServer === 'function') syncClientQueueCountToServer();
    stickToBottom = true;
    smartScroll(true);
  }

  function dispatchQueuedNextPrompt() {
    queuedDispatchTimer = 0;
    if (!queuedNextPrompt) return;
    if (isBusy || activeRefs || isSendingPending || pendingOutboundPrompt || pendingOptimistic) {
      pinPendingTailNodes();
      return;
    }
    const q = queuedNextPrompt;
    const qSid = q.sessionId || currentSessionId;
    const validAtts = Array.isArray(q.attachments)
      ? q.attachments.filter((a) => isValidAttachmentRecord(a))
      : [];
    if (!q.cleanText && !validAtts.length && !q.voiceNote) {
      if (q.userEl) q.userEl.remove();
      queuedNextPrompt = null;
      if (qSid) deletePersistedQueuedPrompt(qSid);
      if (typeof syncClientQueueCountToServer === 'function') syncClientQueueCountToServer();
      return;
    }
    // v85: Strictly preserve user's active composer draft (text, selection, focus, quotes, attachments)
    // whenever a queued prompt is popped & dispatched!
    preserveComposerDraftAcrossQueuePop(() => {
      if (isCompactWithAttachmentsEntry({ cleanText: q.cleanText, attachments: validAtts })) {
        const splitPlan = prepareOutgoingPromptWithSlash(q.cleanText, [], validAtts);
        if (q.userEl) q.userEl.remove();
        queuedNextPrompt = null;
        if (qSid) queuedPromptsBySession.delete(qSid);
        dispatchOptimisticPrompt('/compact', false, null, [], { fromQueuedSid: qSid });
        mountQueuedPromptBubble(splitPlan.followUpText || '', {
          attachments: splitPlan.followUpAttachments || validAtts,
          sessionId: qSid,
          clientMsgId: q.clientMsgId || generateClientMsgId(),
          referencedSessions: Array.isArray(q.referencedSessions) ? q.referencedSessions : [],
        });
        showToast('已先执行 /compact 压缩，附件与正文将在压缩完成后自动续发');
        return;
      }

      queuedNextPrompt = null;
      if (qSid) queuedPromptsBySession.delete(qSid);
      saveDraftState();
      if (typeof syncClientQueueCountToServer === 'function') syncClientQueueCountToServer();

      // Seamlessly upgrade queued user bubble in-place into active optimistic send!
      // NOTE: Do NOT delete `agy_queued_prompts_v1[qSid]` yet — deleted only upon server `turn_start` / `sync_state` ACK!
      if (q.userEl) {
        q.userEl.classList.remove('queued-turn');
        if (q.steerBtn) q.steerBtn.remove();
        if (q.cancelBtn) q.cancelBtn.remove();
        if (q.statusEl) {
          q.statusEl.className = 'send-status';
          q.statusEl.textContent = '⟳ 发送中…';
        }
        if (q.userEl.parentNode !== chatEl || chatEl.lastElementChild !== q.userEl) {
          chatEl.appendChild(q.userEl);
        }
      }
      dispatchOptimisticPrompt(q.cleanText, false, q.userEl, validAtts.length ? validAtts : null, {
        voiceNote: q.voiceNote || null,
        fromQueuedSid: qSid,
        clientMsgId: q.clientMsgId || generateClientMsgId(),
        referencedSessions: Array.isArray(q.referencedSessions) && q.referencedSessions.length
          ? q.referencedSessions
          : extractReferencedSessionsFromText(q.cleanText || ''),
      });
    });
  }

  function dispatchBackgroundQueuedPrompt(sid) {
    const targetSid = String(sid || '').trim();
    if (!targetSid || targetSid === currentSessionId) return false;
    const bgQ = queuedPromptsBySession.get(targetSid);
    if (!bgQ || bgQ.pausedByError) return false;
    if (busySessionIdsSet.has(targetSid)) return false;
    if (bgQ.dispatchingAt && Date.now() - bgQ.dispatchingAt < BG_QUEUE_ACK_TIMEOUT_MS) {
      return false;
    }
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      bgQ.dispatchingAt = 0;
      return false;
    }
    const validAtts = Array.isArray(bgQ.attachments)
      ? bgQ.attachments.filter((a) => isValidAttachmentRecord(a))
      : [];
    const cleanText = String(bgQ.cleanText || '').trim();
    if (!cleanText && !validAtts.length) {
      if (bgQ.ackTimer) clearTimeout(bgQ.ackTimer);
      queuedPromptsBySession.delete(targetSid);
      deletePersistedQueuedPrompt(targetSid);
      if (typeof syncClientQueueCountToServer === 'function') syncClientQueueCountToServer();
      return false;
    }

    const sHit = latestSessionsList.find((x) => x && x.sessionId === targetSid);
    if (!bgQ.dispatchBaseTurnCount && sHit && typeof sHit.turnCount === 'number') {
      bgQ.dispatchBaseTurnCount = sHit.turnCount;
    }

    const needCompactSplit = isCompactWithAttachmentsEntry({ cleanText, attachments: validAtts });
    if (!bgQ.clientMsgId) {
      bgQ.clientMsgId = generateClientMsgId();
    }
    const bgMsgId = needCompactSplit
      ? (bgQ.compactClientMsgId || (bgQ.compactClientMsgId = `${bgQ.clientMsgId}_c`))
      : bgQ.clientMsgId;
    const bgPayload = needCompactSplit
      ? { action: 'prompt', sessionId: targetSid, text: '/compact', clientMsgId: bgMsgId }
      : { action: 'prompt', sessionId: targetSid, text: cleanText, clientMsgId: bgMsgId };
    if (!needCompactSplit && validAtts.length > 0) {
      bgPayload.attachments = validAtts;
    }
    if (!needCompactSplit) {
      const bgRefs = Array.isArray(bgQ.referencedSessions) && bgQ.referencedSessions.length
        ? bgQ.referencedSessions
        : extractReferencedSessionsFromText(cleanText);
      if (bgRefs.length > 0) bgPayload.referencedSessions = bgRefs;
    }

    // NEVER delete from `queuedPromptsBySession` or `agy_queued_prompts_v1` before server ACK!
    bgQ.dispatchingAt = Date.now();
    bgQ.wasDispatched = true;
    bgQ.pendingCompactSplit = needCompactSplit;
    if (bgQ.ackTimer) clearTimeout(bgQ.ackTimer);
    try {
      ws.send(JSON.stringify(bgPayload));
    } catch (_) {
      bgQ.dispatchingAt = 0;
      bgQ.pendingCompactSplit = false;
      connect(true);
      return false;
    }

    bgQ.ackTimer = setTimeout(() => {
      bgQ.ackTimer = 0;
      const curEntry = queuedPromptsBySession.get(targetSid);
      if (curEntry !== bgQ || !bgQ.dispatchingAt) return;
      // 8s ACK watchdog expired without `turn_start` for `targetSid`: allow retry & probe socket health!
      bgQ.dispatchingAt = 0;
      bgQ.pendingCompactSplit = false;
      bgQ.retryCount = (Number(bgQ.retryCount) || 0) + 1;
      if (ws && ws.readyState === WebSocket.OPEN) {
        sendWsPing();
        if (bgQ.retryCount <= 2) {
          try { ws.send(JSON.stringify({ action: 'list_sessions' })); } catch (_) {}
        }
      } else {
        connect(true);
      }
    }, BG_QUEUE_ACK_TIMEOUT_MS);
    return true;
  }

  function flushIdleBackgroundQueues() {
    if (!ws || ws.readyState !== WebSocket.OPEN || queuedPromptsBySession.size === 0) return;
    let removedConfirmed = false;
    for (const [sid, bgQ] of Array.from(queuedPromptsBySession.entries())) {
      if (!sid || !bgQ || sid === currentSessionId) continue;
      if (bgQ.pausedByError) continue;
      if (bgQ.wasDispatched && bgQ.dispatchBaseTurnCount > 0) {
        const sHit = latestSessionsList.find((x) => x && x.sessionId === sid);
        if (sHit && Number(sHit.turnCount) >= bgQ.dispatchBaseTurnCount + 2) {
          if (bgQ.ackTimer) clearTimeout(bgQ.ackTimer);
          queuedPromptsBySession.delete(sid);
          deletePersistedQueuedPrompt(sid);
          removedConfirmed = true;
          continue;
        }
      }
      if (busySessionIdsSet.has(sid)) continue;
      if (bgQ.dispatchingAt && Date.now() - bgQ.dispatchingAt < BG_QUEUE_ACK_TIMEOUT_MS) continue;
      if ((Number(bgQ.retryCount) || 0) > 3) continue;
      dispatchBackgroundQueuedPrompt(sid);
    }
    if (removedConfirmed && typeof syncClientQueueCountToServer === 'function') {
      syncClientQueueCountToServer();
    }
  }

  // Pass 5 + v12 + v25 + v59 + v71 + v76: 0ms Optimistic Bubble + Voice Note + `pendingOutboundPrompt` Auto-Resend + ACP Live `steer`
  function dispatchOptimisticPrompt(clean, fromInputBox, existingUserEl = null, attachmentsOverride = null, sendOpts = null) {
    const isSteer = Boolean(sendOpts && sendOpts.steer);
    const voiceNote = sendOpts && sendOpts.voiceNote ? sendOpts.voiceNote : null;
    const fromQueuedSid = sendOpts && sendOpts.fromQueuedSid ? String(sendOpts.fromQueuedSid) : '';
    const clientMsgId = (sendOpts && sendOpts.clientMsgId)
      ? String(sendOpts.clientMsgId).trim().slice(0, 64)
      : generateClientMsgId();
    const atts = attachmentsOverride !== null
      ? attachmentsOverride
      : (fromInputBox && activeAttachments.length ? activeAttachments.map((a) => serializeAttachmentForSend(a)) : []);
    const targetSid = currentSessionId || '';
    const refSessions = (sendOpts && Array.isArray(sendOpts.referencedSessions))
      ? sendOpts.referencedSessions
      : extractReferencedSessionsFromText(clean);
    const payload = { action: 'prompt', text: clean, clientMsgId };
    if (targetSid) payload.sessionId = targetSid;
    if (atts && atts.length) payload.attachments = atts;
    if (isSteer) payload.steer = true;
    if (refSessions.length > 0) payload.referencedSessions = refSessions;
    const durTag = voiceNote ? `[语音条 ${Math.max(1, Math.round(Number(voiceNote.durationSec) || 1))}s]` : '';
    const bubbleText = voiceNote
      ? (clean ? `${durTag}\n${clean}` : durTag)
      : ((!existingUserEl && atts && atts.length)
        ? `${atts.map((a) => `[附件: ${a.name}]`).join(' ')}${clean ? '\n' + clean : ''}`
        : clean);
    isSendingPending = true;
    stopArmedAt = Date.now() + 900;
    clearSendingSafetyTimer();
    sendingSafetyTimer = setTimeout(() => {
      sendingSafetyTimer = 0;
      if (isSendingPending) {
        isSendingPending = false;
        syncSendBtnState();
      }
    }, voiceNote ? 4500 : 2500);

    // 1. 0ms Optimistic User Bubble + AI Skeleton (DO NOT overwrite `activeRefs` until `turn_start` confirms!)
    const hero = chatEl.querySelector('.hero');
    if (hero) hero.remove();
    const baseTurnIdx = nextDomTurnIdx();
    const optUserEl = existingUserEl || buildUserTurn(bubbleText, { optimistic: true, turnIdx: baseTurnIdx, voiceNote });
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
      voiceNote,
      referencedSessions: refSessions,
      bubbleText,
      baseTurnCount: allSessionTurns.length,
      sessionId: targetSid,
      fromQueuedSid,
      clientMsgId,
      steer: isSteer,
      createdAt: Date.now(),
      sentOnCurrentSocket: false,
    };

    pendingOptimistic = {
      cleanText: clean || bubbleText,
      attachments: atts,
      voiceNote,
      sessionId: targetSid,
      fromQueuedSid,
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
    const rawBody = String(cleanText || '').trim();
    const hasAtts = Boolean(fromInputBox && activeAttachments.length > 0);
    const hasQuotes = Boolean(fromInputBox && activeQuotes.length > 0);
    if (!rawBody && !hasAtts && !hasQuotes) return false;
    if (isSendingPending) {
      // Self-heal if `isSendingPending` ever outlived `pendingOptimistic` or > 1.8s
      if (!pendingOptimistic || Date.now() - pendingOptimistic.createdAt > 1800) {
        isSendingPending = false;
      } else {
        return false;
      }
    }

    const inputQuotes = hasQuotes ? activeQuotes.slice() : [];
    const inputAtts = hasAtts
      ? activeAttachments.map((a) => serializeAttachmentForSend(a))
      : [];
    const slashPlan = prepareOutgoingPromptWithSlash(rawBody, inputQuotes, inputAtts);
    const clean = slashPlan.mode === 'split_compact'
      ? (slashPlan.followUpText ? `/compact ${slashPlan.followUpText}` : '/compact')
      : slashPlan.text;

    if (hasQuotes) {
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
      if (slashPlan.mode === 'split_compact') {
        if (fromInputBox) resetInputAfterConfirmedSend();
        mountQueuedPromptBubble(clean, { attachments: inputAtts });
        syncWakeOperitBanner();
        connect();
        return true;
      }
      const mergedText = [pendingOutboundPrompt.text, clean].filter(Boolean).join('\n');
      const mergedAtts = [...(pendingOutboundPrompt.attachments || []), ...inputAtts];
      const mergedBubble = mergedAtts.length
        ? `${mergedAtts.map((a) => `[附件: ${a.name}]`).join(' ')}${mergedText ? '\n' + mergedText : ''}`
        : mergedText;
      pendingOutboundPrompt.text = mergedText;
      pendingOutboundPrompt.attachments = mergedAtts;
      pendingOutboundPrompt.bubbleText = mergedBubble;
      pendingOutboundPrompt.clientMsgId = generateClientMsgId();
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

    // If previous turn is active: auto-steer immediately if main brain already replied & is waiting on background bees/subagents;
    // otherwise mount pinned `queuedNextPrompt` at bottom (persisted to `agy_queued_prompts_v1`).
    if (isBusy || activeRefs) {
      if (!queuedNextPrompt && canAutoSteerBackgroundWait() && slashPlan.mode !== 'split_compact') {
        dispatchOptimisticPrompt(clean, fromInputBox, null, inputAtts.length ? inputAtts : null, { steer: true });
        return true;
      }
      if (fromInputBox) {
        resetInputAfterConfirmedSend();
      }
      mountQueuedPromptBubble(clean, { attachments: inputAtts });
      return true;
    }

    // Idle session + `/compact` with attachments: run pure `/compact` first, queue stripped follow-up (body+quotes+attachments)!
    if (slashPlan.mode === 'split_compact') {
      if (fromInputBox) {
        resetInputAfterConfirmedSend();
      }
      dispatchOptimisticPrompt(slashPlan.firstText, false, null, []);
      mountQueuedPromptBubble(slashPlan.followUpText || '', { attachments: slashPlan.followUpAttachments || inputAtts });
      showToast('已先执行 /compact 压缩，附件与正文将在压缩完成后自动续发');
      return true;
    }

    dispatchOptimisticPrompt(clean, fromInputBox, null, inputAtts.length ? inputAtts : null);
    return true;
  }

  function enqueueOrSendVoiceNote(voiceAtt, optVoiceNote) {
    if (!voiceAtt || !optVoiceNote) return false;
    if (isSendingPending) {
      if (!pendingOptimistic || Date.now() - pendingOptimistic.createdAt > 2500) {
        isSendingPending = false;
      } else {
        showToast('上一条消息正在发送中，请稍候');
        return false;
      }
    }
    if (isBusy || activeRefs) {
      if (!queuedNextPrompt && canAutoSteerBackgroundWait()) {
        dispatchOptimisticPrompt('', false, null, [voiceAtt], { steer: true, voiceNote: optVoiceNote });
        return true;
      }
      mountQueuedPromptBubble('', { attachments: [voiceAtt], voiceNote: optVoiceNote });
      return true;
    }
    dispatchOptimisticPrompt('', false, null, [voiceAtt], { voiceNote: optVoiceNote });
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
    clearMentionDismissed();
    resizeInput();
    saveDraftState();
    updateSlashMenu();
    updateMentionMenu();
  });
  inputEl.addEventListener('input', () => {
    clearSlashDismissed();
    clearMentionDismissed();
    resizeInput();
    saveDraftState();
    updateSlashMenu();
    updateMentionMenu();
  });
  inputEl.addEventListener('keyup', (e) => {
    keepCaretVisible(inputEl);
    saveDraftState();
    if (e && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === 'Tab' || e.key === 'Escape')) {
      return;
    }
    updateSlashMenu();
    updateMentionMenu();
  });
  inputEl.addEventListener('click', () => {
    keepCaretVisible(inputEl);
    saveDraftState();
    updateSlashMenu();
    updateMentionMenu();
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
    if (mentionMenuOpen) {
      if (e.key === 'ArrowDown' && mentionFilteredItems.length > 0) {
        e.preventDefault();
        setMentionActiveIndex(mentionActiveIdx + 1);
        return;
      }
      if (e.key === 'ArrowUp' && mentionFilteredItems.length > 0) {
        e.preventDefault();
        setMentionActiveIndex(mentionActiveIdx - 1);
        return;
      }
      if (mentionFilteredItems.length > 0 && (
        (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) ||
        (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && !isComposing)
      )) {
        e.preventDefault();
        applyMentionSession(mentionFilteredItems[mentionActiveIdx]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        dismissMentionMenuForCurrentSpan();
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
    if (typeof closeMentionMenu === 'function') closeMentionMenu();
    const val = inputEl ? inputEl.value.trim() : '';
    if (!val && !activeAttachments.length && !activeQuotes.length) return false;
    // v30 + v72: Zero-token safety net for local-action commands (`/usage`, `/tabs`, `/tts [on|off]`)
    if (!activeAttachments.length && !activeQuotes.length) {
      const ttsArgMatch = val.match(/^\/(?:tts|朗读|播报|语音朗读)\s+(on|off|开|关|1|0)$/i);
      if (ttsArgMatch) {
        const argLow = ttsArgMatch[1].toLowerCase();
        const nextOn = argLow === 'on' || argLow === '开' || argLow === '1';
        if (inputEl) inputEl.value = '';
        clearSlashDismissed();
        resizeInput();
        saveDraftState();
        dismissPromptKeyboard();
        setTtsPluginEnabled(nextOn);
        return false;
      }
    }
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
      if (e.target && e.target.closest && e.target.closest('#stop-btn, #voice-mode-toggle-btn')) return;
      if (!sendBtn || sendBtn.classList.contains('hidden-by-stop') || getComputedStyle(sendBtn).display === 'none') {
        return;
      }
      if (!hasSendableContent()) return;
      e.preventDefault();
      fireSendDeduped();
    });
  }

  // Separate Stop Button (`#stop-btn`, `.no-focus-agent-input`) with 900ms Post-Send Anti-Cancel Guard + Escalated Force Cancel
  if (stopBtn) {
    let lastStopTapAt = 0;
    let cancelPendingSince = 0;
    let cancelFallbackTimer = 0;
    const stopLabelEl = stopBtn.querySelector('span');
    const resetStopBtnUi = () => {
      cancelPendingSince = 0;
      if (cancelFallbackTimer) {
        clearTimeout(cancelFallbackTimer);
        cancelFallbackTimer = 0;
      }
      stopBtn.classList.remove('cancelling');
      if (stopLabelEl) stopLabelEl.textContent = '停止';
    };
    stopBtn._resetCancelUi = resetStopBtnUi;

    const fireCancelSafe = () => {
      if (!isBusy) return;
      const now = Date.now();
      if (now < stopArmedAt) {
        return; // Anti-bounce protection right after Send
      }
      if (now - lastStopTapAt < 350) return;
      lastStopTapAt = now;
      const isEscalatedTap = cancelPendingSince > 0 && (now - cancelPendingSince) >= 750;
      if (!cancelPendingSince) {
        cancelPendingSince = now;
        stopBtn.classList.add('cancelling');
        if (stopLabelEl) stopLabelEl.textContent = '停止中…';
        showToast('⏹ 正在停止生成…');
        if (cancelFallbackTimer) clearTimeout(cancelFallbackTimer);
        cancelFallbackTimer = setTimeout(() => {
          cancelFallbackTimer = 0;
          if (!isBusy || !cancelPendingSince) return;
          if (stopLabelEl) stopLabelEl.textContent = '强制停止';
          wsSend({ action: 'cancel', sessionId: currentSessionId, force: true });
          showToast('⚠️ 引擎未响应停止，已触发强制解除（如旧后端未重启请点侧边栏「重启服务端」）');
        }, 4200);
      } else if (isEscalatedTap) {
        if (stopLabelEl) stopLabelEl.textContent = '强制停止…';
        showToast('⏹ 已发送强制停止…');
      }
      wsSend({ action: 'cancel', sessionId: currentSessionId, force: isEscalatedTap });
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
    clearTimeout(recentCollapseResetTimer);
    recentCollapseResetTimer = 0;
    closeSlashMenu();
    if (typeof closeMentionMenu === 'function') closeMentionMenu();
    const sb = sidebarEl || document.getElementById('sidebar');
    const bd = backdrop || document.getElementById('sheet-backdrop');
    if (bd) bd.classList.add('open');
    if (sb) sb.classList.add('open');
    resetSidebarDragStyles();
    const hadPortalApiBeforeOpen = Boolean(portalInboxApiSupported);
    if (hadPortalApiBeforeOpen && typeof refreshPortalInboxStatus === 'function') {
      refreshPortalInboxStatus();
    }
    if (typeof refreshSystemInfo === 'function') {
      refreshSystemInfo(false).then((info) => {
        if (info && info.blackoutApi && typeof refreshBlackoutStatus === 'function') {
          refreshBlackoutStatus();
        }
        if (!hadPortalApiBeforeOpen && info && info.portalInboxApi && typeof refreshPortalInboxStatus === 'function') {
          refreshPortalInboxStatus();
        }
      });
    }
    requestSessionsMetaRefresh();
  }

  function closeSheet() {
    const sb = sidebarEl || document.getElementById('sidebar');
    const bd = backdrop || document.getElementById('sheet-backdrop');
    if (bd) bd.classList.remove('open');
    if (sb) sb.classList.remove('open');
    resetSidebarDragStyles();
    if (sessionMenuOpenSid || sessionDelArmSid) {
      sessionMenuOpenSid = '';
      disarmSessionDelete();
      renderSessionList();
    }
    clearTimeout(recentCollapseResetTimer);
    if (recentSessionsExpanded) {
      recentCollapseResetTimer = setTimeout(() => {
        recentCollapseResetTimer = 0;
        const sbCur = sidebarEl || document.getElementById('sidebar');
        if (sbCur && !sbCur.classList.contains('open') && recentSessionsExpanded) {
          recentSessionsExpanded = false;
          renderSessionList();
        }
      }, 260);
    }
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
      syncAllQueuedPromptsToStorage();
      location.reload();
    };
  }

  // Official `+` Attachment Upload (`#attach-btn` -> `#file-input`), Ctrl+V Paste & Drag-and-Drop (v74)
  const attachBtnEl = document.getElementById('attach-btn');
  const fileInputEl = document.getElementById('file-input');
  const MAX_ATTACHMENTS = 6;
  const MAX_ATTACHMENT_BYTES = 6.5 * 1024 * 1024;
  let pendingAttachmentReads = 0;

  function inferMimeFromFileName(name) {
    const ext = String(name || '').split('.').pop().toLowerCase();
    const map = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      webp: 'image/webp',
      gif: 'image/gif',
      bmp: 'image/bmp',
      svg: 'image/svg+xml',
      avif: 'image/avif',
      pdf: 'application/pdf',
      txt: 'text/plain',
      md: 'text/markdown',
      json: 'application/json',
      csv: 'text/csv',
      html: 'text/html',
      js: 'text/javascript',
      ts: 'text/typescript',
      py: 'text/x-python',
    };
    return map[ext] || '';
  }

  function extFromMimeType(mime) {
    const base = String(mime || '').split(';')[0].trim().toLowerCase();
    const map = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/webp': 'webp',
      'image/gif': 'gif',
      'image/bmp': 'bmp',
      'image/svg+xml': 'svg',
      'image/avif': 'avif',
      'image/heic': 'heic',
      'application/pdf': 'pdf',
      'text/plain': 'txt',
    };
    if (map[base]) return map[base];
    if (base.startsWith('image/')) return 'png';
    return 'bin';
  }

  function resolveAttachmentMeta(file, idx = 0, source = 'picker') {
    const rawName = String((file && file.name) || '').trim();
    const mimeType =
      String((file && file.type) || '').trim() ||
      inferMimeFromFileName(rawName) ||
      'application/octet-stream';
    const isImage = /^image\//i.test(mimeType);
    let finalName = rawName;
    const isGenericPasteImg =
      source === 'paste' &&
      isImage &&
      (!finalName || finalName.toLowerCase() === 'blob' || /^image\.[a-z0-9]+$/i.test(finalName));
    if (!finalName || finalName.toLowerCase() === 'blob' || isGenericPasteImg) {
      const ext = extFromMimeType(mimeType);
      const ts = Date.now();
      const suffix = idx > 0 ? `_${idx}` : '';
      finalName = source === 'paste' ? `clipboard_${ts}${suffix}.${ext}` : `attachment_${ts}${suffix}.${ext}`;
    }
    return { name: finalName, mimeType, isImage };
  }

  function enqueueAttachmentFiles(rawFileList, opts = {}) {
    const source = opts.source || 'picker';
    const files = Array.from(rawFileList || []).filter((f) => f && typeof f.size === 'number');
    if (!files.length) return { accepted: 0, imageCount: 0 };

    const remain = Math.max(0, MAX_ATTACHMENTS - activeAttachments.length - pendingAttachmentReads);
    if (remain <= 0) {
      showToast(`单次最多附带 ${MAX_ATTACHMENTS} 个文件`);
      return { accepted: 0, imageCount: 0 };
    }

    const clipped = files.length > remain;
    const picked = files.slice(0, remain);
    let accepted = 0;
    let imageCount = 0;

    picked.forEach((f, idx) => {
      const meta = resolveAttachmentMeta(f, idx, source);
      if (f.size > MAX_ATTACHMENT_BYTES) {
        showToast(`文件过大 (>6.5MB)：${meta.name}`);
        return;
      }
      accepted++;
      if (meta.isImage) imageCount++;
      pendingAttachmentReads++;
      const reader = new FileReader();
      reader.onload = () => {
        pendingAttachmentReads = Math.max(0, pendingAttachmentReads - 1);
        const dataUrl = String(reader.result || '');
        if (!dataUrl || activeAttachments.length >= MAX_ATTACHMENTS) return;
        activeAttachments.push({
          name: meta.name,
          mimeType: meta.mimeType,
          data: dataUrl,
          isImage: meta.isImage,
        });
        renderComposerAttachments();
        syncSendBtnState();
      };
      reader.onerror = () => {
        pendingAttachmentReads = Math.max(0, pendingAttachmentReads - 1);
        showToast(`读取附件失败：${meta.name}`);
      };
      reader.readAsDataURL(f);
    });

    if (accepted > 0) {
      if (source === 'paste') {
        const allImg = imageCount === accepted;
        const msg = allImg
          ? (accepted > 1 ? `已粘贴 ${accepted} 张图片` : '已粘贴图片')
          : (accepted > 1 ? `已粘贴 ${accepted} 个文件` : '已粘贴文件');
        showToast(clipped ? `${msg}（已达 ${MAX_ATTACHMENTS} 个上限）` : msg);
      } else if (source === 'drop') {
        const allImg = imageCount === accepted;
        const msg = allImg
          ? (accepted > 1 ? `已添加 ${accepted} 张图片` : '已添加图片')
          : (accepted > 1 ? `已添加 ${accepted} 个文件` : '已添加文件');
        showToast(clipped ? `${msg}（已达 ${MAX_ATTACHMENTS} 个上限）` : msg);
      } else if (clipped) {
        showToast(`单次最多附带 ${MAX_ATTACHMENTS} 个文件`);
      }
    }
    return { accepted, imageCount };
  }

  function extractClipboardFiles(clipboardData) {
    if (!clipboardData) return [];
    const fromItems = [];
    const items = clipboardData.items;
    if (items && items.length) {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it && it.kind === 'file' && typeof it.getAsFile === 'function') {
          const f = it.getAsFile();
          if (f) fromItems.push(f);
        }
      }
    }
    if (fromItems.length > 0) return fromItems;
    const rawFiles = clipboardData.files;
    if (rawFiles && rawFiles.length) {
      return Array.from(rawFiles).filter(Boolean);
    }
    return [];
  }

  function dataTransferHasFiles(dt) {
    if (!dt) return false;
    try {
      if (dt.types && Array.from(dt.types).includes('Files')) return true;
      if (dt.items && dt.items.length) {
        for (let i = 0; i < dt.items.length; i++) {
          if (dt.items[i] && dt.items[i].kind === 'file') return true;
        }
      }
      if (dt.files && dt.files.length > 0) return true;
    } catch (_) {}
    return false;
  }

  function extractDropFiles(dt) {
    if (!dt) return [];
    if (dt.files && dt.files.length) return Array.from(dt.files).filter(Boolean);
    return extractClipboardFiles(dt);
  }

  if (attachBtnEl && fileInputEl) {
    let lastAttachTapAt = 0;
    const triggerFilePicker = () => {
      const now = Date.now();
      if (now - lastAttachTapAt < 350) return;
      lastAttachTapAt = now;
      if (activeAttachments.length + pendingAttachmentReads >= MAX_ATTACHMENTS) {
        showToast(`单次最多附带 ${MAX_ATTACHMENTS} 个文件`);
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
      enqueueAttachmentFiles(fileInputEl.files, { source: 'picker' });
    });
  }

  if (inputEl) {
    inputEl.addEventListener('paste', (e) => {
      const clip = e.clipboardData || window.clipboardData;
      if (!clip) return;
      const files = extractClipboardFiles(clip);
      if (!files.length) return; // Pure text paste: 100% native behavior untouched
      let plainText = '';
      try {
        plainText = String(clip.getData('text/plain') || '');
      } catch (_) {}
      if (!plainText) {
        e.preventDefault();
      }
      enqueueAttachmentFiles(files, { source: 'paste' });
    });
  }

  const dropZones = [composerDockEl, chatEl].filter(Boolean);
  if (dropZones.length && composerCapsuleEl) {
    let dropDragDepth = 0;
    const setDropHighlight = (active) => {
      composerCapsuleEl.classList.toggle('composer-drop-active', Boolean(active));
    };
    const clearDropHighlight = () => {
      dropDragDepth = 0;
      setDropHighlight(false);
    };

    dropZones.forEach((zone) => {
      zone.addEventListener('dragenter', (e) => {
        if (!dataTransferHasFiles(e.dataTransfer)) return;
        e.preventDefault();
        dropDragDepth++;
        setDropHighlight(true);
      });
      zone.addEventListener('dragover', (e) => {
        if (!dataTransferHasFiles(e.dataTransfer)) return;
        e.preventDefault();
        try { e.dataTransfer.dropEffect = 'copy'; } catch (_) {}
        setDropHighlight(true);
      });
      zone.addEventListener('dragleave', (e) => {
        if (!composerCapsuleEl.classList.contains('composer-drop-active') && dropDragDepth <= 0) return;
        dropDragDepth = Math.max(0, dropDragDepth - 1);
        const rel = e.relatedTarget;
        const stillInside = rel && dropZones.some((z) => z.contains(rel));
        if (!stillInside && dropDragDepth <= 0) {
          clearDropHighlight();
        }
      });
      zone.addEventListener('drop', (e) => {
        const hasFiles = dataTransferHasFiles(e.dataTransfer);
        clearDropHighlight();
        if (!hasFiles) return;
        e.preventDefault();
        e.stopPropagation();
        const files = extractDropFiles(e.dataTransfer);
        if (files.length) {
          enqueueAttachmentFiles(files, { source: 'drop' });
        }
      });
    });

    window.addEventListener('dragend', clearDropHighlight);
    window.addEventListener('blur', clearDropHighlight);
  }

  // =========================================================
  // v71: WeChat-Style Voice Mode Toggle & Press-and-Hold Recorder
  // =========================================================
  const voiceToggleBtnEl = document.getElementById('voice-mode-toggle-btn');
  const voiceHoldBtnEl = document.getElementById('voice-hold-btn');
  const voiceHoldLabelEl = document.getElementById('voice-hold-label');
  const voiceRecHudEl = document.getElementById('voice-rec-hud');
  const voiceRecTimerEl = document.getElementById('voice-rec-timer');
  const voiceRecBarsEl = document.getElementById('voice-rec-bars');
  const voiceRecHintEl = document.getElementById('voice-rec-hint');

  let voiceInputMode = false;
  let voiceRecSeq = 0;
  let voiceRecActive = false;
  let voiceRecStarting = false;
  let voiceRecCancelling = false;
  let voiceRecStartY = 0;
  let voiceRecStartedAt = 0;
  let voiceRecStream = null;
  let voiceRecRecorder = null;
  let voiceRecChunks = [];
  let voiceRecMime = '';
  let voiceRecAudioCtx = null;
  let voiceRecAnalyser = null;
  let voiceRecRafId = 0;
  let voiceRecTimerId = 0;
  let voiceRecPeaksBuf = [];
  let voiceRecLastSampleAt = 0;
  let voiceRecAbortFlag = false;
  let voiceRecTooShortFlag = false;
  let voiceRecMaxHitFlag = false;
  let voiceRecTouchId = null;
  let voiceRecPointerId = null;
  let voiceRecLastTouchAt = 0;

  const VOICE_MIN_DURATION_MS = 600;
  const VOICE_MAX_DURATION_SEC = 600;
  const VOICE_CANCEL_SLIDE_PX = 60;

  function pickSupportedVoiceMime() {
    if (typeof MediaRecorder === 'undefined') return '';
    const cands = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/ogg',
      'audio/mp4',
    ];
    for (const c of cands) {
      try {
        if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(c)) {
          return c;
        }
      } catch (_) {}
    }
    return '';
  }

  function voiceMimeToExt(mime) {
    const base = String(mime || '').split(';')[0].trim().toLowerCase();
    if (base === 'audio/mpeg' || base === 'audio/mp3') return 'mp3';
    if (base === 'audio/ogg' || base === 'audio/opus') return 'ogg';
    if (base === 'audio/mp4' || base === 'audio/x-m4a') return 'm4a';
    if (base === 'audio/wav' || base === 'audio/x-wav') return 'wav';
    return 'webm';
  }

  function setVoiceHudState(visible, cancelling = false, elapsedSec = 0) {
    if (composerDockEl) composerDockEl.classList.toggle('voice-recording', visible);
    if (voiceRecHudEl) {
      voiceRecHudEl.classList.toggle('show', visible);
      voiceRecHudEl.classList.toggle('cancelling', visible && cancelling);
      voiceRecHudEl.setAttribute('aria-hidden', visible ? 'false' : 'true');
    }
    if (voiceHoldBtnEl) {
      voiceHoldBtnEl.classList.toggle('recording', visible && !cancelling);
      voiceHoldBtnEl.classList.toggle('cancelling', visible && cancelling);
    }
    if (voiceHoldLabelEl) {
      voiceHoldLabelEl.textContent = !visible ? '按住 说话' : cancelling ? '松开 取消' : '松开 发送';
    }
    if (voiceRecTimerEl) {
      voiceRecTimerEl.textContent = formatVoiceRecTimer(elapsedSec);
    }
    if (voiceRecHintEl) {
      voiceRecHintEl.textContent = cancelling ? '松开 取消' : '上滑取消';
    }
  }

  function paintVoiceRecBars(level01) {
    if (!voiceRecBarsEl) return;
    const bars = voiceRecBarsEl.children;
    const lv = Math.max(0.08, Math.min(1, Number(level01) || 0.08));
    const t = performance.now() * 0.008;
    const mid = (bars.length - 1) / 2;
    for (let i = 0; i < bars.length; i++) {
      const dist = Math.abs(i - mid) / Math.max(1, mid);
      const envelope = 1 - dist * 0.45;
      const wave = 0.72 + 0.28 * Math.sin(t + i * 0.9);
      const h = Math.round(4 + lv * envelope * wave * 14);
      bars[i].style.height = `${Math.max(4, Math.min(18, h))}px`;
    }
  }

  function cleanupVoiceRecHardware() {
    if (voiceRecRafId) {
      cancelAnimationFrame(voiceRecRafId);
      voiceRecRafId = 0;
    }
    if (voiceRecTimerId) {
      clearInterval(voiceRecTimerId);
      voiceRecTimerId = 0;
    }
    if (voiceRecStream) {
      try {
        voiceRecStream.getTracks().forEach((tr) => {
          try { tr.stop(); } catch (_) {}
        });
      } catch (_) {}
      voiceRecStream = null;
    }
    if (voiceRecAudioCtx) {
      const ctx = voiceRecAudioCtx;
      voiceRecAudioCtx = null;
      voiceRecAnalyser = null;
      try {
        if (ctx.state !== 'closed' && typeof ctx.close === 'function') {
          ctx.close().catch(() => {});
        }
      } catch (_) {}
    } else {
      voiceRecAnalyser = null;
    }
  }

  function downsampleVoicePeaks(samples, count = 18) {
    if (!Array.isArray(samples) || !samples.length) {
      return normalizeVoicePeaks(null, count);
    }
    const maxVal = Math.max(0.18, ...samples);
    const out = [];
    for (let i = 0; i < count; i++) {
      const lo = Math.floor((i * samples.length) / count);
      const hi = Math.max(lo + 1, Math.floor(((i + 1) * samples.length) / count));
      let peak = 0;
      for (let j = lo; j < hi && j < samples.length; j++) {
        if (samples[j] > peak) peak = samples[j];
      }
      const norm = Math.max(0.14, Math.min(1, (peak / maxVal) * 0.92 + 0.12));
      out.push(Number(norm.toFixed(2)));
    }
    return out;
  }

  function startVoiceRecMeterLoop(mySeq) {
    const buf = voiceRecAnalyser ? new Uint8Array(voiceRecAnalyser.fftSize) : null;
    const tick = () => {
      if (mySeq !== voiceRecSeq || !voiceRecActive) return;
      let rms = 0.14;
      if (voiceRecAnalyser && buf) {
        try {
          voiceRecAnalyser.getByteTimeDomainData(buf);
          let sumSq = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = (buf[i] - 128) / 128;
            sumSq += v * v;
          }
          rms = Math.min(1, Math.sqrt(sumSq / buf.length) * 3.8);
        } catch (_) {}
      }
      paintVoiceRecBars(rms);
      const now = performance.now();
      if (now - voiceRecLastSampleAt >= 90) {
        voiceRecLastSampleAt = now;
        voiceRecPeaksBuf.push(rms);
        if (voiceRecPeaksBuf.length > 6500) voiceRecPeaksBuf.shift();
      }
      voiceRecRafId = requestAnimationFrame(tick);
    };
    voiceRecRafId = requestAnimationFrame(tick);
  }

  async function beginVoiceHold(startY) {
    if (voiceRecActive || voiceRecStarting) return;
    if (isLiveCallBusyOrActiveNow()) {
      showToast('Live 实时通话进行中，请先挂断再录语音条');
      return;
    }
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
      showToast('当前浏览器不支持原生录音（需 localhost / HTTPS 与 MediaRecorder）');
      return;
    }
    closeSlashMenu();
    if (typeof closeMentionMenu === 'function') closeMentionMenu();
    stopActiveVoicePlayback();
    let ttsStopWait = Promise.resolve();
    if (typeof stopActiveTts === 'function') {
      try { ttsStopWait = stopActiveTts(true, { forceRemoteStop: true, abortCurrentTurn: true }); } catch (_) {}
    }

    const mySeq = ++voiceRecSeq;
    voiceRecStarting = true;
    voiceRecActive = false;
    voiceRecCancelling = false;
    voiceRecAbortFlag = false;
    voiceRecTooShortFlag = false;
    voiceRecMaxHitFlag = false;
    voiceRecStartY = startY;
    voiceRecStartedAt = Date.now();
    voiceRecChunks = [];
    voiceRecPeaksBuf = [];
    voiceRecLastSampleAt = 0;

    setVoiceHudState(true, false, 0);
    paintVoiceRecBars(0.16);
    try { if (navigator.vibrate) navigator.vibrate(18); } catch (_) {}

    // Give local /api/tts/stop up to 120ms so Android AudioTrack is muted before getUserMedia captures audio
    try { await Promise.race([ttsStopWait, new Promise((r) => setTimeout(r, 120))]); } catch (_) {}
    if (mySeq !== voiceRecSeq || !voiceRecStarting) return;

    let stream = null;
    try {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
      } catch (_) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
    } catch (err) {
      if (mySeq === voiceRecSeq) {
        voiceRecStarting = false;
        setVoiceHudState(false, false, 0);
        showToast('无法访问麦克风，请检查系统与 WebView 录音权限');
      }
      return;
    }

    // Released or cancelled while getUserMedia was pending: release mic immediately!
    if (mySeq !== voiceRecSeq || !voiceRecStarting) {
      try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {}
      return;
    }

    voiceRecStarting = false;
    voiceRecActive = true;
    voiceRecStream = stream;
    voiceRecStartedAt = Date.now();

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        voiceRecAudioCtx = new AudioCtx();
        const src = voiceRecAudioCtx.createMediaStreamSource(stream);
        voiceRecAnalyser = voiceRecAudioCtx.createAnalyser();
        voiceRecAnalyser.fftSize = 256;
        voiceRecAnalyser.smoothingTimeConstant = 0.72;
        src.connect(voiceRecAnalyser);
      }
    } catch (_) {
      voiceRecAudioCtx = null;
      voiceRecAnalyser = null;
    }

    const prefMime = pickSupportedVoiceMime();
    const recOpts = {};
    if (prefMime) recOpts.mimeType = prefMime;
    recOpts.audioBitsPerSecond = 32000;
    let recorder = null;
    try {
      recorder = new MediaRecorder(stream, recOpts);
    } catch (_) {
      try {
        recorder = prefMime ? new MediaRecorder(stream, { mimeType: prefMime }) : new MediaRecorder(stream);
      } catch (e2) {
        cleanupVoiceRecHardware();
        voiceRecActive = false;
        setVoiceHudState(false, false, 0);
        showToast('录音器初始化失败');
        return;
      }
    }

    voiceRecRecorder = recorder;
    voiceRecMime = recorder.mimeType || prefMime || 'audio/webm';

    recorder.ondataavailable = (ev) => {
      if (ev && ev.data && ev.data.size > 0) {
        voiceRecChunks.push(ev.data);
      }
    };
    recorder.onerror = () => {
      if (mySeq === voiceRecSeq) {
        cancelOrFinishVoiceHold(true);
        showToast('录音异常中断');
      }
    };
    recorder.onstop = () => {
      const wasAborted = voiceRecAbortFlag;
      const wasTooShort = voiceRecTooShortFlag;
      const wasMaxHit = voiceRecMaxHitFlag;
      const elapsedMs = Math.max(0, Date.now() - voiceRecStartedAt);
      const chunksSnap = voiceRecChunks.slice();
      const mimeSnap = voiceRecMime || 'audio/webm';
      const peaksSnap = downsampleVoicePeaks(voiceRecPeaksBuf, 18);

      voiceRecRecorder = null;
      voiceRecChunks = [];
      cleanupVoiceRecHardware();

      if (wasAborted) return;
      if (wasTooShort || elapsedMs < VOICE_MIN_DURATION_MS) {
        showToast('说话时间太短');
        return;
      }
      const blob = new Blob(chunksSnap, { type: mimeSnap });
      if (!blob || blob.size < 64) {
        showToast('未录到有效声音');
        return;
      }
      const durationSec = Math.min(VOICE_MAX_DURATION_SEC, Math.max(0.6, Number((elapsedMs / 1000).toFixed(1))));
      if (wasMaxHit) {
        showToast('已达最长 10 分钟，自动发送');
      }
      const voiceId = `vn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      const cleanMime = String(mimeSnap).split(';')[0].trim() || 'audio/webm';
      const ext = voiceMimeToExt(cleanMime);
      const localBlobUrl = URL.createObjectURL(blob);

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        if (!dataUrl) {
          try { URL.revokeObjectURL(localBlobUrl); } catch (_) {}
          showToast('语音编码失败');
          return;
        }
        const voiceAtt = {
          kind: 'voice_note',
          voiceId,
          name: `voice_${Math.round(durationSec)}s.${ext}`,
          mimeType: cleanMime,
          data: dataUrl,
          durationSec,
          peaks: peaksSnap,
        };
        const optVoiceNote = {
          id: voiceId,
          url: localBlobUrl,
          localBlobUrl,
          mimeType: cleanMime,
          durationSec,
          peaks: peaksSnap,
          transcript: '',
          transcriptStatus: 'pending',
        };
        enqueueOrSendVoiceNote(voiceAtt, optVoiceNote);
      };
      reader.onerror = () => {
        try { URL.revokeObjectURL(localBlobUrl); } catch (_) {}
        showToast('语音读取失败');
      };
      reader.readAsDataURL(blob);
    };

    try {
      recorder.start(250);
    } catch (_) {
      cleanupVoiceRecHardware();
      voiceRecActive = false;
      voiceRecRecorder = null;
      setVoiceHudState(false, false, 0);
      showToast('录音启动失败');
      return;
    }

    startVoiceRecMeterLoop(mySeq);
    voiceRecTimerId = setInterval(() => {
      if (mySeq !== voiceRecSeq || !voiceRecActive) return;
      const elapsedSec = (Date.now() - voiceRecStartedAt) / 1000;
      if (voiceRecTimerEl) voiceRecTimerEl.textContent = formatVoiceRecTimer(elapsedSec);
      if (elapsedSec >= VOICE_MAX_DURATION_SEC) {
        voiceRecMaxHitFlag = true;
        cancelOrFinishVoiceHold(false);
      }
    }, 200);
  }

  function updateVoiceHoldSlide(clientY) {
    if (!voiceRecActive && !voiceRecStarting) return;
    const dy = voiceRecStartY - clientY;
    const nextCancel = voiceRecCancelling ? dy > VOICE_CANCEL_SLIDE_PX - 10 : dy > VOICE_CANCEL_SLIDE_PX;
    if (nextCancel !== voiceRecCancelling) {
      voiceRecCancelling = nextCancel;
      const elapsedSec = voiceRecStartedAt ? (Date.now() - voiceRecStartedAt) / 1000 : 0;
      setVoiceHudState(true, voiceRecCancelling, elapsedSec);
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (_) {}
    }
  }

  function cancelOrFinishVoiceHold(forceCancel = false) {
    const shouldCancel = Boolean(forceCancel || voiceRecCancelling);
    voiceRecTouchId = null;
    voiceRecPointerId = null;

    if (voiceRecStarting && !voiceRecActive) {
      const elapsedMs = Date.now() - voiceRecStartedAt;
      voiceRecSeq++;
      voiceRecStarting = false;
      voiceRecCancelling = false;
      setVoiceHudState(false, false, 0);
      if (!shouldCancel && elapsedMs < VOICE_MIN_DURATION_MS) {
        showToast('说话时间太短');
      }
      return;
    }
    if (!voiceRecActive) {
      setVoiceHudState(false, false, 0);
      return;
    }

    const elapsedMs = Date.now() - voiceRecStartedAt;
    voiceRecActive = false;
    voiceRecStarting = false;
    voiceRecCancelling = false;
    voiceRecAbortFlag = shouldCancel;
    voiceRecTooShortFlag = !shouldCancel && elapsedMs < VOICE_MIN_DURATION_MS;
    setVoiceHudState(false, false, 0);

    const rec = voiceRecRecorder;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch (_) {
        voiceRecRecorder = null;
        cleanupVoiceRecHardware();
      }
    } else {
      voiceRecRecorder = null;
      cleanupVoiceRecHardware();
    }
  }

  function setVoiceInputMode(enabled) {
    const next = Boolean(enabled);
    if (voiceInputMode === next) return;
    voiceInputMode = next;
    if (composerCapsuleEl) composerCapsuleEl.classList.toggle('voice-mode', next);
    if (voiceToggleBtnEl) {
      voiceToggleBtnEl.classList.toggle('active', next);
      voiceToggleBtnEl.setAttribute('aria-pressed', next ? 'true' : 'false');
      voiceToggleBtnEl.setAttribute('aria-label', next ? '切换键盘输入' : '切换语音输入');
      voiceToggleBtnEl.title = next ? '切回键盘打字（草稿自动保留）' : '切换按住说话（原声语音条）';
    }
    if (next) {
      closeSlashMenu();
    if (typeof closeMentionMenu === 'function') closeMentionMenu();
      dismissPromptKeyboard();
    } else {
      cancelOrFinishVoiceHold(true);
      resizeInput();
    }
  }

  if (voiceToggleBtnEl) {
    let lastVoiceTogAt = 0;
    const toggleVoiceHandler = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const now = Date.now();
      if (now - lastVoiceTogAt < 260) return;
      lastVoiceTogAt = now;
      setVoiceInputMode(!voiceInputMode);
    };
    voiceToggleBtnEl.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
    });
    voiceToggleBtnEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    voiceToggleBtnEl.addEventListener('click', toggleVoiceHandler);
  }

  if (voiceHoldBtnEl) {
    voiceHoldBtnEl.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    voiceHoldBtnEl.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!e.changedTouches || !e.changedTouches.length) return;
      voiceRecLastTouchAt = Date.now();
      const t = e.changedTouches[0];
      voiceRecTouchId = t.identifier;
      beginVoiceHold(t.clientY);
    }, { passive: false });
    voiceHoldBtnEl.addEventListener('touchmove', (e) => {
      if (voiceRecTouchId === null) return;
      e.preventDefault();
      e.stopPropagation();
      const list = e.touches || e.changedTouches;
      for (let i = 0; i < list.length; i++) {
        if (list[i].identifier === voiceRecTouchId) {
          updateVoiceHoldSlide(list[i].clientY);
          break;
        }
      }
    }, { passive: false });
    const endTouchHold = (cancelled) => (e) => {
      if (voiceRecTouchId === null) return;
      const list = e.changedTouches || [];
      let matched = false;
      for (let i = 0; i < list.length; i++) {
        if (list[i].identifier === voiceRecTouchId) {
          matched = true;
          break;
        }
      }
      if (!matched) return;
      e.preventDefault();
      e.stopPropagation();
      cancelOrFinishVoiceHold(cancelled);
    };
    voiceHoldBtnEl.addEventListener('touchend', endTouchHold(false), { passive: false });
    voiceHoldBtnEl.addEventListener('touchcancel', endTouchHold(true), { passive: false });

    voiceHoldBtnEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && Date.now() - voiceRecLastTouchAt < 600) return;
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      voiceRecPointerId = e.pointerId;
      try { voiceHoldBtnEl.setPointerCapture(e.pointerId); } catch (_) {}
      beginVoiceHold(e.clientY);
    });
    voiceHoldBtnEl.addEventListener('pointermove', (e) => {
      if (voiceRecPointerId === null || e.pointerId !== voiceRecPointerId) return;
      e.preventDefault();
      updateVoiceHoldSlide(e.clientY);
    });
    voiceHoldBtnEl.addEventListener('pointerup', (e) => {
      if (voiceRecPointerId === null || e.pointerId !== voiceRecPointerId) return;
      e.preventDefault();
      try { voiceHoldBtnEl.releasePointerCapture(e.pointerId); } catch (_) {}
      cancelOrFinishVoiceHold(false);
    });
    voiceHoldBtnEl.addEventListener('pointercancel', (e) => {
      if (voiceRecPointerId === null || e.pointerId !== voiceRecPointerId) return;
      try { voiceHoldBtnEl.releasePointerCapture(e.pointerId); } catch (_) {}
      cancelOrFinishVoiceHold(true);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (voiceRecActive || voiceRecStarting)) {
      cancelOrFinishVoiceHold(true);
    }
  });
  window.addEventListener('pagehide', () => {
    if (voiceRecActive || voiceRecStarting) {
      cancelOrFinishVoiceHold(true);
    }
    stopActiveVoicePlayback();
  });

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
    const disabled = Boolean(b.disabled);
    const resetTime = String(b.resetTime || '');
    let resetIn = disabled ? '' : formatResetText(b.resetIn || '');
    if (!disabled && !resetIn && pct < 100 && resetTime) {
      resetIn = formatResetCountdownClient(resetTime);
    }
    const displayLabel = kind === 'weekly' ? '周限额' : (kind === '5h' ? '5小时限额' : (rawLabel || '额度限额'));
    const tooltip = String(b.tooltip || b.description || b.subtitle || '');
    return {
      kind,
      displayLabel,
      label: rawLabel || (kind === 'weekly' ? 'Weekly limit' : (kind === '5h' ? '5h limit' : 'Quota limit')),
      pct,
      disabled,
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
    const realWeekly = primaryGroup.items.find((it) => it.kind === 'weekly' && !it.pending && !it.disabled && it.pct !== null);
    const realFiveH = primaryGroup.items.find((it) => it.kind === '5h' && !it.pending && !it.disabled && it.pct !== null);
    const prefix = primaryGroup.isGemini ? 'Gemini ' : '';

    if (realWeekly && realFiveH) {
      mqUsageGlance.innerHTML =
        `${escHtml(prefix)}周${buildGlancePctHtml(realWeekly.pct)} · 5h${buildGlancePctHtml(realFiveH.pct)}`;
    } else if (realFiveH) {
      mqUsageGlance.innerHTML = `${escHtml(prefix)}5h ${buildGlancePctHtml(realFiveH.pct)}`;
    } else if (realWeekly) {
      mqUsageGlance.innerHTML = `${escHtml(prefix)}周 ${buildGlancePctHtml(realWeekly.pct)}`;
    } else {
      const firstReal = primaryGroup.items.find((it) => !it.pending && !it.disabled && it.pct !== null);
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
        row.className = 'mq-usage-row' + (b.pending || b.disabled ? ' pending' : '');
        row.dataset.window = b.kind;
        if (b.tooltip) row.title = b.tooltip;

        const subline = b.pending
          ? b.pendingSubline
          : (b.disabled
            ? '受周限额暂停'
            : (b.resetIn && b.pct < 100 ? `${b.resetIn} 后重置` : ''));

        let rightHtml = '';
        if (b.disabled) {
          rightHtml =
            `<span class="mq-usage-row-pct pending">暂不适用</span>` +
            buildQuotaRingSvg(null);
        } else if (b.pending || b.pct === null) {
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

  let mqOrchestratorExpanded = null;

  function isOrchestratorModelOption(opt) {
    if (!opt) return false;
    const v = String(opt.value || '').toLowerCase();
    const n = String(opt.name || '');
    return v.includes('orchestrator') || /^orchestrator\b/i.test(n);
  }

  function formatOrchestratorSubLabel(opt) {
    const rawName = String((opt && opt.name) || '').trim();
    const m = rawName.match(/^Orchestrator\s*\(([^)]+)\)$/i);
    if (m) {
      const inner = m[1].trim();
      if (/^(neon|carbon|hydrogen)$/i.test(inner)) {
        return `Gemini 4 ${inner.charAt(0).toUpperCase()}${inner.slice(1).toLowerCase()}`;
      }
      if (/^opus/i.test(inner)) {
        return /claude/i.test(inner) ? inner : `Claude ${inner}`;
      }
      return inner;
    }
    return rawName.replace(/^Orchestrator\s*·?\s*/i, '').trim() || rawName;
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

    const checkSvgHtml =
      `<svg class="mq-model-check-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;
    const chevronSvgHtml =
      `<svg class="mq-orch-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;

    const selectDirectModelOption = (optVal) => {
      if (!modelCfg) return;
      const switchingToNeon = optVal === 'gemini-4-neon' && modelCfg.currentValue !== 'gemini-4-neon';
      modelCfg.currentValue = optVal;
      pendingNeonUltraBoost = Boolean(switchingToNeon);
      applyConfigOptionsUi(latestConfigOptions);
      wsSend({ action: 'set_config', sessionId: currentSessionId, configId: 'model', value: optVal });
      closeModelQuotaSheet();
    };

    const buildStandardRow = (opt, extraOpts = {}) => {
      const selected = opt.value === modelCfg.currentValue;
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'mq-model-row' + (extraOpts.sub ? ' sub' : '') + (selected ? ' selected' : '');
      const label = extraOpts.label || opt.name;
      const showInlineEff = Boolean(selected && activeEffortLabel && !/\([^)]+\)\s*$/.test(String(label || '')));
      const showNew = Boolean(
        !extraOpts.sub && /^(gemini-4-neon|claude-opus-5-5|claude-sonnet-5-5)$/i.test(String(opt.value || ''))
      );
      row.innerHTML =
        `<span class="mq-model-left">` +
          `<span class="mq-model-name">${escHtml(label)}</span>` +
          (showInlineEff ? `<span class="mq-model-effort">${escHtml(activeEffortLabel)}</span>` : '') +
          (showNew ? `<span class="mq-new-pill">New</span>` : '') +
        `</span>` +
        `<span class="mq-model-right">${selected ? checkSvgHtml : ''}</span>`;
      row.onclick = () => selectDirectModelOption(opt.value);
      return row;
    };

    mqModelList.innerHTML = '';
    if (!modelCfg || !Array.isArray(modelCfg.options) || !modelCfg.options.length) {
      mqModelList.innerHTML =
        '<div style="padding:10px 12px;font-size:13px;color:var(--text-muted)">正在同步可用模型列表…</div>';
    } else {
      const topGeminiOpts = [];
      const orchOpts = [];
      const tailOpts = [];
      let seenOrchSlot = false;

      modelCfg.options.forEach((opt) => {
        if (isOrchestratorModelOption(opt)) {
          orchOpts.push(opt);
          seenOrchSlot = true;
        } else if (!seenOrchSlot && /^gemini/i.test(String(opt.value || ''))) {
          topGeminiOpts.push(opt);
        } else {
          tailOpts.push(opt);
        }
      });

      topGeminiOpts.forEach((opt) => {
        mqModelList.appendChild(buildStandardRow(opt));
      });

      if (orchOpts.length > 0) {
        const activeOrchOpt = orchOpts.find((o) => o.value === modelCfg.currentValue) || null;
        const isExpanded = mqOrchestratorExpanded === null ? Boolean(activeOrchOpt) : Boolean(mqOrchestratorExpanded);
        const summaryOpt = activeOrchOpt || orchOpts[0];
        const summaryBase = formatOrchestratorSubLabel(summaryOpt);
        const summaryTxt = activeOrchOpt && activeEffortLabel ? `${summaryBase} ${activeEffortLabel}` : summaryBase;

        const grpBtn = document.createElement('button');
        grpBtn.type = 'button';
        grpBtn.id = 'mq-orchestrator-group-btn';
        grpBtn.className =
          'mq-model-row orch-group' +
          (activeOrchOpt ? ' selected' : '') +
          (isExpanded ? ' expanded' : '');
        grpBtn.innerHTML =
          `<span class="mq-model-left">` +
            `<span class="mq-model-name">Orchestrator</span>` +
            `<span class="mq-model-effort">${escHtml(summaryTxt)}</span>` +
            `<span class="mq-new-pill">New</span>` +
          `</span>` +
          `<span class="mq-model-right">${chevronSvgHtml}</span>`;
        grpBtn.onclick = () => {
          const opening = !isExpanded;
          mqOrchestratorExpanded = opening;
          renderModelQuotaSheet();
          if (opening) {
            requestAnimationFrame(() => {
              const subEl = document.getElementById('mq-orchestrator-submenu');
              if (subEl && typeof subEl.scrollIntoView === 'function') {
                subEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
              }
            });
          }
        };
        mqModelList.appendChild(grpBtn);

        if (isExpanded) {
          const subWrap = document.createElement('div');
          subWrap.className = 'mq-orch-submenu';
          subWrap.id = 'mq-orchestrator-submenu';

          const descEl = document.createElement('div');
          descEl.className = 'mq-orch-desc';
          descEl.textContent = '常规步骤自动卸载给更快执行模型，同质更省额度。';
          subWrap.appendChild(descEl);

          let hasNativeOpusOrch = false;
          orchOpts.forEach((o) => {
            if (/opus/i.test(String(o.value || '')) || /opus/i.test(String(o.name || ''))) {
              hasNativeOpusOrch = true;
            }
            subWrap.appendChild(buildStandardRow(o, { sub: true, label: formatOrchestratorSubLabel(o) }));
          });

          if (!hasNativeOpusOrch) {
            const directOpus = modelCfg.options.find((o) => /^claude-opus-5-5/i.test(String(o.value || '')));
            const opusSubRow = document.createElement('button');
            opusSubRow.type = 'button';
            opusSubRow.id = 'mq-orch-opus-fallback-btn';
            opusSubRow.className = 'mq-model-row sub';
            opusSubRow.innerHTML =
              `<span class="mq-model-left">` +
                `<span class="mq-model-name">Claude Opus 5.5</span>` +
                `<span class="mq-pending-tag">ACP 待开放 · 切直连</span>` +
              `</span>` +
              `<span class="mq-model-right"></span>`;
            opusSubRow.onclick = () => {
              if (directOpus) {
                modelCfg.currentValue = directOpus.value;
                pendingNeonUltraBoost = false;
                if (effortCfg && Array.isArray(effortCfg.options) && effortCfg.options.some((e) => e.value === 'medium')) {
                  effortCfg.currentValue = 'medium';
                  wsSend({ action: 'set_config', sessionId: currentSessionId, configId: 'thought_level', value: 'medium' });
                }
                applyConfigOptionsUi(latestConfigOptions);
                wsSend({ action: 'set_config', sessionId: currentSessionId, configId: 'model', value: directOpus.value });
                closeModelQuotaSheet();
                showToast('当前 agy acp 暂未开放 Opus Orchestrator 协议，已切至 Claude Opus 5.5 (Medium)');
              } else {
                showToast('当前账号列表未包含 Claude Opus 5.5');
              }
            };
            subWrap.appendChild(opusSubRow);
          }

          mqModelList.appendChild(subWrap);
        }
      }

      tailOpts.forEach((opt) => {
        mqModelList.appendChild(buildStandardRow(opt));
      });
    }

    const normGroups = normalizeQuotaGroups(latestQuotaData);
    renderContextDetailCard();
    renderUsageGlance(normGroups);
    renderUsageView(normGroups);
  }

  // =========================================================
  // v64: Session Context Occupancy Pill, Compaction Detail Card & Chat Dividers
  // =========================================================
  const ctxPillEl = document.getElementById('ctx-pill');
  const ctxPillRingEl = document.getElementById('ctx-pill-ring');
  const ctxPillPctEl = document.getElementById('ctx-pill-pct');
  const ctxPillCpEl = document.getElementById('ctx-pill-cp');
  const mqCtxSectionEl = document.getElementById('mq-ctx-section');

  function formatCompactTokens(n) {
    const v = Number(n);
    if (!Number.isFinite(v) || v <= 0) return '0';
    if (v >= 1_000_000) {
      const m = v / 1_000_000;
      const rounded = Math.round(m * 10) / 10;
      return (rounded % 1 === 0 ? rounded.toFixed(0) : rounded.toFixed(1)) + 'M';
    }
    if (v >= 10_000) {
      return Math.round(v / 1000) + 'K';
    }
    if (v >= 1000) {
      return (Math.round(v / 100) / 10).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return String(Math.round(v));
  }

  const AUTO_COMPACT_1M_THRESHOLD = 512_000;

  function resolveCompactionItemState(cp, allCps) {
    const list = Array.isArray(allCps) ? allCps : [];
    const last = list.length ? list[list.length - 1] : null;
    const isLast = Boolean(last && cp && (last === cp || (cp.index != null && last.index === cp.index)));
    const hasAfter = Boolean(
      cp && cp.afterTokens !== null && cp.afterTokens !== undefined && Number.isFinite(Number(cp.afterTokens))
    );
    const superseded = Boolean(
      cp && (
        cp.superseded === true ||
        (!hasAfter && !isLast && list.length > 1)
      )
    );
    const pendingNextTurn = Boolean(
      cp && !hasAfter && !superseded && (
        cp.pendingNextTurn === true || isLast
      )
    );
    return { hasAfter, superseded, pendingNextTurn, isLast };
  }

  function formatCompactionAfterText(cp, allCps) {
    const st = resolveCompactionItemState(cp, allCps);
    if (st.hasAfter) return formatCompactTokens(cp.afterTokens);
    if (st.superseded) return '连续压缩';
    if (st.pendingNextTurn) return '已压·下轮刷新';
    return '—';
  }

  function resolvePendingPostCompactState(d) {
    if (!d || typeof d !== 'object') {
      return {
        isPending: false,
        isEstimated: false,
        usedTokens: 0,
        fromOldBackendFallback: false,
      };
    }
    const cps = Array.isArray(d.compactions) ? d.compactions : [];
    const lastCp = (d.lastCompaction && typeof d.lastCompaction === 'object')
      ? d.lastCompaction
      : (cps.length ? cps[cps.length - 1] : null);
    const lastCpState = lastCp ? resolveCompactionItemState(lastCp, cps) : null;

    const rawUsed = Math.max(0, Number(d.usedTokens) || 0);
    const win = Math.max(0, Number(d.windowSize) || 0);
    const explicitPending = typeof d.pendingPostCompact === 'boolean' ? d.pendingPostCompact : null;
    const isPending = explicitPending !== null
      ? explicitPending
      : Boolean(lastCpState && lastCpState.pendingNextTurn);

    if (!isPending) {
      return {
        isPending: false,
        isEstimated: Boolean(d.estimated || d.source === 'post_compact_est'),
        usedTokens: rawUsed,
        fromOldBackendFallback: false,
      };
    }

    const explicitEst = Number(d.postCompactEstimatedTokens);
    if (d.source === 'post_compact_est' || d.estimated === true || (Number.isFinite(explicitEst) && explicitEst > 0)) {
      const estTok = (Number.isFinite(explicitEst) && explicitEst > 0) ? explicitEst : rawUsed;
      return {
        isPending: true,
        isEstimated: true,
        usedTokens: Math.max(0, estTok),
        fromOldBackendFallback: false,
      };
    }

    // Old unrestarted backend fallback: avoid displaying stale pre-compact high occupancy (e.g. 76%)
    const beforeTok = lastCp ? Math.max(0, Number(lastCp.beforeTokens) || 0) : 0;
    const looksStalePreCompact = rawUsed <= 0 || (beforeTok > 0 && rawUsed >= beforeTok * 0.55);
    if (!looksStalePreCompact) {
      return {
        isPending: true,
        isEstimated: false,
        usedTokens: rawUsed,
        fromOldBackendFallback: false,
      };
    }

    let staticPrefix = 0;
    if (Array.isArray(d.breakdown)) {
      for (let i = 0; i < d.breakdown.length; i++) {
        const seg = d.breakdown[i];
        if (seg && (seg.key === 'system' || seg.key === 'rules' || seg.key === 'skills')) {
          staticPrefix += Math.max(0, Number(seg.tokens) || 0);
        }
      }
    }
    const isClaude = /claude/i.test(String(d.model || '')) || (win > 0 && win <= 250_000);
    let fallbackEst = staticPrefix > 4000 ? (staticPrefix + 5000) : (isClaude ? 32_000 : 25_000);
    if (beforeTok > 0) {
      fallbackEst = Math.min(fallbackEst, beforeTok);
    }
    return {
      isPending: true,
      isEstimated: true,
      usedTokens: fallbackEst,
      fromOldBackendFallback: true,
    };
  }

  function getContextScaleMetrics(d) {
    const postState = resolvePendingPostCompactState(d);
    const used = postState.usedTokens;
    const win = d ? Math.max(0, Number(d.windowSize) || 0) : 0;
    const rawPct = (!postState.fromOldBackendFallback && d && d.usedPct !== null && d.usedPct !== undefined && Number.isFinite(Number(d.usedPct)))
      ? Math.max(0, Number(d.usedPct))
      : null;
    const hasCompactScale = win >= 900_000;
    const limit = hasCompactScale ? AUTO_COMPACT_1M_THRESHOLD : win;
    let effectivePct = null;
    if (limit > 0) {
      effectivePct = (used * 100) / limit;
    } else if (rawPct !== null) {
      effectivePct = rawPct;
    }
    const windowPct = win > 0 ? (used * 100) / win : rawPct;
    return {
      used,
      win,
      hasCompactScale,
      limit,
      effectivePct,
      clampedPct: effectivePct !== null ? Math.max(0, Math.min(100, effectivePct)) : 0,
      windowPct,
      isPendingPostCompact: postState.isPending,
      isEstimated: postState.isEstimated,
      fromOldBackendFallback: postState.fromOldBackendFallback,
    };
  }

  function contextSeverity(pct) {
    const v = Number(pct);
    if (!Number.isFinite(v)) return 'ok';
    if (v >= 88) return 'high';
    if (v >= 70) return 'warn';
    return 'ok';
  }

  function buildContextMiniRingSvg(pct, sev) {
    const p = Number.isFinite(Number(pct)) ? Math.max(0, Math.min(100, Number(pct))) : 0;
    const r = 5.2;
    const c = 2 * Math.PI * r;
    const dash = p > 0 ? Math.max(2.0, (p / 100) * c) : 0;
    const strokeCol = sev === 'high'
      ? 'var(--danger, #f7768e)'
      : (sev === 'warn' ? 'var(--warn, #f59e0b)' : '#10b981');
    return (
      `<svg viewBox="0 0 14 14" aria-hidden="true">` +
      `<circle cx="7" cy="7" r="${r}" fill="none" stroke="${strokeCol}" stroke-opacity="0.22" stroke-width="2.0"/>` +
      (dash > 0
        ? `<circle cx="7" cy="7" r="${r}" fill="none" stroke="${strokeCol}" stroke-width="2.1" stroke-linecap="round" ` +
          `stroke-dasharray="${dash.toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 7 7)"/>`
        : '') +
      `</svg>`
    );
  }

  function computeTurnUserOrdinals(turns) {
    const list = Array.isArray(turns) ? turns : [];
    const ords = new Array(list.length);
    let u = 0;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (t && t.role === 'user') u += 1;
      ords[i] = u;
    }
    return ords;
  }

  function buildCompactionsByUserOrd(ctxData) {
    const map = new Map();
    const cps = ctxData && Array.isArray(ctxData.compactions) ? ctxData.compactions : [];
    for (let i = 0; i < cps.length; i++) {
      const cp = cps[i];
      if (!cp || !cp.index) continue;
      const ord = Number(cp.userOrd) || 0;
      if (!map.has(ord)) map.set(ord, []);
      map.get(ord).push(cp);
    }
    return map;
  }

  function updateCompactionDividerChip(chip, cp, allCps) {
    if (!chip || !cp) return;
    const st = resolveCompactionItemState(cp, allCps);
    const beforeStr = cp.beforeTokens ? formatCompactTokens(cp.beforeTokens) : '?';
    const afterStr = formatCompactionAfterText(cp, allCps);
    chip.textContent = `上下文已压缩 · 第 ${cp.index} 次（${beforeStr} → ${afterStr}）`;
    chip.classList.toggle('is-pending', st.pendingNextTurn);
    chip.classList.toggle('is-superseded', st.superseded);
    chip.title = st.pendingNextTurn
      ? '已完成压缩，下轮对话后刷新精确占用（点击查看详情）'
      : (st.superseded ? '已被后续连续压缩覆盖（点击查看详情）' : '点击查看当前会话上下文占用与压缩明细');
  }

  function buildCompactionDividerEl(cp, allCps) {
    const wrap = document.createElement('div');
    wrap.className = 'compact-divider';
    wrap.dataset.compactIdx = String(cp.index);
    wrap.dataset.compactUserOrd = String(cp.userOrd || 0);

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'compact-divider-chip no-focus-agent-input';
    updateCompactionDividerChip(chip, cp, allCps);
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      openModelSheetSafe({ view: 'usage' });
    });
    wrap.appendChild(chip);
    return wrap;
  }

  function appendCompactionDividersForOrd(container, cpList, allCps) {
    if (!container || !Array.isArray(cpList) || !cpList.length) return;
    const fullCps = Array.isArray(allCps)
      ? allCps
      : ((latestContextUsage && Array.isArray(latestContextUsage.compactions)) ? latestContextUsage.compactions : cpList);
    for (let i = 0; i < cpList.length; i++) {
      const cp = cpList[i];
      if (chatEl && chatEl.querySelector(`.compact-divider[data-compact-idx="${CSS.escape(String(cp.index))}"]`)) {
        continue;
      }
      container.appendChild(buildCompactionDividerEl(cp, fullCps));
    }
  }

  function syncMountedCompactionDividers() {
    if (!chatEl || !latestContextUsage || !Array.isArray(latestContextUsage.compactions) || !latestContextUsage.compactions.length) {
      return;
    }
    const allCps = latestContextUsage.compactions;
    const turnUserOrds = computeTurnUserOrdinals(allSessionTurns);
    const cpByOrd = buildCompactionsByUserOrd(latestContextUsage);
    const mountedNodes = chatEl.querySelectorAll('[data-turn-idx]');
    for (let i = 0; i < mountedNodes.length; i++) {
      const el = mountedNodes[i];
      const idx = Number(el.dataset.turnIdx);
      if (!Number.isFinite(idx) || idx < 0 || idx >= allSessionTurns.length) continue;
      const t = allSessionTurns[idx];
      if (!t || t.role !== 'assistant') continue;
      const isFirstAiForOrd = idx === 0 || (allSessionTurns[idx - 1] && allSessionTurns[idx - 1].role === 'user');
      if (!isFirstAiForOrd) continue;
      const cpList = cpByOrd.get(turnUserOrds[idx]);
      if (!cpList || !cpList.length) continue;
      for (let k = 0; k < cpList.length; k++) {
        const cp = cpList[k];
        const existing = chatEl.querySelector(`.compact-divider[data-compact-idx="${CSS.escape(String(cp.index))}"]`);
        if (existing) {
          // Refresh label in case afterTokens / pendingNextTurn / superseded changed
          const chip = existing.querySelector('.compact-divider-chip');
          updateCompactionDividerChip(chip, cp, allCps);
          continue;
        }
        el.parentNode.insertBefore(buildCompactionDividerEl(cp, allCps), el);
      }
    }
  }

  function renderContextPill() {
    if (!ctxPillEl) return;
    const d = latestContextUsage;
    const m = getContextScaleMetrics(d);
    const hasPct = m.effectivePct !== null && Number.isFinite(m.effectivePct);
    const cpCount = d ? (Number(d.compactionCount) || 0) : 0;
    if (!d || (!hasPct && cpCount <= 0)) {
      ctxPillEl.style.display = 'none';
      return;
    }
    const isPending = m.isPendingPostCompact;
    const pctNum = hasPct ? m.effectivePct : 0;
    const ringPct = m.clampedPct;
    const sev = isPending ? 'ok' : contextSeverity(pctNum);
    ctxPillEl.style.display = 'inline-flex';
    ctxPillEl.classList.toggle('warn', sev === 'warn');
    ctxPillEl.classList.toggle('high', sev === 'high');
    ctxPillEl.classList.toggle('post-compact', isPending);
    if (ctxPillRingEl) {
      ctxPillRingEl.innerHTML = buildContextMiniRingSvg(ringPct, sev);
    }
    if (ctxPillPctEl) {
      const dispPct = Math.min(100, pctNum);
      if (isPending) {
        if (hasPct && dispPct > 0) {
          ctxPillPctEl.textContent = dispPct < 1 ? '~1%' : `~${Math.round(dispPct)}%`;
        } else {
          ctxPillPctEl.textContent = '已压';
        }
      } else {
        const pctTxt = dispPct > 0 && dispPct < 0.5 ? '<1%' : `${Math.round(dispPct)}%`;
        ctxPillPctEl.textContent = pctTxt;
      }
    }
    if (ctxPillCpEl) {
      ctxPillCpEl.textContent = '';
      ctxPillCpEl.style.display = 'none';
    }
    const tipParts = [];
    if (isPending) {
      tipParts.push('已完成压缩，下轮对话后刷新精确占用');
      if (m.used > 0 && m.limit > 0) {
        if (m.hasCompactScale) {
          tipParts.push(
            `压后估算 ~${formatCompactTokens(m.used)} / ~${formatCompactTokens(m.limit)} 自动压缩线 ` +
            `(~${Math.min(999, pctNum).toFixed(1)}%，物理窗口 ${formatCompactTokens(m.win)})`
          );
        } else {
          tipParts.push(`压后估算 ~${formatCompactTokens(m.used)} / ${formatCompactTokens(m.win)} (~${pctNum.toFixed(1)}%)`);
        }
      }
      if (cpCount > 0) tipParts.push(`已压缩 ${cpCount} 次`);
    } else {
      if (m.used > 0 && m.limit > 0) {
        if (m.hasCompactScale) {
          tipParts.push(
            `上下文 ${formatCompactTokens(m.used)} / ~${formatCompactTokens(m.limit)} 自动压缩线 ` +
            `(${Math.min(999, pctNum).toFixed(1)}%，物理窗口 ${formatCompactTokens(m.win)})`
          );
        } else {
          tipParts.push(`上下文 ${formatCompactTokens(m.used)} / ${formatCompactTokens(m.win)} (${pctNum.toFixed(1)}%)`);
        }
      }
      if (cpCount > 0) {
        const postStr = d.postCompactTokens != null ? ` · 最近压后 ${formatCompactTokens(d.postCompactTokens)}` : '';
        tipParts.push(`已压缩 ${cpCount} 次${postStr}`);
      }
    }
    if (tipParts.length) ctxPillEl.title = tipParts.join(' · ');
  }

  function formatBreakdownPct(pct) {
    const v = Number(pct);
    if (!Number.isFinite(v) || v <= 0) return '0%';
    if (v < 0.1) return '<0.1%';
    if (v < 10) return v.toFixed(1) + '%';
    return Math.round(v) + '%';
  }

  function renderContextDetailCard() {
    if (!mqCtxSectionEl) return;
    const d = latestContextUsage;
    if (!d) {
      if (apiContextSupported === false) {
        mqCtxSectionEl.innerHTML =
          `<div class="mq-ctx-card">` +
            `<div class="mq-ctx-head">` +
              `<span class="mq-ctx-title">当前会话上下文</span>` +
              `<span class="mq-ctx-meta">待重启服务端</span>` +
            `</div>` +
            `<div class="mq-ctx-cp-summary muted"><span>点侧边栏「重启服务端」后实时显示占用与压缩明细</span></div>` +
          `</div>` +
          `<div class="mq-ctx-divider-sep"></div>`;
      } else {
        mqCtxSectionEl.innerHTML = '';
      }
      return;
    }

    const m = getContextScaleMetrics(d);
    const isPending = m.isPendingPostCompact;
    const isEst = m.isEstimated;
    const hasPct = m.effectivePct !== null && Number.isFinite(m.effectivePct);
    const pctNum = hasPct ? m.effectivePct : 0;
    const barTotalPct = m.clampedPct;
    const sev = isPending ? 'ok' : contextSeverity(pctNum);
    const sevCls = sev === 'high' ? ' high' : (sev === 'warn' ? ' warn' : (isPending ? ' post-compact' : ''));

    const metaParts = [];
    if (isPending || d.source === 'post_compact_est') metaParts.push('压后估算');
    else if (d.source === 'acp') metaParts.push('ACP 实时');
    else if (d.source === 'transcript') metaParts.push('本地日志');
    if (!isEst && d.cacheHitPct !== null && d.cacheHitPct !== undefined && Number.isFinite(Number(d.cacheHitPct))) {
      const hitVal = Number(d.cacheHitPct);
      const hitStr = (hitVal >= 100 && (Number(d.inputTokens) || 0) > 0)
        ? '99.9%'
        : (hitVal > 99 && hitVal < 100
            ? `${Math.min(99.9, hitVal).toFixed(1)}%`
            : `${Math.round(hitVal)}%`);
      metaParts.push(`缓存 ${hitStr}`);
    }

    const usedLabel = m.used > 0 ? `${isEst ? '~' : ''}${formatCompactTokens(m.used)}` : '0';
    const winLabel = m.hasCompactScale
      ? `~${formatCompactTokens(m.limit)} (${formatCompactTokens(m.win)})`
      : (m.win > 0 ? formatCompactTokens(m.win) : '—');
    const pctLabel = hasPct ? `${isEst ? '~' : ''}${Math.min(999, pctNum).toFixed(1)}%` : '—';

    const cpCount = Number(d.compactionCount) || 0;
    const cps = Array.isArray(d.compactions) ? d.compactions : [];

    const rawBd = Array.isArray(d.breakdown) ? d.breakdown.filter((item) => item && item.key) : [];
    const bd = m.fromOldBackendFallback ? [] : rawBd;
    const hasBreakdown = bd.length > 0;
    const scaleMode = ctxBarScale === 'used' ? 'used' : 'window';
    const windowScaleBtnLabel = m.hasCompactScale ? '距压缩线' : '占窗口';

    let scaleToggleHtml = '';
    let barTrackHtml = '';
    let legendHtml = '';
    let footnoteHtml = '';

    if (hasBreakdown) {
      scaleToggleHtml =
        `<div class="mq-ctx-scale-toggle no-focus-agent-input" role="group" aria-label="上下文比例尺">` +
          `<button type="button" class="mq-ctx-scale-btn no-focus-agent-input${scaleMode === 'window' ? ' active' : ''}" data-ctx-scale="window">${windowScaleBtnLabel}</button>` +
          `<button type="button" class="mq-ctx-scale-btn no-focus-agent-input${scaleMode === 'used' ? ' active' : ''}" data-ctx-scale="used">占已用</button>` +
        `</div>`;

      const segParts = [];
      const legParts = [];
      const barDenom = m.hasCompactScale ? Math.max(m.limit, m.used) : m.win;
      for (let i = 0; i < bd.length; i++) {
        const seg = bd[i];
        const segKey = String(seg.key || '').replace(/[^a-z0-9_-]/gi, '');
        const segLabel = segKey === 'messages'
          ? (cpCount > 0 ? '对话与摘要' : '对话正文')
          : (seg.label || segKey);
        const tok = Math.max(0, Number(seg.tokens) || 0);
        const rawPct = scaleMode === 'used'
          ? Number(seg.usedPct)
          : (m.hasCompactScale && m.limit > 0 ? (tok * 100) / m.limit : Number(seg.windowPct));
        const barWidthPct = scaleMode === 'used'
          ? (Number.isFinite(Number(seg.usedPct)) ? Math.max(0, Math.min(100, Number(seg.usedPct))) : 0)
          : (barDenom > 0 ? Math.max(0, Math.min(100, (tok * 100) / barDenom)) : 0);
        const safePct = Number.isFinite(rawPct) ? Math.max(0, Math.min(100, rawPct)) : 0;
        if (tok > 0 && barWidthPct > 0) {
          segParts.push(
            `<div class="mq-ctx-seg mq-ctx-seg-${segKey}" style="width:${barWidthPct.toFixed(2)}%" ` +
            `title="${escHtml(segLabel)}：${escHtml(formatCompactTokens(tok))} (${escHtml(formatBreakdownPct(safePct))})"></div>`
          );
        }
        legParts.push(
          `<div class="mq-ctx-legend-item" data-ctx-key="${segKey}">` +
            `<span class="mq-ctx-legend-left">` +
              `<span class="mq-ctx-dot mq-ctx-dot-${segKey}" aria-hidden="true"></span>` +
              `<span class="mq-ctx-legend-name">${escHtml(segLabel)}</span>` +
            `</span>` +
            `<span class="mq-ctx-legend-val">${escHtml(formatCompactTokens(tok))} · ${escHtml(formatBreakdownPct(safePct))}</span>` +
          `</div>`
        );
      }
      barTrackHtml = `<div class="mq-ctx-bar-track" data-scale="${scaleMode}">${segParts.join('')}</div>`;
      legendHtml = `<div class="mq-ctx-legend">${legParts.join('')}</div>`;
      footnoteHtml = isPending
        ? (m.hasCompactScale
            ? `<div class="mq-ctx-footnote">当前按静态前缀与压缩摘要估算；物理窗口 ${escHtml(formatCompactTokens(m.win))} · 默认约 512K 自动压缩</div>`
            : `<div class="mq-ctx-footnote">当前按静态前缀与压缩摘要估算，下轮对话后以 ACP 实测刷新</div>`)
        : (m.hasCompactScale
            ? `<div class="mq-ctx-footnote">物理窗口 ${escHtml(formatCompactTokens(m.win))} · 默认约 512K 自动压缩（70% 黄 / 88% 红）；分项按本地规则与活跃日志估算</div>`
            : `<div class="mq-ctx-footnote">分项按本地规则/技能与活跃日志估算，总占用以 ACP 实测为准</div>`);
    } else {
      barTrackHtml = `<div class="mq-ctx-bar-track"><div class="mq-ctx-bar-fill${sevCls}" style="width:${barTotalPct.toFixed(1)}%"></div></div>`;
      if (isPending) {
        footnoteHtml = `<div class="mq-ctx-footnote">当前按静态前缀与摘要估算，发送下一条消息后刷新精确占用</div>`;
      }
    }

    const pendingNoteHtml = isPending
      ? `<div class="mq-ctx-pending-note"><span class="mq-ctx-pending-dot" aria-hidden="true"></span><span>已完成压缩 · 下轮更新精确占用</span></div>`
      : '';

    let cpSummaryHtml = '';
    if (cpCount <= 0) {
      cpSummaryHtml = `<div class="mq-ctx-cp-summary muted"><span>本会话未触发压缩</span><span>0 次</span></div>`;
    } else {
      const lastCpObj = (d.lastCompaction && typeof d.lastCompaction === 'object')
        ? d.lastCompaction
        : (cps.length ? cps[cps.length - 1] : null);
      const lastCpSt = lastCpObj ? resolveCompactionItemState(lastCpObj, cps) : null;
      let postTxt = '已压·下轮刷新';
      if (d.postCompactTokens != null) {
        postTxt = `最近压后 ${formatCompactTokens(d.postCompactTokens)}`;
      } else if (isPending || (lastCpSt && lastCpSt.pendingNextTurn)) {
        postTxt = '已压·下轮刷新';
      } else if (lastCpSt && lastCpSt.superseded) {
        postTxt = '连续压缩';
      }
      const postCls = (isPending || (lastCpSt && lastCpSt.pendingNextTurn)) ? ' class="mq-ctx-cp-pending-tag"' : '';
      cpSummaryHtml = `<div class="mq-ctx-cp-summary"><span>已压缩 ${cpCount} 次</span><span${postCls}>${escHtml(postTxt)}</span></div>`;
    }

    let cpListHtml = '';
    if (cps.length > 0) {
      const rows = [];
      for (let i = cps.length - 1; i >= 0; i--) {
        const cp = cps[i];
        const cpSt = resolveCompactionItemState(cp, cps);
        const bStr = cp.beforeTokens ? formatCompactTokens(cp.beforeTokens) : '?';
        const aStr = formatCompactionAfterText(cp, cps);
        const savedHtml = cp.savedPct != null && Number.isFinite(Number(cp.savedPct))
          ? `<span class="mq-ctx-cp-saved">-${Math.round(Number(cp.savedPct))}%</span>`
          : '';
        const dropCls = cpSt.pendingNextTurn
          ? 'mq-ctx-cp-drop is-pending'
          : (cpSt.superseded ? 'mq-ctx-cp-drop is-superseded' : 'mq-ctx-cp-drop');
        rows.push(
          `<div class="mq-ctx-cp-item">` +
            `<span class="mq-ctx-cp-left">` +
              `<span class="mq-ctx-cp-idx">#${cp.index}</span>` +
              (cp.timeLabel ? `<span class="mq-ctx-cp-time">${escHtml(cp.timeLabel)}</span>` : '') +
            `</span>` +
            `<span class="mq-ctx-cp-right">` +
              `<span class="${dropCls}">${escHtml(bStr)} → ${escHtml(aStr)}</span>` +
              savedHtml +
            `</span>` +
          `</div>`
        );
      }
      cpListHtml = `<div class="mq-ctx-cp-list">${rows.join('')}</div>`;
    }

    mqCtxSectionEl.innerHTML =
      `<div class="mq-ctx-card">` +
        `<div class="mq-ctx-head">` +
          `<span class="mq-ctx-title">当前会话上下文</span>` +
          `<span class="mq-ctx-meta">${escHtml(metaParts.join(' · '))}</span>` +
        `</div>` +
        `<div class="mq-ctx-nums">` +
          `<span class="mq-ctx-tokens">${escHtml(usedLabel)}<small>/ ${escHtml(winLabel)}</small></span>` +
          `<span class="mq-ctx-nums-right">` +
            scaleToggleHtml +
            `<span class="mq-ctx-pct${sevCls}">${escHtml(pctLabel)}</span>` +
          `</span>` +
        `</div>` +
        barTrackHtml +
        pendingNoteHtml +
        legendHtml +
        footnoteHtml +
        cpSummaryHtml +
        cpListHtml +
      `</div>` +
      `<div class="mq-ctx-divider-sep"></div>`;

    if (hasBreakdown) {
      const toggleBtns = mqCtxSectionEl.querySelectorAll('.mq-ctx-scale-btn[data-ctx-scale]');
      for (let i = 0; i < toggleBtns.length; i++) {
        toggleBtns[i].addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const nextMode = toggleBtns[i].dataset.ctxScale === 'used' ? 'used' : 'window';
          if (ctxBarScale !== nextMode) {
            ctxBarScale = nextMode;
            renderContextDetailCard();
          }
        });
      }
    }
  }

  function applyContextUsage(payload, opts = {}) {
    if (!payload || typeof payload !== 'object') return;
    if (payload.sessionId && currentSessionId && payload.sessionId !== currentSessionId) return;
    apiContextSupported = true;
    latestContextUsage = payload;
    renderContextPill();
    renderContextDetailCard();
    if (!opts.fromSyncState) {
      syncMountedCompactionDividers();
    }
  }

  async function fetchSessionContextUsage(sid) {
    const targetSid = String(sid || currentSessionId || '').trim();
    if (!targetSid || apiContextSupported === false) return;
    const reqSeq = ++ctxFetchSeq;
    try {
      const r = await fetch(`/api/context?sessionId=${encodeURIComponent(targetSid)}&t=${Date.now()}`, { cache: 'no-store' });
      if (r.status === 404) {
        apiContextSupported = false;
        renderContextDetailCard();
        return;
      }
      if (!r.ok) return;
      const d = await r.json();
      if (reqSeq !== ctxFetchSeq || targetSid !== currentSessionId) return;
      if (d && d.ok) {
        applyContextUsage(d, { fromSyncState: false });
      }
    } catch (_) {
      // Quiet fallback when offline or backend restarting
    }
  }

  window.__agyContextDebug = {
    getData: () => latestContextUsage,
    setData: (payload) => {
      if (!payload) {
        latestContextUsage = null;
        renderContextPill();
        renderContextDetailCard();
        return;
      }
      applyContextUsage({ sessionId: currentSessionId, ...payload }, { fromSyncState: false });
    },
    getScale: () => ctxBarScale,
    setScale: (mode) => {
      ctxBarScale = mode === 'used' ? 'used' : 'window';
      renderContextDetailCard();
    },
    syncDividers: () => syncMountedCompactionDividers(),
  };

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
      if (targetView === 'usage') {
        fetchSessionContextUsage(currentSessionId);
      }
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
              ? 'pre, input, textarea, #composer-handle, #voice-hold-btn, #selection-quote-btn, iframe'
              : 'pre, .code-card, .html-app-card, .mermaid-card, .followup-bar, .math-block, .md-table-wrap, .scope-pills, .session-search-scopes, .composer-chips, .composer-quotes, .composer-attachments, .voice-bubble-row, .voice-waveform, input, textarea, #composer-handle, #voice-hold-btn, #selection-quote-btn, iframe'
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
    mqRefreshBtn.onclick = () => {
      loadQuotaUsage(true);
      fetchSessionContextUsage(currentSessionId);
    };
  }

  if (ctxPillEl) {
    ctxPillEl.addEventListener('touchstart', (e) => {
      e.preventDefault();
    }, { passive: false });
    ctxPillEl.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
    });
    ctxPillEl.addEventListener('mousedown', (e) => {
      e.preventDefault();
    });
    ctxPillEl.addEventListener('touchend', (e) => {
      e.preventDefault();
      openModelSheetSafe({ view: 'usage' });
    }, { passive: false });
    ctxPillEl.addEventListener('click', (e) => {
      e.preventDefault();
      openModelSheetSafe({ view: 'usage' });
    });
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
        faSubEl.textContent = `⚠️ ${formatClientError(meta.error, '文件不可访问')}`;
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
        faSubEl.textContent = `读取失败: ${formatClientError(err, '网络或服务异常')}`;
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
        showToast(formatClientError(res.error, '拉起手机应用失败'));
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
  const sysBlackoutBtn = document.getElementById('sys-blackout-btn');
  const sysBlackoutIcoEl = document.getElementById('sys-blackout-ico');
  const sysBlackoutLabelEl = document.getElementById('sys-blackout-label');
  const sysBlackoutHintEl = document.getElementById('sys-blackout-hint');
  const sysBlackoutTipEl = document.getElementById('sys-blackout-tip');
  const sysAutoSleepBtn = document.getElementById('sys-autosleep-btn');
  const sysAutoSleepLabelEl = document.getElementById('sys-autosleep-label');
  const sysAutoSleepTipEl = document.getElementById('sys-autosleep-tip');
  const portalInboxCardEl = document.getElementById('portal-inbox-card');
  const portalRoomsTagEl = document.getElementById('portal-rooms-tag');
  const portalPendingBadgeEl = document.getElementById('portal-pending-badge');
  const portalInboxToggleEl = document.getElementById('portal-inbox-toggle');
  const portalBindLabelEl = document.getElementById('portal-bind-label');
  const portalBindBtnEl = document.getElementById('portal-bind-btn');

  const STUDIO_UI_VERSION = 'v86';
  const STUDIO_UI_VERSION_NUM = 86;
  const BLACKOUT_WAKE_HINT = '按左侧键立即复亮，或按电源键等2.5秒再唤醒';

  let latestSystemInfo = null;
  let sysOpInFlight = false;
  let blackoutApiSupported = false;
  let blackoutActive = false;
  let blackoutInFlight = false;
  let autoSleepApiSupported = false;
  let autoSleepInFlight = false;
  let autoSleepSyncedAtMs = 0;
  let autoSleepCountdownTimer = 0;
  let portalInboxApiSupported = false;
  let portalInboxInFlight = false;
  let portalStatusRefreshing = false;
  let portalInboxState = {
    running: false,
    pid: null,
    bind_session_id: '',
    bind_session_title: '',
    online_rooms: [],
    pending_inbox: 0,
    hub_ok: false,
  };
  let lastSyncedClientQueueCount = -1;
  let autoSleepState = {
    armed: false,
    graceSec: 25,
    remainingSec: null,
    blockingReasons: [],
    armedAt: null,
    expiresAt: null,
    lastTriggerAt: null,
    lastResult: null,
  };

  function syncClientQueueCountToServer(force = false) {
    const curCount = (queuedNextPrompt ? 1 : 0) + queuedPromptsBySession.size;
    if (!force && curCount === lastSyncedClientQueueCount) return;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    lastSyncedClientQueueCount = curCount;
    wsSend({ action: 'sync_client_queue', count: curCount });
  }

  const BLACKOUT_MOON_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  const BLACKOUT_SUN_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';

  function stopAutoSleepCountdownTimer() {
    if (autoSleepCountdownTimer) {
      clearInterval(autoSleepCountdownTimer);
      autoSleepCountdownTimer = 0;
    }
  }

  function computeAutoSleepLiveRemaining() {
    if (
      !autoSleepState.armed ||
      (Array.isArray(autoSleepState.blockingReasons) && autoSleepState.blockingReasons.length > 0) ||
      typeof autoSleepState.remainingSec !== 'number'
    ) {
      return null;
    }
    const elapsedSec = autoSleepSyncedAtMs > 0 ? Math.floor((Date.now() - autoSleepSyncedAtMs) / 1000) : 0;
    return Math.max(0, Math.round(autoSleepState.remainingSec) - Math.max(0, elapsedSec));
  }

  function applyAutoSleepState(raw) {
    if (!raw || typeof raw !== 'object') return;
    autoSleepApiSupported = true;
    autoSleepState = {
      armed: Boolean(raw.armed),
      graceSec: Number(raw.graceSec) > 0 ? Math.round(Number(raw.graceSec)) : 25,
      remainingSec: typeof raw.remainingSec === 'number' && Number.isFinite(raw.remainingSec) ? raw.remainingSec : null,
      blockingReasons: Array.isArray(raw.blockingReasons) ? raw.blockingReasons.slice() : [],
      armedAt: typeof raw.armedAt === 'number' ? raw.armedAt : null,
      expiresAt: typeof raw.expiresAt === 'number' ? raw.expiresAt : null,
      lastTriggerAt: typeof raw.lastTriggerAt === 'number' ? raw.lastTriggerAt : null,
      lastResult: raw.lastResult && typeof raw.lastResult === 'object' ? { ...raw.lastResult } : null,
    };
    autoSleepSyncedAtMs = Date.now();
    const hasCountdown =
      autoSleepState.armed &&
      autoSleepState.blockingReasons.length === 0 &&
      typeof autoSleepState.remainingSec === 'number';
    if (hasCountdown) {
      if (!autoSleepCountdownTimer) {
        autoSleepCountdownTimer = setInterval(() => {
          if (!autoSleepState.armed || autoSleepState.blockingReasons.length > 0) {
            stopAutoSleepCountdownTimer();
            return;
          }
          renderAutoSleepControl();
        }, 1000);
      }
    } else {
      stopAutoSleepCountdownTimer();
    }
    renderAutoSleepControl();
  }

  function renderAutoSleepControl() {
    if (!sysAutoSleepBtn) return;
    const isArmed = Boolean(autoSleepApiSupported && autoSleepState.armed);
    sysAutoSleepBtn.disabled = Boolean(autoSleepInFlight);
    sysAutoSleepBtn.classList.toggle('is-stale-api', !autoSleepApiSupported);
    sysAutoSleepBtn.classList.toggle('is-autosleep-armed', isArmed);
    sysAutoSleepBtn.setAttribute('aria-pressed', isArmed ? 'true' : 'false');

    if (autoSleepInFlight) {
      sysAutoSleepBtn.dataset.autosleepState = 'busy';
      if (sysAutoSleepLabelEl) sysAutoSleepLabelEl.textContent = '切换中…';
      return;
    }

    if (!autoSleepApiSupported) {
      sysAutoSleepBtn.dataset.autosleepState = 'stale';
      if (sysAutoSleepLabelEl) sysAutoSleepLabelEl.textContent = '完事真息屏';
      sysAutoSleepBtn.title = `重启服务端后激活 · 一键开启完事真息屏并立即熄屏挂机（全部空闲后自动真息屏；${BLACKOUT_WAKE_HINT}）`;
      if (sysAutoSleepTipEl) {
        sysAutoSleepTipEl.style.display = 'none';
        sysAutoSleepTipEl.classList.remove('is-armed');
      }
      return;
    }

    if (isArmed) {
      const rem = computeAutoSleepLiveRemaining();
      const grace = autoSleepState.graceSec || 25;
      if (rem !== null) {
        sysAutoSleepBtn.dataset.autosleepState = 'countdown';
        if (sysAutoSleepLabelEl) sysAutoSleepLabelEl.textContent = rem > 0 ? `${rem}s息屏` : '息屏中…';
        sysAutoSleepBtn.title = `全部任务已空闲，约 ${rem}s 后自动真息屏（点按钮可取消）`;
        if (sysAutoSleepTipEl) {
          sysAutoSleepTipEl.textContent = `全部空闲 · 约 ${rem}s 后自动真息屏（点按钮可取消）`;
          sysAutoSleepTipEl.classList.add('is-armed');
          sysAutoSleepTipEl.style.display = 'block';
        }
      } else {
        sysAutoSleepBtn.dataset.autosleepState = 'armed';
        if (sysAutoSleepLabelEl) sysAutoSleepLabelEl.textContent = '息屏待命';
        sysAutoSleepBtn.title = `待命中 · 所有会话、队列与小蜜蜂全部空闲 ${grace}s 后自动真息屏（点按钮可取消）`;
        if (sysAutoSleepTipEl) {
          sysAutoSleepTipEl.textContent = `完事真息屏待命中 · 全部空闲 ${grace}s 后自动真息屏`;
          sysAutoSleepTipEl.classList.add('is-armed');
          sysAutoSleepTipEl.style.display = 'block';
        }
      }
      return;
    }

    sysAutoSleepBtn.dataset.autosleepState = 'idle';
    if (sysAutoSleepLabelEl) sysAutoSleepLabelEl.textContent = '完事真息屏';
    sysAutoSleepBtn.title = `一键开启完事真息屏并立即熄屏挂机；所有会话、队列与小蜜蜂全部空闲后自动恢复30分钟息屏并真息屏（一次性）；${BLACKOUT_WAKE_HINT}`;
    if (sysAutoSleepTipEl) {
      sysAutoSleepTipEl.style.display = 'none';
      sysAutoSleepTipEl.classList.remove('is-armed');
    }
  }

  async function refreshAutoSleepStatus() {
    if (!autoSleepApiSupported || autoSleepInFlight) return null;
    try {
      const resp = await fetch('/api/system/auto_sleep', { method: 'GET', cache: 'no-store' });
      if (resp.status === 404 || resp.status === 405) {
        autoSleepApiSupported = false;
        autoSleepState.armed = false;
        stopAutoSleepCountdownTimer();
        renderAutoSleepControl();
        return null;
      }
      const data = await resp.json().catch(() => null);
      if (resp.ok && data && data.ok) {
        applyAutoSleepState(data);
        return data;
      }
    } catch (_) {}
    return null;
  }

  async function handleAutoSleepBtnClick() {
    if (autoSleepInFlight) return;
    if (!autoSleepApiSupported) {
      showToast('需先点「重启服务端」激活「完事真息屏」');
      if (sysRestartBtn) sysRestartBtn.classList.add('highlight-warn');
      return;
    }
    const targetMode = autoSleepState.armed ? 'disarm' : 'arm';
    autoSleepInFlight = true;
    renderAutoSleepControl();
    try {
      const resp = await fetch('/api/system/auto_sleep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: targetMode }),
        cache: 'no-store',
      });
      if (resp.status === 404 || resp.status === 405) {
        autoSleepApiSupported = false;
        autoSleepState.armed = false;
        stopAutoSleepCountdownTimer();
        showToast('需先点「重启服务端」激活「完事真息屏」');
        return;
      }
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        showToast(`完事真息屏切换失败: ${formatClientError(data.error, '请稍后重试')}`);
        return;
      }
      applyAutoSleepState(data);
      const isCountdown = typeof data.remainingSec === 'number' && (!data.blockingReasons || !data.blockingReasons.length);
      const grace = data.graceSec || 25;
      if (targetMode === 'arm' && data.armed) {
        let boRes = null;
        if (blackoutApiSupported && !blackoutActive && !blackoutInFlight) {
          boRes = await triggerBlackoutAction('off', { suppressToasts: true });
        }
        if (boRes && boRes.ok && !(boRes.data && boRes.data.action === 'noop')) {
          if (isCountdown) {
            showToast(`💤 已熄屏 · 约 ${data.remainingSec}s 后自动真息屏`);
          } else {
            showToast(`💤 已熄屏并待命 · 空闲 ${grace}s 后自动真息屏`);
          }
        } else if (boRes && !boRes.ok && !boRes.busy && !boRes.stale && boRes.errorMsg) {
          showToast(`💤 完事真息屏已待命，但熄屏失败: ${boRes.errorMsg}`);
        } else if (isCountdown) {
          showToast(`💤 当前已空闲 · 约 ${data.remainingSec}s 后自动真息屏`);
        } else {
          showToast(`💤 已开启完事真息屏 · 空闲 ${grace}s 后自动真息屏`);
        }
      } else if (data.armed) {
        if (isCountdown) {
          showToast(`💤 当前已空闲 · 约 ${data.remainingSec}s 后自动真息屏`);
        } else {
          showToast(`💤 已开启完事真息屏 · 空闲 ${grace}s 后自动真息屏`);
        }
      } else {
        showToast('已取消完事真息屏');
      }
    } catch (err) {
      if (!isBenignAbortError(err)) {
        showToast(`完事真息屏异常: ${formatClientError(err, '网络或服务异常')}`);
      }
    } finally {
      autoSleepInFlight = false;
      renderAutoSleepControl();
    }
  }

  function renderBlackoutControl() {
    if (!sysBlackoutBtn) return;
    const isActive = Boolean(blackoutApiSupported && blackoutActive);
    sysBlackoutBtn.disabled = Boolean(blackoutInFlight);
    sysBlackoutBtn.classList.toggle('is-stale-api', !blackoutApiSupported);
    sysBlackoutBtn.classList.toggle('is-blackout-active', isActive);
    sysBlackoutBtn.setAttribute('aria-pressed', isActive ? 'true' : 'false');

    if (blackoutInFlight) {
      sysBlackoutBtn.dataset.blackoutState = 'busy';
      if (sysBlackoutLabelEl) sysBlackoutLabelEl.textContent = '切换中…';
      if (sysBlackoutHintEl) sysBlackoutHintEl.textContent = '切换中…';
      return;
    }

    if (!blackoutApiSupported) {
      sysBlackoutBtn.dataset.blackoutState = 'stale';
      if (sysBlackoutIcoEl) sysBlackoutIcoEl.innerHTML = BLACKOUT_MOON_SVG;
      if (sysBlackoutLabelEl) sysBlackoutLabelEl.textContent = '熄屏挂机';
      if (sysBlackoutHintEl) sysBlackoutHintEl.textContent = '待重启';
      sysBlackoutBtn.title = `重启服务端后激活 · 一键物理熄灭 OLED 屏幕并维持逻辑亮屏不断网（${BLACKOUT_WAKE_HINT}）`;
      if (sysBlackoutTipEl) sysBlackoutTipEl.style.display = 'none';
      return;
    }

    if (blackoutActive) {
      sysBlackoutBtn.dataset.blackoutState = 'active';
      if (sysBlackoutIcoEl) sysBlackoutIcoEl.innerHTML = BLACKOUT_SUN_SVG;
      if (sysBlackoutLabelEl) sysBlackoutLabelEl.textContent = '恢复亮屏';
      if (sysBlackoutHintEl) sysBlackoutHintEl.textContent = '已熄屏';
      sysBlackoutBtn.title = `立即恢复手机 OLED 显示与背光（${BLACKOUT_WAKE_HINT}）`;
      if (sysBlackoutTipEl) {
        sysBlackoutTipEl.textContent = BLACKOUT_WAKE_HINT;
        sysBlackoutTipEl.style.display = 'block';
      }
      return;
    }

    sysBlackoutBtn.dataset.blackoutState = 'idle';
    if (sysBlackoutIcoEl) sysBlackoutIcoEl.innerHTML = BLACKOUT_MOON_SVG;
    if (sysBlackoutLabelEl) sysBlackoutLabelEl.textContent = '熄屏挂机';
    if (sysBlackoutHintEl) sysBlackoutHintEl.textContent = '保持在线';
    sysBlackoutBtn.title = `一键物理熄灭 OLED 屏幕但维持系统逻辑亮屏与不断网；${BLACKOUT_WAKE_HINT}`;
    if (sysBlackoutTipEl) sysBlackoutTipEl.style.display = 'none';
  }

  async function refreshBlackoutStatus() {
    if (!blackoutApiSupported || blackoutInFlight) return null;
    try {
      const resp = await fetch('/api/system/blackout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'status' }),
        cache: 'no-store',
      });
      if (resp.status === 404 || resp.status === 405) {
        blackoutApiSupported = false;
        blackoutActive = false;
        renderBlackoutControl();
        return null;
      }
      const data = await resp.json().catch(() => null);
      if (resp.ok && data && data.ok) {
        const st = (data.status && typeof data.status === 'object') ? data.status : data;
        blackoutActive = Boolean(st.blackout || st.state === 'blackout' || st.state === 'backlight_zero');
        renderBlackoutControl();
        return data;
      }
    } catch (_) {}
    return null;
  }

  async function triggerBlackoutAction(mode, opts = {}) {
    if (blackoutInFlight) return { ok: false, busy: true };
    const suppressToasts = Boolean(opts && opts.suppressToasts);
    blackoutInFlight = true;
    renderBlackoutControl();
    try {
      const resp = await fetch('/api/system/blackout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
        cache: 'no-store',
      });
      if (resp.status === 404 || resp.status === 405) {
        blackoutApiSupported = false;
        blackoutActive = false;
        if (!suppressToasts) {
          showToast('需先点「重启服务端」激活（终端可用 rsh-blackout off）');
        }
        return { ok: false, stale: true };
      }
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        const errText = formatClientError(data.error, '请检查 rsh 通道');
        if (!suppressToasts) {
          showToast(`熄屏操作失败: ${errText}`);
        }
        return { ok: false, data, errorMsg: errText };
      }
      const st = (data.status && typeof data.status === 'object') ? data.status : data;
      blackoutActive = Boolean(st.blackout || st.state === 'blackout' || st.state === 'backlight_zero');
      if (!suppressToasts) {
        if (mode === 'off') {
          if (data.action === 'noop') {
            showToast('手机当前未处于亮屏态，无需熄屏');
          } else {
            showToast(`已熄屏挂机 · ${BLACKOUT_WAKE_HINT}`);
          }
        } else if (mode === 'on') {
          showToast('已恢复屏幕亮屏');
        }
      }
      return { ok: true, data };
    } catch (err) {
      const errText = formatClientError(err, '网络或服务异常');
      if (!suppressToasts && !isBenignAbortError(err)) {
        showToast(`熄屏操作异常: ${errText}`);
      }
      return { ok: false, errorMsg: isBenignAbortError(err) ? '' : errText };
    } finally {
      blackoutInFlight = false;
      renderBlackoutControl();
    }
  }

  function handleBlackoutBtnClick() {
    if (blackoutInFlight) return;
    if (!blackoutApiSupported) {
      showToast('需先点「重启服务端」激活（终端可用 rsh-blackout off）');
      if (sysRestartBtn) sysRestartBtn.classList.add('highlight-warn');
      return;
    }
    triggerBlackoutAction(blackoutActive ? 'on' : 'off');
  }

  function applyPortalInboxState(raw) {
    if (!raw || typeof raw !== 'object') return;
    portalInboxApiSupported = true;
    portalInboxState = {
      running: Boolean(raw.running),
      pid: raw.pid ? Number(raw.pid) : null,
      bind_session_id: String(raw.bind_session_id || raw.bindSessionId || '').trim(),
      bind_session_title: String(raw.bind_session_title || raw.bindSessionTitle || '').trim(),
      online_rooms: Array.isArray(raw.online_rooms) ? raw.online_rooms.slice() : [],
      pending_inbox: Math.max(0, Number(raw.pending_inbox) || 0),
      hub_ok: Boolean(raw.hub_ok),
    };
    renderPortalInboxControl();
  }

  function renderPortalInboxControl() {
    if (!portalInboxCardEl) return;
    const supported = Boolean(portalInboxApiSupported);
    const isRunning = Boolean(supported && portalInboxState.running);
    const rooms = Array.isArray(portalInboxState.online_rooms)
      ? portalInboxState.online_rooms.filter((r) => r && r.online !== false)
      : [];
    const pendingCnt = Math.max(0, Number(portalInboxState.pending_inbox) || 0);
    const bindSid = String(portalInboxState.bind_session_id || '').trim();
    const bindTitle = String(portalInboxState.bind_session_title || '').trim();
    const isBoundCurrent = Boolean(bindSid && currentSessionId && bindSid === currentSessionId);

    portalInboxCardEl.classList.toggle('is-running', isRunning);
    portalInboxCardEl.classList.toggle('is-stale-api', !supported);
    portalInboxCardEl.dataset.portalState = !supported ? 'stale' : (isRunning ? 'running' : 'stopped');

    if (portalInboxToggleEl) {
      portalInboxToggleEl.disabled = Boolean(portalInboxInFlight);
      portalInboxToggleEl.setAttribute('aria-checked', isRunning ? 'true' : 'false');
      portalInboxToggleEl.title = !supported
        ? '需先点「重启服务端」激活云端接单开关'
        : (isRunning ? '点击关闭云端接单守护并清空云端未取旧单' : '点击启动云端接单守护（25s 低功耗长轮询）');
    }

    if (portalRoomsTagEl) {
      if (!supported) {
        portalRoomsTagEl.textContent = '待重启';
        portalRoomsTagEl.classList.remove('has-online');
        portalRoomsTagEl.title = '重启服务端后可在此直接开关云端接单守护';
      } else if (portalInboxInFlight) {
        portalRoomsTagEl.textContent = '切换中…';
        portalRoomsTagEl.classList.remove('has-online');
      } else if (rooms.length === 1) {
        const hostName = String(rooms[0].hostname || rooms[0].pc_name || rooms[0].room_id || '1台在线').trim();
        portalRoomsTagEl.textContent = hostName;
        portalRoomsTagEl.classList.add('has-online');
        portalRoomsTagEl.title = `在线电脑: ${hostName}` + (portalInboxState.pid ? ` (PID ${portalInboxState.pid})` : '');
      } else if (rooms.length > 1) {
        const hosts = rooms.map((r) => r.hostname || r.pc_name || r.room_id).filter(Boolean).join(', ');
        portalRoomsTagEl.textContent = `${rooms.length}台在线`;
        portalRoomsTagEl.classList.add('has-online');
        portalRoomsTagEl.title = `在线电脑 (${rooms.length}): ${hosts}`;
      } else if (isRunning) {
        portalRoomsTagEl.textContent = '值守中';
        portalRoomsTagEl.classList.remove('has-online');
        portalRoomsTagEl.title = portalInboxState.pid ? `守护运行中 (PID ${portalInboxState.pid})，暂无在线电脑` : '守护运行中，暂无在线电脑';
      } else {
        portalRoomsTagEl.textContent = '已关闭';
        portalRoomsTagEl.classList.remove('has-online');
        portalRoomsTagEl.title = '云端接单守护未运行';
      }
    }

    if (portalPendingBadgeEl) {
      if (supported && pendingCnt > 0) {
        portalPendingBadgeEl.textContent = `${pendingCnt}单`;
        portalPendingBadgeEl.style.display = 'inline-flex';
        portalPendingBadgeEl.title = `云端队列待接收 ${pendingCnt} 条派单`;
      } else {
        portalPendingBadgeEl.style.display = 'none';
      }
    }

    if (portalBindLabelEl) {
      if (bindSid) {
        const resolvedT = bindTitle ||
          (latestSessionsList.find((x) => x && x.sessionId === bindSid) || {}).title ||
          bindSid.slice(0, 8);
        portalBindLabelEl.textContent = `值班: ${resolvedT}`;
        portalBindLabelEl.title = `专属值班会话：${resolvedT} (${bindSid})`;
        portalBindLabelEl.classList.add('is-bound');
      } else {
        portalBindLabelEl.textContent = '值班: 跟随当前会话';
        portalBindLabelEl.title = '未绑定专属会话，云端派单将默认落入当前会话';
        portalBindLabelEl.classList.remove('is-bound');
      }
    }

    if (portalBindBtnEl) {
      portalBindBtnEl.disabled = Boolean(portalInboxInFlight || (!bindSid && !currentSessionId));
      portalBindBtnEl.classList.toggle('is-bound-current', isBoundCurrent);
      if (isBoundCurrent) {
        portalBindBtnEl.textContent = '解绑';
        portalBindBtnEl.title = '取消绑定专属值班会话（改为跟随当前会话）';
      } else if (bindSid) {
        portalBindBtnEl.textContent = '换绑当前';
        portalBindBtnEl.title = '改为绑定当前会话为云端专属值班会话';
      } else {
        portalBindBtnEl.textContent = '绑当前会话';
        portalBindBtnEl.title = '将当前会话绑定为云端派单专属值班会话';
      }
    }
  }

  async function refreshPortalInboxStatus() {
    if (!portalInboxApiSupported || portalInboxInFlight || portalStatusRefreshing) return null;
    portalStatusRefreshing = true;
    try {
      const resp = await fetch('/api/system/portal_inbox', { method: 'GET', cache: 'no-store' });
      if (resp.status === 404 || resp.status === 405) {
        portalInboxApiSupported = false;
        renderPortalInboxControl();
        return null;
      }
      const data = await resp.json().catch(() => null);
      if (resp.ok && data && data.ok) {
        applyPortalInboxState(data);
        return data;
      }
    } catch (_) {
    } finally {
      portalStatusRefreshing = false;
    }
    return null;
  }

  async function triggerPortalInboxAction(action, extra = {}) {
    if (portalInboxInFlight) return null;
    if (!portalInboxApiSupported) {
      showToast('需先点「重启服务端」激活「☁️ 云端接单」控制条');
      if (sysRestartBtn) sysRestartBtn.classList.add('highlight-warn');
      return null;
    }
    portalInboxInFlight = true;
    renderPortalInboxControl();
    try {
      const resp = await fetch('/api/system/portal_inbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
        cache: 'no-store',
      });
      if (resp.status === 404 || resp.status === 405) {
        portalInboxApiSupported = false;
        showToast('需先点「重启服务端」激活「☁️ 云端接单」');
        return null;
      }
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        showToast(`云端接单操作失败: ${formatClientError(data.error, '请稍后重试')}`);
        return null;
      }
      applyPortalInboxState(data);
      if (action === 'start') {
        showToast('☁️ 已开启云端接单守护');
      } else if (action === 'stop') {
        showToast('☁️ 已关闭云端接单并清空待取旧单');
      } else if (action === 'bind') {
        showToast(`📌 已绑定值班会话：${data.bind_session_title || '当前会话'}`);
      } else if (action === 'unbind') {
        showToast('已解绑专属值班会话（恢复跟随当前会话）');
      }
      return data;
    } catch (err) {
      if (!isBenignAbortError(err)) {
        showToast(`云端接单请求异常: ${formatClientError(err, '网络或服务异常')}`);
      }
      return null;
    } finally {
      portalInboxInFlight = false;
      renderPortalInboxControl();
    }
  }

  function handlePortalToggleClick() {
    if (portalInboxInFlight) return;
    triggerPortalInboxAction(portalInboxState.running ? 'stop' : 'start');
  }

  function handlePortalBindClick() {
    if (portalInboxInFlight) return;
    const bindSid = String(portalInboxState.bind_session_id || '').trim();
    if (bindSid && currentSessionId && bindSid === currentSessionId) {
      triggerPortalInboxAction('unbind');
      return;
    }
    if (!currentSessionId) {
      showToast('当前尚无活动会话可绑定');
      return;
    }
    const curTitleEl = document.getElementById('session-title');
    const curTitle = (curTitleEl && curTitleEl.textContent ? curTitleEl.textContent.trim() : '') || currentSessionId.slice(0, 8);
    triggerPortalInboxAction('bind', { sessionId: currentSessionId, sessionTitle: curTitle });
  }

  function renderSystemFooter(info) {
    if (!sysVerTextEl) return;
    if (!info || !info.ok) {
      sysVerTextEl.textContent = `Studio ${STUDIO_UI_VERSION} · 需重启激活新后端`;
      if (sysStatusBadgeEl) {
        sysStatusBadgeEl.style.display = 'inline-flex';
        sysStatusBadgeEl.className = 'sys-status-badge stale';
        sysStatusBadgeEl.textContent = '旧后端';
      }
      if (sysRestartBtn) sysRestartBtn.classList.add('highlight-warn');
      blackoutApiSupported = false;
      autoSleepApiSupported = false;
      portalInboxApiSupported = false;
      stopAutoSleepCountdownTimer();
      renderBlackoutControl();
      renderAutoSleepControl();
      renderPortalInboxControl();
      return;
    }
    latestSystemInfo = info;
    blackoutApiSupported = Boolean(info.blackoutApi);
    autoSleepApiSupported = Boolean(info.autoSleepApi);
    if (info.portalInboxApi) portalInboxApiSupported = true;
    if (info.forkApi) serverSupportsFork = true;
    if (info.sessionRefApi) serverSupportsSessionRef = true;
    if (info.voiceRetryApi) serverSupportsVoiceRetry = true;
    renderBlackoutControl();
    renderPortalInboxControl();
    if (info.autoSleep && typeof info.autoSleep === 'object') {
      applyAutoSleepState(info.autoSleep);
    } else {
      renderAutoSleepControl();
    }
    const rawStudioV = String(info.studioVersion || '');
    const verNum = Number(rawStudioV.replace(/\D/g, '')) || 0;
    const studioV = verNum >= STUDIO_UI_VERSION_NUM ? rawStudioV : STUDIO_UI_VERSION;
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
      markExpectedServerRestart(RESTART_WAKE_GRACE_MS);
      const resp = await fetch('/api/system/restart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        clearExpectedServerRestart();
        syncWakeOperitBanner();
        showToast(formatClientError(data.error, '当前运行中的旧后端不支持网页重启，请刷新后重试'));
        return;
      }
      markExpectedServerRestart(RESTART_WAKE_GRACE_MS);
      showToast('🔄 服务端正在重启，约 3 秒后自动重连…');
      const back = await waitForBackendBackOnline(data.oldPid);
      if (back) {
        // Keep short grace through connect(true) handshake; ws.onopen clears it cleanly without a banner flash
        markExpectedServerRestart(4000);
        showToast('✅ 服务端重启完成，最新后端已生效');
        try { connect(true); } catch (_) {}
        await refreshSystemInfo(false);
        try { if (typeof fetchModelQuota === 'function') fetchModelQuota(true); } catch (_) {}
      } else {
        expectedRestartUntil = 0;
        syncWakeOperitBanner();
        showToast('重启耗时较长，若长时间未恢复可点顶部横幅拉起 Operit 或点右上角 ↻ 刷新');
      }
    } catch (err) {
      if (ws && ws.readyState === WebSocket.OPEN) {
        clearExpectedServerRestart();
      } else {
        expectedRestartUntil = 0;
        syncWakeOperitBanner();
      }
      if (!isBenignAbortError(err)) {
        showToast(`重启失败: ${formatClientError(err, '网络或服务异常')}`);
      }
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
        showToast(`检查更新失败: ${formatClientError(info.remoteError, '网络异常')}`);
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
        showToast(`更新失败: ${formatClientError(res.error || res.output || { status: resp.status, statusText: resp.statusText }, '更新失败')}`);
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
      if (!isBenignAbortError(err)) {
        showToast(`更新异常: ${formatClientError(err, '网络或服务异常')}`);
      }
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
  if (sysBlackoutBtn) sysBlackoutBtn.onclick = handleBlackoutBtnClick;
  if (sysAutoSleepBtn) sysAutoSleepBtn.onclick = handleAutoSleepBtnClick;
  if (portalInboxToggleEl) portalInboxToggleEl.onclick = handlePortalToggleClick;
  if (portalBindBtnEl) portalBindBtnEl.onclick = handlePortalBindClick;
  renderBlackoutControl();
  renderAutoSleepControl();
  renderPortalInboxControl();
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
        expectedRestartUntil,
        hadExpectedRestartThisOffline,
        markExpectedServerRestart,
        clearExpectedServerRestart,
        syncWakeOperitBanner,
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
    window.__agyVoiceDebug = {
      setVoiceInputMode,
      setVoiceHudState,
      paintVoiceRecBars,
      buildUserTurn,
      applyVoiceTranscriptUpdate,
      getState: () => ({
        voiceInputMode,
        voiceRecActive,
        voiceRecCancelling,
      }),
    };
    window.__agyV76 = {
      version: 76,
      QUEUED_PROMPTS_STORAGE_KEY,
      WS_PONG_TIMEOUT_MS,
      BG_QUEUE_ACK_TIMEOUT_MS,
      sendWsPing,
      clearWsPongTimeout,
      flushIdleBackgroundQueues,
      dispatchBackgroundQueuedPrompt,
      prepareOutgoingPromptWithSlash,
      extractTrailingCompactOutsideCode,
      stripLeadingCompactFromText,
      isLocalOnlySlashToken,
      isKnownRemoteSlashToken,
      parseLeadingUserQuotes,
      upsertPersistedQueuedPrompt,
      deletePersistedQueuedPrompt,
      readPersistedQueuedPromptsMap,
      restorePersistedQueuedPrompts,
      syncAllQueuedPromptsToStorage,
      mountQueuedPromptBubble,
      cancelQueuedPrompt,
      saveDraftState,
      clearDraftState,
      triggerSend,
      isTtsPluginEnabled,
      setTtsPluginEnabled,
      getQueueState: () => ({
        currentSessionId,
        isBusy,
        queuedNextPrompt: queuedNextPrompt
          ? {
              sessionId: queuedNextPrompt.sessionId,
              cleanText: queuedNextPrompt.cleanText,
              clientMsgId: queuedNextPrompt.clientMsgId || '',
              attCount: Array.isArray(queuedNextPrompt.attachments) ? queuedNextPrompt.attachments.length : 0,
              dispatchingAt: queuedNextPrompt.dispatchingAt || 0,
            }
          : null,
        backgroundKeys: Array.from(queuedPromptsBySession.keys()),
        backgroundCount: queuedPromptsBySession.size,
        wsPongPending: Boolean(wsPongTimeoutTimer),
        wsReadyState: ws ? ws.readyState : -1,
      }),
    };
    window.__agyV78 = {
      version: 78,
      generateClientMsgId,
      syncQueuedPromptsFromStorageEvent,
      buildOutboundPromptPayload,
      cancelQueuedPrompt,
      mountQueuedPromptBubble,
      getBlackoutState: () => ({
        blackoutApiSupported,
        blackoutActive,
        btnState: sysBlackoutBtn ? sysBlackoutBtn.dataset.blackoutState : '',
        btnLabel: sysBlackoutLabelEl ? sysBlackoutLabelEl.textContent : '',
        btnHint: sysBlackoutHintEl ? sysBlackoutHintEl.textContent : '',
        hasActiveClass: Boolean(sysBlackoutBtn && sysBlackoutBtn.classList.contains('is-blackout-active')),
      }),
      getQueueState: () => window.__agyV76.getQueueState(),
    };
    window.__agyV79 = {
      version: 79,
      isVoiceRetrySupportedNow,
      setVoiceRetrySupportedForTest: (v) => {
        serverSupportsVoiceRetry = Boolean(v);
      },
      summarizeVoiceTranscriptError,
      updateVoiceTranscriptCard,
      applyVoiceTranscriptUpdate,
      buildUserTurn,
      requestVoiceTranscriptRetry,
    };
    window.__agyV83 = {
      version: STUDIO_UI_VERSION_NUM,
      STUDIO_UI_VERSION,
      BLACKOUT_WAKE_HINT,
      getBlackoutState: () => ({
        blackoutApiSupported,
        blackoutActive,
        blackoutInFlight,
        btnState: sysBlackoutBtn ? sysBlackoutBtn.dataset.blackoutState : '',
        btnLabel: sysBlackoutLabelEl ? sysBlackoutLabelEl.textContent : '',
        btnTitle: sysBlackoutBtn ? sysBlackoutBtn.title : '',
        tipText: sysBlackoutTipEl ? sysBlackoutTipEl.textContent : '',
        tipVisible: Boolean(sysBlackoutTipEl && sysBlackoutTipEl.style.display !== 'none'),
      }),
      getAutoSleepState: () => ({
        autoSleepApiSupported,
        autoSleepInFlight,
        armed: Boolean(autoSleepState.armed),
        btnState: sysAutoSleepBtn ? sysAutoSleepBtn.dataset.autosleepState : '',
        btnLabel: sysAutoSleepLabelEl ? sysAutoSleepLabelEl.textContent : '',
        btnTitle: sysAutoSleepBtn ? sysAutoSleepBtn.title : '',
        tipText: sysAutoSleepTipEl ? sysAutoSleepTipEl.textContent : '',
        tipVisible: Boolean(sysAutoSleepTipEl && sysAutoSleepTipEl.style.display !== 'none'),
      }),
      setMockBlackoutAndAutoSleepStateForVisualTest: (opts = {}) => {
        if ('blackoutApiSupported' in opts) blackoutApiSupported = Boolean(opts.blackoutApiSupported);
        if ('blackoutActive' in opts) blackoutActive = Boolean(opts.blackoutActive);
        if ('autoSleepApiSupported' in opts) autoSleepApiSupported = Boolean(opts.autoSleepApiSupported);
        if (opts.autoSleep && typeof opts.autoSleep === 'object') {
          applyAutoSleepState(opts.autoSleep);
        } else {
          renderAutoSleepControl();
        }
        renderBlackoutControl();
      },
    };
    window.__agyV85 = {
      version: STUDIO_UI_VERSION_NUM,
      STUDIO_UI_VERSION,
      computeBranchSwitchersForSession,
      detectMentionContext,
      filterMentionSessions,
      extractReferencedSessionsFromText,
      updateMentionMenu,
      closeMentionMenu,
      applyMentionSession,
      applyPortalInboxState,
      renderPortalInboxControl,
      refreshPortalInboxStatus,
      toggleInlineTurnForkEditor,
      preserveComposerDraftAcrossQueuePop,
      dispatchQueuedNextPrompt,
      cancelQueuedPrompt,
      mountQueuedPromptBubble,
      getPortalState: () => ({
        portalInboxApiSupported,
        portalInboxInFlight,
        ...portalInboxState,
      }),
      getMentionState: () => ({
        open: mentionMenuOpen,
        count: mentionFilteredItems.length,
        refs: Array.from(pendingSessionRefsMap.values()),
      }),
      getForkState: () => ({
        serverSupportsFork,
        pendingForkInFlight,
        treeBranches: latestTreeBranches.slice(),
      }),
    };
    window.__agyV86 = {
      version: STUDIO_UI_VERSION_NUM,
      STUDIO_UI_VERSION,
      clearProseWaitingPlaceholder,
      refreshThoughtStreamingLabel,
      pauseThoughtForText,
      finishThoughtTimeline,
      buildAssistantTurn,
      upsertToolChip,
      getActiveRefs: () => activeRefs,
      focusComposerForSharedDraft,
      mergeSharedAttachmentsIntoComposer,
      appendSharedDraftText,
      getActiveAttachments: () => activeAttachments.slice(),
      getPendingSharedFocusSid: () => pendingSharedFocusSid,
    };
  } catch (_) {}

  connect();
})();
