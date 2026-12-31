# SwitchRecomp 桌面客户端（`desktop/`）

SwitchRecomp 的原生桌面客户端（窗口标题 **SwitchRecomp**），基于 MoonBit native 与 `justjavac/bui`（锁定 `0.1.6`）的高层 TEA `@ui` 实现，视觉沿用 Ant Design 收敛规范（主色 `#1677ff` 克制使用、整数音律字阶、默认列表视图、正文默认字号 16）。下载引擎、GitHub Releases 客户端与 ZIP 安全解压均为纯 MoonBit `moonbitlang/core/async` 协程实现；除开发期性能/鼠标探针辅助 `perf_stub.c`（仅计时与探针注入，保留在 `native-stub`）外无业务 C stub。

## 目录结构

- `main.mbt`：CLI 入口（`async fn main`）、`Model`/`Msg`/`update`、组件视图（侧边栏、顶栏搜索、列表/网格、详情、下载队列、设置、弹窗）与 `--interact`/`--state`/`--out` 自检入口。
- `ux_kit.mbt` / `ux_check.mbt`：键盘/焦点/选择契约 `key_to_cmd`、订阅配置、弹窗焦点闭环，以及 `--ux-test` 42 项 UX 回归测试。
- `live_app.mbt` + `bg_wake.mbt`：`--live` 原生窗口入口。用 `@async_window.run_window` 托管 `WindowEventLoop` 外部事件循环、窗口挂载与任务组收尾；`on_mounted` 保存 borrowed `host.session()`/`host`（均不手动 `free()`）并开启后台唤醒门闩。单实例 `sp_run_election` 在 `on_start` 派生（先 bind 后 connect）；引擎 attach、配置/库加载与注册表查询只在确认成为主实例（`on_primary` 或 `--no-ipc`）时启动一次，`dlc_engine_shutdown` 在 `on_close`。所有后台 inbox（协议、配置、库、Releases）统一经 `*_push_*` 包装入队后调用 `host.post_cmd(emit(Msg::DlTick))` 立即唤醒 TEA drain，不依赖 `DlTick` 周期定时器是否挂载。
- `data_gen.mbt`（脚本生成，勿手改）+ `catalog_store.mbt`：从网站 `games.ts` / `projects.ts` / `project-updates.ts` 生成的全量 TSV 分块（3,430 款游戏、8,271 个唯一仓库、12 分类、5 平台）及 O(1) Map 索引、预计算搜索词、归并预排序数组。`Inst` 为真实安装记录类型。
- `github_releases.mbt` + `github_meta_selftest.mbt`：官方 GitHub Releases 拉取与 JSON 解析（手动跟随重定向、15s 超时、限流/404 中文错误）。只列 `assets` 上传产物，`Source code`（`zipball_url`/`tarball_url`）绝不进入资产列表，校验清单文件单独存放；SHA-256 来源优先级：GitHub API `digest` → Release 正文校验清单 → `SHA256SUMS` 等校验文件异步补全。
- `engine.mbt` + `engine_selftest.mbt`：真实断点续传引擎 `DlcEngine`（HTTP Range 206、强 ETag / `Last-Modified` `If-Range`、200 回退从 0 重下、416 处理、多跳 3xx、限速窗口重锚定、暂停/续传/取消/删除、`.part` 完成后原子改名、改名前流式 SHA-256 核对）。哈希不匹配时先删 `.part` 再报 `failed`（`err_code=7`）；有官方哈希且匹配时写 `<file>.sha256` sidecar。
- `dl_bridge.mbt`：下载队列 TEA 桥接（UI 并发上限 2、快照合并与速度平滑、重试/恢复预算、任务/设置 JSON 原子持久化）。
- `zip_extract.mbt` + `zip_extract_selftest.mbt`：基于 `core/archive/zip` 的文件随机读流式解压（不整包读入内存），预检拦截 Zip Slip（`..`/绝对路径/盘符/ADS 冒号/尾点尾空格）、软链接、加密条目，限制条目数/单文件/总解压字节（防 zip bomb），CRC 或大小校验失败时回滚本次写出文件（不碰目标目录原有文件）。
- `lib_service.mbt` / `lib_selftest.mbt`：安装记录与星标持久化、下载后处理（`.zip` 自动解压到 `<dl_dir>/Library/<slug>/<tag>` 并扫描主程序）、真实 `VerifyFiles` 哈希核对、真实 `PlayAction` 拉起/回退打开目录，以及 `--lib-test` 自测。
- `switchrecomp_protocol.mbt` + `protocol_selftest.mbt` / `proto_service.mbt`：`switchrecomp://` 解析与白名单校验、确认弹窗、协议注册与单实例回环转发（`proto_service.mbt` 中 `Sp*`/`sp_*`）。
- `rel_service.mbt`：Releases 缓存/拉取/补哈希协程调度与收件箱 reducer、资产排序与网页打开白名单。
- `icons_gen.mbt`：矢量图标路径数据。`bench_impl.mbt` / `hover_bench.mbt` / `perf_probe.mbt` / `perf_stub.c`：性能与鼠标探针（`--perf-probe`、`--hover-bench`）。
- `assets/covers/`：54 张内置官方封面 JPG（约 1.5 MB，**必须随源码提交**）。运行时统一经 `open_cover`/`cover_of` 向上查找并缓存；未内置封面的游戏显示深色占位。
- `scripts/setup.py`：拉取 mooncakes `bui`、编译 4 个 C 静态库、写相对链接 flags（保留 `native-stub` 与 `allow-experimental-packages`）。
- `scripts/verify.py`：一键完整自检（release 构建 + 9 个测试套件 + 损伤漏画检查 + 7 张场景 PNG + 真实窗口单实例 IPC 聚焦门禁）。

## 首次准备

需要 MoonBit（含 native target）、CMake ≥ 3.20 和 C++ 工具链（Windows MSVC 2022；Linux gcc/clang + Ninja + X11 头文件）：

```sh
python -B desktop/scripts/setup.py
```

`setup.py` 幂等，只会重写 `desktop/moon.pkg` 的 `// BEGIN/END gen-link-config` 标记块（含相对 `.mooncakes/...` 链接参数、`"allow-experimental-packages": ["moonbitlang/core/archive/zip"]` 和 `"native-stub": ["perf_stub.c"]`），不会写本机绝对路径。升级 `bui` 版本、换 OS 或清理 `.mooncakes` 后重跑一次。

## 运行

在仓库根用 `moon -C desktop ...`，或先 `cd desktop` 再执行 `moon ...`（相对 `cc-link-flags` 依赖 cwd 为模块根 `desktop/`）：

```sh
# 交互式原生窗口（默认 1440x900，支持 --size WxH 和 --font 字体族）
moon -C desktop run . --target native --release -- --live
moon -C desktop run . --target native --release -- --live --size 1824x1000

# 无窗口场景截图（从任意 cwd 运行均可找到内置封面）
# --state 可选：discover_list（默认）、discover_search、detail_botw、detail_uninstalled、
#   library、downloads、settings、modal_install、proto_confirm（网页唤起确认弹窗预览）
moon -C desktop run . --target native --release -- --state detail_botw --out detail.png

# 直接带深链参数启动（首次运行 --live 时在应用内处理；若已有实例则转发给已有窗口）
moon -C desktop run . --target native --release -- --live --deeplink "switchrecomp://open?repo=peiikai%2FLASRecomp"
moon -C desktop run . --target native --release -- --live "switchrecomp://open?repo=peiikai%2FLASRecomp"
```

`--live` 支持的启动参数：`--size WxH`、`--font FAMILY`、`--deeplink URL`（或位置参数 `switchrecomp://...`）、`--ipc-port N`（或环境变量 `SWITCHRECOMP_IPC_PORT`）、`--no-ipc`（关闭单实例转发/监听）、`--fake-input`（不用原生输入岛）。下载保存目录、安装根目录与限速在设置页/安装弹窗查看或修改并本地持久化（下载保存目录默认 `%USERPROFILE%/Downloads/SwitchRecomp`）。

## 当前真实完成度

- **目录与浏览**：全量 3,430 款游戏 / 8,271 个 GitHub 仓库快照离线内嵌；分类、平台、关键词过滤、列表/网格、排序与键盘选择可用；列表分页上限默认 60 条按需加载更多，Map O(1) 查找与预排序索引保障大列表流畅度。
- **官方 Releases**：打开安装弹窗（窗口联网模式）实时请求 `api.github.com/repos/<owner>/<repo>/releases`，展示真实 tag、上传构建资产、平台/格式标签、真实大小与 SHA-256 来源；过滤 `Source code` 和校验清单文本，提供仓库页与 Release 网页外链。未认证 GitHub API 限流为 60 次/小时/IP（有自持内存缓存），限流时给出明确提示并可网页打开。
- **真实下载与哈希**：`DlcEngine` 协程真实下载到用户目录（默认 `%USERPROFILE%/Downloads/SwitchRecomp`，不硬编码 `D:` 路径），UI 并发上限 2；支持暂停（保留 `.part`）/续传（HTTP Range）、取消（删 `.part`）、重试、移除、清除已完成（保留最终文件）。官方提供 SHA-256 时核对通过才改名落盘并写 `.sha256` sidecar；官方未提供哈希时仍计算并显示本地哈希，但文案如实提示“官方未提供哈希”。
- **安装与启动**：`.zip` 且“自动解压 ZIP 构建”开启时下载核对后自动安全解压到独立版本目录并定位 `.exe`（找不到可执行文件时启动回退为打开所在文件夹）；非 `.zip` 或关闭自动解压时记录下载文件（单文件 `.exe` 可直接拉起）。`VerifyFiles` 真实重算原始包 SHA-256 并与安装记录核对，结果在详情页持久显示。卸载仅移除库记录并持久化，**不删除磁盘文件**。
- **本地持久化**：默认目录 `%LOCALAPPDATA%/SwitchRecomp`（可用环境变量 `SWITCHRECOMP_STATE_DIR` 覆盖，方便测试隔离）：
  - `library_state.json`：星标与安装记录（首次读取合并完成后才开启写盘门闩，不会用启动空状态覆盖旧文件）。
  - `queue_state.json`：限速、下载目录、`persist_queue` 开关与未完成下载任务；重启后恢复为排队任务，按本地 `.part` 大小断点续传。
- **设置页真实开关**：自动解压 ZIP 构建、优先推荐 Windows 构建（改变弹窗资产排序）、记住未完成下载队列、限速档位（不限速 / 5M / 10M / 20M）与网页端唤起开关，均真实生效。
- **网页端唤起 `switchrecomp://`**：
  - 链接格式：
    - `switchrecomp://open?repo=<owner/repo>`（兼容 `release?repo=`、`repo/owner/name` 路径形式）：定位收录游戏详情并打开该项目官方 Release 弹窗。
    - `switchrecomp://download?url=<官方资产URL编码>&repo=<owner/repo>&name=<可选文件名>&sha256=<可选64hex>`：严格限定 `https://github.com/<该repo>/releases/download/...`，**只弹应用内确认卡，默认焦点在「取消」，绝不静默下载**。
    - `switchrecomp://focus`（别名 `show`）：收到唤起提示，并在主线程调用 `host.request_focus()` 请求还原最小化/隐藏并前置聚焦主窗口（受 Windows 前台锁或 WM 策略约束时不保证一定抢到前台）。
  - 所有链接的 `repo` 都必须在 SwitchRecomp 收录清单内，URL 参数必须百分号解码后仍满足白名单。
  - 浏览器能唤起的前提：已安装本客户端并在 **设置 → 网页端唤起协议** 手动点击「启用网页唤起」（写入 `HKCU\Software\Classes\switchrecomp`，当前用户免管理员权限；Linux 写用户 `.desktop` + `xdg-mime`）。未手动启用前 OS 不会关联该协议。
  - 单实例转发：默认监听 `127.0.0.1:39271`（`--ipc-port N` 或 `SWITCHRECOMP_IPC_PORT` 可改，`--no-ipc` 关闭）。启动选举**先 bind 后 connect**：主实例 bind 立即监听就绪（无需先等 connect 超时）；副进程 bind 失败后再 connect 已监听的主实例，转发链接后立即自关退出（`exit 0`），副进程不加载配置/库文件、不派生 `reg.exe`。主实例 `accept` 循环并发处理连接（每连接独立协程、单连接读超时 1.5s），慢客户端/端口扫描不会阻塞后续唤起；链接到达后经 `host.post_cmd` 立即驱动 `update`（窗口最小化无人按键也能即时消费并还原聚焦）。监听 socket 在任务组 `group.add_defer` 中延迟关闭（后台任务均 `no_wait=true`），保证 Windows IOCP 正常收尾、关窗不挂死。

## 合规边界

- 只索引/下载社区移植项目官方仓库的 GitHub Releases 构建产物；不提供、不索引、不引导下载游戏 ROM/ISO、密钥、固件、破解补丁或第三方网盘整合包。
- GitHub 自动打包的 `Source code`（zip/tar.gz）始终隐藏且不会拼成下载链接；区分可执行构建、移动端/主机目标资产与校验文本。
- 不提供或伪造桌面快捷方式、托盘常驻、远端 `manifest.json` 同步等未实现功能；界面文案与开关均对应真实行为。

## 数据快照更新与网站清单

在仓库根执行：

```sh
# 重新生成桌面端离线 data_gen.mbt（3,430 游戏 / 8,271 仓库 TSV 分块），并刷新 public/desktop/catalog.json
npm run desktop:snapshot
```

普通 `npm run prebuild` 只额外生成 `public/desktop/catalog.json`（JSON v2，`v: 2`，已 gitignore，供线上静态分发/后续在线同步），**绝不向 `desktop/` 写文件**，干净 checkout 无 `desktop/` 目录也能正常执行。EdgeOne 部署时 `scripts/prepare-edgeone-assets.mjs` 会把 `.edgeone/assets/desktop/catalog.json` 拆成 ≤256 KiB 的分片到 `desktop/catalog/`（`manifest.json` 记录 `bytes`/`sha256`/`parts`，拼接原始字节即还原原 JSON），避免平台静态上传器因单文件过大超时。网站 `public/detail.css` 与静态详情页生成脚本含 `switchrecomp://open?repo=...` 链接。

## 自动化自检

在仓库根执行：

```sh
python -B desktop/scripts/verify.py                    # release 构建 + 9 套件 + 7 场景截图 + live IPC 门禁
python -B desktop/scripts/verify.py --debug           # debug 构建
python -B desktop/scripts/verify.py --keep-shots shots # 保留 7 张场景 PNG 到 desktop/shots（gitignored）
python -B desktop/scripts/verify.py --no-build --keep-shots desktop/_build/shots
python -B desktop/scripts/verify.py --no-live-ipc      # 无桌面会话环境跳过真实窗口项
```

`verify.py` 设置 `BUI_CHECK_DAMAGE=1` 并断言所有套件与真实窗口用例 `damage missed` 计数为 0：

| 套件 | CLI 参数 | 当前通过规模 |
|---|---|---|
| `interact` | `--interact` | `pass=15 fail=0` |
| `interact_native` | `--interact --native-input` | `pass=16 fail=0`（含原生输入框中文输入） |
| `ux_test` | `--ux-test` | `pass=42 fail=0` |
| `engine_test` | `--engine-test` | `ENGINE SELFTEST SUMMARY pass=47 fail=0`（本地回环 HTTP） |
| `gh_meta_test` | `--gh-meta-test` | `GH META SELFTEST SUMMARY pass=15 fail=0`（本地回环 HTTP） |
| `tea_dl_test` | `--tea-dl-test` | `TEA DL SELFTEST SUMMARY pass=36 fail=0`（回环 TEA + 真引擎集成） |
| `ze_test` | `--ze-test` | `ZE SELFTEST SUMMARY pass=97 fail=0`（含 Zip Slip/bomb/symlink/CRC 回滚） |
| `lib_test` | `--lib-test` | `LIB SELFTEST SUMMARY pass=54 fail=0`（安装库/解压/哈希/启动/协议 TEA） |
| `proto_test` | `--proto-test` | `PROTO SELFTEST SUMMARY pass=114 fail=0`（纯同步白名单解析） |

除上述 9 套件与 7 张场景 PNG 外，默认还运行 `live_ipc` 真实 `--live` 窗口门禁（独立临时 `SWITCHRECOMP_STATE_DIR` 与随机回环端口）：
- 窗口可见与 bind-first IPC 监听就绪；
- 主窗口最小化并挂着一个不发数据的 stall TCP 连接时，副进程 `--live switchrecomp://focus` 转发后自退，主进程**在无任何额外按键/鼠标输入下** 3 秒内自动还原（直接回归验证 `host.post_cmd` 即时唤醒与并发连接处理）；
- 第二次无 stall 转发同样 `rc=0` 且主进程存活；主窗口 `WM_CLOSE` 后限时 `rc=0` 干净退出，`damage missed=0`。

以上全部离线（只连 `127.0.0.1` 回环）、不访问真实 GitHub API、不写真实用户配置目录、不写真实注册表。改交互时同步维护 `--ux-test`/`--interact` 用例（当前固定 42/15/16 项），不能靠删测试过门禁；新增普通源码自检文件不要命名为 `*_test.mbt` 或 `*_wbtest.mbt`。

## 键盘与交互约定

- 应用快捷键统一走 `ux_kit.mbt` 的 `key_to_cmd` 单一 `@sub` keydown 通道：保留 `k.is_composing()` 直接忽略；普通字母除未聚焦时 `/` 外不做全局映射，不抢输入框字符；保留搜索框 `.prevent_key_default(["Escape", "ArrowUp", "ArrowDown", "Tab", "Enter"])`。
- 分层 `Escape` 顺序：关弹窗 → 关排序菜单 → 详情页返回 → 清空聚焦输入框 → 取消搜索框焦点 → 清搜索词 → 清分类/平台筛选。
- AntD Select 式排序菜单：方向键移动、Enter 提交关闭、Esc 只关菜单；弹窗 `Tab`/`Shift+Tab` 在按钮间循环、`Enter` 触发当前焦点按钮（协议确认弹窗默认焦点在「取消」）。
