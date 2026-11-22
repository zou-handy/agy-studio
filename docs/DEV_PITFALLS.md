# AGY Studio 版本演进与防重复踩坑账本（`?v=1` → `?v=48`）

> **每次动手修改 `./*`（后端路由、ACP 会话状态机、`static/*` 前端）前，必须先通读本账本。**
> 本文件浓缩自 `?v=1` 至 `?v=48` 真机迭代中真实翻车并已闭环修复的底层坑点，防止后续改动回退或重复踩坑。

---

## 一、九条硬核防坑铁律（必守）

### 1. 会话激活走 `session/resume` + `loaded_sids` 驻留秒切，严禁乱调 `session/load`
- **踩坑现象与根因**：在已有长历史会话上直接调用 ACP `session/load`，会触发 `agy acp` 向 stdout 倾泻数千条 `user_message_chunk` / `agent_message_chunk` 历史重放流，不仅造成数十至上百秒卡顿，还会在末尾拼出 `40k~58k` 字的孤儿回放假气泡、吞掉真实末尾轮次。
- **防坑铁律**：
  - 统一通过 `server.py` 的 `_activate_acp_session(sid)` 激活会话：若 `sid in self.loaded_sids` 已驻留进程内存，直接 `0` RPC 秒切并恢复 `self.session_configs[sid]`。
  - 进程冷启动首次激活历史会话时，优先调用 `session/resume`（零历史 chunk 重放）。
  - 仅在 `session/resume` 抛异常回退 `session/load` 时，才将 `sid` 放入 `_loading_sids` 并设置 `_replay_suppress_by_sid[sid]` 滑动静默窗口，配合 `user_message_chunk` 特征识别、`_sanitize_replay_garbage()` 以及前端 `renderSyncState` 去重逻辑做兜底清洗。

### 2. 多会话并发状态必须按 `sid` 隔离，严禁退回全局单布尔值
- **踩坑现象与根因**：早期后端使用全局单布尔值 `self.busy` / `self.prompt_in_flight` / `self.reactive_turn`，前端也未按 `sessionId` 过滤流式广播；导致用户在会话 B 提问后切回长会话 A 时状态锁死、互相阻塞，甚至把后台会话的 `text_delta` / `thought_delta` 串流渲染进当前前台会话 DOM。
- **防坑铁律**：
  - **后端（`server.py`）**：一切运行态与配置必须按 `sid` 分桶隔离——`in_flight_sids`、`reactive_sids`、`_reactive_tasks[sid]`、`_last_reactive_ts_by_sid[sid]`、`_loading_sids`、`_replay_suppress_by_sid[sid]`、`session_configs[sid]`；每个 `WSConnection` 独立维护 `ws.session_id`，`switch_session` / `new_session` 只给发起请求的 `ws` 发送目标会话 `sync_state`，对其他窗口仅推 `sessions_meta`（绝不把别的标签页踢出当前会话或清空正在流式渲染的 `#chat` DOM）；`send_prompt` / `cancel_prompt` / `set_config` 优先使用 `msg.sessionId or ws.session_id`。
  - **前端（`static/app.js`）**：WebSocket 收到流式事件、`config_options`、`available_commands`、`permission_request`、`swarm_state`、`error` 时，若 `msg.sessionId !== currentSessionId`，一律拦截不写 `#chat` DOM（且绝不误关当前会话的 `#swarm-hud` 或乐观气泡）；`pendingOptimistic`、`pendingOutboundPrompt`、`queuedPromptsBySession` 均绑定 `sessionId`，切回正在流式生成的会话时通过 `turn.startedAt` / `turn.phase` 与 `seedExistingStream` 精确恢复思考秒数、工具状态及前半截 HTML 流式锚点。

### 3. `styles.css` 含 `content-visibility: auto`，CDP 断言一律读 `.textContent` 禁 `.innerText`
- **踩坑现象与根因**：`static/styles.css` 对非末尾已完成历史气泡（`#chat > .msg-user` / `.msg-ai`）启用了 `content-visibility: auto; contain-intrinsic-size: auto 96px;` 离屏虚拟化以压降长会话渲染耗时；Chromium 对处于离屏跳过布局状态的节点读取 `.innerText` 会返回空串或残缺文本，曾引发“历史消息丢失”的自动化误判（全文搜索定位跳转时需挂载 `.cv-unlocked` 防止跳后折叠）。
- **防坑铁律**：所有 CDP `Runtime.evaluate` 自测脚本统计气泡文本、长度或断言渲染内容时，**一律使用 `.textContent`，严禁使用 `.innerText`**。

### 4. 发送键 `touchstart` `{ passive: false }` 0ms 抢先发包，防软键盘收起位移吞点击
- **踩坑现象与根因**：手机软键盘弹起状态下，若依赖常规 `click` 发送，手指按下瞬间 `#prompt-input` 先失焦触发软键盘收起，`visualViewport` 剧烈下移导致按钮脱离落点，`click` 事件直接被吞；而中文输入法拼音未落词（`isComposing`）时强行拦截又会丢字。
- **防坑铁律**：保留 `#send-btn` 在 `touchstart`（`{ passive: false }`）与 `pointerdown` 上的 `handleSendPressStart` + `fireSendDeduped`（`320ms` 去重锁）机制：非 `isComposing` 且有可发内容时，先 `e.preventDefault()` 锁住视口并在 `0ms` 立即送出，发送确认后再 `blur()` 收起键盘；若处于 `isComposing` 态则先触发输入法落词，延迟 `35ms` 自动补发。严禁简化回普通 `onclick`。

### 5. Operit 唤醒链接必带 `VIEW + BROWSABLE + scheme=http + S.browser_fallback_url` 防跳商店
- **踩坑现象与根因**：移动端 Chromium / Edge 点击缺少 `BROWSABLE` category、`scheme=http` 或 `S.browser_fallback_url` 的裸 `intent://` 包名链接时，一旦后台宿主休眠或 Intent 解析未命中，浏览器会直接跳转到 Google Play 商店页（`market://details?id=com.ai.assistance.operit`）。
- **防坑铁律**：`static/index.html` 的 `#wake-operit-btn` 与 `static/app.js` 的 `OPERIT_WAKE_INTENT_URI` 必须完整保持以下格式，一字不减：
  `intent://127.0.0.1:8765/#Intent;scheme=http;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.ai.assistance.operit;S.browser_fallback_url=http%3A%2F%2F127.0.0.1%3A8765%2F;end`

### 6. 默认 `Gemini 4 Neon` 自动配齐 `Ultra (xhigh)` 思考档位
- **踩坑现象与根因**：新建会话或手动切回 `gemini-4-neon` 时，`agy acp` 返回的默认 `thought_level` 可能停留在常规档，未吃满 `Ultra (xhigh)` 推理深度。
- **防坑铁律**：后端 `new_session()` 必须调用 `_ensure_neon_ultra_default(sid)` 自动设为 `gemini-4-neon` + `thought_level: "xhigh"`，`set_config("model", "gemini-4-neon")` 时同步检查并补设 `xhigh`；前端模型切换面板保留 `pendingNeonUltraBoost` 联动双保险。

### 7. 前端热改闭环：`node --check` + Chrome Dev `9223` 实测 + `--close` 清 flag（禁碰活跃进程与 `9222`）
- **踩坑现象与根因**：用户日常在 Edge `127.0.0.1:9222` 打开 `8765` 聊天，会话中杀重启 `server.py` / `agy acp` 会当场掐断当前对话，乱动 `9222` 会干扰用户前台标签页；而自测沙箱 Chrome Dev `9223` 用完若漏跑 `--close`，会残留右上角小窗与 `/data/local/tmp/chrome-command-line` 启动参数文件。
- **防坑铁律**：
  - 每次改 `static/styles.css` 或 `static/app.js` 后，同步递增 `static/index.html` 中的 `?v=<N>` 缓存版本号，防止手机浏览器命中旧缓存。
  - 先跑语法门禁：`python3 -m py_compile server.py` 与 `node --check static/app.js` 必须 `0` 报错。
  - 再用 `./scripts/connect_chrome_dev.sh "http://127.0.0.1:8765/"` 在 Chrome Dev `9223` 沙箱执行 `Page.reload({ ignoreCache: true })` 真机验收：确认 `0` `console.error`、`0` `Runtime.exceptionThrown`、关键按钮 `elementFromPoint` 命中正常。
  - 验收结束**必须执行** `./scripts/connect_chrome_dev.sh --close`（仅停进程并删 `/data/local/tmp/chrome-command-line`，保留 Chrome Dev 内外网登录态），严禁留小窗或命令行横幅残留。

### 8. 思考/工具时序合并（`interleaved` / `split`）与蜂群抽屉新旧后端双兼容铁律
- **踩坑现象与根因**：
  1. 工具调用夹在多轮推演之间时，若把多段 `thought_delta` 裸拼为无空行的单串或双写工具状态，会导致 `[时序合并]` 与 `[上下分开]` 段落切分不一致、破坏 `thoughtTransMemCache` 缓存命中，且内嵌 `240px` 小滚动条在移动端形成画中画双滚动卡手；此外若遗漏 `.thought-seg` 选择器，会导致 `interleaved` 模式下全文搜索定位与长按框选引用失效。
  2. 生产服务未重启期间，旧后端缺少 `/api/swarm/worker` 路由且可能返回截断的 `"你是 @xxx..."` 职责套话与简写模型名，前端若强依赖新字段会出现污染文案或请求报错。
- **防坑铁律**：
  - `timeline` 工具节点仅存 `{ kind: "tool", id }` 引用（以 `turn.tools` / `toolsMap` 为唯一状态源）；跨工具开启新一轮 `thought` 时自动补齐 `\n\n` 段界，使 `.thought-seg`（无内嵌高度滚动条）与 `.thought-panel` 100% 共享 `thoughtTransMemCache` 与 `dispatchThoughtTranslationBatch`；搜索高亮与选区引用必须覆盖 `.thought-seg, .thought-interleaved`。
  - `#swarm-drawer` 前端统一兜底美化模型胶囊（如 `Gemini 4 Carbon · High` / `Gemini 4 Neon · Ultra`）、剥离 `"你是 @xxx..."` 派工前缀并优先取 `plan.tasks[name]`；按需拉取 `/api/swarm/worker` 遇旧后端 `404` 时静默记忆并优雅回退展示看板发言，确保零 `console.error` 免重启可用。

### 9. 极简蜂群双语思维链看板（`#swarm-drawer`）防冲突与防闪屏三铁律
- **踩坑现象与根因**：
  1. `#swarm-drawer` 每 `2.5s` 轮询活跃工蜂轨迹时，若直接覆盖整卡 `innerHTML`，会导致用户正在上下滚动阅读思维链时每 `2.5s` 闪屏或跳回顶部。
  2. 若蜂群看板与主对话 `#chat` 共用同一个翻译防抖定时器，小蜜蜂后台轮询会 `clearTimeout` 掐断主对话正在流式生成的段落翻译。
  3. 异步请求返回前用户若切换了会话，未绑定 `reqSid` 的响应会跨会话污染当前看板 DOM。
- **防坑铁律**：
  - **会话隔离**：所有 `/api/swarm` 与 `/api/swarm/worker` 请求必须捕获发起时的 `reqSid = currentSessionId`，返回时若 `reqSid !== currentSessionId` 立即丢弃；跨会话切换时调用 `resetSwarmDrawerForSessionSwitch()` 清空旧卡片缓存。
  - **独立翻译边车**：共享只读/追加型 `thoughtTransMemCache` 避免重复翻译，但 `#swarm-drawer` 必须走独立的 `swarmTransBatchTimer` 与 `swarmTransInFlight` 队列，绝不触碰主对话 `refs._transDebounceTimer`。
  - **增量签名与局部打补丁**：每张工蜂卡缓存 `sig = ${stepCount}:${lastStepThinkingLen}:${lastToolStatuses}:${langMode}:${layoutMode}`，未变化时 `0` DOM 写入；新译文返回时通过 `[data-swarm-pending-para]` 仅局部更新对应待译节点，保留滚动位置零跳动。

---

## 二、`?v=1` → `?v=46` 关键里程碑速查

- **`?v=1` – `?v=14`**：零依赖 Python 标准库 `server.py` + 原生 WebSocket `/ws` 桥接 `agy acp` stdio；离线内置 KaTeX / highlight.js、长按框选引用追问（避让系统原生选词条）与 `localStorage` 草稿防清后台丢失。
- **`?v=15` – `?v=22`**：移动端软键盘 `visualViewport` 跟随、发送键 `touchstart` `{ passive: false }` `0ms` 防吞点击、中文输入法 `isComposing` `35ms` 落词保护、发送后自动收起软键盘。
- **`?v=23` – `?v=30`**：历史气泡 `content-visibility: auto` 离屏虚拟化、SQLite FTS5 Trigram 毫秒级跨会话全文检索（`search_index.py`）与 `.cv-unlocked` 跳转防折叠、双语思考链实时翻译边车（`translate_sidecar.py`）。
- **`?v=31` – `?v=37`**：官方双池周限额 / 5 小时额度圆环面板、侧边栏一键更新与热重启、原生 `/swarm` 蜂群实时透视抽屉（`swarm_telemetry.py`）、Operit 防跳商店唤醒横幅与离线暂存自动补发。
- **`?v=38` → `?v=41`–`?v=42`（做减法与防重放）**：实测 `?v=38` 外接第三方社区插件目录抽屉偏离「100% 原生薄壳座舱」边界，已在 `?v=42` 彻底移除相关 DOM/CSS/JS；新增会话置顶/重命名、Swarm `plan.json` 总览与防重放清洗盾。
- **`?v=43`（单进程真多会话与 Neon Ultra 默认）**：后端改用 `session/resume` + `loaded_sids` 驻留秒切，按 `sid` 彻底隔离 `in_flight_sids` / `reactive_sids` 并广播 `busySessionIds`；前端隔离非当前会话流式事件并展示后台 `⏳ 运行中…`；新建或切换 `Gemini 4 Neon` 默认自动升至 `Ultra (xhigh)`。
- **`?v=44`（多标签页独立会话路由与流式切换零串台闭环）**：`WSConnection` 按连接隔离 `ws.session_id` 并推送轻量 `sessions_meta`，双开标签页互不踢会话；`prompt` / `cancel` / `set_config` 显式携带 `sessionId`，回复中支持一键新建并行会话；修复 `pendingOptimistic` / `queuedPromptsBySession` / `permission_request` / `swarm_state` / `error` 跨会话污染及流式切回时的 `startedAt` 计时、`turn.phase` 与 `allSessionTurns` 增量衔接。
- **`?v=45`（官方 Antigravity 2.0 风格三栏蜂群控制台 + 思考/工具 `[时序合并 | 上下分开]` 双模式）**：`#swarm-drawer` 升级为 `[概览 Overview | 成员 Members | 看板 Board]` Underline Tabs，展示 Goal 分段进度、Coordinator 主脑栏、完整模型胶囊徽章与 `Step #N`、默认折叠历史已收队工蜂、点击工蜂手风琴展开实时 Trajectory 轨迹流（兼容未重启旧后端优雅回退）、平铺 Threads 任务说明及看板成员筛选与 `#seq` 点击跳转；思考栏新增 `[时序合并 | 上下分开]` 胶囊（默认 `interleaved`），前后端双向维护 `timeline` 并复用段落级翻译缓存。
- **`?v=46` → `?v=48`（极简高信噪比双语思维链蜂群看板 + 实时活跃秒数）**：大刀阔斧做减法，砍掉 `#swarm-drawer` 冗余三栏标签页、Goal 圆环与 Threads 堆砌，仅聚焦用户核心需求——**小蜜蜂模型徽章 + `刚刚活跃 / N秒前活跃`（脱离 `hdrSig` 局部刷新 `.textContent` 防重绘按钮） + 默认展开的实时双语翻译思维链与工具命令流**（复用主对话同款 `[时序合并 | 上下分开]` 与 `[原文 | 双语 | 译文]` 视觉与段落缓存，历史已收队工蜂与看板原始消息收进底部安静 `<details>`），并落实 `reqSid` 会话隔离、独立 `swarmTransBatchTimer` 翻译队列及 `sig` 增量签名零闪烁更新。
