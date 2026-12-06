(function () {
  'use strict';

  const TTS_AUTO_MODE_KEY = 'agy_tts_auto_mode';
  const TTS_LOCAL_VOICE_ORIGIN = 'http://127.0.0.1:8769';
  const TTS_MAX_REQUEST_CHARS = 1500;
  const TTS_FIRST_STREAM_MIN_CHARS = 140;
  const TTS_NEXT_STREAM_MIN_CHARS = 900;
  const TTS_FIRST_STREAM_PAUSE_MS = 1100;
  const TTS_NEXT_STREAM_PAUSE_MS = 3200;
  const TTS_FETCH_TIMEOUT_MS = 9000;

  const ICON_SPEAKER = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  const ICON_TTS_EQ = `<span class="tts-eq" aria-hidden="true"><i></i><i></i><i></i></span>`;
  const ICON_TOPBAR_SPEAKER = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path class="tts-wave-outer" d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;

  function isLocalhostHost() {
    const h = String(location.hostname || '').toLowerCase();
    return h === '127.0.0.1' || h === 'localhost' || h === '::1';
  }

  async function fetchWithTimeout(url, init = {}, timeoutMs = TTS_FETCH_TIMEOUT_MS) {
    if (typeof AbortController === 'undefined' || !timeoutMs || timeoutMs <= 0) {
      return fetch(url, init);
    }
    const ctrl = new AbortController();
    const tid = setTimeout(() => {
      try { ctrl.abort(); } catch (_) {}
    }, timeoutMs);
    try {
      return await fetch(url, { ...init, signal: ctrl.signal });
    } finally {
      clearTimeout(tid);
    }
  }

  function createTtsReaderPlugin(host) {
    let mounted = false;
    let activeTtsBtn = null;
    let activeTtsTimer = null;
    let activeTtsEngine = '';
    let ttsPlaySeq = 0;
    let ttsStreamClientQueue = [];
    let ttsDrainActive = false;
    let ttsDrainNeeded = false;
    let ttsStreamHoldUntil = 0;
    let ttsHoldPollCount = 0;
    let ttsStopInFlight = Promise.resolve();
    let lastStreamTtsCursor = null;
    let modeBtnEl = null;
    let nowPillEl = null;
    let storageHandler = null;

    function getSysInfo() {
      return host && typeof host.getLatestSystemInfo === 'function' ? host.getLatestSystemInfo() : null;
    }

    function getActiveRefs() {
      return host && typeof host.getActiveRefs === 'function' ? host.getActiveRefs() : null;
    }

    function getCurrentSid() {
      return host && typeof host.getCurrentSessionId === 'function' ? String(host.getCurrentSessionId() || '') : '';
    }

    function isLiveBusyOrActive() {
      return Boolean(host && typeof host.isLiveCallBusyOrActive === 'function' && host.isLiveCallBusyOrActive());
    }

    function isVoiceHoldBusy() {
      return Boolean(host && typeof host.isVoiceHoldBusy === 'function' && host.isVoiceHoldBusy());
    }

    function isVoiceBubblePlaying() {
      return Boolean(host && typeof host.isVoiceBubblePlaying === 'function' && host.isVoiceBubblePlaying());
    }

    function toast(msg) {
      if (host && typeof host.showToast === 'function') host.showToast(msg);
    }

    function isAutoTtsModeEnabled() {
      try {
        return localStorage.getItem(TTS_AUTO_MODE_KEY) === '1';
      } catch (_) {
        return false;
      }
    }

    function syncTtsModeBtn() {
      const btn = modeBtnEl || document.getElementById('tts-mode-btn');
      if (!btn) return;
      const on = isAutoTtsModeEnabled();
      btn.classList.toggle('tts-mode-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.title = on
        ? '实时语音播报已开启（干活汇报与回复边出边读 · 点击关闭）'
        : '实时语音播报模式：开启后干活汇报与回复边出边读';
    }

    function setAutoTtsMode(enabled, opts = {}) {
      const on = Boolean(enabled);
      try {
        localStorage.setItem(TTS_AUTO_MODE_KEY, on ? '1' : '0');
      } catch (_) {}
      syncTtsModeBtn();
      if (!on) {
        stop(true, { forceRemoteStop: true, abortCurrentTurn: true });
      }
      if (!opts.silent) {
        toast(on ? '实时语音播报已开启：干活过程汇报与回复边出边读' : '语音播报已关闭并清空后台播报队列');
      }
    }

    function cleanTextForTts(rawMd, maxChars = 0) {
      let txt = String(rawMd || '');
      if (host && typeof host.stripFollowupSuggestions === 'function') {
        txt = host.stripFollowupSuggestions(txt);
      } else {
        txt = txt.replace(/:::agy-next[\s\S]*?:::/gi, '');
      }
      txt = txt
        .replace(/^[ \t]{0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]{0,3}\1[ \t]*$/gm, '。代码块略。')
        .replace(/```[\s\S]*?```/g, '。代码块略。')
        .replace(/^[ \t]{0,3}(`{3,}|~{3,})[^\n]*[\s\S]*$/m, '。代码块略。')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/https?:\/\/\S+/gi, '链接')
        .replace(/^\s{0,3}#{1,6}\s+/gm, '')
        .replace(/^\s*[-*+]\s+/gm, '')
        .replace(/^\s*>\s?/gm, '')
        .replace(/[*_~|]+/g, ' ')
        .replace(/\n{2,}/g, '。')
        .replace(/\n+/g, '，')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/([。！？!?；;])[，,、;；]+/g, '$1')
        .replace(/([。！？!?，,;；]){2,}/g, '$1')
        .trim();
      if (maxChars > 0 && txt.length > maxChars) {
        let cut = txt.slice(0, maxChars);
        const lastStop = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('！'), cut.lastIndexOf('？'), cut.lastIndexOf('. '));
        if (lastStop > Math.floor(maxChars * 0.7)) cut = cut.slice(0, lastStop + 1);
        txt = cut;
      }
      return txt;
    }

    function estimateTtsDurationMs(text) {
      const s = String(text || '');
      const cjk = (s.match(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g) || []).length;
      const punct = (s.match(/[。！？!?，,;；\n]/g) || []).length;
      const other = Math.max(0, s.length - cjk - punct);
      const sec = (cjk / 4.0) + (other / 12.0) + (punct * 0.16) + 3.2;
      return Math.max(3200, Math.min(360000, Math.round(sec * 1000)));
    }

    function splitTtsChunks(text, maxLen = 180) {
      const s = String(text || '').trim();
      if (!s) return [];
      if (s.length <= maxLen) return [s];
      const parts = s.split(/(?<=[。！？!?;；\n])/).map((x) => x.trim()).filter(Boolean);
      const chunks = [];
      let cur = '';
      const flushSub = (oversized) => {
        const subParts = oversized.split(/(?<=[，,、：:\s])/).map((x) => x.trim()).filter(Boolean);
        let subCur = '';
        for (const sp of subParts) {
          if (subCur && (subCur.length + sp.length) <= maxLen) {
            subCur += sp;
          } else if (!subCur && sp.length <= maxLen) {
            subCur = sp;
          } else {
            if (subCur) {
              chunks.push(subCur);
              subCur = '';
            }
            if (sp.length <= maxLen) {
              subCur = sp;
            } else {
              for (let i = 0; i < sp.length; i += maxLen) {
                chunks.push(sp.slice(i, i + maxLen));
              }
            }
          }
        }
        if (subCur) cur = subCur;
      };
      for (const part of parts) {
        if (cur && (cur.length + part.length) <= maxLen) {
          cur += part;
        } else if (!cur && part.length <= maxLen) {
          cur = part;
        } else {
          if (cur) {
            chunks.push(cur);
            cur = '';
          }
          if (part.length <= maxLen) {
            cur = part;
          } else {
            flushSub(part);
          }
        }
      }
      if (cur) chunks.push(cur);
      return chunks;
    }

    function resetTtsBtnVisual(btn) {
      if (!btn) return;
      btn.classList.remove('playing');
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = `${ICON_SPEAKER}<span>朗读</span>`;
      btn.title = '朗读这条回复';
    }

    function setTtsNowPillVisible(visible) {
      const pill = nowPillEl || document.getElementById('tts-now-pill');
      if (pill) pill.classList.toggle('show', Boolean(visible));
    }

    function clearActiveTtsUi() {
      if (activeTtsTimer) {
        clearTimeout(activeTtsTimer);
        activeTtsTimer = null;
      }
      if (activeTtsBtn) {
        resetTtsBtnVisual(activeTtsBtn);
        activeTtsBtn = null;
      }
      activeTtsEngine = '';
      ttsHoldPollCount = 0;
      setTtsNowPillVisible(false);
    }

    function sendRemoteTtsStopOnce(prevEngine, shouldStopRemote) {
      const sysInfo = getSysInfo();
      const useServerApi = Boolean(prevEngine === 'server' || (sysInfo && sysInfo.ttsApi && shouldStopRemote));
      const useDirect = Boolean((prevEngine === 'direct8769' || shouldStopRemote) && isLocalhostHost());
      if (!useServerApi && !useDirect) return Promise.resolve();
      const run = async () => {
        if (useServerApi) {
          try {
            const r = await fetchWithTimeout('/api/tts/stop', { method: 'POST', cache: 'no-store' }, 1600);
            if (r && r.ok) return;
          } catch (_) {}
        }
        if (isLocalhostHost()) {
          try {
            await fetchWithTimeout(`${TTS_LOCAL_VOICE_ORIGIN}/tts/stop`, { method: 'POST', cache: 'no-store', body: '' }, 1400);
            return;
          } catch (_) {
            try {
              await fetchWithTimeout(`${TTS_LOCAL_VOICE_ORIGIN}/tts/stop`, { method: 'POST', mode: 'no-cors', body: '' }, 1200);
            } catch (_) {}
          }
        }
      };
      ttsStopInFlight = ttsStopInFlight.catch(() => {}).then(run).catch(() => {});
      return ttsStopInFlight;
    }

    function stop(silent = false, opts = {}) {
      const prevEngine = activeTtsEngine;
      const forceRemote = Boolean(opts && opts.forceRemoteStop);
      const skipRemote = Boolean(opts && opts.skipRemoteStop);
      const hadActive = Boolean(activeTtsBtn || prevEngine || ttsStreamClientQueue.length || ttsDrainActive);
      const shouldStopRemote = !skipRemote && Boolean(hadActive || forceRemote);
      const abortTurn = (opts && typeof opts.abortCurrentTurn === 'boolean')
        ? opts.abortCurrentTurn
        : Boolean(!silent || forceRemote);
      ttsPlaySeq++;
      ttsStreamClientQueue.length = 0;
      ttsDrainNeeded = false;
      ttsStreamHoldUntil = 0;
      ttsHoldPollCount = 0;
      const curRefs = getActiveRefs();
      if (abortTurn && curRefs) {
        curRefs._ttsAbortedByUser = true;
        if (curRefs._ttsStreamTimer) {
          clearTimeout(curRefs._ttsStreamTimer);
          curRefs._ttsStreamTimer = 0;
        }
      }
      clearActiveTtsUi();
      try {
        if (typeof window.speechSynthesis !== 'undefined' && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
      const stopPromise = shouldStopRemote ? sendRemoteTtsStopOnce(prevEngine, shouldStopRemote) : Promise.resolve();
      if (!silent && (hadActive || forceRemote)) {
        toast('已停止朗读');
      }
      return stopPromise;
    }

    function canAutoStreamTtsNow() {
      if (!mounted) return false;
      if (!isAutoTtsModeEnabled()) return false;
      if (isLiveBusyOrActive()) return false;
      if (isVoiceHoldBusy()) return false;
      if (isVoiceBubblePlaying()) return false;
      const curTitleEl = document.getElementById('session-title');
      const curTitle = curTitleEl ? String(curTitleEl.textContent || '') : '';
      if (curTitle.includes('语音通话专线')) return false;
      return true;
    }

    async function probeRemoteTtsSpeaking() {
      const sysInfo = getSysInfo();
      if (sysInfo && sysInfo.ttsApi) {
        try {
          const resp = await fetchWithTimeout('/api/tts/status', { cache: 'no-store' }, 2000);
          if (resp && resp.ok) {
            const d = await resp.json().catch(() => null);
            if (d && (typeof d.ttsBusy === 'boolean' || typeof d.ttsSpeaking === 'boolean')) {
              if (d.liveActive && host && typeof host.onRemoteLiveDetected === 'function') {
                host.onRemoteLiveDetected();
              }
              return Boolean(d.ttsBusy || d.ttsSpeaking);
            }
          }
        } catch (_) {}
      }
      if (isLocalhostHost()) {
        try {
          const resp = await fetchWithTimeout(`${TTS_LOCAL_VOICE_ORIGIN}/health`, { cache: 'no-store' }, 1800);
          if (resp && resp.ok) {
            const h = await resp.json().catch(() => null);
            if (h && typeof h === 'object') {
              if (h.liveActive && host && typeof host.onRemoteLiveDetected === 'function') {
                host.onRemoteLiveDetected();
              }
              return Boolean(h.ttsBusy || h.ttsSpeaking);
            }
          }
        } catch (_) {}
      }
      return null;
    }

    function scheduleTtsUiClearCheck(mySeq) {
      if (activeTtsTimer) {
        clearTimeout(activeTtsTimer);
        activeTtsTimer = null;
      }
      const waitMs = Math.max(1500, ttsStreamHoldUntil - Date.now());
      activeTtsTimer = setTimeout(async () => {
        activeTtsTimer = null;
        if (!mounted || mySeq !== ttsPlaySeq) return;
        if (ttsStreamClientQueue.length > 0 || ttsDrainActive) return;
        if (Date.now() < ttsStreamHoldUntil - 150) {
          scheduleTtsUiClearCheck(mySeq);
          return;
        }
        if ((activeTtsEngine === 'server' || activeTtsEngine === 'direct8769') && ttsHoldPollCount < 45) {
          const stillSpeaking = await probeRemoteTtsSpeaking();
          if (!mounted || mySeq !== ttsPlaySeq || ttsStreamClientQueue.length > 0 || ttsDrainActive) return;
          if (stillSpeaking === true) {
            ttsHoldPollCount++;
            ttsStreamHoldUntil = Date.now() + 4000;
            scheduleTtsUiClearCheck(mySeq);
            return;
          }
        }
        if (mySeq === ttsPlaySeq && !ttsStreamClientQueue.length && !ttsDrainActive) {
          clearActiveTtsUi();
        }
      }, waitMs);
    }

    async function tryBrowserSpeechSynthesis(text, mySeq) {
      if (typeof window.speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
        return false;
      }
      let voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) {
        await new Promise((resolve) => {
          let done = false;
          const finish = () => { if (!done) { done = true; resolve(); } };
          try {
            window.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
          } catch (_) {}
          setTimeout(finish, 600);
        });
        voices = window.speechSynthesis.getVoices() || [];
      }
      if (!mounted || mySeq !== ttsPlaySeq || !voices.length) return false;
      const zhVoice =
        voices.find((v) => /zh[-_]?cn|cmn|chinese/i.test(`${v.lang} ${v.name}`)) ||
        voices.find((v) => /^zh/i.test(v.lang)) ||
        voices[0];
      const chunks = splitTtsChunks(text, 180);
      if (!chunks.length) return false;
      activeTtsEngine = 'web';
      try { window.speechSynthesis.cancel(); } catch (_) {}
      return new Promise((resolve) => {
        let settled = false;
        const done = (ok) => {
          if (!settled) {
            settled = true;
            resolve(ok);
          }
        };
        const speakIdx = (idx) => {
          if (!mounted || mySeq !== ttsPlaySeq) {
            done(false);
            return;
          }
          if (idx >= chunks.length) {
            done(true);
            return;
          }
          const u = new SpeechSynthesisUtterance(chunks[idx]);
          u.lang = (zhVoice && zhVoice.lang) || 'zh-CN';
          if (zhVoice) u.voice = zhVoice;
          u.rate = 1.1;
          u.onend = () => speakIdx(idx + 1);
          u.onerror = () => {
            if (mySeq === ttsPlaySeq) clearActiveTtsUi();
            done(false);
          };
          try {
            window.speechSynthesis.speak(u);
          } catch (_) {
            done(false);
          }
        };
        speakIdx(0);
      });
    }

    async function postSingleTtsSegment(spoken, mySeq, opts = {}) {
      try { await ttsStopInFlight; } catch (_) {}
      if (!mounted || mySeq !== ttsPlaySeq) return { ok: false, aborted: true };
      if (isLiveBusyOrActive()) {
        return { ok: false, stopQueue: true, busyMode: 'live', error: 'Live 实时通话进行中，已暂停网页朗读' };
      }
      if (!getSysInfo() && host && typeof host.refreshSystemInfo === 'function') {
        await Promise.race([
          host.refreshSystemInfo(false).catch(() => null),
          new Promise((res) => setTimeout(res, 450)),
        ]);
        if (!mounted || mySeq !== ttsPlaySeq) return { ok: false, aborted: true };
      }
      const sysInfo = getSysInfo();
      const wantFlush = Boolean(opts && opts.flush);
      if (sysInfo && sysInfo.ttsApi) {
        for (let attempt = 0; attempt < 2; attempt++) {
          if (!mounted || mySeq !== ttsPlaySeq) return { ok: false, aborted: true };
          try {
            const payload = wantFlush ? { text: spoken, flush: true } : { text: spoken };
            const resp = await fetchWithTimeout('/api/tts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
              cache: 'no-store',
            }, TTS_FETCH_TIMEOUT_MS);
            const data = await resp.json().catch(() => null);
            if (!mounted || mySeq !== ttsPlaySeq) return { ok: false, aborted: true };
            if (resp.ok && data && data.ok) {
              activeTtsEngine = 'server';
              return { ok: true };
            }
            if (data && (data.busyMode || data.blockedBy || data.mutedNoHeadset || data.aborted)) {
              return {
                ok: false,
                stopQueue: true,
                busyMode: data.busyMode || data.blockedBy || '',
                aborted: Boolean(data.aborted),
                error: data.error || '语音通道忙碌，已暂停朗读',
              };
            }
          } catch (_) {}
          if (attempt === 0 && mounted && mySeq === ttsPlaySeq) {
            await new Promise((r) => setTimeout(r, 350));
          }
        }
      }
      if (isLocalhostHost()) {
        if (!mounted || mySeq !== ttsPlaySeq) return { ok: false, aborted: true };
        const q = wantFlush ? '?flush=1' : '';
        try {
          const resp = await fetchWithTimeout(`${TTS_LOCAL_VOICE_ORIGIN}/tts${q}`, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: spoken,
            cache: 'no-store',
          }, TTS_FETCH_TIMEOUT_MS);
          const data = await resp.json().catch(() => null);
          if (!mounted || mySeq !== ttsPlaySeq) return { ok: false, aborted: true };
          if (resp.ok && data && data.ok) {
            activeTtsEngine = 'direct8769';
            return { ok: true };
          }
          if (data && (data.blockedBy || data.busyMode || data.mutedNoHeadset)) {
            const bMode = data.blockedBy || data.busyMode || '';
            return {
              ok: false,
              stopQueue: true,
              busyMode: bMode,
              error: bMode === 'live' ? 'Live 实时通话进行中，已暂停网页朗读' : '录音进行中，已暂停网页朗读',
            };
          }
        } catch (_) {
          try {
            await fetchWithTimeout(`${TTS_LOCAL_VOICE_ORIGIN}/tts${q}`, {
              method: 'POST',
              mode: 'no-cors',
              headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
              body: spoken,
            }, TTS_FETCH_TIMEOUT_MS);
            if (!mounted || mySeq !== ttsPlaySeq) return { ok: false, aborted: true };
            activeTtsEngine = 'direct8769';
            return { ok: true };
          } catch (_) {}
        }
      }
      const webOk = await tryBrowserSpeechSynthesis(spoken, mySeq);
      return { ok: Boolean(webOk), engine: webOk ? 'web' : '' };
    }

    function joinCoalescedTtsText(a, b) {
      const left = String(a || '').trim();
      const right = String(b || '').trim();
      if (!left) return right;
      if (!right) return left;
      if (/[。！？!?;；]$/.test(left)) return `${left}${right}`;
      return `${left}。${right}`;
    }

    async function drainTtsStreamClientQueue(mySeq) {
      if (ttsDrainActive) {
        ttsDrainNeeded = true;
        return;
      }
      ttsDrainActive = true;
      ttsDrainNeeded = false;
      try {
        while (mounted && ttsStreamClientQueue.length > 0 && mySeq === ttsPlaySeq) {
          const item = ttsStreamClientQueue.shift();
          if (!item || !item.spoken) continue;
          while (
            ttsStreamClientQueue.length > 0 &&
            !ttsStreamClientQueue[0].flush &&
            ttsStreamClientQueue[0].btnEl === item.btnEl &&
            ttsStreamClientQueue[0].manual === item.manual &&
            (item.spoken.length + 1 + ttsStreamClientQueue[0].spoken.length) <= TTS_MAX_REQUEST_CHARS
          ) {
            const next = ttsStreamClientQueue.shift();
            item.spoken = joinCoalescedTtsText(item.spoken, next.spoken);
          }
          if (isLiveBusyOrActive()) {
            ttsStreamClientQueue.length = 0;
            clearActiveTtsUi();
            if (item.manual) toast('Live 实时通话进行中，请先挂断再朗读回复');
            break;
          }
          if (!item.manual && !canAutoStreamTtsNow()) {
            ttsStreamClientQueue.length = 0;
            break;
          }
          if (host && typeof host.stopActiveVoicePlayback === 'function') {
            try { host.stopActiveVoicePlayback(); } catch (_) {}
          }
          if (item.btnEl && activeTtsBtn !== item.btnEl) {
            if (activeTtsBtn) resetTtsBtnVisual(activeTtsBtn);
            activeTtsBtn = item.btnEl;
          }
          if (activeTtsBtn) {
            activeTtsBtn.classList.add('playing');
            activeTtsBtn.setAttribute('aria-pressed', 'true');
            activeTtsBtn.innerHTML = `${ICON_TTS_EQ}<span>停止</span>`;
            activeTtsBtn.title = item.manual ? '停止朗读' : '停止实时播报';
          }
          setTtsNowPillVisible(true);

          let res = await postSingleTtsSegment(item.spoken, mySeq, { flush: item.flush, manual: item.manual });
          if (!mounted || mySeq !== ttsPlaySeq) break;
          if (!res.ok && !res.stopQueue && !res.aborted && activeTtsEngine) {
            await new Promise((r) => setTimeout(r, 600));
            if (!mounted || mySeq !== ttsPlaySeq) break;
            res = await postSingleTtsSegment(item.spoken, mySeq, { flush: false, manual: item.manual });
            if (!mounted || mySeq !== ttsPlaySeq) break;
          }
          if (res.stopQueue) {
            ttsStreamClientQueue.length = 0;
            clearActiveTtsUi();
            if (item.manual && res.error) toast(res.error);
            break;
          }
          if (!res.ok) {
            if (!activeTtsEngine) {
              ttsStreamClientQueue.length = 0;
              clearActiveTtsUi();
              if (item.manual) toast('本地语音引擎未就绪，请先点侧边栏重启服务端或启动 rsh-voice');
            }
            break;
          }
          if (res.engine === 'web') {
            if (mySeq === ttsPlaySeq && !ttsStreamClientQueue.length) {
              clearActiveTtsUi();
            }
            continue;
          }
          ttsHoldPollCount = 0;
          const dur = estimateTtsDurationMs(item.spoken);
          ttsStreamHoldUntil = Math.max(Date.now(), ttsStreamHoldUntil) + dur;
          scheduleTtsUiClearCheck(mySeq);
          if (ttsStreamClientQueue.length > 0 && mySeq === ttsPlaySeq) {
            await new Promise((r) => setTimeout(r, 120));
          }
        }
      } finally {
        ttsDrainActive = false;
        if (mounted && ttsStreamClientQueue.length > 0 && (ttsDrainNeeded || mySeq !== ttsPlaySeq)) {
          ttsDrainNeeded = false;
          const nextSeq = ttsPlaySeq;
          setTimeout(() => drainTtsStreamClientQueue(nextSeq), 0);
        }
      }
    }

    function enqueueTtsChunks(btnEl, spokenText, opts = {}) {
      if (!mounted) return false;
      const clean = String(spokenText || '').trim();
      if (!clean) return false;
      const chunks = splitTtsChunks(clean, TTS_MAX_REQUEST_CHARS);
      if (!chunks.length) return false;
      if (!activeTtsEngine && !ttsStreamClientQueue.length && !ttsDrainActive) {
        ttsPlaySeq++;
        ttsStreamHoldUntil = 0;
        ttsHoldPollCount = 0;
      }
      const mySeq = ttsPlaySeq;
      const flushFirst = Boolean(opts && opts.flushFirst);
      const manual = Boolean(opts && opts.manual);
      for (let i = 0; i < chunks.length; i++) {
        ttsStreamClientQueue.push({
          btnEl: btnEl || null,
          spoken: chunks[i],
          flush: Boolean(flushFirst && i === 0),
          manual,
        });
      }
      ttsDrainNeeded = true;
      drainTtsStreamClientQueue(mySeq);
      return true;
    }

    function findOpenFenceState(text) {
      const s = String(text || '');
      let inFence = false;
      let fenceChar = '';
      let fenceLen = 0;
      let openPos = -1;
      let pos = 0;
      while (pos <= s.length) {
        const nl = s.indexOf('\n', pos);
        const lineEnd = nl === -1 ? s.length : nl;
        const line = s.slice(pos, lineEnd);
        if (!inFence) {
          const mOpen = line.match(/^[ \t]{0,3}(`{3,}|~{3,})/);
          if (mOpen) {
            const seq = mOpen[1];
            const ch = seq[0];
            const rest = line.slice(mOpen[0].length);
            if (ch !== '`' || !rest.includes('`')) {
              inFence = true;
              fenceChar = ch;
              fenceLen = seq.length;
              openPos = pos;
            }
          }
        } else {
          const mClose = line.match(/^[ \t]{0,3}(`{3,}|~{3,})[ \t]*$/);
          if (mClose && mClose[1][0] === fenceChar && mClose[1].length >= fenceLen) {
            inFence = false;
            fenceChar = '';
            fenceLen = 0;
            openPos = -1;
          }
        }
        if (nl === -1) break;
        pos = nl + 1;
      }
      return { inFence, openPos };
    }

    function findLastSentenceBoundaryOutsideFences(text) {
      const s = String(text || '');
      let inFence = false;
      let fenceChar = '';
      let fenceLen = 0;
      let lastEnd = -1;
      let pos = 0;
      while (pos <= s.length) {
        const nl = s.indexOf('\n', pos);
        const lineEnd = nl === -1 ? s.length : nl;
        const line = s.slice(pos, lineEnd);
        const hasNl = nl !== -1;
        if (!inFence) {
          const mOpen = line.match(/^[ \t]{0,3}(`{3,}|~{3,})/);
          if (mOpen) {
            const seq = mOpen[1];
            const ch = seq[0];
            const rest = line.slice(mOpen[0].length);
            if (ch !== '`' || !rest.includes('`')) {
              inFence = true;
              fenceChar = ch;
              fenceLen = seq.length;
              if (!hasNl) break;
              pos = nl + 1;
              continue;
            }
          }
          const re = /[。！？!?]/g;
          let m;
          while ((m = re.exec(line)) !== null) {
            lastEnd = pos + m.index + m[0].length;
          }
          if (hasNl) {
            lastEnd = nl + 1;
          }
        } else {
          const mClose = line.match(/^[ \t]{0,3}(`{3,}|~{3,})[ \t]*$/);
          if (mClose && mClose[1][0] === fenceChar && mClose[1].length >= fenceLen) {
            inFence = false;
            fenceChar = '';
            fenceLen = 0;
            if (hasNl) lastEnd = nl + 1;
          }
        }
        if (!hasNl) break;
        pos = nl + 1;
      }
      return lastEnd;
    }

    function extractSpeakableStreamSlice(rawText, fromIdx, opts = {}) {
      const forceFlush = typeof opts === 'boolean' ? opts : Boolean(opts && opts.forceFlush);
      const isTurnDone = typeof opts === 'object' && opts ? Boolean(opts.isTurnDone) : false;
      const full = String(rawText || '');
      if (fromIdx >= full.length) return null;

      let safeLimit = full.length;
      if (!isTurnDone) {
        const fState = findOpenFenceState(full);
        if (fState.inFence) {
          if (fState.openPos <= fromIdx) return null;
          safeLimit = fState.openPos;
        }
      }

      let tail = full.slice(fromIdx, safeLimit);
      if (!tail || !tail.trim()) {
        return forceFlush && safeLimit === full.length ? { nextIdx: full.length, spoken: '' } : null;
      }

      let tailLimit = tail.length;
      const openNextIdx = tail.search(/:::agy-next/i);
      if (openNextIdx >= 0) {
        const closedNext = /:::agy-next[\s\S]*?:::/i.test(tail.slice(openNextIdx));
        if (!closedNext) {
          if (isTurnDone) {
            tail = tail.slice(0, openNextIdx);
            return { nextIdx: full.length, spoken: cleanTextForTts(tail) };
          }
          tailLimit = openNextIdx;
        }
      } else if (!isTurnDone) {
        const mColon = tail.match(/:{1,3}\s*$/);
        if (mColon) {
          tailLimit = Math.min(tailLimit, tail.length - mColon[0].length);
        }
      }

      if (tailLimit <= 0) return null;
      const safeTail = tail.slice(0, tailLimit);

      if (!forceFlush) {
        const lastEnd = findLastSentenceBoundaryOutsideFences(safeTail);
        if (lastEnd <= 0) return null;
        const cand = safeTail.slice(0, lastEnd);
        return { nextIdx: fromIdx + lastEnd, spoken: cleanTextForTts(cand) };
      }
      const nextIdx = isTurnDone ? full.length : (fromIdx + tailLimit);
      return { nextIdx, spoken: cleanTextForTts(safeTail) };
    }

    function flushStreamingTtsForRefs(refs, forceFlush = false, minCleanLen = 1, opts = {}) {
      if (!mounted || !refs || refs._ttsAbortedByUser || !canAutoStreamTtsNow()) return false;
      if (refs._ttsStreamTimer) {
        clearTimeout(refs._ttsStreamTimer);
        refs._ttsStreamTimer = 0;
      }
      const fromIdx = refs._ttsSpokenRawLen || 0;
      const isTurnDone = Boolean(opts && opts.isTurnDone);
      const res = extractSpeakableStreamSlice(refs.rawText || '', fromIdx, { forceFlush, isTurnDone });
      if (!res) return false;
      if (!forceFlush && res.spoken.length < minCleanLen) return false;
      refs._ttsSpokenRawLen = res.nextIdx;
      if (res.spoken && res.spoken.length >= (isTurnDone ? 1 : 2)) {
        refs._ttsSentChunkCount = (refs._ttsSentChunkCount || 0) + 1;
        enqueueTtsChunks(refs.ttsBtn, res.spoken, { flushFirst: false, manual: false });
        return true;
      }
      return false;
    }

    function onTextDelta(refs) {
      if (!mounted || !refs || refs._ttsAbortedByUser || !canAutoStreamTtsNow()) return;
      const isFirstChunk = !(refs._ttsSentChunkCount > 0);
      const immMin = isFirstChunk ? TTS_FIRST_STREAM_MIN_CHARS : TTS_NEXT_STREAM_MIN_CHARS;
      const pauseMs = isFirstChunk ? TTS_FIRST_STREAM_PAUSE_MS : TTS_NEXT_STREAM_PAUSE_MS;
      const pauseMin = isFirstChunk ? 24 : 60;
      if (flushStreamingTtsForRefs(refs, false, immMin)) return;
      if (refs._ttsStreamTimer) clearTimeout(refs._ttsStreamTimer);
      refs._ttsStreamTimer = setTimeout(() => {
        refs._ttsStreamTimer = 0;
        flushStreamingTtsForRefs(refs, false, pauseMin);
      }, pauseMs);
    }

    function onThoughtOrTool(refs) {
      if (!mounted || !refs || refs._ttsAbortedByUser || !canAutoStreamTtsNow()) return;
      if ((refs.rawText || '').length > (refs._ttsSpokenRawLen || 0)) {
        flushStreamingTtsForRefs(refs, true, 2);
      }
    }

    function onTurnDone(finishedRefs, doneSid) {
      if (finishedRefs && finishedRefs._ttsStreamTimer) {
        clearTimeout(finishedRefs._ttsStreamTimer);
        finishedRefs._ttsStreamTimer = 0;
      }
      if (lastStreamTtsCursor && (!doneSid || lastStreamTtsCursor.sessionId === doneSid)) {
        lastStreamTtsCursor = null;
      }
      if (!mounted || !finishedRefs || finishedRefs._ttsAbortedByUser) return;
      const curSid = getCurrentSid();
      if (doneSid && curSid && doneSid !== curSid) return;
      if (!canAutoStreamTtsNow()) return;
      if (finishedRefs.rawText) {
        flushStreamingTtsForRefs(finishedRefs, true, 1, { isTurnDone: true });
      } else if (finishedRefs.prose && finishedRefs.prose.textContent) {
        const fallbackClean = cleanTextForTts(finishedRefs.prose.textContent);
        if (fallbackClean) enqueueTtsChunks(finishedRefs.ttsBtn, fallbackClean, { flushFirst: false, manual: false });
      }
    }

    function cleanupTurnTimers(refs) {
      if (refs && refs._ttsStreamTimer) {
        clearTimeout(refs._ttsStreamTimer);
        refs._ttsStreamTimer = 0;
      }
    }

    function beforeSyncRebuild(curActiveRefs, prevSessionId) {
      if (curActiveRefs && prevSessionId) {
        lastStreamTtsCursor = {
          sessionId: prevSessionId,
          turnIdx: Number(curActiveRefs.wrap && curActiveRefs.wrap.dataset ? curActiveRefs.wrap.dataset.turnIdx : -1),
          spokenRawLen: curActiveRefs._ttsSpokenRawLen || 0,
          abortedByUser: Boolean(curActiveRefs._ttsAbortedByUser),
          sentChunkCount: curActiveRefs._ttsSentChunkCount || 0,
          wasActiveTtsBtn: Boolean(activeTtsBtn && curActiveRefs.ttsBtn && activeTtsBtn === curActiveRefs.ttsBtn),
        };
      }
      if (activeTtsBtn) {
        activeTtsBtn = null;
      }
    }

    function afterSyncStreamingRebuild(refs, idx, isCrossSessionSwitch) {
      if (!refs) return;
      const curSid = getCurrentSid();
      if (
        !isCrossSessionSwitch &&
        lastStreamTtsCursor &&
        lastStreamTtsCursor.sessionId === curSid &&
        (lastStreamTtsCursor.turnIdx === idx || lastStreamTtsCursor.turnIdx < 0)
      ) {
        const curRawLen = String(refs.rawText || '').length;
        refs._ttsSpokenRawLen = Math.min(curRawLen, Math.max(0, lastStreamTtsCursor.spokenRawLen || 0));
        refs._ttsAbortedByUser = Boolean(lastStreamTtsCursor.abortedByUser);
        refs._ttsSentChunkCount = Math.max(0, lastStreamTtsCursor.sentChunkCount || 0);
        if (lastStreamTtsCursor.wasActiveTtsBtn && activeTtsEngine && refs.ttsBtn) {
          activeTtsBtn = refs.ttsBtn;
          activeTtsBtn.classList.add('playing');
          activeTtsBtn.setAttribute('aria-pressed', 'true');
          activeTtsBtn.innerHTML = `${ICON_TTS_EQ}<span>停止</span>`;
          activeTtsBtn.title = '停止实时播报';
        }
      }
    }

    async function playTtsForTurn(btnEl, getTextFn, opts = {}) {
      if (!mounted) return;
      if (btnEl && activeTtsBtn === btnEl) {
        stop(false, { forceRemoteStop: true, abortCurrentTurn: true });
        return;
      }
      if (isLiveBusyOrActive()) {
        if (!opts.auto) toast('Live 实时通话进行中，请先挂断再朗读回复');
        return;
      }
      if (isVoiceHoldBusy()) {
        if (!opts.auto) toast('正在录制语音条，请松开后再朗读');
        return;
      }
      const raw = typeof getTextFn === 'function' ? getTextFn() : String(getTextFn || '');
      const spoken = cleanTextForTts(raw);
      if (!spoken) {
        if (!opts.auto) toast('这条回复没有可朗读的文字');
        return;
      }
      if (host && typeof host.stopActiveVoicePlayback === 'function') {
        try { host.stopActiveVoicePlayback(); } catch (_) {}
      }
      const stopP = stop(true, { forceRemoteStop: true, abortCurrentTurn: true });
      const mySeq = ++ttsPlaySeq;
      activeTtsBtn = btnEl || null;
      if (btnEl) {
        btnEl.classList.add('playing');
        btnEl.setAttribute('aria-pressed', 'true');
        btnEl.innerHTML = `${ICON_TTS_EQ}<span>停止</span>`;
        btnEl.title = '停止朗读';
      }
      setTtsNowPillVisible(true);
      try { await Promise.race([stopP, new Promise((r) => setTimeout(r, 400))]); } catch (_) {}
      if (!mounted || mySeq !== ttsPlaySeq) return;
      enqueueTtsChunks(btnEl, spoken, { flushFirst: true, manual: !opts.auto });
    }

    function attachTurnButton(bar, getTextFn) {
      if (!mounted || !bar) return null;
      const existing = bar.querySelector('.turn-tts-btn');
      if (existing) {
        bar._ttsBtn = existing;
        return existing;
      }
      const ttsBtn = document.createElement('button');
      ttsBtn.type = 'button';
      ttsBtn.className = 'turn-action-btn turn-tts-btn no-focus-agent-input';
      ttsBtn.setAttribute('aria-label', '朗读这条回复');
      ttsBtn.setAttribute('aria-pressed', 'false');
      ttsBtn.title = '朗读这条回复';
      ttsBtn.innerHTML = `${ICON_SPEAKER}<span>朗读</span>`;
      const fn = typeof getTextFn === 'function'
        ? getTextFn
        : (typeof bar._getTtsText === 'function' ? bar._getTtsText : () => '');
      ttsBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        playTtsForTurn(ttsBtn, fn);
      };
      bar.appendChild(ttsBtn);
      bar._ttsBtn = ttsBtn;
      const wrap = bar.closest('.msg-ai');
      if (wrap && wrap._agyRefs) {
        wrap._agyRefs.ttsBtn = ttsBtn;
      }
      return ttsBtn;
    }

    function mount() {
      if (mounted) return;
      mounted = true;

      // 1. Inject #tts-mode-btn into topbar-right right after #live-call-btn
      const topRight = document.querySelector('.topbar-right');
      if (topRight && !document.getElementById('tts-mode-btn')) {
        const btn = document.createElement('button');
        btn.className = 'ghost-btn no-focus-agent-input';
        btn.id = 'tts-mode-btn';
        btn.type = 'button';
        btn.setAttribute('aria-label', '语音播放模式（自动朗读新回复）');
        btn.setAttribute('aria-pressed', 'false');
        btn.title = '实时语音播报模式：开启后干活汇报与回复边出边读';
        btn.innerHTML = ICON_TOPBAR_SPEAKER;
        btn.onclick = () => setAutoTtsMode(!isAutoTtsModeEnabled());
        const liveBtn = document.getElementById('live-call-btn');
        if (liveBtn && liveBtn.parentNode === topRight) {
          topRight.insertBefore(btn, liveBtn.nextSibling);
        } else {
          topRight.insertBefore(btn, topRight.firstChild);
        }
        modeBtnEl = btn;
      } else {
        modeBtnEl = document.getElementById('tts-mode-btn');
        if (modeBtnEl) modeBtnEl.onclick = () => setAutoTtsMode(!isAutoTtsModeEnabled());
      }
      syncTtsModeBtn();

      // 2. Inject #tts-now-pill into #composer-dock right after #live-now-pill
      const dock = document.getElementById('composer-dock');
      if (dock && !document.getElementById('tts-now-pill')) {
        const pill = document.createElement('button');
        pill.id = 'tts-now-pill';
        pill.className = 'no-focus-agent-input';
        pill.type = 'button';
        pill.setAttribute('aria-label', '停止语音朗读');
        pill.title = '点击停止当前语音朗读';
        pill.innerHTML = `${ICON_TTS_EQ}<span id="tts-now-label">朗读中 · 停止</span>`;
        pill.onclick = () => stop(false, { forceRemoteStop: true, abortCurrentTurn: true });
        const livePill = document.getElementById('live-now-pill');
        if (livePill && livePill.parentNode === dock) {
          dock.insertBefore(pill, livePill.nextSibling);
        } else {
          dock.appendChild(pill);
        }
        nowPillEl = pill;
      } else {
        nowPillEl = document.getElementById('tts-now-pill');
        if (nowPillEl) nowPillEl.onclick = () => stop(false, { forceRemoteStop: true, abortCurrentTurn: true });
      }

      // 3. Attach per-reply .turn-tts-btn to all existing rendered AI messages
      const bars = host && typeof host.getAllAiActionBars === 'function'
        ? host.getAllAiActionBars()
        : Array.from(document.querySelectorAll('#chat .msg-ai .turn-actions.ai'));
      for (const bar of bars) {
        attachTurnButton(bar, bar._getTtsText);
      }

      // 4. Sync auto-TTS toggle across browser tabs
      storageHandler = (ev) => {
        if (ev && ev.key === TTS_AUTO_MODE_KEY) {
          syncTtsModeBtn();
          if (ev.newValue !== '1') {
            stop(true, { forceRemoteStop: true, abortCurrentTurn: true });
          }
        }
      };
      window.addEventListener('storage', storageHandler);
    }

    function unmount() {
      if (!mounted) return;
      stop(true, { forceRemoteStop: true, abortCurrentTurn: true });
      mounted = false;
      if (storageHandler) {
        window.removeEventListener('storage', storageHandler);
        storageHandler = null;
      }
      if (modeBtnEl && modeBtnEl.parentNode) {
        modeBtnEl.remove();
      }
      modeBtnEl = null;
      if (nowPillEl && nowPillEl.parentNode) {
        nowPillEl.remove();
      }
      nowPillEl = null;
      document.querySelectorAll('.turn-tts-btn').forEach((el) => {
        const bar = el.parentNode;
        if (bar && bar._ttsBtn === el) bar._ttsBtn = null;
        const wrap = el.closest('.msg-ai');
        if (wrap && wrap._agyRefs && wrap._agyRefs.ttsBtn === el) wrap._agyRefs.ttsBtn = null;
        el.remove();
      });
      lastStreamTtsCursor = null;
    }

    return {
      mount,
      unmount,
      stop,
      attachTurnButton,
      onTextDelta,
      onThoughtOrTool,
      onTurnDone,
      cleanupTurnTimers,
      beforeSyncRebuild,
      afterSyncStreamingRebuild,
      // Expose pure helpers for headless testing / audit verification
      _helpers: {
        cleanTextForTts,
        splitTtsChunks,
        extractSpeakableStreamSlice,
        joinCoalescedTtsText,
        estimateTtsDurationMs,
      },
    };
  }

  window.AgyTtsReaderPlugin = { create: createTtsReaderPlugin };
})();
