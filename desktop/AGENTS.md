# Maintainer notes for `desktop/`（SwitchRecomp 桌面客户端）

本目录是 `game-recomp`（`switch-recomp`）仓库内的独立 MoonBit 桌面客户端模块（窗口标题 **SwitchRecomp**），基于高层 TEA `@ui` 实现。仓库根 `AGENTS.md` 的 Next.js / EdgeOne 规则约束整个仓库；本文件补充桌面端维护规则。

## 模块形态、依赖与分层红线

- `moon.mod`：`name = "switch-recomp/desktop"`、`private = true`、`source = "."`、`preferred_target = "native"`、`supported_targets = "native"`，通过 mooncakes 锁定 `justjavac/bui@0.1.6`（当前版本）。生成二进制 `_build/native/{debug,release}/build/desktop.exe`。不要在 `moon.mod` 写 `../../bui` 本机路径依赖或提交 `D:/...` 绝对 `cc-link-flags`。
- BUI 分层：`@bui` 为 1:1 C 绑定；`@kit` 薄封装（`Node`/`Context`/`Raster`/`ImBuf` 等可直接用）；`@ui` 高层 TEA（`Model`/`Msg`/`update`/`view`/`Cmd`/`Sub`）。不要在 `@kit` 里加 TEA 或 C stub。
- **业务纯 MoonBit、零新增 C stub**：下载引擎（`engine.mbt`）、Releases 客户端（`github_releases.mbt`）、ZIP 解压（`zip_extract.mbt`）与协议解析（`switchrecomp_protocol.mbt`）只用 `core/async` 与 core 包，**禁止在 `desktop/` 新增业务 `.c` 文件或 `extern "c"`**。`perf_stub.c` 只是既有性能计时/鼠标探针辅助，保留在 `native-stub` 即可。若需要给 `bui` 补能力（例如公开 `WindowEventLoop` 的 `pub impl ExternalEventLoop` 或 `WindowHost` 前台聚焦接口），**先告诉用户**再改 `bui`；`.mooncakes` 目录绝不手改。
- `core/archive/zip` 是 experimental 包：`moon.pkg` 唯一的 `options(...)` 块里必须保留 `"allow-experimental-packages": [ "moonbitlang/core/archive/zip" ]`，与 `setup.py` 的 `block` 模板保持一致（`setup.py` 用正则整块替换 `gen-link-config` 标记块，两边不同步会导致重跑 `setup.py` 后丢配置；当前 `moon` 不允许两个 `options(...)` 块）。
- **源码命名禁忌**：本模块 `pkgtype(kind: "executable")`，自检走 CLI 参数。**普通运行时/自检辅助源码绝不能命名为 `*_test.mbt` 或 `*_wbtest.mbt`**（不会链入可执行文件）；新增 CLI 自检逻辑放普通 `.mbt` 文件并接 `async fn main` 的对应分支。

## 数据快照与目录/封面约定

- **单一游戏→仓库数据模型**：`PGame`/`PProj`/`Inst`/`PCat`/`PPlat` 类型定义在 `data_gen.mbt`（脚本生成）。不要手改 `data_gen.mbt`；网站数据变化后在仓库根运行 `npm run desktop:snapshot` 重新生成它（从 `src/lib/games.ts`、`projects.ts`、`project-updates.ts` 生成紧凑 TSV 分块）。
- `catalog_store.mbt` 解析 TSV 分块并提供 O(1) Map 索引（`cs_lookup_game`/`cs_lookup_projects`/预计算小写 haystack）与 O(n log n) 预排序数组。**不要退回每次渲染线性扫全表、O(n²) 插入排序或每次拼接 haystack 字符串**。全量数据规模是 3,430 款游戏 / 8,271 个仓库，不是 54 款小原型。
- 发现页列表/网格渲染受 `Model.discover_limit` 限制（默认 60，按需 `LoadMoreDiscover`），键盘 `MoveSel` 必须保证选中项在渲染窗口内；不要把 3,430 行一次全量渲染成 TEA 节点。
- **封面路径不能写死**：`PGame.cover` 使用包内相对路径 `"assets/covers/<slug>.jpg"`（仅 54 款有内置封面，其余为 `""`）。加载统一走 `main.mbt` 的 `open_cover`/`cover_of`（向上查找 + `g_covers` 像素缓存；空 path 直接返回 `None`），禁止绕过它直接 `ImBuf::load` 或写死 `D:/...` 绝对路径。`assets/covers/*.jpg` 必须随源码提交。

## 事件循环、协程与 TEA 状态红线

- `--live` 窗口使用 `live_app.mbt` 的 `@async_window.run_window`（`justjavac/bui/ui/async_window`）托管 `WindowEventLoop`、`@async.set_external_event_loop`、`@kit.wake_init`、`app.mount_window` 与关闭后 `with_task_group` 收尾，所有协程在**主线程**与窗口同循环运行。不要再写本地 `AppWindowLoop` 包装、手动 `set_external_event_loop` 或手动 `host.free()`。
  - `on_mounted(host)`（`attach_host` 后、`on_start(group)` 前同步执行一次）把 borrowed `host.session()` 存入 `g_active_session`（键盘焦点/滚动辅助依赖它）、borrowed `host` 存入 `g_live_host`（`request_focus` 等用）。二者及 session **绝不可调用 `free()`**；host 由 `run_window` 的外部循环 `terminate` 统一 `host.free()`（内部已含 `@kit.text_sync()`）。`run_window` 返回后只清空 `g_active_session`/`g_live_host`/`g_tea_task_group` 等引用槽，不调 `host.free()`。
  - `on_start(group)` 先设置 `g_tea_task_group` 并派生 `sp_run_election`（`no_wait=true`）；**引擎 attach（`dlc_engine_attach`）、配置/库加载与协议注册查询只在 `on_primary`（确认 bind 成为主实例、降级单机或 `--no-ipc`）里执行一次**（`live_app.mbt` `start_primary_services`）。副进程 bind 失败后 `sp_try_forward` 转发成功即 `host.close()` 自退，**不 attach 引擎、不读配置/库文件、不派生 `reg.exe`**，避免双实例并发写配置与自关时取消子进程抖动。
  - **单实例选举顺序是“先 bind 后 connect”（`sp_run_election`）**：直接 `TcpServer(reuse_addr=false)` bind 是同步系统调用立即返回，主实例监听在窗口 pump 后即就绪，不再像旧版“先 connect 再 bind”那样在未监听端口先等满 `with_timeout` 600ms 才 bind。监听 socket 只在 `group.add_defer(() => srv.close())` 关闭。
  - **长生命周期后台任务一律 `group.spawn_bg(..., no_wait=true, ...)`**：`core/async` 的 `with_task_group` 统计 `no_wait=false`（默认）子任务，必须等它们**自然结束**才进入取消阶段（会拖住 `run_window` 关窗收尾直到所有默认任务退出）；`no_wait=true` 任务不占 `waiting` 计数，组主体退出后立即被取消。取消清理只写在 `defer`/`group.add_defer` 里。
  - `on_close()` 在 `!host.is_open()` 后、子协程取消/join 前执行引擎 shutdown 与标记复位，并先调 `sp_bg_wake_unbind()` 关闭唤醒门闩（副进程未 attach 引擎时 `dlc_engine_shutdown` 遍历空任务表，是安全 no-op）。
  - 调用 `run_live_app()`（内部同步调用 `run_window` → `set_external_event_loop`）前不得有任何 `await` 挂起，也不要再手动调 `set_external_event_loop`（重复注册会 abort）；同步 headless 分支（`run_sync_headless`：`--interact`/`--ux-test`/`--out`/基准等）保持同步执行完立即 `return`。
  - 单实例收到 `switchrecomp://focus`（`SrActionFocus`）时除 toast 外返回 `sp_window_focus_cmd()`（同步 `@cmd.custom_cmd` 内对 `g_live_host` 调 `host.request_focus()`：最小化/隐藏先恢复再请求前台聚焦，最大化不变；`close()`/`free()` 后安全 no-op）。注意 Windows 前台锁与 X11 `XSetInputFocus` 不保证一定抢到前台。
- **严禁**在 `custom_cmd` 回调或已运行的 `core/async` 事件循环里调用 `@cmd.run_async`，也不要用 `@cmd.effect`/`perform`/`attempt` 桥接慢 IO（会嵌套/阻塞事件循环）。`custom_cmd` 回调保持同步：调用引擎同步方法（`dlc_engine_*`），或 `group.spawn_bg` 派生后台协程后用 `sched.add(emit(Msg...))` / inbox 回到 `update`。
- `Model`/`update`/`view` 和纯 reducer（如 `merge_engine_snapshot`）里**不读真实墙钟**：速度平滑等时间参数由调用处传 `@ui.now_ms()` 虚拟时钟（纯函数接收 `now_ms` 参数以便确定性单测）；真实墙钟（如 `@async.now()`）只用于自测超时预算与自测计时。
- **Windows IOCP socket 生命周期铁律**：`accept()` 协程还挂在 `TcpServer.accept()` 上时，**绝不提前手动 `server.close()`**（会导致取消时 `CancelIoEx` 在已关闭/解绑句柄上等不到完成包而永久挂死）。监听 socket 只通过 **`group.add_defer(() => srv.close())`** 在 group 收尾（所有子协程已终止后）关闭。连接 socket 只由 `sp_serve_ipc_conn` 自己的 `defer conn.close()` 关闭（超时/取消展开也走同一 `defer`），绝不在其它协程提前关正在 `read` 的连接、也不要在 catch 里重复 close。自测/服务监听必须有 `@async.with_timeout` 预算保护。
- **IPC 并发处理连接**：`sp_ipc_accept_loop` 只做 `srv.accept()`，每个连接 `group.spawn_bg(..., no_wait=true, allow_failure=true)` 派生独立协程处理，单连接读超时 `SP_IPC_CONN_READ_TIMEOUT_MS = 1500`ms。禁止在 `accept` 循环里串行 `await` 单个连接读完——否则端口扫描/慢客户端挂着不发数据会阻塞后续正常网页唤起数秒。

## 性能与损伤红线（专门调过多轮，不能回退）

- hover 视觉反馈只用 CSS `.hover(...)` / 样式类切换；**不要**在 `on_mouseenter`/`on_mouseleave` 发模型消息引起整页 TEA 重算。
- 图标/封面 `<canvas>` 保持稳定 `rev`（`icon_rev`/`cover_rev`），避免无关 Model 字段变化引起全画布重绘；慎用大面积 `backdrop_blur` 与 `filter: blur`（窗口是 CPU 软件光栅）。
- 不要在 draw 回调里推进时钟或改模型；高频下载 tick（200ms）与进度条 CSS `transition` 错开（当前进度条不加 width transition），避免 `active_anim` 恒真引发每 16ms 全页布局。
- **后台 inbox 即时唤醒（bui ≥0.1.6 `WindowHost::post_cmd`）**：后台协程往 inbox push 后只 push 数组不会触发 `Model` 变化或 `app_subscriptions` 重算；若只靠条件式 `DlTick` 定时器 drain，一旦定时器在空窗期被撤掉，链接/校验/启动结果会永久积压到用户手动按键才处理。因此：
  - 5 个后台 inbox（`g_sp_inbox`、`g_dlb_cfg_inbox`、`g_lib_cfg_inbox`、`g_lib_inbox`、`g_rel_inbox`）的**唯一 push 入口**是 `sp_push_inbox` / `dlb_push_cfg_inbox` / `lib_push_cfg_inbox` / `lib_push_event` / `rel_push_inbox`，内部 push 后立即调 `sp_post_bg_wake()`；严禁绕过包装函数直接 `g_*_inbox.push`。
  - `sp_post_bg_wake()`（`bg_wake.mbt`）只在 `--live` 门闩打开时调用 `host.post_cmd(emit(Msg::DlTick))`；`emit` 由 `live_app` 传给 `elmish` 的 `subscriptions` 薄包装闭包缓存在 `sp_bg_wake_capture_emit`（在 `mount_window` 挂载阶段、`on_start` 前完成），门闩在 `on_mounted` 开、`on_close`/退出时关并清空引用。headless 下恒为 no-op。
  - **严禁**裸调 `emit(msg)` 期望它执行 `update`（`Emit` 只是构造惰性 `Cmd`），也**严禁**在协程里手动调 `@ui.drain()`（bui 明确禁止在 `async_window` 外循环里调 `drain()`，且不会标脏/重装定时器）；统一走 `host.post_cmd`。`app_subscriptions`（`ux_kit.mbt`）必须**只读 `Model` 字段**（不写全局 inbox 长度或 Ref 条件），`Model`/`view` 规则同前。
  - `DlTick` 只在活动下载/恢复重试、库后处理或 `proto_busy` 等确有轮询需求的 `Model` 条件满足时才挂 200ms 周期定时器（**不含 `proto_ipc_on`**——IPC inbox 全靠 `post_cmd` 唤醒，确保单实例监听开启且空闲时零定时器唤醒、CPU 0%），且**空闲 tick 必须返回与原 `m` 值相等的 `Model`**（`merge_engine_snapshot` 空闲短路），确保 `Model : Eq` memo 跳过 view 重建。任何布局/损伤相关改动后必须跑 `verify.py` 确认 `BUI_CHECK_DAMAGE=1` 下所有套件与 live 窗口 `damage missed = 0`。

## 键盘与交互契约

`ux_kit.mbt` 的 `key_to_cmd` 是应用快捷键单一入口（走 `@sub` keydown 通道）：

- 保留 `k.is_composing()` 输入法组合态直接返回 `@cmd.none`；普通字母除未聚焦时 `/` 外不映射全局快捷键。
- 保留搜索框 `.prevent_key_default(["Escape", "ArrowUp", "ArrowDown", "Tab", "Enter"])`。
- 保留分层 `Escape` 顺序（关弹窗 → 关排序菜单 → 详情返回 → 清空输入 → 取消输入焦点 → 清搜索词 → 清分类/平台筛选）与 AntD Select 排序菜单契约（方向键移动、Enter 提交关闭、Esc 只关菜单）。
- 弹窗按钮 id 契约：`modal_btn_id` 映射 install（`mcancel`/`mok`）、uninstall（`mcancel2`/`mok2`）、`proto_install`（`pmcancel`/`pmok`）。新增弹窗类型时**必须**同步显式修改 `modal_btn_id`、`ModalEnter` 与 `modal_view` 三处分支（当前 `ModalEnter`/`modal_view` 对非 install 有卸载默认分支，漏接会让协议确认误走卸载逻辑！）。
- 协议下载确认弹窗（`modal == "proto_install"`）默认 `mfocus = 0` 焦点在「取消」。改交互必须同步维护 `--interact`（固定 15 / native 16 项）与 `ux_check.mbt`（固定 42 项）测试，不能删测试或写恒真断言凑绿；行为变更就更新断言为真实有效断言。

## 产品与合规边界

- **只下载官方构建**：只索引/下载收录社区移植项目官方仓库 GitHub Releases 的 `assets` 构建产物。绝不提供/引导下载 ROM、ISO、密钥、固件、破解补丁或第三方网盘/来路不明整合包。
- 绝不读取或生成 `zipball_url`/`tarball_url`（`Source code` 源码包）作为下载项；校验文件（`SHA256SUMS`、`*.sha256` 等）只用于哈希补全不混进构建资产下载列表。
- 网页/协议来源双重白名单：`repo` 必须在收录清单内（`cs_is_known_repo`），下载 URL 必须是 `https://github.com/<该repo>/releases/download/...`（percent 解码后拒绝 `..`、`\`、跨仓库路径）。协议 `download` 链接只弹确认卡，用户点击 `确认下载` 前绝不创建下载任务或发起下载。
- 哈希文案诚实：官方提供哈希且引擎核对一致才显示“校验通过”；官方未提供哈希时显示“官方未提供哈希 / 已记录本地哈希”，不谎称官方校验通过。卸载只移除 `library_state.json` 记录，不删除用户磁盘文件。

## 引擎、持久化与单实例维护要点

- 下载引擎实例是 `live_app.mbt` 的全局 `g_app_dl_engine : DlcEngine`，窗口 group 建立后 attach、关闭时 `dlc_engine_shutdown`。引擎 `dlc_engine_start`/`resume` 在 slot 忙（`active`）时返回 -1，UI 用 `start_pending`/`want_resume`（有重试上限）在 `DlTick` 收敛；`retry` 对 failed/canceled 行走 `remove` 旧槽后重新 `start`（干净重下，注意会清理旧 `.part`）。`DlSlotBound` 回绑要做孤儿保护（期间被 remove/cancel/pause 的行立即对引擎新 slot 执行对应清理）。
- 下载后处理（`post_kind` 状态机 + `lib_pump`）：非 zip 或 `auto_extract_zip=false` 走纯模型同步落库；`.zip` 自动解压走 `group.spawn_bg` 后台 `ze_extract_zip` 解压到 `<dl_dir>/Library/<slug>/<safe_tag>`，失败不写入 `installed` 并支持“重试解压”（只重读本地包不重新下载）。
- 持久化目录 `dlb_state_dir()` 优先环境变量 `SWITCHRECOMP_STATE_DIR`，否则 `%LOCALAPPDATA%/SwitchRecomp`（Linux `~/.local/share/switchrecomp`）。`library_state.json` 与 `queue_state.json` 都用“写唯一 `.tmp` 后 `rename(replace=true)`”原子写。**门闩保护**：`g_lib_persist_enabled`/`g_dl_persist_enabled` 只在 `--live` 首次读取合并后开启，headless 恒 false，防止启动默认空状态覆盖用户旧文件。
- 命名空间前缀约定（避免同包顶层符号冲突）：引擎 `Dlc`/`dlc_`/`DLC_`，Releases `Gh`/`gh_`/`GH_`，ZIP `Ze`/`ze_`/`ZE_`，协议解析 `Sr`/`sr_`/`SR_`，各自桥接分别用 `cs_`（目录存储）、`rel_`/`svc_`（Releases 桥）、`dlb_`（下载桥）、`lib_`（库桥）、`sp_`/`Sp`（协议桥）。改模块时保持各前缀独占，新增标识符先 grep 确认不重名。

## 构建、自检与仓库卫生

- 首次准备 / 升级 `bui` / 换 OS / 清理 `.mooncakes` 后：`python -B scripts/setup.py`（在 `desktop/` 下或任意 cwd 调用；内部以脚本位置定位根目录）。
- **绝不同时跑两个 `moon` 命令**（包括别的代理/脚本里的 `moon`）。本机多代理协作用锁包装器：`python -B desktop/_build/run_moon_locked.py --cwd <dir> -- <moon args...>`（该文件在 gitignored 的 `_build/` 下，也可按需重建等效 `msvcrt.locking` 包装器）。Windows Python 一律 `python -B`；管道必须 `set -o pipefail`，建议直接看完整输出。
- 日常完整自检（从仓库根）：`python -B desktop/scripts/verify.py`（release 构建 + 9 套件 + `damage missed=0` + 7 张场景截图 + 1 项真实 `--live` 单实例 IPC 门禁，均从仓库外临时 cwd 运行）。`--keep-shots shots` 保留截图目检；`--no-build` 不触发 `moon` 只跑已有二进制；`--no-live-ipc` 跳过真实窗口项（仅无桌面会话环境使用）。
- `verify.py` 的 `SUITES` 契约固定 9 套件：`interact` 15、`interact_native` 16、`ux_test` 42、`engine_test` ≥40（实际 47）、`gh_meta_test` ≥12（实际 15）、`tea_dl_test` ≥20（实际 36）、`ze_test` ≥90（实际 97）、`lib_test` ≥20（实际 54）、`proto_test` ≥100（实际 114），全部 `fail=0`、退出码 0、`damage_missed=0`。增删自检 check 时同步维护 `verify.py` 阈值与 README 表格。所有自测离线（仅本地回环），不访问真实 GitHub API、不写真实用户配置目录、**不写真实 Windows 注册表**（协议注册逻辑用纯 argv builder 自测）。
- `verify.py` 的 `live_ipc_check`（真实 `--live` 窗口，用独立临时 `SWITCHRECOMP_STATE_DIR` 与随机 IPC 端口隔离，同样只连回环、不写注册表）覆盖：窗口可见与 bind-first IPC 监听就绪、最小化窗口挂一个不发数据的 stall 连接后由副进程 `switchrecomp://focus` 转发并在 **不给主窗口发任何按键/鼠标事件** 的前提下 3s 内自动还原（验证 P0 `post_cmd` 唤醒与并发 accept）、连续第二次转发稳定、主进程 `WM_CLOSE` 在超时内 `rc=0` 退出且 `damage missed=0`。不能只靠 `--proto-test` 同步直调 `sp_tick` 过门禁而删掉这个真实窗口用例。
- `.mooncakes/`、`_build/`、`shots/`、`run_out/`、`downloads/`、`*.exe`、根级 `*.png` 均已 gitignore；EdgeOne 网站 `prebuild` 生成的 `public/desktop/` 也已 gitignore，单文件 ≤ 25 MiB、文件数 ≤ 20,000 平台硬限制不能破。桌面清单脚本默认只写 `public/desktop/catalog.json`，绝不在 `prebuild` 时往 `desktop/` 写文件（保证干净 checkout 无 `desktop/` 时网站构建也成功）。EdgeOne 打包上传前由 `scripts/prepare-edgeone-assets.mjs` 把 `.edgeone/assets/desktop/catalog.json` 拆成 ≤256 KiB 分片到 `desktop/catalog/`（含 `manifest.json` 的 `bytes`/`sha256`/`parts`），因为平台静态上传器对超大单文件会卡死超时。

## Git / 语言 / 账号

- 遵循根仓库习惯：文档/注释/用户可见文案用中文，commit 用中文 conventional commits（如 `feat(desktop): ...`）。不套用 `bui` 仓库全英文规则。
- GitHub 账号 `justjavac`（提交作者 `迷渡 <justjavac@gmail.com>`，不要改 git config）。任何 `gh` 或 `git push` 前运行 `gh auth switch --hostname github.com --user justjavac` 并用 `gh api user --jq .login` 确认是 `justjavac`。**未经用户明确要求不要执行 commit / push / 发 Release**，不要碰工作区里无关的 `.trae` 删除与 `.agents/` 改动。
