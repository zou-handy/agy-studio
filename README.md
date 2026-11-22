# AGY Studio

**Zero-build personal Agent cockpit template & Android real-device host log for official `agy acp` (Google Antigravity CLI).**

把一台每天揣在兜里的主力手机，变成 **7×24 小时在线、零构建随口改界面、打通底层系统接口与本地浏览器登录态复用** 的本地 Personal Agent 宿主——同时支持一线映射电脑大屏，以及在机房/公用电脑上免登录零残留干完活。

---

## 实机演示视频（全片由 AGY Studio 自己调用工具录制、配音与合成）

- 🎬 **[点击观看 / 下载 3 分钟完整实机演示视频（1080×1920 60fps · 含 Gemini TTS 配音与硬字幕）](https://github.com/zou-handy/agy-studio/releases/download/v0.1.0/agy_studio_demo_final.mp4)**
- 16 宫格核心画面预览（模型与周限额面板 · 双语思维链与热更新 · 框选引用与清后台草稿保留 · ColorOS 迷你小窗）：

> **视频第 1 段勘误说明**：演示视频第 1 段旁白中曾提到“DSH-Go 没覆盖 `agy`”，为录制时的过时判断。后续核查确认，DeepSeek Harness 社区已有 `dsh-antigravity-acp`、`dsh-agy-link` 等接入插件，[T3 Code](https://github.com/pingdotgg/t3code) 也已原生支持 Antigravity。具体差异与选型边界见下文「同类项目与适用边界」。

<p align="center">
  <img src="docs/preview_16grid.jpg" width="68%" alt="AGY Studio 16-frame real device preview" />
</p>

---

## 为什么做这个项目，以及它是给谁用的？

最近大厂都在推云端常驻 Personal Agent（例如 **Meta Muse**、**OpenAI Dots**、**Claude Duet**），但它们都跑在封闭的云端沙箱里：长期算下来成本高，**云端数据中心 IP 容易触发不少闭源产品和目标站点的风控校验**，而且云端沙箱天生碰不到你手机里的日常网络、本地传感器和已登录浏览器状态。

这套项目从一开始折腾 Google Drive 轮询脚本监听本机，到跑通 `agy remote-control`，再到彻底迁入标准 `agy acp` 协议，是一份**个人座舱模板与真机实践记录**，写给有相似折腾路径的人：

- **喜欢并订阅了 Google AI 生态的人**：平时用 Gemini、拿 Google Drive 当第二大脑知识库、重度使用 Antigravity (`agy`) 模型池与官方插件，想把这份能力完整装进主力手机里；
- **不想为了 7×24 Agent 另买 VPS、也不想折腾云端沙箱风控的人**：主力手机性能本就过剩，原生家宽/移动网络与真实浏览器登录态远比数据中心 IP 稳定；
- **去机房或公用电脑上课/干活，不想留私人登录态、也不想弄脏自己电脑环境的人**：把大脑和账号全留在手机里，插一根数据线做端口映射，在电脑浏览器打开 `127.0.0.1:8765` 大屏干活，配合 [phone-agent-bridge](https://github.com/zou-handy/phone-agent-bridge) 直接在教室跑完实训测试，下课拔线零残留。

---

## 同类项目与适用边界

在开源前和开源后我们系统调研了同赛道成熟方案，**如果你要的是开箱即用的通用成品，请优先使用下面两个项目**：

- **[T3 Code](https://github.com/pingdotgg/t3code)**（MIT）：同样不自建 Harness、直接透传官方 ACP/CLI，是非常成熟的多 Agent 控制平面（支持 Claude Code、Codex、Antigravity、DSH ACP 等），提供 Electron 桌面端、本地 Web 端（`npx t3`）、iOS/Android 远程客户端与远程穿透。其重心在**桌面/服务器多项目 Git Worktree 并发编码**，前端是编译打包的 React + Vite 成品（Agent 仅可注入 Custom CSS 或沙箱预览卡片，无法直接热改本体交互与后端路由），手机 App 仅作远程遥控而不承载本地 Linux 宿主。
- **[DeepSeek Harness (`dsh`)](https://github.com/deepseek-ai/deepseek-harness) + [dsh-Go](https://github.com/ccch1mneyyy/dsh-Go)**：基于 Cordis 微内核的“一切皆插件”生态，拥有庞大的 Web 插件与移动端客户端生态，社区也已有 `dsh-antigravity-acp`、`dsh-agy-link` 等接入 Antigravity 的插件。适合重度依赖 DSH 插件生态、需要多账号池化或自由替换工具链的用户。
- **AGY Studio（本仓库）的边界**：不与上述通用产品正面竞争，定位是**面向 Android 手机本机 7×24 托管 + 零构建本体热改的个人 `agy acp` 座舱模板**：
  - **对比 T3 Code Web 端**：T3 Code Web 端是面向桌面多仓库 Worktree 并发的编译型成品；AGY Studio 是面向手机本机竖屏宿主的零构建薄壳——后端仅 `14.5 MB` 纯 Python 标准库（零 Node / 零 `systemd` 依赖），前端纯 HTML/CSS/JS，可直接在手机上让 Agent 修改软件本体交互与后端路由，`<50ms` 刷新生效；
  - **原汁原味保留 `agy` 能力**：只耦合标准 ACP 协议，不引入第二套框架，原生支持 Swarm 蜂群控制、官方双池周限额与双语思考链早停；
  - **真机宿主机实战账本**：附带经过 16 天实测的国产 ROM（ColorOS 16）免 Root `1×1` 零功耗保活方案，以及机房/公用电脑一线零残留协同实践。

---

## 核心特性

- **100% 官方合规 `agy acp` 协议直连**：通过标准 JSON-RPC over stdio 驱动本机原版 `agy acp`，零反代、零系统提示词篡改、零额度统计失真。
- **零构建纯 HTML/CSS/JS 前端，AI 可随时按你习惯热改 UI**：改完代码 `<50ms` 刷新即生效，不用重新编译打包 APK。你可以按自己习惯加任何组件——例如本项目内置的：
  - **思考链实时双语翻译（`translate_sidecar.py`）**：边思考边出中英对照，发现 AI 误解提示词当场点停止拦住，不白烧额度；
  - **面板内一键检查更新与热重启服务端**：不用退回黑框终端敲命令；
  - **长按框选引用追问（`❝ 引用追问`）**：自动避让手机系统原生复制悬浮条，带上下文精准追问；
  - **输入框便签级防丢缓存（`localStorage`）**：刷新页面、甚至在多任务界面把浏览器上划清后台重开，写了一半的长提示词和引用块纹丝不动；
  - **单后端无状态渲染**：网页只是渲染层，背后只有一个本地 Python 后端，换任意浏览器或映射上电脑大屏打开 `127.0.0.1:8765`，实时对话状态零冲突同步；
  - **100% 离线渲染**：内置 KaTeX 数学公式、highlight.js 代码高亮与 SQLite FTS5 Trigram 毫秒级全文搜索。
  - 想改成酒馆聊天风格、甚至接 Live2D 虚拟形象？一句话让 Agent 直接改 `static/` 即可。
- **官方真实周限额与 5 小时额度面板**：支持双模型池实时圆环进度展示与思考档位切换。
- **原生 Swarm 蜂群可视化控制条**：支持 `/swarm` 实时成员状态监控、追问与叫停。

---

## 16 天实测演进账本：为什么这套方案真的能长期跑在手机上？

刚接触 `agy acp` 时，我们曾亲手给移动端落地判过三条“死刑”，随后在两周真机实测中逐条用系统底层原语翻案：

| 早期以为的物理限制 | 真实根因 | 最终破局方案与真机实测数据 |
| :--- | :--- | :--- |
| **ACP 没有界面，手机终端 TUI 没法用** | 软键盘弹起触发 `SIGWINCH` 瀑布重刷，中文输入法喂裸 PTY 易吞字 | 零依赖纯 Python 标准库 `server.py`（常驻约 `14.5 MB`）转成 `127.0.0.1:8765` 本地 WebUI |
| **手机切后台或锁屏就会杀进程 / 烧电** | 普通 180×180 动态悬浮球锁死 `120Hz` 狂烧 `83%` CPU；系统省电策略 `1s` 强杀后台 | `1×1 alpha=0.0` 隐形前台保活层（`0%` CPU、LTPO 回落 `1Hz`）+ 电池「完全允许后台行为」，实测息屏容器存活 **19,448 秒（5 小时 24 分）**，亮屏自动续跑 |
| **跨电脑共享手机 Agent 得装 `sshd` 或轮询 ADB 导致发热** | 守护进程每秒轮询 ADB 触发每小时 `3,600` 次 WakeLock 唤醒 | 电脑端改用 Windows `NetworkProfile Event 10000` 系统事件单次触发 `adb forward tcp:8765 tcp:8765`，平时 **0 进程、0 轮询、零端口暴露** |

详见完整真机保活与跨设备部署手册：[docs/ANDROID_KEEPALIVE.md](./docs/ANDROID_KEEPALIVE.md) · 版本演进与防重复踩坑账本：[docs/DEV_PITFALLS.md](./docs/DEV_PITFALLS.md)。

---

## 快速启动

### 1. 桌面端（Linux / macOS / WSL，约 3 分钟）

前置条件：已安装并登录官方 [Google Antigravity CLI (`agy`)](https://antigravity.google/)，本机有 Python 3.10+（**零第三方 pip 依赖**）。

```bash
git clone https://github.com/zou-handy/agy-studio.git
cd agy-studio
bash scripts/start.sh
```

随后在浏览器打开：`http://127.0.0.1:8765/`

### 2. Android 主力手机当 7×24 宿主（需先完成 3 项前置配置）

1. **Linux 容器与 `agy`**：先在手机上安装 Operit（或 Termux + PRoot Ubuntu 24.04），在容器内安装并登录官方 `agy`，随后按上面同样的 3 条命令启动本仓库；
2. **国产 ROM 后台保活**：按 [docs/ANDROID_KEEPALIVE.md](./docs/ANDROID_KEEPALIVE.md) 开启「完全允许后台行为」与隐形前台保活层，防止切后台或息屏后被系统策略清理；
3. **可选的手机外设联动**：视频中演示的迷你小窗唤醒、系统闹钟与本地浏览器登录态复用属于可选外设脚本，本仓库只包含核心 WebUI 引擎，外设桥接见姊妹仓库 [phone-agent-bridge](https://github.com/zou-handy/phone-agent-bridge)。

### 常用环境变量

- `ACP_HOST`：监听地址，默认 `127.0.0.1`（需局域网访问可设为 `0.0.0.0` 并配合 `ACP_LAN_KEY` 加锁）
- `ACP_PORT`：WebUI 端口，默认 `8765`
- `AGY_BIN`：`agy` 可执行文件路径（默认自动 `PATH` 查找或 `~/.local/bin/agy`）
- `AGY_WORKSPACE_CWD`：Agent 默认工作目录（默认 `$HOME`）

---

## 跨设备映射与机房零残留协同

1. **电脑大屏看手机 Agent（不暴露局域网端口）**：
   ```bash
   adb forward tcp:8765 tcp:8765
   # 电脑浏览器直接打开 http://127.0.0.1:8765/
   ```
2. **手机 Agent 反向操作机房电脑（免登录零残留）**：
   配合姊妹仓库 [zou-handy/phone-agent-bridge](https://github.com/zou-handy/phone-agent-bridge)（`adb reverse tcp:19999 tcp:19999`），一根数据线同时打通正向大屏操控与反向执行 PowerShell / 数据库实训测试。

---

## Roadmap

- [ ] **侧边栏「跨设备连接」一键面板**：内置局域网二维码与一键复制平台适配的 `adb forward` 脚本，零记忆命令。
- [ ] **WebUSB 免装 `adb` 直连模式（实验性）**：基于 `@yume-chan/adb` 与 Chrome WebUSB API，在完全禁止安装 `adb.exe` 的公用电脑上，直接通过静态网页走 `adb.createSocket("tcp:8765")` 零安装连进手机后端。
- [ ] **可插拔个人记忆模块**：将纯本地 SQLite FTS5 + 免费向量混合检索与只读离线跨期缝合脚本作为可选插件接入。

---

## License

MIT
