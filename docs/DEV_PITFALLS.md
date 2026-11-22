# AGY Studio 版本演进与防重复踩坑账本（`?v=1` → `?v=43`）

> 每次修改后端路由、ACP 会话状态机或 `static/*` 前端前，建议先通读本账本，避免回退已闭环修复的移动端与多会话边界问题。

---

## 一、七条核心防坑准则

### 1. 会话激活优先走 `session/resume` + `loaded_sids` 驻留秒切，避免乱调 `session/load`
- **现象与根因**：在已有长历史会话上直接调用 ACP `session/load`，会触发 `agy acp` 向标准输出倾泻数千条 `user_message_chunk` / `agent_message_chunk` 历史重放块，不仅造成长耗时阻塞，还容易在会话末尾拼出数万字的重复回放假气泡。
- **工程准则**：
  - 统一通过 `server.py` 的 `_activate_acp_session(sid)` 激活会话：若 `sid in self.loaded_sids` 已驻留内存，直接 `0` RPC 秒切并恢复 `self.session_configs[sid]`。
  - 进程冷启动首次激活历史会话时，优先调用 `session/resume`（零历史 chunk 重放）。
  - 仅在 `session/resume` 抛异常回退 `session/load` 时，才将 `sid` 放入 `_loading_sids` 并开启 `_replay_suppress_by_sid[sid]` 滑动静默窗口，配合 `user_message_chunk` 识别、`_sanitize_replay_garbage()` 与前端 `renderSyncState` 去重逻辑做兜底清洗。

### 2. 单进程多会话并发状态必须按 `sid` 隔离，禁用全局单布尔值
- **现象与根因**：若后端只用单个全局布尔值记录 `busy` / `prompt_in_flight` / `reactive_turn`，用户在会话 B 提问后切回长会话 A 时会出现状态互锁，甚至将后台会话的流式增量渲染进当前前台会话 DOM。
- **工程准则**：
  - **后端（`server.py`）**：运行态与配置一律按 `sid` 分桶维护（`in_flight_sids`、`reactive_sids`、`_reactive_tasks[sid]`、`_last_reactive_ts_by_sid[sid]`、`_loading_sids`、`_replay_suppress_by_sid[sid]`、`session_configs[sid]`），用 `is_sid_busy(sid)` 计算忙闲并在 `sync_state` 下发 `busySessionIds` 列表。
  - **前端（`static/app.js`）**：WebSocket 收到 `turn_start`、`reactive_turn_start`、`thought_delta`、`tool_update`、`text_delta`、`turn_done`、`session_title` 时，若 `msg.sessionId !== currentSessionId`，一律拦截不写 `#chat` DOM，仅更新 `busySessionIdsSet` 并在侧边栏展示后台 `⏳ 运行中…` 状态。

### 3. `styles.css` 启用了 `content-visibility: auto`，CDP 断言一律读 `.textContent` 禁 `.innerText`
- **现象与根因**：`static/styles.css` 对非末尾历史气泡（`#chat > .msg-user` / `.msg-ai`）开启了 `content-visibility: auto; contain-intrinsic-size: auto 96px;` 离屏渲染虚拟化；Chromium 对跳过布局的离屏节点读取 `.innerText` 会返回空串或截断文本，易造成自动化测试误判（搜索定位跳转时通过 `.cv-unlocked` 解锁防折叠）。
- **工程准则**：所有 CDP `Runtime.evaluate` 断言气泡字数或内容时，**一律读取 `.textContent`，不使用 `.innerText`**。

### 4. 移动端发送键 `touchstart` `{ passive: false }` `0ms` 抢先触发，防缩键盘吞点击
- **现象与根因**：手机软键盘弹起时，若只监听普通 `click`，手指按下瞬间 `#prompt-input` 先失焦收起软键盘，`visualViewport` 高度突变导致发送键移位，`click` 落空被吞；而中文输入法拼音未上屏（`isComposing`）时直接拦截又会漏词。
- **工程准则**：保留 `#send-btn` 在 `touchstart`（`{ passive: false }`）与 `pointerdown` 上的 `handleSendPressStart` + `fireSendDeduped`（`320ms` 去重锁）：非 `isComposing` 且有内容时先 `e.preventDefault()` 锁住视口并在 `0ms` 立即发包，确认发出后再 `blur()` 收起软键盘；若处于 `isComposing` 态则先触发落词，延迟 `35ms` 自动补发。

### 5. Android 容器唤醒链接必带 `VIEW + BROWSABLE + scheme=http + S.browser_fallback_url` 防跳应用商店
- **现象与根因**：移动端 Chromium 内核浏览器点击缺少 `BROWSABLE` category、`scheme=http` 或 `S.browser_fallback_url` 的裸 `intent://` 包名链接时，若后台容器休眠或 Intent 匹配未命中，会直接跳转到 Google Play 商店页。
- **工程准则**：`static/index.html` 的 `#wake-operit-btn` 与 `static/app.js` 的 `OPERIT_WAKE_INTENT_URI` 必须完整保留：
  `intent://127.0.0.1:8765/#Intent;scheme=http;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.ai.assistance.operit;S.browser_fallback_url=http%3A%2F%2F127.0.0.1%3A8765%2F;end`

### 6. 默认 `Gemini 4 Neon` 自动配齐 `Ultra (xhigh)` 思考档位
- **现象与根因**：新建会话或手动切回 `gemini-4-neon` 时，ACP 返回的默认 `thought_level` 可能回落至常规档，影响复杂任务推理深度。
- **工程准则**：后端 `new_session()` 调用 `_ensure_neon_ultra_default(sid)` 默认切至 `gemini-4-neon` + `thought_level: "xhigh"`，`set_config("model", "gemini-4-neon")` 自动联动补设 `xhigh`；前端模型切换面板同步保留 `pendingNeonUltraBoost` 兜底。

### 7. 前端修改验收闭环：`node --check` + 独立 CDP 沙箱实测 + 清理临时调试参数
- **现象与根因**：直接操作日常使用的主浏览器端口会干扰正在进行的对话标签页；而独立调试浏览器（如 Chrome Dev `:9223`）测完若未清理 `/data/local/tmp/chrome-command-line`，会残留调试提示条与浮窗。
- **工程准则**：
  - 每次修改 `static/styles.css` 或 `static/app.js` 后，同步递增 `static/index.html` 的 `?v=<N>` 缓存版本号。
  - 先通过语法检查：`python3 -m py_compile server.py` 与 `node --check static/app.js` 确保 `0` 报错。
  - 在独立 CDP 沙箱浏览器执行无缓存刷新（`Page.reload({ ignoreCache: true })`），验证 `0` `console.error`、`0` `Runtime.exceptionThrown` 且关键交互区 `elementFromPoint` 命中正常。
  - 实测结束后关闭沙箱进程并清理 `/data/local/tmp/chrome-command-line` 临时 flag（保留浏览器自身登录态数据）。

---

## 二、`?v=1` → `?v=43` 关键演进脉络

- **`?v=1` – `?v=14`**：零第三方依赖 Python 标准库 `server.py` + 原生 WebSocket `/ws` 桥接 `agy acp` stdio；内置离线 KaTeX / highlight.js、长按框选引用追问与 `localStorage` 草稿持久化。
- **`?v=15` – `?v=22`**：移动端软键盘 `visualViewport` 自适应、发送键 `touchstart` `{ passive: false }` `0ms` 防吞点击与中文输入法 `isComposing` 落词保护。
- **`?v=23` – `?v=30`**：历史气泡 `content-visibility: auto` 离屏虚拟化、SQLite FTS5 Trigram 毫秒级全文检索（`search_index.py`）与 `.cv-unlocked` 跳转防折叠、双语思考链实时翻译边车（`translate_sidecar.py`）。
- **`?v=31` – `?v=37`**：官方双池周限额与 5 小时额度圆环面板、侧边栏一键更新与热重启、原生 `/swarm` 蜂群实时透视抽屉（`swarm_telemetry.py`）、防跳商店一键唤醒横幅。
- **`?v=38` → `?v=41`–`?v=42`**：做减法收敛边界，移除 `?v=38` 实验性第三方社区插件目录抽屉，保持 100% 原生薄壳座舱定位；上线会话置顶/重命名、Swarm `plan.json` 总览与防重放清洗盾。
- **`?v=43`**：后端切换至 `session/resume` + `loaded_sids` 驻留秒切，按 `sid` 隔离 `in_flight_sids` / `reactive_sids` 并广播 `busySessionIds`；前端隔离后台会话流式事件并渲染 `⏳ 运行中…`；新建或切换 `Gemini 4 Neon` 默认自动配齐 `Ultra (xhigh)`。
