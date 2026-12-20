/**
 * 多项目游戏的横向对比说明，按项目 id 索引。
 * 项目数 ≥ 2 的游戏详情页会展示对比表。
 */
export const projectNotes: Record<string, string> = {
  // 塞尔达传说：智慧的再现
  "eow-recomp": "早期版本，Win / Linux / Mac / Android",
  "retri-recomp": "完成度更高，含 Apple Silicon MetalFX 与移动端 nightly",
  // 塞尔达传说：织梦岛
  "las-recomp": "主力版本，支持 8K 与超宽屏，Win / Linux / Mac",
  "zlaa-android": "Android 专用，适合移动端",
  // 塞尔达传说：旷野之息
  "savage-wind": "主力版本，Windows / Linux，AI 辅助开发",
  "botw-android": "Android 原生，触屏可玩",
  "mac-native-games": "Mac 通用构建工具，覆盖多款游戏",
  // 塞尔达传说：王国之泪
  "totk-pc": "最成熟，Vulkan 渲染，Windows / Linux",
  "ultra-tears": "Steam Deck 友好，支持 1.4.3",
  "totk-weeping": "Windows 原生，支持 DLSS 与高帧率",
  "totk-droid": "Android，触屏与宽屏支持",
  "totk-mobile": "Apple Silicon Mac / iPad / iPhone",
  "totk-android": "Android，按屏幕分辨率渲染",
  "totk-linux": "Linux / Steam Deck 专用",
  "totk-ios": "iPhone / iPad 实验版",
  // 塞尔达传说：时之笛
  "oot-hookshot": "功能最全，内置菜单、帧生成与升频，首选",
  "oot-recomp": "老牌版本，社区资料多，更新节奏放缓",
  "oot-relink": "较新，构建流程简单，适合尝鲜",
  "oot-greenkid": "Mac（Apple Silicon）专用构建工具",
  "oot-ios": "iPhone / iPad，需在 Mac 上构建",
  "oot-echora": "实验性，Windows / Linux 双平台",
  "oot-pc-recomp": "早期版本，覆盖 Windows / Linux",
  // 超级马力欧：奥德赛
  "smo-recomp": "早期源码版本，暂无公开发布",
  "smo-pc-recomp": "高帧率、4 倍分辨率与 DLSS / FSR / XeSS",
  "smo-rwwo": "1.0.0 专用，高分辨率与现代手柄",
  "powerful-moon": "Power Moon 分支，带安装器与 120 帧修复",
  // 超级马力欧兄弟 惊奇
  "wonder-recomp": "Windows / macOS / Android，MoltenVK 转译",
  "super-wonders": "基于 DKB / TotK 重编译，带 F1 菜单",
  // 马力欧卡丁车 世界
  "mkw-recomp": "主力版本，Windows / Linux",
  "mkw-thwomp": "基于 mkw-recomp 的整合版",
  "mkw-kartnative": "Apple Silicon Mac，可完成整场大奖赛",
  // 宝可梦 Let's Go
  "letsgo": "Windows 原生，基于 LAS Recomp",
  "letsgo-android": "Android 层，世界与战斗可用，文字待完善",
  // 猎天使魔女 3
  "witch-time": "老牌版本，60 FPS / 4K / 超宽屏",
  "bayo3-recomp": "PC / Steam Deck / Android，Vulkan 后端",
  // 密特罗德 究极 4
  "mp4-recomp": "Linux 专用实验构建",
  "mp4-jaigner": "Windows，可玩至开场，面向 Switch 1 最终版",
  // 异界锁链
  "astral-chain-pc": "Windows 安装脚本，已测试至第一章",
  "ac-recomp": "macOS 实验版，第一章 30 FPS",
  // 异度神剑 2
  "xc2-recomp": "研究项目，附移植笔记与工具",
  "xc2-akshar": "主力版本，可玩到新游戏开场",
  "xc2-ns2": "Switch 2 版，Windows + Vulkan，0.3.1",
  // 星际火狐
  "space-animals-recomp": "Switch 2 版，Windows 原生",
  "starfox-vulkan": "Vulkan 后端 PC 版",
  // 火焰纹章 Engage
  "fe-engage": "基础版本，Windows 原生移植",
  "engage-imalti0r": "DLSS + 4K + 简中 UI，功能最全",
  // 火焰纹章 Fortune's Weave
  "fefw-recomp": "Goldoire 分支，Windows 原生",
  "fefw-metrist": "394 Star，与 Goldoire 分支并行更新",
  "fefw-may22es": "社区分支，需自备转储",
  // 异度神剑 3
  "xc3-recomp": "主力版本，可玩主线与 4 个 DLC",
  "xc3-android": "Android 掌机移植，早期版本",
  // 密特罗德 究极 猎人
  "mph-recomp": "Windows 主力版本，290 Star",
  "hunters-android": "双屏 Android，AYN Thor 参考设备",
  // 斯普拉遁 3
  "inkypaint-recomp": "Windows 早期实验版，基于 ScarletNX",
  "inksplash3-recomp": "Linux 探索项目，验证阶段",
  // 马力欧派对 3
  "mp3-n64hub": "支持 PC 与网页运行，30 Star",
  "mp3-rainchus": "社区分支，Windows 构建",
  // 动物森友会：城市人
  "city-folk-recompiled": "主力版本，359 Star 近亲项目作者",
  "accf-recomp": "基于 DolRecomp 的早期版本",
  // 班卓熊大冒险
  "banjo-recomp": "主力版本，2145 Star，全平台",
  "banjo-jiggies": "大型 mod 版本《Jiggies of Time》",
  "banjo-nostalgia": "大型 mod 版本《Nostalgia 64》",
  // 马力欧卡丁车 64
  "mk64-recomp": "主力版本，支持分屏与联机",
  "mk64-reloaded": "高清材质增强，兼容 Recomp / Dolphin",
  // 完美黑暗
  "pd-xbla": "XBLA 重制版，Windows 原生",
  "pd-n64hub": "N64 原版，支持网页运行",
  "pd-remaster": "2010 Remaster 版，ReXGlue",
  // 黄金眼 007
  "ge-recomp": "主力版本，946 Star，支持宽屏高帧率",
  "ge-xbla": "XBLA 重制版，画面更好",
  "ge-mac-linux": "Mac / Linux 专用构建",
  "ge-bean": "XBLA 版另一实现，探索阶段",
  // 路易吉洋馆 2
  "lm2-recompiled": "Win / Linux 双平台，需欧版 ROM",
  "lm2-mansion2": "4K / 120 FPS 分支",
  // 塞尔达无双：封印战记
  "hwaoi-recomp": "Windows 实验版，需固定 60 FPS",
  "hwaoi-decomp": "Win / Linux 整合包，RecompLauncher 就绪",
  "hwaoi-android": "Android 原生移植，移动端尝鲜",
  // 宝可梦传说 Z-A
  "lza-recomp": "Windows 主力，同时覆盖《传说 阿尔宙斯》",
  "plza-recomp": "Linux 便携 AppImage，解压即用",
  // 朋友聚会：梦想生活
  "tomodachi-recomp": "Windows 主力，仅含工具与运行时",
  "tomodachi-ltd-recomp": "Linux Alpha，需自行构建",
  // 黄昏血族
  "duskbloods-afterglow": "Linux 优先，Windows 规划中",
  // 马力欧卡丁车 8 豪华版
  "racing-8-dx": "主力版本，FSR 3.1 与帧生成",
  "mk8-dougchansan": "独立原生运行时，蘑菇杯约 60 FPS",
  // 马力欧卡丁车 世界（kart-recomp）
  "mkw-kart-recomp": "Win / Linux，支持 1.0.0 与 1.8.0",
  // Conker's Bad Fur Day
  "conker-bfd-recomp": "Conker64Recomp 版，Windows",
  "conker-bfd-sciaschi": "独立实现，348 Star",
  // Conker: Live & Reloaded
  "conker-lr-recomp": "rashevskyv 分支，Win / Linux",
  "conker-lr-mabec": "带启动器，最高 240 FPS 与联机",
  // Jet Force Gemini
  "jfg-recomp": "VibinToast 版，Win / Linux",
  "jfg-tk22": "另一实现，强化鼠标键盘支持",
  // New 宝可梦随乐拍
  "new-snap-recomp": "早期重编译，Windows",
  "new-snap-maty": "社区分支，基于 AC / TotK Recomp",
  // 滑板 3
  "skate3-recomp": "主力版本，Win / Linux / macOS",
  "skate3-5c8": "增强分支，联机与 SteamVR",
  // 大金刚 64
  "dk64-recomp": "596 Star，RT64 渲染增强",
  // 恶魔城：月下夜想曲
  "sotn-symphony": "1.1k Star，PSX 原版",
  "sotn-nocturne": "XBLA 版，Win / Linux",
  // 失落的奥德赛
  "lost-odyssey-recomp": "实验阶段，Windows 原生",
  // 但丁地狱
  "dantes-inferno-recomp": "ReXGlue 重编译，Windows",
  // 神鬼寓言 II
  "fable2-recomp": "AI 辅助开发，尚未完整验证",
  // GTA：罪恶都市传奇
  "gtavcs-recomp": "Win / Linux 原生",
  // 金刚
  "king-kong-recomp": "Xbox 360 版移植",
  // 路易吉洋馆
  "luigis-mansion-recompiled": "Win / Linux / macOS，最高 320 帧插值",
  // 永恒黑暗
  "eternal-darkness-recomp": "仅支持欧版光盘，高清材质与高帧率",
  // 永恒的阿卡迪亚
  "skies-of-arcadia-recomp": "Win / Linux / macOS / Android，自研 GC 硬件层",
  // F-Zero GX
  "f-zero-gx-recomp": "源码构建，Win / macOS / Android，可选 VR",
  // 马力欧卡丁车：双重冲击
  "mario-kart-double-dash-recomp": "源码构建，Win / macOS / Android",
  // 卡比飞天赛车
  "kirby-air-ride-recomp": "Windows 版，内置联机服务器，City Trial 8 人",
  // 战神
  "god-of-war-recomp": "Windows 实验版，需自备 PS2 美版镜像",
  // 星球大战：帝国阴影
  "sote-recomp": "Windows 0.9.8 可玩，Linux 为实验构建",
  // 大乱斗 X
  "brawl-recomp": "Windows / Linux，支持 Wii 改版与 120 帧插值",
  // 新超马 Wii
  "nsmbw-recomp": "Win / Linux / Android，支持 4 人联机",
  // 战争机器
  "gears-of-war-recomp": "四部曲合集，Windows，支持 5K 与超宽屏",
  // 蜘蛛侠：时间边缘
  "spiderman-edge-of-time": "Win / Linux / macOS 全平台正式版",
  // 黑暗
  "the-darkness-recomp": "Win / Steam Deck，DX11 原生渲染",
  // 午夜俱乐部
  "midnight-club-la-recomp": "Windows 1.0.14 稳定版，另有 PS5 版",
  // 忍者龙剑传 II
  "ninja-gaiden-2-recomp": "Win / Linux，Vulkan 渲染与 8 倍缩放",
  // 极品飞车：最高通缉
  "nfs-most-wanted-recomp": "Win / Android，自研 Vulkan 渲染器",
  // 辛普森一家
  "simpsons-game-recomp": "Win / Linux / Android 预览，D3D12 与 Vulkan",
  // 使命召唤 3
  "cod3-recomp": "Windows 单人模式，实验性构建",
  // 索尼克：释放
  "sonic-unleashed-recomp": "Win / Linux / macOS，1.0.3 正式版",
  // 索尼克 2006
  "sonic-2006-recomp": "Win / Linux / macOS，修复原版问题",
  // 索尼克：色彩
  "sonic-colors-recomp": "Win / Linux，需欧版光盘",
  // 寂静岭：暴雨
  "silent-hill-downpour-recomp": "Windows，1080p / 60 帧稳定版",
  // 现代战争 2
  "cod-mw2-recomp": "Win / Linux，含联机包",
  // 山脊赛车 6
  "ridge-racer-6-recomp": "Windows 0.1.5，自带启动器",
  // 密特罗德 究极 3
  "metroid-prime-3-recomp": "Win / Linux，含三部曲插件",
  // 龙腾世纪：起源
  "dragon-age-origins-recomp": "Win / Linux，安装器与 AppImage",
  // 生化危机 4
  "re4-wii-android": "Android 专用，Wii 体感瞄准",
  // 光环：致远星
  "halo-reach-recomp": "Linux 可玩，Windows 构建完善中",
  // 极限竞速：地平线 2
  "forza-horizon-2-recomp": "Android APK，0.4.5.1",
  // 杀戮地带
  "killzone-recomp": "Windows 0.1.7-alpha，键鼠瞄准",
  // 勇者斗恶龙 VIII
  "dq8-recomp": "Win / macOS / Linux，需约 8GB 空间",
  // 神之手
  "god-hand-recomp": "Windows 原生移植，需自备光盘",
  // 密特罗德：另一个 M
  "other-m-recomp": "Win / Linux / macOS / Android，1.0.0",
  // 铁拳 6
  "tekken-6-recomp": "Windows 构建器，0.9.4",
  // 雷曼 3 HD
  "rayman-3-hd-recomp": "Win 正式 / Linux 实验，1.4.0",
  // 除暴战警
  "crackdown-recomp": "Windows 正式，Linux 实验，0.6.2",
  // 丧尸围城 2：Case Zero
  "dead-rising-2-case-zero-recomp": "Win / Linux / macOS，1.1.3 完整可通关",
  // 战地：叛逆连队
  "battlefield-bad-company-recomp": "Windows 1.4.0，D3D12 渲染",
  // 瓦力欧世界
  "wario-world-recomp": "Windows 1.0，支持 HDR",
  // 星际火狐：突袭
  "starfox-assault-recomp": "Win / Linux，0.2.15",
  // 雇佣兵
  "army-of-two-recomp": "Windows 1.6.0，支持在线合作",
  // 战争机器 2
  "gears-of-war-2-recomp": "Win / Linux / Android，自研原生渲染器",
  // WET
  "wet-recomp": "Win / Linux，0.6.0",
  // 侠盗银河
  "rogue-galaxy-recomp": "Windows 0.3.0，需约 16GB 空间",
  // 时空分裂者 2
  "timesplitters-2-recomp": "Win / Linux，1.3.2，含在线联机",
  // WWE HCTP
  "wwe-hctp-recomp": "Windows 0.3.7",
  // 极品飞车：碳化
  "nfs-carbon-recomp": "Android APK，0.3.12",
  // 罗马之影
  "shadow-of-rome-recomp": "Windows 2.9.5，完整可通关",
  // 吉他英雄 II
  "guitar-hero-ii-recomp": "Win / Linux / macOS，0.9.1",
  // 索尼克与暗黑骑士
  "sonic-black-knight-recomp": "Win / Linux，1.0.1 正式版",
  // 宝可公园 2
  "pokepark-2-recomp": "Win / Linux / macOS / Android，0.4.2-alpha",
  // 鬼泣
  "dmc-recomp": "Windows 0.1.0-alpha，需自行构建",
  // 烈火战车：黑
  "twisted-metal-black-recomp": "Win / Linux，0.6.0",
  // 风之杖 HD
  "wind-waker-hd-recomp": "Win / Linux / macOS / Android，0.5.2",
  // Driveclub
  "driveclub-recomp": "Win / Linux，0.4.2",
  // 暗影刺猬
  "shadow-the-hedgehog-recomp": "Win / Linux，1.0.1",
  // 龙背上的骑兵 3
  "drakengard-3-recomp": "Win / Linux / macOS，0.5.0-alpha",
  // GTA V
  "gtav-recomp": "Android APK，0.5.0",
  // 恶魔之魂
  "demons-souls-recomp": "Win / Linux / macOS，2026.11.22",
  // 生化危机：代号维罗妮卡
  "re-code-veronica-recomp": "Windows，2.1.0",
  // 战神：登天之路
  "gow-ascension-recomp": "Windows，0.2.0",
  // 瑞奇与叮当：毁灭工具
  "ratchet-tod-recomp": "Windows，1.3.0",
  // 抵抗：灭绝人类
  "resistance-fom-recomp": "Windows，0.3.1-beta",
  // 宝可梦竞技场
  "pokemon-stadium-recomp": "Windows，0.4.7-beta",
  // 最终幻想战略版 Advance
  "ffta-recomp": "Win / Linux / Android，2.2",
  // 声名狼藉 2
  "infamous2-recomp": "Windows，0.1.47",
  // 如龙：见参！
  "yakuza-kenzan-recomp": "Win / Linux，1.0.2",
  // 跑车浪漫旅 5
  "gt5-recomp": "Windows，0.1.119",
  // 灵魂能力 II
  "soulcalibur2-recomp": "Win / Linux / macOS / Android，测试版",
  // 水上摩托 64
  "wave-race-64-recomp": "Win / Linux，1.0.2",
  // 飞行俱乐部 64
  "pilotwings-64-recomp": "Win / Linux，0.1.1",
  // 火焰纹章：圣魔之光石
  "sacred-stones-recomp": "Win / Android，0.1.20",
  // 龙珠 Z：布欧的愤怒
  "buus-fury-recomp": "Windows，0.0.10",
  // 飞行俱乐部：度假胜地
  "woohoo-flight-school": "Win / Linux，0.1.2",
  // 超级马力欧 3D 乐园
  "sm3dl-recomp": "Win / Linux，1.1.10",
  // 真·女神转生 IV
  "smt4-recomp": "Windows，0.1.10",
  // 新 超级马力欧兄弟 2
  "nsmb2-recomp": "Windows，1.1.4",
  // 蓝刺
  "blue-stinger-recomp": "Windows，0.9.7",
  // 炸弹人 Online
  "bomberman-online-recomp": "Win / Linux / macOS，2.0.0",
  // 灵魂能力（DC）
  "soulcalibur-dc-recomp": "Windows，源码构建",
  // 街头霸王 Alpha 3
  "sfa3-recomp": "Win / Linux，0.2.17",
  // 龙珠 Z：悟空的遗产
  "dbz-log-recomp": "Windows，0.0.6",
  // 恶魔城：晓月圆舞曲
  "aria-of-sorrow-recomp": "Windows，0.1.0 预览",
  // 指环王：王者归来
  "lotr-rotk-recomp": "Windows，0.3.3",
  // 耀西与不可思议的图鉴
  "yatmb": "Windows，0.1.2",
  // 战神：奥林匹斯之链
  "gow-psp-recomp": "Win / macOS，1.6.0",
  // 第三次生日
  "the-3rd-birthday-recomp": "Windows，0.9.20",
  // 山脊赛车 PSP
  "ridge-racer-psp-recomp": "Windows，beta1.4",
  // 杀戮地带：解放
  "killzone-liberation-recomp": "Win / macOS，源码构建",
  // 反重力赛车：纯正
  "wipeout-pure-recomp": "Win / macOS，0.2.0",
  // 梦幻之星携带版 2 无限
  "psp2i-recomp": "Win / Android，构建版",
  // Fighters Megamix
  "fighters-megamix-recomp": "Win / Linux / macOS，0.2.1",
  // 光明力量 III
  "sfiii-recomp": "Win / Linux / macOS，0.9.2",
  // 战神 II HD
  "gow2-hd-recomp": "Windows，工作集",
  // 巴洛克
  "baroque-recomp": "Windows，源码构建",
  // 马力欧派对 超级明星
  "mps-recomp": "Windows，v1.0.0",
  // 潜龙谍影：孪蛇
  "mgs-twin-snakes-recomp": "Windows，源码构建",
  // 女神异闻录 2：罚
  "persona-2-ep-recomp": "Win / Linux，WIP",
  // 涂鸦小子未来版
  "jsrf-pc": "Win / Linux，源码构建",
  // 跑车浪漫旅 3 A-Spec
  "gt3-revisited": "Win / Linux / macOS，源码构建",
  // 光神话：帕尔提娜之镜
  "uprising-recompiled": "Win / macOS / Linux，源码构建",
  // 捉猴啦
  "ape-escape-recomp": "Windows，源码构建",
  // 汤姆巴！
  "tomba-recomp": "Windows，源码构建",
  // 洛克人 X6
  "mega-man-x6-recomp": "Windows，源码构建",
  // 游戏王：被封印的记忆
  "ygo-fm-recomp": "Windows，源码构建",
  // 兽化格斗 2
  "bloody-roar-2-recomp": "Win / Linux，源码构建",
  // 大力士
  "hercules-recomp": "Windows，源码构建",
  // 洛克人 X4
  "mmx4-recomp": "Windows，源码构建",
  // 铁拳 3
  "tekken3-recomp": "Windows，预览版",
  // 女神侧身像
  "valkyrie-recomp": "Windows，源码构建",
  // 放浪冒险谭
  "vagrant-story-recomp": "Windows，源码构建",
  // 最终幻想 战略版
  "fft-recomp": "Windows，源码构建",
  // 虹吸战士 2
  "syphon-filter-2-recomp": "Windows，实验版",
  // 风之克罗诺亚
  "klonoa-recomp": "Windows，源码构建",
  // 山脊赛车 4
  "rr4-recomp": "Windows，源码构建",
  // 横冲直撞 3
  "burnout-3-recomp": "Win / Linux / macOS，源码构建",
  // BLACK
  "black-xbe-recomp": "Windows，源码构建",
  // 马力欧卡丁车 DS
  "mario-kart-ds-recomp": "Windows，源码构建",
  // 瓦力欧大陆：摇晃！
  "wario-land-shake-recomp": "Windows，测试构建",
  // 任天堂明星大乱斗 特别版
  "ssbu-recomp": "Windows，工具与运行时",
  // 极品飞车：最高通缉
  "nfsmw-speedbreaker": "Win / Linux / macOS，Steam Deck 友好",
  // 战神（原生 PC 重编译）
  "gow-native-pc": "Windows，60 FPS，含汉化",
  // 战神（PC 移植版）
  "gow-pc-port": "Win / Linux，OpenGL 渲染",
  // Hybrid Heaven
  "hybrid-heaven-dg": "Windows，源码构建",
  // 罪与罚
  "snp-n64recomp": "Windows，进行中",
  // 时之笛
  "oot-jonbdev": "Windows，光线追踪与插帧",
  // 新宝可梦随乐拍
  "new-snap-finalpantasy": "Windows，4K / 144 FPS",
  // 街头霸王 Alpha 3
  "sfa3-psxrecomp": "Windows，源码构建",
  // 恶魔城：月下夜想曲（土星）
  "sotn-saturn": "Windows，实验工程",
  // 烈火战车 4
  "tm4-recomp": "Windows，源码构建",
  // Wild 9
  "wild9-recomp": "Windows，宽屏与模组",
  // 破坏者
  "disruptor-recomp": "Win / Linux，60 FPS",
  // 玩具总动员 2
  "toy-story-2-recomp": "Windows，需自备 BIOS",
  // 异形：复活
  "alien-resurrection-recomp": "Windows，现代渲染",
  // 义警 8
  "vigilante-8-recomp": "Windows，v1.1 最终版",
  // 蜘蛛侠（2000）
  "spider-man-2000-recomp": "Windows，已归档",
  // 数码宝贝世界 2003
  "digimon-world-2003-recomp": "Windows，源码构建",
  // 武士之刃 2
  "bushido-blade-2-recomp": "Windows，实验版",
  // 洛克人 DASH 2
  "mega-man-legends-2-recomp": "Windows，实验版",
  // 猎头者
  "headhunter-recomp": "Windows，C++20",
  // 细胞分裂：双重间谍
  "scda-recomp": "Windows，源码构建",
  // 密特罗德 究极
  "metroid-prime-vr": "Win + Quest，VR 移植",
  // 密特罗德 究极 2
  "metroid-prime-2-vr": "Win + Quest，VR 移植",
  // 索尼克英雄
  "sonic-heroes-recomp": "Switch 优先，PC / 移动端 WIP",
  // 星际火狐：冒险
  "pocket-hollow": "Android ARM64，Vulkan",
  // Geist
  "geist-recomp": "Windows，8x 分辨率",
  // 数码宝贝 格斗竞技场 2
  "digimon-ra2-recomp": "Win / Linux，OpenGL 3.3",
  // P.N.03
  "pn03-winport": "Windows，Vulkan / D3D11",
  // NFL Blitz 2003
  "nfl-blitz-2003-pc": "Win / Linux，源码构建",
  // 黄昏公主 HD
  "tp-hd-recomp": "macOS（Apple Silicon），Metal",
  // 英雄萨姆：次世代遭遇战
  "serious-sam-ne-recomp": "Windows，x64 重编译",
  // 生化危机 4
  "re4-native-port": "Android arm64，实验性",
  // 索尼克 释放（Wii）
  "unwiished-recomp": "Windows，源码构建",
  // 骷髅骑士
  "medievil-recomp": "Windows，源码构建",
  // 天诛
  "tenchu-recomp": "Windows，C# 工具链",
  // 街头霸王 EX2 Plus
  "sfex2plus-recomp": "Windows，PSXRecomp",
  // 龙战士 IV
  "bof4-recomp": "Windows，Odin 重编译",
  // 装甲核心
  "armored-core-recomp": "Win / Linux，实验版",
  // 摩托英豪
  "motoracer-recomp": "Win / Linux / macOS / PSP，4K 宽屏",
  // Urban Reign
  "urban-reign-recomp": "Windows，60 FPS / 8 人",
  // Shinobi（PS2）
  "shinobi-ps2-recomp": "Windows，含启动器",
  // Def Jam：复仇
  "def-jam-vendetta-recomp": "Windows，仅源码",
  // 变形金刚（PS2）
  "transformers-armada-recomp": "Windows，D3D12 / 240 FPS",
  // 幽灵行动 2
  "ghost-recon-2-recomp": "Windows，Vulkan / FSR 1",
  // 铁拳：暗黑复苏
  "tkdr-recomp": "Windows / WebAssembly",
  // 战神（PS2 重编译）
  "god-of-war-ps2-recomp": "Windows，PS2Recomp",
  // GTA 传奇两部曲
  "gta-stories-recomp": "Win / macOS / Android，合并世界",
  // Estacado
  "estacado-recomp": "Windows，Xbox 360 重编译",
  // 恶魔城编年史
  "castlevania-chronicles-recomp": "Win / macOS，实验版",
  // 辛普森一家：摔角
  "simpsons-wrestling-recomp": "Win / Linux，60 FPS",
  // 公路狂飙：越狱
  "jailbreak-recomp": "Windows，源码构建",
  // C-12：最终抵抗
  "c12-recomp": "Windows，含 VR 模组",
  // Point Blank
  "point-blank-recomp": "Windows，无需光枪",
  // 斯派罗
  "spyro-trilogy-recomp": "Windows，三部曲 WIP",
  // Def Jam：为纽约而战
  "def-jam-ffny-recomp": "Win / macOS，D3D11 / Vulkan",
  // 漫威终极联盟
  "mua-bundle-recomp": "Win / Linux，1 代 + 2 代合集",
  // 指环王：双塔奇兵
  "lotr-two-towers-recomp": "Windows，源码构建",
  // Daxter
  "daxter-recomp": "Windows，macOS 进行中",
  // GTA：唐人街战争
  "chinatown-wars-psp-recomp": "Win / Linux，PSP 版",
  // 极品飞车：最高通缉（Android）
  "mostwanted-android": "Android arm64，Vulkan",
  // 数码宝贝世界 3：决定版
  "dw3-definitive": "Win / Android，增强版",
  // Conker: Live & Reloaded
  "live-and-recompiled": "Windows，源码构建",
  // 极品飞车：地下狂飙 2
  "nfsu2-recomp": "Windows，pcrecomp 重编译",
  // 炸弹人 64：第二次攻击
  "pommy-recomp": "Windows，N64Recomp",
  // Rampage
  "rampage-recomp": "Windows，N64Recomp",
  // 宝可梦 随乐拍（Apple）
  "snappad": "iOS / macOS，原生移植",
  // 托尼霍克职业滑板 2（N64）
  "thps2-64-recomp": "Win / macOS，N64 版",
  // 荣誉勋章：前线
  "moh-frontline-recomp": "Windows，DolRecomp",
  // 水上摩托：蓝色风暴
  "bluestorm-recomp": "Win / macOS / Linux，含 VR",
  // 组装机器人
  "custom-robo-recomp": "New 3DS，实验版",
  // 哈利·波特与密室
  "hp-cos-recomp": "Windows，实验工程",
  // 风之杖
  "bluewake-recomp": "全平台，原生重编译",
  // 怪物猎人：自由联合
  "mhforever": "Win / macOS，静态重编译",
  // 战神：斯巴达之魂
  "gow-gos-pc": "Win / macOS，Vulkan",
  // 战场女武神 2
  "gallian-chronicles": "Windows，VC2 / VC3",
  // 灵魂能力（Dreamcast）
  "voldorium": "Win / Linux，回滚网络",
  // 太空频道 5
  "sc5-native": "Win / Linux / macOS，原生移植",
  // Vandal Hearts
  "vandal-hearts-pc": "Win / Linux，反编译移植",
  // 数码宝贝世界 2
  "dw2-pc": "Windows，反编译移植",
  // 车神
  "driver1-pc": "Windows，反编译 WIP",
  // 山脊赛车（PS1）
  "rr-pc-port": "Windows，移植脚手架",
  // 数码宝贝世界 2003（原生移植）
  "dw3-native-port": "Windows，dw3_decomp",
  // 任天堂明星大乱斗 DX
  "melee-unlocked": "Win / Linux，源码移植 + 重编译双引擎",
  // 迪迪刚赛车队
  "dkr-recomp": "Win / Linux / macOS / iOS，v1.0.17",
  // 密特罗德：萨姆斯归来
  "msr2ds": "Win / Linux / macOS / Android，4K / 144 FPS",
  // 怪物猎人 4G
  "mh4u-native": "Android / Windows，Vulkan",
  // Daytona USA
  "daytona-recomp": "全桌面 / 手机，Model 2 重编译",
  // 雇佣兵：破坏游乐场
  "mercenaries-recomp": "Windows，xboxrecomp",
  // 真人快打：少林武僧
  "shaolin-monks-android": "Android arm64，实验版",
  // 生化危机：安布雷拉历代记
  "reuc-recomp": "Win / Linux，解锁帧率与在线合作",
  // 乐高次元
  "dimensions-recomp": "Windows，原生 GPU 0.2.0",
  // 新超级马力欧兄弟 U
  "nsmbu-recomp": "全平台，四人同屏",
  // 马力欧卡丁车 7
  "mk7-recomp": "Win / Linux，v1.1.3",
  // 塞尔达传说：灵魂轨迹
  "spirit-tracks-recomp": "Win / Android，单屏 21:9",
  // 宝可梦 魂银
  "ssrecomp": "Win / Linux / macOS，已停止更新",
  // MOTHER 3
  "mother3-recomp": "Win / Linux / Android，v1.0.8",
  // 怪物猎人 3G
  "cha-cha": "Win / Linux，Android 实验版",
  // 铁甲飞龙 Orta
  "orta-recomp": "Win / Linux / Android，8x 分辨率",
  // 终极地带
  "zoe-recomp": "Windows，60 FPS",
  // 极限竞速
  "redline-recompiled": "Windows，0.3.0 alpha",
  // 玫瑰法则
  "rule-of-rose-recomp": "Win / Linux，启动器构建",
  // 最终幻想 VII
  "ff7-recomp-android": "Android ARM64，FFNx",
  // 塞尔达传说：幻影沙漏
  "phantom-hourglass-recomp": "Win / Linux / Android，8x 分辨率",
  // 世界街头赛车 2
  "pgr2-recomp": "Windows，最高 144 FPS",
  // SSX 3
  "ssx3-recomp": "Win / Linux，60 FPS",
  // 007：谁与争锋
  "007eon-recomp": "Windows，D3D12",
  // 真实犯罪：纽约城
  "true-crime-nyc-recomp": "Win / Linux，beta 6.5",
  // 最终幻想 IX
  "ff9-recomp-android": "Android ARM64，Memoria + Moguri",
  // 勇者斗恶龙 IV
  "dqiv-recompiled": "Windows，双屏合并 16:9",
  // 古惑狼：泰坦
  "mojo-recomp": "Windows，0.2.0-alpha",
  // 蜘蛛侠 2
  "sm2-recomp": "Windows，实验性",
  // Blast Corps
  "blastcorps-recomp": "Win / Linux / macOS，RT64",
  "hard-corps-uprising-recomp": "Win / Linux exp.，ReXGlue，宽屏，DLC",
  "gears-of-war-3-recomp": "Windows，D3D12，战役可玩",
  "speedbreaker-carbon": "Win / Linux / Mac，SpeedBreaker，Steam Deck",
  "doa3-recomp": "Win / Linux / Mac，D3D11/Vulkan",
  "far-cry-instincts-recomp": "Windows，D3D11",
  "crimson-skies-recomp": "Windows，XBE Recomp，1.16.0 通关",
  "otogi-recomp": "Windows，4x 分辨率",
  "tenchu-z-recomp": "Windows，WIP",
  "blood-wake-recomp": "Windows，4K，原版+Remastered",
  "bully-recomp": "Windows，ReXGlue，WIP",
  // 狂城丽影
  "haunting-ground-recomp": "Win / Linux，4K，0.1 测试版",
  // 兽化格斗 极限
  "bloody-roar-extreme-recomp": "Windows，Vulkan，60 FPS",
  // 耀西物语
  "dinotale": "Win / Linux，RT64，真宽屏",
  // 火焰纹章 觉醒
  "fe-awakening-recomp": "Win / Linux，zakuro",
  // 荣誉勋章
  "moh-psx-recomp": "Windows，键鼠 + 实验性 VR",
  // 皇牌空战 3
  "ace-combat-3-recomp": "Windows，增强 Vulkan 渲染",
  // 虚拟战士 4
  "vf4-recomp": "Windows，Naomi 2 重编译",
  // 勇者斗恶龙 IX
  "dq9-recompiled": "Windows，单屏 UI，QoL",
  // 恶魔城：苍月的十字架
  "castlevania-dos-recomp": "Windows，模块化模组",
  // 托尼霍克职业滑板 2X
  "thps2x-recomp": "Win / Linux / Android，Vulkan",
  // 疤面煞星：世界属于你
  "scarface-recomp": "Windows，D3D12，v1.3.2",
  // 模拟人生 2
  "sims2-recomp": "Win / Linux，D3D12 / Vulkan",
  // 真·女神转生 NINE
  "smt-nine-recomp": "Windows，多后端 + 中文补丁",
  // 皇家骑士团外传
  "knight-of-lodis-recomp": "全平台，原味 / 增强预设",
  // F-Zero
  "fzero-recomp": "Win / Linux / macOS，32:9",
  // 合金装备
  "mgs-recomp": "Win / Linux / macOS，v0.1.4",
  // 众神的三角力量
  "moonpearl": "Android，zelda3",
  // 索尼克大冒险 2 战斗
  "sa2b-recomp": "Windows，在线合作",
  // 鬼武者
  "genma-recomp": "Win / Linux，v0.6.1",
  // 梦幻之星在线 Episode I & II
  "pso-plus-recomp": "Windows，自由相机 + 联机",
  // 痛苦
  "suffering-recomp": "Win / Linux，D3D12 / Vulkan",
  // 怪兽大战争
  "war-of-the-monsters-recomp": "Windows，4 人同屏 + 模组",
  // 生化危机：爆发
  "re-outbreak-recomp": "Windows，在线联机",
  // 最终幻想水晶编年史：时之回声
  "ffcc-eot-recomp": "Win / Linux，16x 分辨率",
  // 滑雪板少年
  "snowboard-kids-recomp": "全平台，RT64",
  // 圣斗士星矢：冥王十二宫篇
  "saint-seiya-recomp": "Win / Linux / macOS，16:9 60Hz",
  // 50 Cent：防弹
  "50cent-recomp": "Windows，D3D12 / D3D11",
  // 最终幻想 VIII
  "ff8-recomp-android": "Android ARM64，FFNx",
  // 鬼泣 3
  "dmc3-recomp": "Android，DXVK，实验性",
  // 科林麦克雷拉力赛 2005
  "colin-mcrae-2005-recomp": "Windows，64 位 + 现代手柄",
  // 漫威复仇女神
  "marvel-nemesis-recomp": "Windows，D3D12，alpha",
  // 女神侧身像 2
  "vp2s-recomp": "Windows，原生渲染",
  // 崩溃
  "breakdown-recomp": "Windows，v0.3.0",
  // 疯狂都市 3
  "midtown-madness-3-recomp": "Win / Linux，实验性",
  // 自动模型
  "automodellista-recomp": "全平台，3x 渲染",
  // 旧共和国武士
  "kotor-recomp": "全平台，原生 C，alpha",
  // 模拟人生：纯属意外
  "bustinout-recomp": "Win / Linux，D3D12 / Vulkan",
  // BLiNX 2
  "blinx2-recomp": "全平台，高渲染倍率",
  // 暗影之塔：深渊
  "shadow-tower-abyss-recomp": "Windows，6x 分辨率",
  // Wii 派对
  "wii-party-recomp": "Win / Linux，93% 完成度",
  // 灵魂能力 III
  "soulcalibur-3-recomp": "Win / Linux，原生渲染",
  // 死或生 2 终极版
  "doa2u-recomp": "Windows，4K + Insignia 联机",
  // 虚幻竞技场 2
  "unreal-championship-2-recomp": "Windows，原生重编译",
  // 星际迷航：精英部队
  "elite-force-recomp": "全平台，合作 + Holomatch",
  // 虚拟网球
  "virtua-tennis-recomp": "Win / Linux，含续作",
  // 哈利·波特与魔法石
  "hp-philosophers-stone-recomp": "Windows，4K + 16:9",
  // 真·三国无双 5
  "dw5-recomp": "Android，Vulkan，开发中",
  // 恐龙危机 2
  "dino-crisis-2-recomp": "全平台，v0.1.4",
  // 宝可梦不可思议迷宫：探险队之空
  "pmd-sky-recomp": "全平台 + iOS，AOT",
  // 暗夜守望
  "darkwatch-recomp": "Windows，双人合作",
  // 恐龙猎人：进化
  "turok-evolution-recomp": "Windows，XISO 本地构建",
  // 恶魔城：暗黑的诅咒
  "ccod-recomp": "Windows，持续更新",
  // 机车风暴：极地边缘
  "motorstorm-ae-recomp": "Windows，4x 分辨率 120 FPS",
  // 超能力战警
  "psi-ops-recomp": "Win / Linux，D3D12 / Vulkan",
  // 蝙蝠侠：侠影之谜
  "batman-begins-recomp": "Windows，可通关，D3D12",
  // 火影忍者：终极英雄
  "naruto-ultimate-ninja-recomp": "Android，在线对战",
  // GTA：自由城故事
  "gta-lcs-recomp": "全平台，0.1.3 可玩",
  // 暗云
  "dark-cloud-recomp": "Win / Linux，BozoEngine",
  // 古惑狼 3
  "crash-3-recomp": "全平台，v0.1.4",
  // 超级马力欧乐园 2
  "sml2-recomp": "全平台，宽屏 + DX 配色",
  // 荣誉勋章：地下抵抗
  "moh-underground-recomp": "全平台，含 6DoF VR",
  // 恐龙危机
  "dino-crisis-recomp": "全平台，v0.1.4",
  // 寂静岭：起源
  "sh-origins-recomp": "Win / macOS，可通关",
  // 辐射：钢铁兄弟会
  "fallout-bos-recomp": "Windows，16:9",
  // 战斗坦克：全球突击
  "battletanx-ga-recomp": "Win / Android，RT64",
  // 潜龙谍影：掌上行动
  "mgs-po-recomp": "Windows，已进入游戏内",
  // 捉猴啦 3
  "ape-escape-3-recomp": "Windows，可玩但有崩溃风险",
  // SSX Tricky
  "ssx-tricky-recomp": "Linux，Windows 未验证",
  // 模拟人生
  "sims-recomp": "Win / Linux，D3D12 / Vulkan",
  // 马力欧网球
  "mario-tennis-recomp": "Windows，RT64",
  // 超级猴子球 豪华版
  "smbd-recomp": "Win / Linux，1.0.0 已发布",
  // G-Police
  "g-police-recomp": "Windows，双光盘运行时",
  // 机甲先锋 2
  "mechassault-2-recomp": "Windows，离线机器人对战",
  // 恐龙猎人：狂怒之战
  "turok-rage-wars-recomp": "Win / Linux，RT64",
  // 骷髅骑士 II
  "medievil-2-recomp": "全平台，psxrecomp",
  // 马克思佩恩
  "max-payne-recomp": "Win / macOS，可玩",
  // 生化危机 3
  "re3-recomp": "全平台，v0.1.4",
  // Burnout
  "burnout-recomp": "Windows，0.1.0 早期版",
  // 战地 2：现代战争
  "bf2-mc-recomp": "Windows，离线单人 beta",
  // 烈火战车 1–4
  "twisted-metal-1234-recomp": "Windows，四作统一启动器",
  // 落日骑士
  "sunset-riders-recomp": "Windows，本地四人 + 实验联机",
  // 哈利·波特与阿兹卡班的囚徒
  "hp-poa-recomp": "Windows，D3D12 可通关",
  // 噩梦鬼魅 II
  "nightmare-creatures-2-recomp": "全平台，psxrecomp",
  // 魂斗罗 ReBirth
  "contra-rebirth-recomp": "Win / Linux，WiiWare 重编译",
  // 吸血鬼之夜
  "vampire-night-recomp": "Windows，System 246 街机版",
  // 吸血鬼猎人巴菲
  "buffy-recomp": "macOS，内置 28 个成就",
  // 古惑狼赛车：团队竞速
  "cttr-recomp": "Windows，ps2-native-recomp",
  // 光环 2
  "halo-2-recomp": "Windows，60 FPS + Insignia",
  // 耀西岛
  "sma3-recomp": "Android，幽灵回放",
  // 宇宙巡航机 ReBirth
  "gradius-rebirth-recomp": "Win / Linux，WiiWare 重编译",
  // 世界车手锦标赛
  "wdc-recomp": "Windows，实验性",
  // 龙之勇者
  "dragon-valor-recomp": "Windows，无需 BIOS",
  // 忍道：戒
  "shinobido-recomp": "Win / Linux，可通关",
  // 瑞奇与叮当
  "ratchet-recomp": "Windows，安装器",
  // 闪电十一人 3
  "ie3-ogre-recomp": "Windows，NDS 重编译",
  // 泰格伍兹 2004
  "tiger-woods-2004-recomp": "Windows，宽屏 + 键鼠",
  // 毁灭全人类
  "destroy-all-humans-recomp": "Windows，开发中",
  // 猪战
  "hogs-of-war-recomp": "Windows，可通关",
  // 布偶赛车狂热
  "muppet-racemania-recomp": "Win / Linux，16:9 60 FPS",
  // 红侠乔伊
  "viewtiful-joe-recomp": "Windows，GameCube 重编译",
  // Illbleed
  "illbleed-recomp": "Windows，Dreamcast 重编译，预发布",
  // Metropolis Street Racer
  "metropolis-street-racer-recomp": "Win / Linux / macOS，Vulkan 1-8x 分辨率",
  // SSX On Tour
  "ssx-on-tour-recomp": "Win / Linux，PSP 重编译",
  // 初音未来 Project DIVA extend
  "diva-extend-recomp": "Windows，日/英/西三语，30/60 FPS",
  // 星球大战：精英中队
  "swbes-recomp": "Windows，原生键鼠，支持 Mod",
  // GTA 自由城故事（Windows）
  "gta-lcs-win-recomp": "Windows，PS2 重编译，公测阶段",
  // BLACK（Windows）
  "black-win-recomp": "Windows，Xbox 原版重编译",
  // FIFA Street
  "fifa-street-recomp": "Windows，Xbox 360 重编译，支持在线",
  // Draconus
  "draconus-recomp": "Windows，Dreamcast 重编译，Vulkan",
  // Toy Commander
  "toy-commander-recomp": "Win / Linux / macOS / iOS，Dreamcast 重编译",
  // Ecco 海豚
  "ecco-dolphin-recomp": "Linux / Windows，Dreamcast 重编译",
  // Sonic Shuffle
  "sonic-shuffle-recomp": "Win / macOS / Android，Dreamcast 重编译",
  // SF Rush 2049
  "sf-rush-2049-recomp": "Win / Android，Dreamcast 重编译",
  // 最终幻想 XIII
  "ffxiii-recomp": "Win / Linux / macOS / Android，Steam 版重编译",
  // deSPIRIA
  "despiria-recomp": "Windows，Dreamcast 重编译，内置英化",
  // 玩具兵大战
  "army-men-recomp": "Win / Linux，Dreamcast 重编译",
  // 女神异闻录 2
  "persona2-recomp": "Win / Android，PSP 双作重编译",
  // 正义联盟英雄
  "justice-league-heroes-recomp": "Windows，Xbox 重编译，D3D11 + 240 Hz 帧生成",
  // 寂静岭：孤儿
  "silent-hill-orphan-recomp": "Windows，J2ME 手机版重编译",
  // 乐克乐克
  "loco-roco-recomp": "Windows，PSP 重编译 v0.1.3 预览",
  // 火焰纹章：圣魔之光石
  "fepor-recomp": "Win / Linux / macOS，GameCube 重编译，三版本已验证",
  // 火影忍者：激斗忍者大战
  "naruto-clash-of-ninja-recomp": "Win / macOS / Linux，GameCube 重编译，6-9.5x 帧率",
  // 潜龙谍影
  "mgsone-recomp": "Windows，PS1 重编译，Vulkan 渲染，实验性",
  // 黑暗之魂 2：原罪学者
  "ds2-sotfs-recomp": "Android，Xbox 360 重编译，原生 arm64，Beta 可玩",
  // 天诛 Z
  "tenchu-z-pc-recomp": "Win / Linux，Xbox 360 重编译，D3D11 + 现代特性",
  // 战神 II（第二个项目）
  "god-of-war-2-recomp": "Windows，PS2 PAL 重编译，Vulkan 1.3，open beta",
  // 狂乱国度
  "anarchy-reigns-recomp": "Windows，Xbox 360 重编译，D3D12，Platinum 神作",
  // 生化危机：黑暗编年史
  "re-darkside-chronicles-recomp": "Win / Linux，Wii 重编译，光枪控制，Chapter 1 可玩",
  // 异度神剑 1 DE Switch 2
  "xc1de-switch2-recomp": "Windows，Switch 2 重编译，Vulkan 1.3，experimental",
  // 光明力量 Neo
  "shining-force-neo-recomp": "Windows，PS2 重编译，21:9 宽屏，60 FPS",
  // 牧场物语：动物大游行
  "harvest-moon-animal-parade-recomp": "Windows，Wii 重编译，experimental",
  // MGS 西语追加项目
  "metal-gear-solid-spanish-recomp": "Windows，西语配音，4K 60 FPS，LLVM",
  // 寂静岭 3
  "sh3-pc-recomp": "Win / Linux / Switch，原版 PC 重编译，v1.15.0",
  // 寂静岭 4
  "sh4-xbox-recomp": "Windows，Xbox 重编译，D3D12",
  // DS3 Android
  "ds3-android-recomp": "Android，PS4 重编译，v0.4 playable",
  // Sonic 06
  "sonic06-recomp": "Windows，PS3 重编译，v0.4.0，launcher 自建",
  // RE6 Android
  "re6-recomp": "Android，Switch 重编译，NVN→Vulkan，arm64",
  // RE Gaiden
  "regaiden-recomp": "Win/Android/Linux，GBC 重编译，真宽屏+手电+HD纹理",
  // RE1 HD Apple Silicon
  "re1-remake-recomp": "macOS，D3D9→Metal，arm64 原生，无 Rosetta",
  // Umbrella Chronicles Wii
  "umbrella-chronicles-recomp": "Win/Linux，Wii 重编译，光枪指针，60 FPS",
  // Sonic Advance
  "sonic-advance-recomp": "Win/Linux/macOS/Android，GBA 重编译，GBARecomp",
  // Pokemon Emerald
  "emerald-recomp": "Windows，GBA 重编译，GBARecomp 框架验证",
  // Pokemon FR/LG
  "fire-red-leaf-green-recomp": "Windows，GBA 重编译，双变体 CMake",
  // Pokemon SV
  "tera-recomp": "Windows，Switch 重编译，Vulkan，自托管联机",
  // SMW
  "super-mario-world-recomp": "Windows，SNES 重编译，宽屏+双人+MSU-1",
  // PLA
  "pla-recomp": "Linux AppImage，Switch 重编译，cheats+FSR",
  // FF XIII-2 AlbaRecomp
  "ff13-2-recomp": "Win/macOS/Linux，Steam 重编译，XRC translator，ARM64",
  // Lightning Returns WeissRecomp
  "lightning-returns-recomp": "Win/macOS/Linux，Steam 重编译，WeissRecomp",
  // LR FF XIII Android
  "ff13-lr-android": "Android，Xbox 360 重编译，ReXGlue，双屏 HUD",
  // FF Resonance
  "ff-resonance-android": "Android arm64，Retroid Pocket 5/Flip 2 专用",
  // Fight Night Round 3
  "fnr3-recomp": "Win/Linux，Xbox 360 重编译，ReXGlue+Vulkan，v1.0.5",
  // Fight Night Round 2
  "fnr2-recomp": "Windows，Xbox 重编译，D3D12+11",
  // Def Jam Android
  "defjam-ffny-android": "Android arm64，Xbox 重编译，Vulkan+SDL3",
  // Onimusha
  "onimusha-recomp": "Win/Linux，PS2 重编译，BozoEngine EE→C++",
  // NFS HP2
  "nfshp2-recomp": "Linux，PS2 重编译，ps2-native-recomp",
  // Shadow PS2
  "shadow-ps2-recomp": "Windows，PS2 重编译，ps2xRuntime HLE",
  // Raw Danger
  "rawdanger-recomp": "Windows，PS2 重编译，v0.10.17，宽屏+日语音轨",
  // ZOE PS2
  "zoe-ps2-recomp": "Windows，PS2 重编译，Vulkan，启动时自建",
  // FF IX PS1
  "ff9-ps1-recomp": "Windows，PS1 重编译，PSXRecomp",
  // COD 全家桶
  "cod4-recomp": "Android arm64，Xbox 360 重编译，yassinsolim",
  "mw2-recomp": "Android arm64，Xbox 360 重编译，yassinsolim",
  "cod-aw-recomp": "Android arm64，Xbox 360 重编译，yassinsolim",
  "cod-waw-recomp": "Android arm64，Xbox 360 重编译，yassinsolim",
  "top-spin-4-recomp": "Windows，Xbox 360 重编译，57★",
  "halo3-recomp": "Android，Xbox 360 重编译",
  "gta-iv-recomp": "Windows，Xbox 360 重编译",
  "tekken6-xex-recomp": "Windows，PotatoRecomp，Xbox 360 XEX 重编译",
  "bl2-android-recomp": "Android arm64，Xbox 360 重编译",
  "dao-android-recomp": "Android arm64，Xbox 360 重编译，AYN Thor",
  "castlevania-rebirth-recomp": "Win/Linux，WiiWare 重编译，darkuni",
  "conker-live-recomp": "Win/Linux，Xbox 重编译，43★",
  "rayman-origins-recomp": "Windows，Xbox 360 重编译",
  "burnout-dominator-recomp": "Windows，PS2 重编译，fully playable",
  "afro-samurai-recomp": "Windows，Xbox 360 重编译",
  "viva-pinata-recomp": "Windows，Xbox 360 重编译，ReXGlue",
  "afterburner-climax-recomp": "Win/Linux，Xbox 360 重编译，darkuni",
  "bo1-recomp": "Android arm64，Xbox 360 重编译，yassinsolim",
  "bo2-recompiled": "Windows，Xbox 360 重编译",
  "cod3-x64-recomp": "Windows x86-64，Xbox 360 重编译",
  "gears3-recomp": "Android，Jauidev，Xenos→Vulkan",
  "halo4-recomp": "Android arm64，Xbox 360 重编译",
  "majula-recomp": "Xbox 360→Switch，罕见跨主机重编译",
  "burnout-crash-recomp": "Windows，XBLA，ReXGlue",
  "13-sentinels-recomp": "Windows，Switch 重编译",
  "fast-rmx-recomp": "Windows，Switch 重编译",
  "fh2-android-recomp": "Android arm64，Xbox 360 重编译",
  "tekken5-recomp": "Rust + Bevy 2D，PS2 重编译",
  "ico-recomp": "PS2 retail US→PC",
  "conan2007-recomp": "Windows，原生 D3D12",
  "svr2011-recomp": "Windows，Xbox 360 重编译",
  "tlotr-tta-recomp": "Win/Linux/macOS，TheBozos BozoEngine，PS2 重编译",
  "mksm-recomp": "Win/Linux/macOS，lagando，PS2Recomp",
  "steambot-chronicles-recomp": "Win/Linux/macOS，TheBozos BozoEngine，PS2 重编译",
  "bofdq-recomp": "Win/Linux，TheBozos BozoEngine，PS2 重编译",
  "azkaban-recomp": "macOS/iOS，chaikosh，PS2 重编译",
  "tekken4-recomp": "Windows，PS2recomp-swiss-team，PS2 重编译",
  "tw-recomp": "Win/Linux，MateoEscobar，PS2Recomp",
  "zelda64-recomp": "Win/Linux/macOS，Zelda 64 Recompiled，N64 重编译，RT64 渲染",
  "ngb-recomp": "Win/Linux/Android，Vulkan 自绘，60 FPS 与宽屏",
  "riddick-recomp": "Win/Linux，XBE Recomp，启动时用本地光盘编译",
  "gt-enhanced-recomp": "Windows，MIPS→C，1440p 宽屏与 HD HUD",
  "mhxx-native": "Win/Android，Vulkan 运行时，一个应用玩 MHXX 与 Generations",
  "ut-dc-recomp": "Win/Linux，16:9 与本地分屏，需 NTSC-U 镜像",
  "gunvalkyrie-recomp": "Windows，SDL3 自绘，Alpha 可玩到前几关",
  "project-diva-recomp": "Windows，全曲目 60 FPS，支持 8 倍分辨率与 Ad Hoc",
  "ac5-recomp": "Linux，sal063 分支，优化帧节奏与 CPU 占用",
  "maximo-recomp": "Windows，PS2Native 研究构建，PAL 版实验",
  "tsfp-recomp": "Windows，XBE Recomp，System Link 与恢复内容",
  "nba-hangtime-recomp": "Win/Linux，N64 重编译，可从开场打到结算",
  // Super Metroid
  "super-metroid-snes": "Win/Linux/macOS，SNES 重编译，snesrecomp 框架",
  // Mega Man X2
  "mmx2-snes": "Windows，SNES 重编译，v0.1.5 全程宽屏",
  // Sonic Free Riders
  "sonic-free-riders-recomp": "Win/Linux/Android，Xbox 360 重编译，Kinect 体感可选",
  // Burnout 2
  "burnout2-recomp": "Win/Linux/macOS，Xbox 重编译，6 倍分辨率与 CRT 滤镜",
  // Time Crisis 4
  "tc4-recomp": "Windows，System 256 街机重编译，双机台与 LAN 联机",
  // The Bigs 2
  "bigs2-recomp": "Win/Linux/macOS，Xbox 360 重编译，ReXGlue",
  // Batman Arkham Origins
  "arkham-origins-android": "Android arm64，Steam 重编译，DXVK on Vulkan",
  // Ghosts'n Goblins
  "gng-recomp": "Win/Linux/macOS，街机 6809 重编译，内存对齐 MAME",
  // Fighting Vipers
  "fighting-vipers-recomp": "Win/Linux/macOS，Saturn 重编译，训练模式与帧数据",
  // Prince of Persia Two Thrones
  "two-thrones-recomp": "Win/Linux，Xbox XBE 重编译，启动时本机构建",
  // Fire Emblem Engage
  "engage-recomp": "Win/Linux，Switch 重编译，面向 Steam Deck",
  // Skylanders Trap Team
  "trapteam-recomp": "Windows，Xbox 360 重编译，实体手办可选",
  // UNO 2006
  "uno-2006-recomp": "Win/Linux/Android，XBLA 重编译，跨平台联机",
  // FF XII Zodiac Age
  "ff12-recomp": "Windows，Steam 重编译，35183 个函数全量翻译",
  // Daytona USA XBLA
  "daytona-xbla-recomp": "Win/Linux/macOS，Xbox 360 重编译，ReXGlue",
  // GTA Vice City Stories
  "miami-stories-recompiled": "Win/Linux，PS2 重编译，60 帧以上与 8 倍分辨率",
  // Forza Horizon
  "pinyon-shift": "Win/Linux/macOS/Android，Xbox 360 重编译，最高 4K",
  // Blue Dragon
  "reblue": "Win/Linux/macOS，Xbox 360 重编译，高帧率与模组",
  // Skyrim Android
  "skyrim-android": "Android arm64，PC 版重编译，Vulkan 1.1",
  // Animal Crossing New Horizons
  "project-dodo": "Win/Linux/macOS/Android，Switch 重编译",
  // Super Mario Strikers
  "strikers-pc": "Win/Linux/macOS，GameCube 反编译移植，回滚联机",
  // Monster Hunter Portable 3rd HD
  "yakumo": "Win/Linux/macOS/Android，PSP 重编译，帧插值",
  // Super Mario RPG
  "smrpg-recomp": "Win/Linux，Switch 重编译，LASRecomp 运行时",
  // Knuckles' Chaotix
  "chaotix-recomp": "Win/Linux/macOS，32X 重编译，SDL3",
  // Batman Arkham City Android
  "arkham-city-android": "Android arm64，Steam 重编译，DXVK on Vulkan",
  // Duke Nukem Time to Kill
  "duke-ttk-recomp": "Win/Linux，PS1 重编译，第一人称视角可选",
  // Army of Two 40th Day
  "40th-day-recomp": "Windows，Xbox 360 重编译，ReXGlue + D3D12",
  // Mushihimesama Futari
  "futari-recomp": "Win/macOS，Xbox 360 重编译，ReXGlue",
  // Burnout Revenge
  "xerenge": "Win/Linux/Android，Xbox 360 重编译，ReXGlue + Plume",
  // Midnight Club LA
  "larecomp": "Win/Linux，Xbox 360 重编译，D3D12 / Vulkan",
  // MK Shaolin Monks
  "openshao": "Windows，Xbox 重编译，宽屏与双人",
  // inFAMOUS 2
  "infamous2-port": "Win/Linux，PS3 重编译，4K + DLSS/FSR",
  // NFS Underground 2 Mac
  "nfsu2-mac": "macOS arm64，PC 版重编译，Metal 原生",
  // God of War Ascension
  "ascension-ps3": "Windows，PS3 重编译，ps3recomp 实验版",
  // Bully Android
  "bully-android": "Android arm64，PC 版重编译，GLES 3.2",
  // Dinosaur Planet
  "dino-recomp": "Windows，N64 原型重编译",
  // Condemned 2
  "condemned2-recomp": "Windows，Xbox 360 重编译，ReXGlue",
  // Donkey Kong Country
  "dkc1-recomp": "Win/macOS，SNES 重编译，原生宽屏",
  // Castlevania Grimoire
  "cv-grimoire-recomp": "Windows，Apple Arcade 版重编译",
  // Ridge Racer 7
  "rr7-recomp": "Win/Linux/macOS/iOS，PS3 重编译，120 帧",
  // Billy Hatcher
  "billy-hatcher-recomp": "Win/Linux/macOS，GameCube 重编译",
  // Simpsons Road Rage
  "road-rage-recomp": "Win/Linux/macOS，Xbox 重编译",
  // Grabbed by the Ghoulies
  "ghoulies-recomp": "Win/Linux/macOS，Xbox 重编译",
  // Rhythm Heaven Fever
  "rhythm-fever-recomp": "Win/Linux/macOS/Android，Wii 重编译，8 倍分辨率",
  // Punch-Out Wii
  "punch-out-wii-recomp": "Win/Linux/macOS，Wii 重编译",
  // Perfect Dark Zero
  "pd0-recomp": "Win/Linux，Xbox 360 重编译，ReXGlue",
  // MK8 Deluxe online
  "mk8-online": "Windows，Switch 重编译，联机实验版",
  // Silent Hill 3 Definitive
  "sh3-definitive": "Windows x64，D3D12，高清材质",
  // Auto Modellista Xbox
  "automodellista-xbox": "Windows，Xbox 重编译",
  // Diablo III NSD3
  "diablo3-nsd3": "Windows，源码重建，实验阶段",
  // Pokemon Gen 2
  "gen2-recomp": "Win/Linux/macOS/Android，GBC 重编译，LÖVE 框架",
  // GTA San Andreas
  "gta-sa-ps2": "全平台，PS2 重编译，支持模组",
  // Mega Man 64
  "mega-man-64-recomp": "Windows，N64 重编译",
  // Earthworm Jim HD
  "earthworm-jim-hd-recomp": "Win/Linux，XBLA 重编译",
  // DBZ Burst Limit
  "dbz-burst-limit-recomp": "Windows x64，Xbox 360 重编译",
  // SSF2T HD Remix
  "ssf2t-hd-recomp": "Windows，XBLA 重编译，高清素材",
  // NFS Underground
  "nfsu1-recomp": "Android，PC 版重编译",
  // Road Rash 64
  "road-rash-64-recomp": "Windows，N64 重编译，60 帧宽屏",
  // Einhander
  "einhander-recomp": "Windows，PS1 重编译",
  // TMNT Re-Shelled
  "tmnt-reshelled-recomp": "Windows，XBLA 重编译，四人合作",
  // Geometry Wars RE2
  "geometry-wars-re2": "Windows，XBLA 重编译",  "quest-64": "windows，Rainchus/Quest64-Recomp",
  "viva-pinata-tip": "windows，SolarCookies/TiP-Recomp",
  "naruto-rise-of-a-ninja": "windows，jorjbarbosa/naruto-rise-recomp",
  "command-conquer-red-alert-2": "windows，sp00nznet/redalert2-recomp",
  "asuras-wrath": "windows，PauloUbirajara/asuras-wrath-recomp",
  "age-of-calamity": "windows，eliasm4r/AgeOfCalamityRecomp",
  "initial-d-arcade-stage-3": "windows，distilledorion-sketch/Initial-D-Arcade-Stage-3",
  "half-life-2": "windows/linux/macos，kanapitsas/source-recomp",
  "donkey-kong-country-3": "windows/macos，elliotttate/DKC3Recomp",
  "wwe-smackdown-vs-raw-2007": "windows，HollywoodAkeem/SVR07-Recomp",
  "gears-of-war-judgment": "windows，OverkillLabs3/gears-judgement-recomp",
  "wwe-13": "windows，PromethenDev/wwe13-recomp",
  "virtua-fighter-3": "windows/macos/linux，mr-finster/vf3-recomp",
  "bomberman-hero": "windows，RevoSucks/BMHeroRecomp",
  "pes-2017": "windows，dzakyraf/pes2017-recomp",
  "virtua-fighter-2": "windows/macos/linux，mr-finster/vf2-recomp",
  "luigis-mansion-2-hd": "windows，williamlavant7-dev/LM2-Recomp",
  "mario-and-luigi-brothership": "windows，Coaltergeist/Brothership-Recomp",
  "space-station-silicon-valley": "windows，Cellenseres/SSSV_Recomp",
  "james-bond-007-nightfire": "windows，hk21x/nightfire-recomp",
  "crash-bandicoot-2": "windows，Zumbo06/Crash2Recomp",
  "castlevania-rondo-of-blood": "windows，gminustwo/RondoRecomp",
  "virtua-fighter": "windows/macos/linux，mr-finster/vf1-recomp",
  "project-gotham-racing": "windows，hk21x/pgr1-recomp",
  "dead-or-alive-xtreme-2": "windows，hibikifukui22/Dead-or-Alive-Xtreme-2",
  "ogre-battle-64": "windows，lfarroco/ogre-battle-64-recomp",
  "fifa-09": "windows，ChunchunQ/fifa09-recomp",
  "mario-kart-super-circuit": "windows，mstan/MarioKartSuperCircuitRecomp",
  "skate-2": "windows，christianortel/skate2-recompile-pc",
  "007-agent-under-fire": "windows，hk21x/007-agentunderfire-recomp",
  "xenogears": "windows，OpokXeno/xenogears-recomp",
  "goldeneye-007-reloaded": "windows，nikolaygorb/GoldenEye007ReloadedRecomp",
  "kirbys-epic-yarn": "windows，RivierGrullon/kirby-epic-yarn-recomp",
  "house-of-the-dead-4": "windows，davidptrssvea/HOTD4-recomp",
  "gta-2": "windows/linux/macos，almost-drowned-rat/Grand-Theft-Auto-2-Recompiled",
  "x-men-legends": "windows，GTTeancum/XML1-recomp",
  "super-mario-all-stars": "windows/macos/linux，TanookiStudios/SuperMarioAllStarsRecomp",
  "futurama-the-game": "windows，hiburn8/Futurama-The-Game-The-Recomp",
  "nfs-hot-pursuit": "android，ZloiKILLER/nfs3recompiled-android",
  "wwe-2k14": "windows，Jarrodfeng/wwe2k14-recomp",
  "mortal-kombat-vs-dc-universe": "windows，KawaiiBunga/MKVDCU-Recomp",
  "virtua-cop-3": "windows，KG2G/vcop3-recomp",
  "wwe-all-stars": "windows，shaneomac1337/WWE-AllStars-Recomp",
  "mega-man-x5": "windows，mstan/MegaManX5Recomp",
  "outrun-2": "windows，darkuni/outrun-arcade-recomp",
  "ssx-2012": "windows，AmarilloNL/ssx-recomp",
  "yakuza-dead-souls": "windows，IvanBarbosaFilho/Yakuza-Dead-Souls-Recomp",
  "resogun": "windows，rcostanza/resogun-recomp",
  "infinite-undiscovery": "windows，doc-haz/infinite-undiscovery-recomp",
  "crash-mind-over-mutant": "windows，Maxilure/MindOver-Recomp",
  "bourne-conspiracy": "windows，thegh0sts/bourne-conspiracy-x360-recomp",
  "army-of-two-devils-cartel": "windows，BrewSparrow/ArmyOfTwoTDC-Recomp",
  "dead-nation": "windows，rcostanza/dead-nation-ps4-recomp",
  "hot-shots-tennis-get-a-grip": "windows，Jstar269/Nakagawa-Recomp",
  "doom-eternal": "macos，NightSightProductions/DOOM-Eternal-Recomp",
  "wwe-smackdown-vs-raw-2010": "windows，nefariousjosiah/WWE-SVR2010-RECOMP",
  "chaves-kart": "windows，saulob/el-chavo-kart-recompiled",
  "ecstatica": "windows，spacefarergames/EcstaticaRecompiled",
  "strider-2": "windows，strider973/STRIDER-2-Recompiled",
  "dynasty-warriors-gundam-2": "windows，Adeelshah001/DWG2Recomp",
  "zelda-the-minish-cap": "windows，mstan/MinishCapRecomp",
  "sonic-the-hedgehog-2": "windows，mstan/SonicTheHedgehog2Recomp",
  "donpachi": "windows，CapsLock4284/DonPachi-Recomp",
  "screamer-rally": "windows，Rick-Barber/ScreamerRally-Recomp",
  "dark-cloud-2": "windows，Red-tv141/DC2-PS2RECOMP",
  "skate": "windows，cookingwithsimon/Skate1Recompiled",
  "pirates-of-the-caribbean-at-worlds-end": "windows，ElGuslml/PiratesAtWorldsEnd-Recomp",
  "guitar-hero-3": "windows，luisxl15/Guitar-Hero-3-Recomp",
  "gran-turismo-4": "windows/android，moesuito/gt4recomp-mobile",
  "ninja-blade": "windows，OriginalSwayze/ninja-blade-enhanced-edition-recomp",
  "bleach-soul-resurreccion": "windows，xPXavierx/bleach-soul-resurreccion-recomp",
  "parasite-eve": "windows，alexbeavs-ps1-ports/parasite-eve-recomp",
  "fire-emblem-warriors": "windows，Azzulin/FEW-Recomp",
  "rumble-roses-xx": "windows，JesusTaylo/rumble-roses-xx-recomp",
  "house-of-the-dead-3": "windows/linux/macos，Kerubu/hotd3-recomp",
  "crackdown-2": "windows，matty45/Crackdown2-Recomp",
  "real-steel": "windows/linux，tokeneffortports/ReCompiledSteel",
  "enchanted-arms": "windows，IAndrewJJ/EnchantedArmsRecomp",
  "x-men-destiny": "windows，florinp93/xmd-recompiled",
  "sonic-3-and-knuckles": "windows，mstan/Sonic3AndKnucklesRecomp",
  "white-knight-chronicles-2": "windows，WK2D/White-Knight-Chronicles-2-Recomp",
  "the-urbz": "windows，abilliontokens/urbz-recomp",
  "final-fantasy-dimensions": "windows/linux/macos，ogdanimal/FFDimensions-Recomp",
  "superman-returns": "windows，MrPowerUp82/superman_returns_recomp",
  "far-cry-instincts-predator": "windows，bugcoder00/FarCryInstinctsPredatorRecomp",
  "dragon-ball-gt-final-bout": "windows，novapowers0/DB-Final-Bout-Recomp",
  "streets-of-rage-collection": "windows，OriginalSwayze/Streets-of-Rage-Collection-Recomp",
  "imsa-world-championship-racing": "windows，rsantos722/imsa-wcr-m2-recomp",
  "theme-park": "windows/linux/macos，sp00nznet/themepark-recomp",
  "actraiser": "windows，DerrickGold/ar-recomp",
  "sonic-the-hedgehog": "windows，mstan/SonicTheHedgehogRecomp",
  "tomba-2": "windows，mstan/Tomba2Recomp",
  "call-of-duty-black-ops-3": "android，yassinsolim/bo3-recomp",
  "wind-waker": "windows/macos，elliotttate/Wind-Waker-Recomp",
  "skyward-sword-hd": "windows/linux，Ramasanjaya22/SkywardRecomp",
  "nhl-legacy": "windows，puckhead73/nhl-legacy-recomp",
  "hp-sorcerers-stone": "windows，Barthes-Recompiled/HP1-Recompiled",
  "dbz-budokai": "windows，teasergames/dbk-recomp",
  "bomberman-64": "windows，RevoSucks/BM64Recomp",
  "house-of-the-dead-scarlet-dawn": "windows，davidptrssvea/HOTD-Scarlet-Dawn-recomp",
  "project-gotham-racing-4": "windows，beatrixzy/PGR4-Recomp",
  "forza-motorsport-4": "windows，i2kiselev/fm4-static-recomp",
  "dodonpachi-saidaioujou": "windows，eandis/SDOJ-Recomp",
  "monster-hunter-rise": "windows，klark231/mhrise-recomp",
  "dbz-budokai-tenkaichi-3": "windows，z3xox/BT3-Recomp",
  "spikeout": "windows，tastyrepublic/spikeout-recomp",
  "izuna-legend-of-the-unemployed-ninja": "windows，YaibaKamikaze/IzunaRecomp",
  "hulk-ultimate-destruction": "windows，lookingcoding/hulk-ultimate-destruction-recomp-xbox-ver-",
  "dot-hack-infection": "windows，dothacktranslate/dothack-recompilation",
  "chameleon-twist": "windows，Rainchus/ChameleonTwist1-JP-Recomp",
  "wwe-smackdown-vs-raw-2008": "windows，nefariousjosiah/WWE-SVR2008-RECOMP",
  "wwe-smackdown-vs-raw-2009": "windows，nefariousjosiah/WWE-SVR2009-RECOMP",
  "dodonpachi": "windows，CapsLock4284/DoDonPachi-Recomp",
  "xenoblade-chronicles-definitive-edition": "windows，Duck912/xcde-ns2-recomp",
  "jurassic-park-trespasser": "windows，saulob/jurassic-park-trespasser-recomp",
  "castlevania-64": "windows，spacefarergames/CV64-Recomp",
  "haze": "windows，zdiemer/haze-recomp",
  "ghost-recon-2-summit-strike": "windows，ElKev118/summitstrike-recomp",
  "illusion-of-gaia": "windows/linux，mrOt4/babel-recomp",
  "ace-combat-infinity": "windows，The-OPERATIONS-Team/Ace-combat-infinity-recomp",
  "guitar-hero-metallica": "windows，ElGuslml/GHMetalRecomp",
  "pokemon-ruby-sapphire": "windows，mstan/RubySapphireRecomp",
  "tony-hawks-proving-ground": "windows，Newbie1337x/ProvingGroundRecomp",
  "vampire-savior": "windows，tmcleroy/vampire-savior-recomp",
  "fifa-10": "windows，Chrs2324/FIFA10Recomp",
  "the-legend-of-spyro-dawn-of-the-dragon": "windows，Minuteworld94/Dawn-of-the-dragon-recomp",
  "super-mario-advance-4": "windows，mstan/SuperMarioAdvance4Recomp",
  "warioware-twisted": "windows，mstan/WarioWareTwistedRecomp",
  "deception-iv-the-nightmare-princess": "windows，rcostanza/Deception-IV-NightmarePrincess-recomp",
  "command-conquer-tiberian-sun": "windows/linux，sp00nznet/tiberiansun-recomp",
  "james-pond-2-robocod": "windows，griches/JamesPond2RobocodRecomp",
  "juiced": "windows，hk21x/juiced-recomp",
  "god-eater-3": "windows，klark231/ge3-recomp",
  "bioshock-infinite": "macos，bmbowdish/bioshock-infinite-recomp",
  "guitar-hero-5": "windows，ElGuslml/GH5Recomp",
  "ben-10-cosmic-destruction": "windows，ExtremestoneGG/Cosmic-Recompi",
  "mega-man-zero": "windows，mstan/MegaManZeroRecomp",
  "mortal-kombat-2011": "windows，PocketLucho/MORTALKOMBAT-RECOMP",
  "trials-hd": "windows，snufflyyy/trials-hd-recompiled",
  "dirt-2": "windows，XITRIX/Dirt-2-Recomp",
  "die-hard-trilogy": "windows，alexbeavs-ps1-ports/die-hard-trilogy-recomp",
  "wolfenstein-the-new-order": "macos，NightSightProductions/Wolfenstein-TNO-Recomp",
  "legend-of-legaia": "windows，SamSteProjects/legend-of-legaia-recomp",
  "quarantine": "windows，second-save/quarantine-recomp",
  "paper-mario-the-origami-king": "windows，WenVil/OrigamiKingRecomp",
  "miku-flick": "windows，YuriDrak/mikuflick-recomp",
  "starcraft-ghost": "windows，aknavj/scghost-recomp",
  "fuse-2013": "windows，nikolaygorb/FuseRecomp",
  "motorstorm-apocalypse": "windows，nynjardin/motorstorm-apocalypse-recomp",
  "iron-man-2": "windows，saulob/iron-man-2-recompiled",
  "nfl-head-coach-09": "windows，tools81/nfl-head-coach-09-static-recomp",
  "mvp-baseball-2005": "windows，alexsharkey32-cyber/mvp2005-recomp-releases",
  "the-king-of-fighters-98": "windows，danilopaulinodasilva/kof98recomp",
  "top-gear": "windows，Junior-Jones/Top-Gear-SNES-Static-Recomp",
  "battle-arena-toshinden": "windows，mstan/BattleArenaToshindenRecomp",
  "dead-or-alive-4": "windows，parkerallan/doa4-recomp",
  "cartoon-network-racing": "windows，TekRantGaming/cartoon-network-racing-recompiled",
  "ratchet-and-clank-into-the-nexus": "windows，vagenam/nexus-recomp",
  "metal-gear-acid-2": "windows，Tzeentchnet/MetalGearAcid2-Recomp",
  "pac-man-championship-edition": "windows，jedeyesniv-art/Pacman-CE-PC-Recomp",
  "ghost-recon-advanced-warfighter": "windows，Juansolo457/graw360-recomp",
  "breath-of-fire-iii": "windows，kerokline/BreathOfFire3Recomp",
  "saw-ii-flesh-and-blood": "windows，Matt-code-d/Saw2Recomp",
  "the-witcher-2": "windows，recomp-nx/tw2de_nx",
  "torchlight-xbla": "windows，retrogameworld/TorchlightRecomp",
  "the-incredible-hulk": "windows，TekRantGaming/incredible-hulk-recompiled",
  "mega-man-legends": "windows，alexbeavs-ps1-ports/mega-man-legends-recomp",
  "1nsane": "windows/linux，AntAir267/1nsane-recompiled",
  "dance-dance-revolution": "windows，bmbelo87/ddr-1st-recomp",
  "starcraft-ii": "android，elkir0/sc2-android-recomp",
  "stonekeep": "windows/linux，saulob/stonekeep-recomp",
  "muscle-march": "windows，tmcleroy/muscle-march-recomp",
  "splosion-man": "windows/linux，thefixinhixon/SplosionManRecomp",
  "sega-rally-championship": "windows，xandoxan65/segarally95-recomp",
  "emergency-call-ambulance": "windows，thefixinhixon/emergency-call-ambulance-recomp",
  "splatoon-2": "windows，bangmcpe3321/sp2recomp",
  "roll-away": "windows，Bitsandbreakpoints/roll-away-psx-pc-recomp",
  "snatcher": "windows，darkuni/Snatcher-sega-cd-recomp",
  "kirby-star-allies": "windows，pixelnorth/DreamstarRecomp",
  "bomberman-fantasy-race": "windows，TechnicallyComputers/Bomberman-Fantasy-Race-Recomp",
  "marvel-vs-capcom-clash-of-super-heroes": "windows，TechnicallyComputers/Marvel-vs.-Capcom-Clash-of-Super-Heroes-Recomp",
  "guardians-of-heroes": "windows，trev82usa/Guardians-of-Heroes-static-recomp",
  "alundra": "windows，alexbeavs-ps1-ports/alundra-recomp",
  "snoopy-flying-ace": "windows，BTr-RJ/RedBaron_Recomp",
  "mashed-fully-loaded": "windows，mashed-reverse-engineering/MFL-recomp",
  "super-mario-world-2": "windows，mpolizel/SMW2Recomp",
  "fifa-street-3": "windows，Simon3Sarkis/fifa-street-3-pc-recomp",
  "south-park-tenormans-revenge": "windows，TekRantGaming/south-park-tenormans-revenge-recompiled",
  "ace-combat-xi": "windows，uzir1127/AC-Xi-Windows-Native-Recompilation",
  "marvel-ultimate-alliance-3": "windows，VirtuaQuest/Marvel-Ultimate-Alliance-3-recomp",
  "alone-in-the-dark-the-new-nightmare": "windows，alexbeavs-ps1-ports/alone-in-the-dark-the-new-nightmare-recomp",
  "project-gotham-racing-3": "windows，braaap-stututu/PGR3-ReGPU-recomp",
  "monopoly-2008": "windows，josiahg2502-glitch/MonopolyRecompiled",
  "rock-band": "windows，kelvin-quida/rock-band-recomp",
  "sega-gt-online": "windows，PanosK92/sega_gt_online_recompilation",
  "nba-jam": "windows，PocketLucho/NBA-JAM---Recompiled",
  "ys-book-i-ii": "windows，Fabiano-Gelain/YsRecomp",
  "pokemon-colosseum": "windows，dougchansan/pkmn-colosseum-recomp",
  "fatal-frame-iv": "windows，GregorioRuiz98/fefw-recomp",
  "mirrors-edge": "windows，singlemate/RunnerRecompiled",
  "tmnt-arcade": "windows，cheviman/tmnt-port",
  "elden-ring": "android，0xm3trix/elden-native",
  "50-cent-blood-on-the-sand": "windows/macos/linux，nlwstein/skullburglar",
  "rampage-arcade": "windows/linux/android，jjmhalew/RampageRE",
  "pokemon-stadium-2": "windows，clearmoon247/kyujo-trilogy",
  "guitar-hero-warriors-of-rock": "windows，ElGuslml/GHWoRRecomp",
  "trials-evolution": "windows，TekRantGaming/Trials-ReVolution-Collection",
  "sengoku-basara-2-heroes": "windows/android，PotatoRecomp/B2HWii-Android",
  "heroes-of-might-and-magic-iv": "windows，evilHazzarD/ReHoMM4",
  "scooby-doo-night-of-100-frights": "windows，josiahg2502-glitch/Scooby-Doo-Refrightened",
  "house-of-the-dead-4-special": "windows，davidptrssvea/HOTD-4-Special-recomp",
  "deadpool": "windows，BanhMi93P/deadpool-nx",
  "mass-effect-2": "windows，VibePorter/Lazarus",
  "sleeping-dogs": "windows，BanhMi93P/sleeping-dogs-nx",
  "super-mario-advance-2": "windows，mstan/SuperMarioAdvance2Recomp",
  "road-trip": "macos，silentsudin/RoadTripAdventure-recomp",
  "dmc-devil-may-cry": "windows，BanhMi93P/dmc_devil-nx",
  "scooby-doo-unmasked": "windows，josiahg2502-glitch/Scooby-Doo-ReMasked",
  "alice-madness-returns": "windows，adumah/alice-nx",
  "the-last-story": "windows，vs-sr-dev/pc-thelaststory",
  "infamous-second-son": "windows/linux，HayatoG/iss_pc",
  "silent-hill": "windows，SlickAmogus/sh1pc",
  "mario-kart-wii": "android，chrissotraidis/kartpad",
  "dragons-crown-pro": "windows，saulob/dragons-crown-pro-pc",
  "the-last-guardian": "windows/linux，HayatoG/tlg_pc",
  "downhill-domination": "windows，skuza-oss/downhill-revived",
  "cod-black-ops-2": "macos，adrbn/bo2-mac",
  "colin-mcrae-rally-2": "windows，pablocpas/OpenCMR2",
  "odin-sphere-leifthrasir": "windows，saulob/odin-sphere-leifthrasir-pc",
  "command-conquer-red-alert": "windows，dk8827/ra-port",
  "red-dead-redemption": "windows，TGP482/RDR-XBERecomp",
  "killzone-3": "windows，undecuple/project-helghast",
  "007-from-russia-with-love": "windows，TGP482/007FRWL-XBERecomp",
  "killzone-2": "windows，undecuple/project-pyrrhus",
  "super-mario-sunshine": "ios，chrissotraidis/sunpad",
  "deadly-premonition": "windows，LittleBitUA/DPRecomp",
  "gravity-rush-2": "windows/linux，HayatoG/gr2_pc",
  "virtua-racing": "windows，matiaszanolli/sega-vr-disasm",
  "infamous-first-light": "windows，VantageEX/infamous-first-light-pc",
  "killzone-hd": "windows，gustavomorinaga/project-vekta",
  "splatoon": "windows，PC-PORTERS/SplatPC-Splatoon-Native-PC-Port",
  "crash-twinsanity": "windows，GioPixelGH/Crash-Twinsanity-Windows",
  "super-mario-galaxy": "android，bigmak94/GalaxyQuest",
  "saints-row": "windows，TGP482/SaintsRow-XEXRecomp",
  "star-wars-episode-iii": "windows，jedijosh920/SWROTS-PC",
  "mdk": "windows/linux，nautilusbits/mdk-sdl",
  "mario-kart-arcade-gp": "windows，OpenGP-dev/OpenGP",
  "armored-core-for-answer": "windows，SulphurS16/ACFA-Port",
  "master-of-magic": "windows，Jakz/openmom",
  "binding-of-isaac-repentance": "windows，chiikabu/the-browsing-of-isaac",
  "plants-vs-zombies-2": "ios/macos，oenderg/Reflourished-Darwin",
  "armored-core-4": "windows，SulphurS16/AC4-Port",
  "god-of-war-collection": "windows，gerisson1996/gow-collection-nx",
  "god-of-war-betrayal": "windows，samioan/gow-betrayal-remastered",
  "earthbound": "windows，rages4calm/earthbound-companion",
  "nfs-special-edition": "windows，Buyukcaglar/NFSSE",
  "tony-hawks-project-8": "windows，theokyr/Project8Native",
  "alienation": "windows/linux，saulob/alienation-pc",
  "jak-and-daxter": "android，thebardockgames/Precursor",
  "catherine-full-body": "windows，saulob/catherine-full-body-pc",
  "rocksmith-2014": "macos，bbelgg/rs-rearmed",
  "uncharted-golden-abyss": "windows，SickSartori/abyssport",
  "prototype": "android，Nazatric/ProtoDroid",
  "shadow-of-the-colossus": "windows，nakaionyt/ShadowOfTheColossus-PC-FrameGen",
  "fist-of-the-north-star-lost-paradise": "windows，ItalianKuze/port-ga-gotoku",
  "deltarune": "linux，pugdev3/deltaport",
  "ufc-undisputed-3": "windows，360recomper/UFC3ReX",
  "asphalt-5": "windows，mrbaazzman/Asphalt5-Native",
  "civilization-revolution": "windows，ReRevvedRecomp/rerevved",
  "socom-ii": "windows，Scotho/socom-unzipped",
  "xenosaga-episode-i": "linux，xenosagaport/xenosaga-trilogy-port",
  "dead-space-2": "windows，bifftannen1/Dead-Space-2-Recomp",
  "forza-motorsport-3": "windows，braaap-stututu/FM3-ReGPU",
  "dead-space-ignition": "windows，killersheaven/ds-ignition-recomp",
  "saints-row-2": "windows，DuckyNerdball/sr2-recomp-release",
  "quake-4": "windows，Juansolo457/quake4-360-recomp",
  "samurai-shodown-warriors-rage": "windows，omegakatana92/Samuai-Shodown-Warriors-Rage-Recomp",
  "splinter-cell-conviction": "windows，760hdz-creator/TCSCC-Recomp",
  "left-4-dead": "windows，KeithKirenai/L4D-PC-Recomp",
  "left-4-dead-2": "ios，trishatiqui1224-ai/L4D2_IOS",
  "bioshock-2": "android，zwaetschge/bioshock-2-android-recomp",
  "portal-2": "windows，pirobut/portal2-switch2",
  "dishonored": "windows，panalexeu/dishonored-recomp",
  "tekken-tag-tournament-2": "windows，iHaiDeeZ/TTT2-PS4",
  "kameo": "windows，ElGuslml/KameoRecomp",
  "guilty-gear": "windows，omegakatana92/GuiltyGearRecomp",
  "re-revelations-2": "android，netherfiles/revelations2arm64",
  "second-sight": "windows，LegendarySavageGamer/SecondSight-Recompiled",
  "prince-of-persia-sands-of-time": "windows，jeremybris/PrinceOfPersia-SoT-Recompiled",
  "crazy-taxi": "windows，sp00nznet/crazytaxi-recomp",
  "crazy-taxi-3": "windows，fatuhsa/ct3-recomp",
  "otogi-2": "windows，Aghostinbloom/otogi2-recomp",
  "crazy-taxi-catch-a-ride": "windows，wigwoo1/Crazy-Taxi-Catch-A-Ride-PC-Port",
  "infamous": "windows，erikomis/infamous1-recomp",
  "resistance-3": "windows，n0madic/Resistance3-recomp",
  "def-jam-icon": "windows，PercAngle312/Icon-Recomp",
  "initial-d-extreme-stage": "windows，riverzhou/InitialD-ps3recomp",
  "nba-street-v3": "android，luhaouyu/NBAStreetV3-Port",
  "lost-planet-2": "windows，zonehammer/LostPlanet2-Recomp",
  "sega-rally-2": "windows，retrovalou/sega_rally_2_pc_recomp",
  "pt": "windows，LoreanXavier/pt-pc",
  "wipeout-omega-collection": "windows/linux，AbdelmoumenDeghbouche/wipeout_pc",
  "gravity-rush-remastered": "windows，LucaPazienza/gravityrush_pc",
  "nier-reincarnation": "windows/linux，AllenWalkerED/nier-reincarnation-pc",
  "tlou-remastered": "windows，ravencaio/tlou-remastered-pc",
  "the-order-1886": "windows，IgorAugustoHH/The-Order-1886-PC-Port",
  "unicorn-overlord": "windows，hachi23/unicorn_overlord_pc",
  "cod-finest-hour": "windows，crazyriddler/FinestHourRemastered",
  "duke-nukem-zero-hour": "windows，sonicdcer/DNZHRecomp",
  "metal-gear-rising-revengeance": "windows/android，dfdx047/Zandatsu",
  "simpsons-arcade": "windows/linux/macos/android，cheviman/simpsons-port",
  "oblivion": "android，ttom795/Oblivion_Android",
  "chrono-trigger": "windows，power-pudu/egg-of-time",
  "star-wars-trilogy-arcade": "windows/linux，snicolast/StarWarsTrilogyNative",
  "outrunners": "windows/linux/macos/android，cheviman/outrunners-port",
  "pokemon-xd": "windows，imyourhuckleberryponcho/Pokemon-XD-PC-Port",
  "smash-4-wii-u": "windows，josiahg2502-glitch/Smash4PC",
  "wangan-midnight-3dx": "windows/linux/android，smolderyguest/Super3DXPlus",
  "midnight-club-3": "windows/linux/macos/android，laureladastra/mcdub3-nx",
  "fire-emblem-fates": "windows，tyle-beep/Haiku",
  "morrowind": "windows，3ds-conspiracy/mw3ds",
  "ultimate-mortal-kombat-3": "windows，MaryNCRT/Ultimate-Mortal-Kombat-3-iOS-Decompiled",
  "space-cadet-pinball": "windows/linux/macos，headshot2017/3dpinball-nds",
  "persona-3-portable": "windows，endercodezz/P3P3DS",
  "time-crisis-2": "windows，DR-89/time-crisis-2-vr",
  "rayman-3": "windows，RayCarrot/Rayman3Readvanced",
  "persona-4": "windows，dreikk91/persona4-psp",
  "alien-trilogy": "windows，Atlantean98/Alien-Trilogy-Enhanced-Version",
  "resident-evil-survivor": "windows，MachinaAeon/RESPeCt",
  "suikoden-2": "windows，alexbeavs-ps1-ports/suikoden-ii-recomp",
  "sc-chaos-theory": "windows，itouchdennis/scct-nx",
  "assassins-creed": "windows，NeonLightning/AC1Recomp",
  "sly-2": "windows，menaman123/Sly-2-Recomp",
  "heart-of-darkness": "windows/linux/macos，MaximLopez/HeartOfDarkness-SDL",
  "star-wars-dark-forces": "windows，BigChat88/N64DarkForcesPort",
  "kingdom-new-lands": "windows，isaiahboland-dotcom/3ds-kingdom-newlands-port",
  "kirbys-dream-course": "windows，alondero/kirbysdreamcourse-recomp",
  "stunts": "windows/macos，mr-finster/stunts-hd",
  "midtown-madness-2": "windows，jcoker85/MC2Recomp",
  "kirby-triple-deluxe": "windows，Okxmir/kirby-triple-deluxe-recompiled",
  "fallout-new-vegas": "windows，SgtMetz/fnv-web-recomp",
  "mortal-kombat-trilogy": "windows，cultofblue/MKTrilogyN64Recomp",
  "metroid-2": "windows，Mysterion3201/SR388-Recharted",
  "pikmin": "windows/linux/android，SSunnKing/Open-Nectar---Pikmin-Native-PC-Mobile-Port",
  "kh-358-2": "windows，Yokimitsuro/khdays-port",
  "sonic-adventure": "windows/linux，sonicfreak1337/SARecomp",
  "paper-mario": "windows，SecondaryLifer/StarHaven",
  "killer-instinct": "windows，thefixinhixon/UltraCombo",
  "fatal-frame": "windows，sombertwilight-maker/Fatal-Frame-1-Xbox-Port",
  "fallout-1": "windows，Naru97-Hue/Fallout-1-CE-PS2-Port",
  "top-gear-overdrive": "windows，germanalexis999/top-gear-overdrive-n64-native-pc-port",
  "ridge-racer-64": "windows，RAZIELGOD777/ridge-racer-n64-pc-port",
  "kirby-super-star": "windows，mpolizel/KSSSNESRecomp",
  "dead-space-mobile": "windows，IvaYar/dead-space-3ds-port",
  "gran-turismo-2": "windows，gutster95/gt2-psp-recomp",
  "gran-turismo-6": "windows，xynnpg/GT6PP",
  "portal": "windows，smealum/portalDS",
  "diablo": "windows，Karolynaz/devil-3ds",
  "bioshock": "android，phys-winner/pc_decomp_bs1",
  "banjo-nuts-bolts": "windows，masterspike52/reNut",
  "jet-set-radio": "windows，beckerd/psp_jgr_portable",
  "animal-crossing": "windows，AnimalCrossing-3ds-Port/ACGC-3ds",
  "pokemon-black-white": "windows，Project-Holon/eidos",
  "men-in-black": "windows，alexbeavs-ps1-ports/men-in-black-the-game-recomp",
  "shadow-tower": "windows，JFryy/reshadowtower",
  "destroy-all-humans-potf": "windows，masterspike52/reDAHM",
  "rac-going-commando": "windows，OpenRAC/rac2-decomp",
  "soulcalibur-4": "windows，FluffyQuack/rexglue-SoulCaliburIV",
  "outrun-online-arcade": "windows，CaiusCodes/Outrun-Online-Arcade-XBLA-PC-Recomp",
  "crash-bash": "windows/linux/android，jake-r-r-w/crash_bash_decomp",
  "tsukihime": "windows，Broomstick-Girl-Magical-Amber/tsukire-pc-port",
  "p3fes": "windows，C-GBL/P3FES-Decompilation",
  "oneshot": "windows，cmaster25/Oneshot-For-3DS",
  "burnout-paradise": "android，andrlshk/bpr_nx2android",
  "geometry-dash": "windows，NaGaa95/gdash_nx",
  "counter-strike-source": "windows，NaGaa95/css_nx",
  "final-fantasy-4-ds": "windows，NaGaa95/ff4_3d_nx",
  "lego-star-wars-cs": "windows，NaGaa95/lswtcs_nx",
  "way-of-the-samurai-2": "linux，acklavidian/decomp_wots2",
  "doom-64": "windows，jnmartin84/doom64-dc",
  "burnout-legends": "windows，LAB0ULANGE/BurnoutLegends-Vita",
  "mvc2": "windows，g-guthrie/mvc2-port-and-decomp",
  "nfs-most-wanted-2012": "windows，SantiBros/NFSMostWanted2012-Android-Switch",
  "smt4-apocalypse": "windows，K1ngst0m/Dagda",
  "ac-pocket-camp": "windows，NaGaa95/acpc_nx",
  "f-zero-x": "windows，cruxxxxxx/gdx-3ds",
  "avp-arcade": "windows，lamb2k/avpsaturn",
  "pokemon-platinum": "windows，GabeSud0/pokeplatinum-3ds",
  "pokemon-hgss": "windows，unowncollectables/Pokemon-HeartGold-SoulSilver-New3ds",
  "minecraft-xbox360": "android/ios，DevZer0D4Y/MCX360-EDITION",
  "syphon-filter": "windows，astromen2009/Syphon-Filter-3-pc-port",
  "nfs-hot-pursuit-remastered": "android，andrlshk/nfshpr_nx2android",
  "silent-hill-2": "windows，ankushKun/sh23ds",
  "sega-sonic": "windows/linux/macos/android，cheviman/segasonic-port",
  "star-fox-64": "windows，jnmartin84/sf64-dc",
  "metal-slug": "windows，vornoff/neogeo-launcher",
  "street-fighter-alpha-2": "windows，tmcleroy/cps2recomp",
  "sim-theme-park": "windows/macos，ThemeParkWorldDecomp/tpw-port",
  "half-life": "windows，maximqaxd/halflife_dc",
  "mega-man-x": "windows，mstan/MegaManXSNESRecomp",
  "crash-team-racing": "windows/linux，CTR-tools/ctr-native",
  "sly-cooper": "windows，theclub654/ProjectCane",
  "test-drive-unlimited": "windows/linux，opentestdriveunlimited/OpenTestDriveUnlimited",
  "serial-experiments-lain": "windows/linux/macos，Y0oshi/lain-psx-decompiled",
  "alone-in-the-dark": "windows，spacefarergames/AloneInTheDarkReHaunted",
  "fallout-2": "windows/linux/macos，alexbatalov/fallout2-re",
  "grandia-3": "windows/android，GranasSabre/Grandia3-OpenSkies",
  "resident-evil-dead-aim": "windows，haaisexyz/dead-aim-pc-port-public",
  "stuntman": "windows，LAB0ULANGE/stuntman-pc",
  "madden-nfl-08": "windows，anishchandra24/MaddenNFL08-Recompiled",
  "tetrisphere": "windows/linux，djultra64/Blocksphere",
  "gauntlet-dark-legacy": "windows/linux，jeddhor/GauntletDLRedone",
  "splashdown": "linux，CoastRedWood/splashdown",
  "pes-2013": "windows/ios，xamphy/PES13Recomp",
  "cars-race-o-rama": "windows，m1ndcrap/Cars-Race-O-Rama-Recompiled",
  "3-on-3-nhl-arcade": "windows，Wndwsqrrl/3on3NHL-recomp",
  "sonic-the-fighters": "windows/linux/android，ZinexDa/sonic-the-fighters-recomp",
  "wwe-legends-of-wrestlemania": "windows，NikmanTheEvil/WWE-LoW-Recomp",
  "majin-and-the-forsaken-kingdom": "windows，kelvynzucco/majistic-recomp",
  "crystal-defenders": "windows/linux，Claudio5702/Cristalis",
  "excitebike-64": "windows，n64hub/excitebike-64-recomp",
  "virtual-pro-wrestling-64": "windows，jessetbh/VPW64Recomp",
  "medal-of-honor-vanguard": "windows，LeandroSSB/moh-vanguard-recomp",
  "mario-golf": "windows，n64hub/mario-golf-recomp",
  "lego-batman": "windows，surblazer/legobatman-recomp",
  "aegis-wing": "windows，CaiusCodes/Aegis-Wing-XBLA-PC-Recomp",
  "metropolismania": "windows，koaque/Metropolismania-PC",
  "lollipop-chainsaw": "windows，kxrxh/lollipop-chainsaw-recomp",
  "castlevania-harmony-of-despair": "windows，BLSNCVS/Castlevania-Harmony-of-Despair-Recomp",
  "worms-armageddon": "windows，wootbeer/warecomp",
  "donald-duck-goin-quackers": "windows，n64hub/donald-duck-goin-quackers-recomp",
  "wayne-gretzkys-3d-hockey": "windows，geno55/wg3d-recomp",
  "jurassic-the-hunted": "windows，PopSmokeThe2nd/jurassic-the-hunted-recompiled",
  "espgaluda-2": "linux，cerroverb/espgaluda2-recomp",
  "freekstyle": "linux，Broly1/freekstyle-native-port",
  "college-hoops-2k8": "windows，kima1810/CH2K8-recomp",
  "battlezone-rise-of-the-black-dogs": "windows，wootbeer/bzrecomp",
  "turok-2": "windows，SirBraga/turok2-recomp",
  "robotron-64": "windows/linux/android，MGZeroes/Robotron64Recompiled",
  "sakura-wars-so-long-my-love": "windows/linux/android/ios，dea7hsmiless/Sakura-Wars-So-Long-My-Love-Rebloom",
  "naughty-bear": "windows，MegaCadeDev/NaughtyBearRecomp",
  "ea-sports-mma": "windows，360recomper/eamma-recomp",
  "captain-america-super-soldier": "windows，m1ndcrap/Captain-America-Super-Soldier-Recompiled",
  "spider-man-web-of-shadows": "windows，lukerb52/WebOfShadowsRecomp",
  "kingdom-under-fire-circle-of-doom": "windows，randomize6711/KUF-Circle-of-Doom-Recomp",
  "samurai-shodown-64": "windows，nnnns75/samourai-64-recomp",
  "rc-revenge-pro": "windows，BTTFForever/rc-revenge-pro-re-amped",
  "yu-gi-oh-duelists-of-the-roses": "windows，kira-502/dotr-pc",
  "ratatouille": "windows/linux，Miguel0827/Ratatouille-PC",
  "crash-bandicoot-wrath-of-cortex": "windows/linux，denzi-gh/crashwoc-nuworld",
  "shrek-smash-n-crash-racing": "windows，steezyscout/Shrek-Smash-n-crash-Recomp",
  "samurai-warriors-2-xtreme-legends": "windows，Gargadon/sw2xl-recomp",
  "turok-dinosaur-hunter": "windows，n64hub/turok-recomp",
  "turok-3": "windows，n64hub/turok-3-recomp",
  "south-park-n64": "windows，marikkaratist/SouthParkRecomp",
  "fatal-fury-wild-ambition": "windows，nnnns75/Fatal-fury-64-wild-ambition-recomp",
  "ratchet-gladiator": "windows，NickPlexus/ratchet-gladiator-native",
  "evergrace": "windows，Kasszs/Evergrace-Crest",
  "wwe-crush-hour": "windows，KaikoClanworth1/wwe-crush-hour-pc",
  "galaxy-angel-ii": "windows，ObeseCatLord/Galaxy-Angel-II-PC",
  "naruto-ultimate-ninja-5": "windows/macos，Anaphygon/un5-nx",
  "formula-one-05": "windows，KevinL50-sysadmin/F1-05-PC",
  "kamaitachi-no-yoru-x3": "windows/android，wwesun2000/mikazuki-x3",
  "yu-gi-oh-falsebound-kingdom": "windows/linux，ImSoHM02/Yu-Gi-Oh---The-Falsebound-Kingdom-PC",
  "scars": "windows，vamidi/scars-n64recomp",
  "cruisn-usa": "windows，KramerJeff/cruisn-usa-recomp",
  "magical-tetris-challenge": "windows，rac08241988/MagicalBlocks",
  "ghost-rider": "windows，johnatan28/ZarathosRecomp",
  "crash-nitro-kart": "windows，paralhama/crash-nitro-kart-pc",
  "lifeline": "windows/linux，S95Sedan/lifeline",
  "cod-world-at-war-final-fronts": "windows，TheBozos/Call_Of_Duty_World_At_War_Recomp",
  "spyro-enter-the-dragonfly": "windows，sysoutch/spyro-reenter-the-dragonfly-gcn",
  "xena-warrior-princess": "windows，filippgl/xena-psx-decomp",
  "wonder-project-j2": "windows，Vmarcelo49/wpj2-recomp",
  "grandia-xtreme": "windows，gekoii/grandia_xtreme",
  "motogp-4": "windows，TheBozos/Moto_GP4_Recomp",
  "legend-of-spyro-eternal-night": "windows，RazielRavena/spyro-eternal-night-pc",
  "digimon-world-data-squad": "windows/linux，lorransouzaaguiar/Digimon-World-Data-Squad-Recomp",
  "final-fantasy-crystal-chronicles": "windows，luiscota99/Wiicompiled",
  "pikmin-2": "windows/linux/macos，owallzz/moonsprout",
  "super-smash-bros": "windows，n64hub/super-smash-bros-recomp",
  "super-mario-64": "windows，n64hub/super-mario-64-recomp",
  "fight-night-champion": "windows，zonehammer/fightnight-recomp",
  "shining-force-exa": "windows/linux，coasterpop/Project-GeoFortress",
  "prince-of-persia-classic": "windows，retrogameworld/PoPClassic-Recomp",
  "guitar-hero-van-halen": "windows，ElGuslml/GHVanHRecomp",
  "band-hero": "windows，ElGuslml/BandHRecomp",
  "rock-band-2": "windows，ElGuslml/RB2Recomp",
  "green-day-rock-band": "windows，mercurialw0rld/greendayrockband-recomp",
  "fifa-world-cup-2010": "windows，CalinGraphics/fifa-world-cup-2010-recompiled",
  "skylanders-giants": "windows，tsapZ/GiantsRecomp",
  "skylanders-swap-force": "windows，tsapZ/SwapForceRecomp",
  "formula-one-06": "windows，KevinL50-sysadmin/F1-06-PC",
  "dragon-quest-v": "windows，K1ngst0m/Bianca",
  "sky-odyssey": "windows，CorrieDivitt/Ultimate-Sky-Odyssey-recomp",
  "dragon-ball-z-budokai-3": "windows，manumastro/Budokai3Decomp",
  "gex-64": "windows，Vorlain/Gex-Media-Dimension-PC-Recomp",
  "dr-mario-64": "android，DE8MSH/drmario64-recomp-plus-android",
  "gauntlet-legends": "windows，Auxnon/gauntlet-legends-recomp",
  "earthworm-jim-3d": "android，Mistermat2/ewj3d-recomp",
  "link-between-worlds": "windows/linux，spacestate1/albw-native",
  "bloodborne": "windows/macos，Wooloomooloo2/bloodborne_mac_port",
  "persona-5-royal": "android，Brandon04Gonzalez/p5r-android",
  "mafia-ii": "android，VinTeRuS/mafia2-re",
  "3d-dot-game-heroes": "windows/linux，irnutsmurt/Cubic.Heroes",
  "rockman-exe-phantom-of-network": "windows，StraDaMa/PoN_PC",
  "nier-automata": "android，Brandon04Gonzalez/nier-android",
  "ratchet-up-your-arsenal": "windows，sneid1/ratchet3-pc-remaster",
  "pandoras-tower": "windows，RecompPort/pandora-tower-pc",
  "predator-concrete-jungle": "windows，Adolini1715/Concrete-Jungle-PC",
  "tenchu-return-from-darkness": "windows，Llamapixels/TenchuRFDRecomp",
  "phantasy-star-nova": "windows，aggc01/phantasy-star-nova-recomp",
  "road-rash": "windows/linux，speedydevil007/road-sdl2-rash",
  "plants-vs-zombies": "windows，ITSeniy/pvz-console-edition",
  "mario-party-6": "windows/android，iirg4x/mp6-native-port",
  "wario-land-super-mario-land-3": "windows，GABRIELNNK/Bigodao",
  "phantasy-star-iv": "windows，MotaviaWorks/PSIVRecomp",
  "super-hang-on": "windows，chaotix359/Super-Hang-On-Ultimate",
  "guitar-hero-2": "windows，jillsandwich1998/reGH2",
  "kirbys-return-to-dream-land": "windows，josiahg2502-glitch/Kirby-Redream",
  "eternal-champions": "windows/linux，ggmesquita-art/eternalchampions",
  "call-of-duty-ghosts": "android，yassinsolim/ghosts-recomp",
  "max-payne-3": "windows，iHaiDeeZ/MP3-PS4",
  "dnd-tower-of-doom": "windows，omegakatana92/Dungeons-and-Dragons-Tower-of-Doom-Recomp",
  "four-swords-anniversary-edition": "windows，Shabbypenguin/FSAE-Recomp",
  "flatout-2": "android，badcats72/flatout2-portmaster",
  "unreal-tournament-3": "android，phys-winner/pc_decomp_ut3",
  "3-on-3-arcade": "windows，startupandhold/3on3ArcadeRecomp",
  "spyro-a-new-beginning": "windows，Starkka15/spyro-anb-pc",
  "jade-empire": "windows，jeremybris/JadeEmpire-Recompiled",
  "oddworld-abes-oddysee": "windows，alexbeavs-ps1-ports/oddworld-abe-s-oddysee-recomp",
  "house-of-the-dead-overkill": "windows，darkuni/house-of-the-dead-overkill-recomp",
  "guardians-denjin-makai-ii": "windows，omegakatana92/Guardians-Denjin-Makai-II-Recomp",
  "mario-super-sluggers": "linux，PotatoCannon11/mss-recomp",
  "metal-slug-x": "windows，alexbeavs-ps1-ports/metal-slug-x-recomp",
  "senjin-aleste": "windows/linux，kazuyette/senjin-recomped",
  "littlebigplanet": "windows，benjidotsh/LittleBigRecomp",
  "virtual-on-oratorio-tangram": "windows，kitaaaaaa/Oratan-recomp",
  "paper-mario-sticker-star": "windows，Kaito-Shirakumo/Project-Glitterstar-Recompiled",
  "mlb-power-pros-2008": "windows，HopeAero/MLBPowerPros2008Recomp",
  "sonic-4-episode-1": "windows/android，GustavoCaruzoGoncalves/sonic-4-episode-1-definitive-edition-recompiled",
  "hexic-hd": "windows，josiahg2502-glitch/HexicHDRecompiled",
  "f-117a-nighthawk-2": "windows，TideGear/OpenNighthawk",
  "outtrigger": "windows，8bitplusUK/outtrigger-recomp",
  "lego-battles": "windows，AgitationSkeleton/legobattles-pc",
  "geometry-wars-galaxies": "windows，darkuni/geometry-wars-wii-recomp",
  "monster-rancher-2": "windows，alexbeavs-ps1-ports/monster-rancher-2-recomp",
  "nhl-hitz-2003": "windows，dalves408/nhlhitz2003recomp",
  "tony-hawks-pro-skater": "windows，alexbeavs-ps1-ports/tony-hawk-s-pro-skater-recomp",
  "buzz-quiz-world": "windows，mario910/buzz-quizworld-recomp",
  "sexy-parodius": "windows，NJH-1001/SexyParoRecomp",
  "mega-man-10": "windows，AlexandreMarquesRodrigues/MegaMan10-Recompiled",
  "quake-2": "windows，alexbeavs-ps1-ports/quake-ii-recomp",
  "kof-xi": "windows/linux，omegakatana92/King-of-Fighters-XI",
  "armored-warriors": "windows，omegakatana92/Armored-Warriors-Recomp-",
  "viewtiful-joe-2": "windows，IlluminaeX/Recompful-Joe-2",
  "outpost-kaloki-x": "windows，TekRantGaming/outpost-kaloki-x-recompiled",
  "new-super-mario-bros-u-deluxe": "windows，gminustwo/reluxe",
  "wwe-wrestlemania-x8": "windows，Spaced1127/WWE-WrestleMania-X8-Recomp",
  "nhl-hitz-pro": "windows/linux，dalves408/nhlhitzpro-recomp",
  "winning-eleven-2002": "windows，Fabio-FJA/WE2002Recompiled",
  "nhl-14": "windows，tpalko420-tech/nhl14-recomp",
  "project-diva-f-2nd": "windows，Amiiax/DivaF2ndRecomp",
  "mechwarrior-3": "windows，roswellien/MW3Recomp-Legacy",
  "primal-rage": "windows/linux，thefixinhixon/RageRecomp",
  "armored-core-project-phantasma": "windows，alexbeavs-ps1-ports/armored-core-project-phantasma-recomp",
  "brave-fencer-musashi": "windows，alexbeavs-ps1-ports/brave-fencer-musashi-recomp",
  "project-igi": "windows，HenryKun55/igi-recomp",
  "heavenly-sword": "macos，erikomis/heavenly-sword-recomp",
  "tales-of-xillia-2": "windows/macos，yuias/TOX2-recomp",
  "spongebob-squarepants-movie": "windows/android，WR3CKINGBALL/tssm-recomp",
  "mega-man-x-command-mission": "windows，desmou/MMXCMRecomp",
  "target-terror": "windows，darkuni/target-terror-wii-recomp",
  "warriors-of-the-eternal-sun": "linux，gabbycat4/WarriorsOfTheEternalSunRecomp",
  "mario-bros-arcade": "windows，JojitaGamerHD/ArcadeBros1983-Recomp",
  "mario-kart-arcade-gp-dx": "windows，sp00nznet/mariokartdx-systemes3-recomp",
  "sarpbc": "windows，snufflyyy/SARPBC-recompiled",
  "aggressive-inline": "windows，AsukaNeo/aggro-royale",
  "fighting-force": "windows，alexbeavs-ps1-ports/fighting-force-recomp",
  "test-drive-unlimited-2": "windows，danny199012/Test-Drive-Unlimited-2-Recomp",
  "disgaea-d2": "macos，Sean13128/disgaea-d2-recomp",
  "littlebigplanet-2": "windows，zeropaulsy/ps3recomp-lbp2",
  "mlb-the-show-16": "windows，MatRanc/mlb16-recomp",
  "kamen-rider-battride-war": "windows/linux，robertoqimin/battride-war-recomp",
  "persona-psp": "windows，vVKamiVv/persona-psp-recomp",
  "k-on-houkago-live": "windows/android，EDGX73/KOn-Houkago-Live-Recompiled",
  "esprade": "windows，CapsLock4284/ESPRaDe-Recomp",
  "wipeout": "windows，alexbeavs-ps1-ports/wipeout-recomp",
  "night-slashers": "windows，omegakatana92/Night-Slashers-Recomp",
  "syphon-filter-3": "windows，alexbeavs-ps1-ports/syphon-filter-3-recomp",
  "project-sylpheed": "windows，icey9527/ProjectSylpheedRecomp",
  "a-certain-magical-virtual-on": "windows，kitaaaaaa/ToaruMajutsuVirtualOn-recomp",
  "jetpack-joyride": "windows，scandro1d/JetpackJoyride-PC-recomp",
  "animaniacs-great-edgar-hunt": "windows，ant0-blase/ANIMANIACS-GC-RECOMP",
  "wwe-wrestlemania-xix": "windows，Spaced1127/WMXIX-Static-Recomp",
  "golgo-13": "windows，naparuba-retro/golgo13",
  "legend-of-hero-tonma": "windows，Syncr0ndi/LOHT-Recomp",
  "wwf-wrestlemania-the-arcade-game": "windows/linux，lurendrejer/wwfmania_recomp_public",
  "ketsui": "windows，omegakatana92/Ketsui-Recomp",
  "motor-raid": "windows，kitaaaaaa/motorraid-recomp",
  "sotc-ps4-pc": "Windows 原生，PS4 重制版画质",
  "bt3-pc-port": "PC 原生，基于反编译工程",
  "sms-pc": "PC 原生移植",
  "melee-pc": "PC 原生，基于 doldecomp",
  "wipeout-pe-port": "增强源码移植，宽屏高帧率",
  "mk8d-ios": "iOS / macOS 原生，支持联机",
  "gr2-pc": "Windows / Linux 原生",
  "black-pc-native": "Xbox 版重编译，键鼠支持",
  "ygo-fm-pc": "PS1 版重编译",
  "goldeneye-pc-native": "PC / Linux 原生，支持宽屏",
  "medievil-2019-pc": "PS4 重制版移植",
  "ttt2-pc-native": "360 版重编译",
  "nfsmw-mac": "macOS 原生，Metal 渲染",
  "d3-sanctuary": "PS4 版原生移植",
  "parasite-eve-hd": "4K / 60 帧增强",
  "sm64-js": "JavaScript 移植，浏览器可玩",
  "gt2-multi": "多平台原生，含网页版",
  "ffta-pc": "宽屏与一键安装",
  "iss-pc-vulkan": "Vulkan 渲染，FSR / DLSS",
  "hotel-luigi": "Switch 版重编译",
  "daytona-xbla": "XBLA 版重编译",
  "burnout3-pc": "PS2 反编译移植",
  "gowc-pc": "初代 + 二代合集移植",
  "super-paper-mario-pc": "Wii 版重编译，4K 支持",
  "svr2011-pc": "360 版重编译",
  "open-tricky": "静态重编译移植",
  "nsmbw-compiled": "Wii 版重编译",
  "phantom-tracks": "PC + Android 双平台",
  "asura-wrath-pc": "PS3 版重编译",
  "13sentinels-pc": "PS4 数据直读",
  "crashott-pc": "DLSS / FSR 支持",
  "wwhd-android": "Android 原生",
  "fnv-android": "Android 重编译",
  "nfshp2-port": "PS2 版重编译",
  "skate2-rust": "Rust 重写",
  "fm4-recomp-alt": "ReXGlue 实验工程",
  "spidey2000-decomp": "反编译 + PC 移植",
  "dbz-budokai-hd": "HD 版重编译",
  "b3-express": "ScarletNX 重编译",
  "ssx2012-pc": "Rust 重写移植",
  "t5dr-online": "原生联机对战",
  "nfsc-android-recomp": "360 版重编译到 Android",
  "gt6-pc": "欧版 1.22 重编译",
  "fcip-xexrecomp": "XEX 静态重编译",
  "army-of-two-recomp-alt": "360 版重编译",
  "sotc-ps2-multi": "PS2 版，三平台",
  "resistance3-pc": "PS3 版重编译",
  "alttp-snes-recomp": "SFC 版重编译",
  "kameo-repowered": "Windows / Linux 重编译",
  "sims2-android": "ARM64 Android",
  "jsrf-recomp": "Xbox 版重编译",
  "pgr4-pc": "360 版重编译",
  "ghwor-pc": "360 版重编译",
  "mhfu-recomp": "双平台原生，支持联机",
  "nfsu2-android-alt": "Android 静态重编译",
  "outrun2-decomp": "反编译多平台移植",
  "gt4-regpu": "基于反编译的移植",
  "mkds-android": "Android 原生",
  "sega-rally-recomp": "街机版反编译",
  "mkds-rust": "Rust 重写，双平台",
  "defjam-android": "Android ARM64",
  "lordran-native": "实验性原生移植",
  "ssx3-decomp": "Rust 反编译移植",
  "gta5-360-pc": "360 版静态重编译",
  "mh3u-native": "PC + Android",
  "gow-coo-mac": "macOS / Android",
  "ff8-lionheart": "PS1 版重编译",
  "dsm-pc-alt": "移动版原生移植",
  "oot-vulkan-pc": "x86-64 + Vulkan",
  "pirates-awe-pc": "360 版重编译",
  "godhand-android": "Android 重编译",
  "sunset-riders-native": "街机反编译移植",
  "igi-android": "Android 原生",
  "xenogears-pc": "多平台原生移植",
  "gta4-liberty-recomp": "360 版重编译",
  "sf-assault-pc": "GC 版重编译",
  "animal-crossing-xbox": "初代 Xbox / PC",
  "gears1-android": "Android + PC",
  "totk-vulkan-pc": "x86-64 + Vulkan",
  "killzone-recomp-ext": "键鼠操作支持",
  "mhrise-android": "Android 掌机版本",
  "lm-recomp-gcn": "GC 版重编译",
  "doom-eternal-android": "Switch 版移植",
  "fatal-frame-android": "双作 Android 移植",
  "p3fes-orpheus": "匹配反编译移植",
  "sms-android": "Android 原生",
  "kh358-android": "双屏适配移植",
  "bo1-pc": "360 版重编译",
  "crazy-taxi-decomp": "完整反编译 + Linux",
  "stadium-kyujo": "三平台原生",
  "bo2-android": "Android ARM64",
  "gt1-recomp": "PS1 静态重编译",
  "boletaria-reborn": "反编译工程",
  "smwos-mobile": "移动端移植工程",
  "hm64-recomp": "N64 版重编译",
  "waverace64-recomp": "N64 版重编译",
  "sr2-pc-port": "360 版原生移植",
  "ctr-static-recomp": "PS1 静态重编译",
  "tm2-recomp": "PS1 版重编译",
  "tekken3-rust": "Rust + Bevy 实现",
  "ror-recomp": "PS2 版重编译",
  "sonic-unleashed-wii": "Wii 版重编译",
  "dkc3-recomp": "Windows / macOS",
  "nomercy-quest3": "独立发行版",
  "gauntlet-legends-recomp": "N64 版重编译",
  "sfa2-recomp": "街机版重编译",
  "digimon-ra2-pc": "PS2 版重编译",
  "lifeline-recomp": "Linux 原生",
  "cvhd-decomp": "反编译整理版",
  "diablo-nephalem": "PC + Android",
  "msa-pc": "PS3 版重编译",
  "msae-android": "Android 重编译",
  "banjo-android": "Android 移植",
  "rhf-recomp": "Wii 版重编译",
  "night100-recomp": "PS2 版重编译",

  "ufc-3": "PlayStation 4 版单项目，首发生成",
  "cricket-07": "Windows / Mac 版单项目，首发生成",
  "a-link-between-worlds": "Nintendo 3DS 版单项目，首发生成",
  "james-bond-nightfire": "Xbox 版单项目，首发生成",
  "legend-of-sword-and-fairy": "Windows / Mac 版单项目，首发生成",
  "cyberpunk-2077": "Windows / Mac 版单项目，首发生成",
  "world-is-not-enough": "Nintendo 64 版单项目，首发生成",
  "iss-deluxe": "Super Nintendo 版单项目，首发生成",
  "nier-gestalt": "Xbox 360 版单项目，首发生成",
  "heroes-of-might-and-magic-v": "Windows / Mac 版单项目，首发生成",
  "ufc-4": "PlayStation 4 版单项目，首发生成",
  "red-alert-3": "Windows / Mac 版单项目，首发生成",
  "doax3-fortune": "PlayStation 4 版单项目，首发生成",
  "stronghold-hd": "Windows / Mac 版单项目，首发生成",
  "rune-classic": "Windows / Mac 版单项目，首发生成",
  "shadow-of-the-tomb-raider": "Windows / Mac 版单项目，首发生成",
  "pop-forgotten-sands": "Xbox 360 版单项目，首发生成",
  "richman-4": "Windows / Mac 版单项目，首发生成",
  "pool-of-radiance": "Windows / Mac 版单项目，首发生成",
  "ultimate-spider-man": "Windows / Mac 版单项目，首发生成",
  "phantom-crash": "Xbox 版单项目，首发生成",
  "prey-2017": "Windows / Mac 版单项目，首发生成",
  "cnc-generals-zero-hour": "Windows / Mac 版单项目，首发生成",
  "ravenfield": "Windows / Mac 版单项目，首发生成",
  "rayman-2": "Nintendo 64 版单项目，首发生成",
  "drakengard": "PlayStation 2 版单项目，首发生成",
  "star-wars-obi-wan": "Xbox 版单项目，首发生成",
  "super-mario-64-ds": "Nintendo DS 版单项目，首发生成",
  "test-drive-ii": "Windows / Mac 版单项目，首发生成",
  "jet-moto-2": "PlayStation 版单项目，首发生成",
  "thps-american-wasteland": "Xbox 360 版单项目，首发生成",
  "dot-hack-versus": "PlayStation 3 版单项目，首发生成",
  "inazuma-eleven": "Nintendo DS 版单项目，首发生成",
  "star-wars-ep1-racer": "Nintendo 64 版单项目，首发生成",
  "extreme-g-2": "Nintendo 64 版单项目，首发生成",
  "rugrats-search-for-reptar": "PlayStation 版单项目，首发生成",
  "carmageddon": "Windows / Mac 版单项目，首发生成",
  "harvest-moon-back-to-nature": "PlayStation 版单项目，首发生成",
  "db-raging-blast-2": "Xbox 360 版单项目，首发生成",
  "batman-arkham-asylum": "Windows / Mac 版单项目，首发生成",
  "spongebob-flying-dutchman": "Nintendo GameCube 版单项目，首发生成",
  "digimon-world-3": "PlayStation 版单项目，首发生成",
  "shovel-knight": "Windows / Mac 版单项目，首发生成",
  "jersey-devil": "PlayStation 版单项目，首发生成",
  "wacky-races": "PlayStation 2 版单项目，首发生成",
  "kessen-2": "PlayStation 2 版单项目，首发生成",
  "child-of-eden": "Xbox 360 版单项目，首发生成",
  "bejeweled": "Windows / Mac 版单项目，首发生成",
  "thps-3": "Nintendo 64 版单项目，首发生成",
  "treasure-planet": "PlayStation 版单项目，首发生成",
  "virtua-fighter-3tb": "Dreamcast 版单项目，首发生成",
  "trails-in-the-sky-1st": "Nintendo Switch 版单项目，首发生成",
  "legend-of-mana": "PlayStation 版单项目，首发生成",
  "resident-evil-code-veronica-x": "Dreamcast 版单项目，首发生成",
  "monster-hunter-2": "PlayStation 2 版单项目，首发生成",
  "octopath-traveler-2": "Nintendo Switch 版单项目，首发生成",
  "battletanx": "Nintendo 64 版单项目，首发生成",
  "animal-crossing-e-plus": "Nintendo GameCube 版单项目，首发生成",
  "chocobos-dungeon": "Nintendo Wii 版单项目，首发生成",
  "final-fantasy-x": "PlayStation 2 版单项目，首发生成",
  "champions-of-norrath": "PlayStation 2 版单项目，首发生成",
  "midnight-club-street-racing": "PlayStation 2 版单项目，首发生成",
  "rock-band-3": "Xbox 360 版单项目，首发生成",
  "skylanders-imaginators": "Xbox 360 版单项目，首发生成",
  "radiant-historia": "Nintendo DS 版单项目，首发生成",
  "fate-unlimited-codes": "PlayStation 2 版单项目，首发生成",
  "dirge-of-cerberus": "PlayStation 2 版单项目，首发生成",
  "tekken-tag-tournament": "PlayStation 2 版单项目，首发生成",
  "cosmos-cosmic-adventure": "Windows / Mac 版单项目，首发生成",
  "tobal-2": "PlayStation 版单项目，首发生成",
  "geometry-wars-retro-evolved": "Xbox 360 版单项目，首发生成",
  "smugglers-run": "PlayStation 2 版单项目，首发生成",
  "smugglers-run-2": "PlayStation 2 版单项目，首发生成",
  "ben10-protector-of-earth": "iOS / Android 版单项目，首发生成",
  "sonic-secret-rings": "Nintendo Wii 版单项目，首发生成",
  "spongebob-truth-or-square": "Nintendo Wii 版单项目，首发生成",
  "shin-megami-tensei": "PlayStation 版单项目，首发生成",
  "thps-4": "PlayStation 版单项目，首发生成",
  "bust-a-groove": "PlayStation 版单项目，首发生成",
  "bugs-bunny-taz": "PlayStation 版单项目，首发生成",
  "rez": "Dreamcast 版单项目，首发生成",
  "shadow-man-2": "PlayStation 2 版单项目，首发生成",
  "metal-arms": "Xbox 版单项目，首发生成",
  "dragon-blaze": "Arcade 版单项目，首发生成",
  "tales-of-symphonia": "Nintendo GameCube 版单项目，首发生成",
  "shrek-extra-large": "Nintendo GameCube 版单项目，首发生成",
  "wii-sports": "Nintendo Wii 版单项目，首发生成",
  "battalion-wars-2": "Nintendo Wii 版单项目，首发生成",
  "red-steel-2": "Nintendo Wii 版单项目，首发生成",
  "castlevania-judgment": "Nintendo Wii 版单项目，首发生成",
  "twisted-metal-2": "PlayStation 版单项目，首发生成",
  "bugs-life": "PlayStation 版单项目，首发生成",
  "metal-gear-solid-integral": "PlayStation 版单项目，首发生成",
  "capcom-vs-snk-2": "Dreamcast 版单项目，首发生成",
  "mortal-kombat-gold": "Dreamcast 版单项目，首发生成",
  "pac-man": "Arcade 版单项目，首发生成",
  "galaxian": "Arcade 版单项目，首发生成",
  "sinistar": "Arcade 版单项目，首发生成",
  "after-burner-ii": "Arcade 版单项目，首发生成",
  "nfl-blitz": "Xbox 360 版单项目，首发生成",
  "fzx-recomp": "N64 版重编译，含网页版",
  "bar-recomp": "RT64 渲染，宽屏",
  "rs-recomp": "N64 版重编译",
  "bh-recomp-2": "N64Recomp 移植",
  "rush2049-recomp": "PC 与网页双版本",
  "diddy-recomp": "反编译 + 网页版",
  "mohfl-gc-recomp": "GC 版重编译",
  "sms-strikers-recomp": "RecompCore 示范工程",
  "defjam-ny-recomp": "新增在线多人",
  "wiiparty-recomp": "Wii 版重编译",
  "tls-recomp": "双渲染后端",
  "rr-jailbreak-recomp": "PS1 版重编译",
  "p2-recomp": "PS1 版重编译",
  "baroque-psx-recomp": "PSXRecomp 构建",
  "rr-ps1-recomp": "Windows 与 Mac 双平台",
  "gt1-android-recomp": "Android 触屏构建",
  "nfs3-mac-recomp": "Apple Silicon 原生",
  "dbgt-fb-recomp": "MIPS 转 C 重编译",
  "hp1-recomp": "PS1 版重编译",
  "ctr-rs": "Rust 重写，四平台",
  "tekken6-android-recomp": "PSP 版重编译",
  "vf4-naomi-recomp": "街机五版本，回滚联机",
  "ddp-recomp": "arcade-decomp 重编译",
  "avp-arcade-recomp": "CPS-2 街机重编译",
  "nun5-recomp": "PS2 版重编译",
  "mario-strikers-charged": "Nintendo Wii 版单项目，首发生成",
  "parappa-the-rapper-2": "PlayStation 2 版单项目，首发生成",
  "raptor-call-of-the-shadows": "Windows / Mac 版单项目，首发生成",
  "nba-jam-on-fire-edition": "Xbox 360 版单项目，首发生成",
  "sin-and-punishment-star-successor": "Nintendo Wii 版单项目，首发生成",
  "knack": "PlayStation 4 版单项目，首发生成",
  "enter-the-matrix": "Xbox 版单项目，首发生成",
  "midnight-club-3-dub-edition": "Xbox 版单项目，首发生成",
  "red-dead-revolver": "Xbox 版单项目，首发生成",
  "xenosaga-episode-ii": "PlayStation 2 版单项目，首发生成",
  "xenosaga-episode-iii": "PlayStation 2 版单项目，首发生成",
  "buffy-chaos-bleeds": "Xbox 版单项目，首发生成",
  "digital-devil-saga": "PlayStation 2 版单项目，首发生成",
  "stargate-sg1-alliance": "Xbox 版单项目，首发生成",
  "playstation-all-stars": "PlayStation 3 版单项目，首发生成",
  "klonoa-2": "PlayStation 2 版单项目，首发生成",
  "ratchet-deadlocked": "PlayStation 2 版单项目，首发生成",
  "moh-european-assault": "Xbox 版单项目，首发生成",
  "nightmare-before-christmas-oogie": "Xbox 版单项目，首发生成",
  "wwe-2k15": "Xbox 360 版单项目，首发生成",
  "star-ocean-3": "PlayStation 2 版单项目，首发生成",
  "splinter-cell-blacklist": "Xbox 360 版单项目，首发生成",
  "assassins-creed-ii": "Windows / Mac 版单项目，首发生成",
  "skyroads": "Windows / Mac 版单项目，首发生成",
  "gran-turismo-7": "PlayStation 4 版单项目，首发生成",
  "bakugan-battle-brawlers": "PlayStation 3 版单项目，首发生成",
  "mortal-kombat-deception": "Nintendo GameCube 版单项目，首发生成",
  "castlevania-dracula-x-chronicles": "PlayStation Portable 版单项目，首发生成",
  "bookworm-adventures": "Windows / Mac 版单项目，首发生成",
  "lego-star-wars": "Nintendo GameCube 版单项目，首发生成",
  "james-bond-from-russia-with-love": "Xbox 版单项目，首发生成",
  "pepsiman": "PlayStation 版单项目，首发生成",
  "sid-meiers-colonization": "Windows / Mac 版单项目，首发生成",
  "golden-axe": "Sega Genesis 版单项目，首发生成",
  "ratchet-size-matters": "PlayStation 2 版单项目，首发生成",
  "blitz-the-league": "Xbox 360 版单项目，首发生成",
  "age-of-empires-ii": "Windows / Mac 版单项目，首发生成",
  "robotech-battlecry": "Xbox 版单项目，首发生成",
  "kirby-amazing-mirror": "Game Boy Advance 版单项目，首发生成",
  "binding-of-isaac-rebirth": "Windows / Mac 版单项目，首发生成",
  "ben10-omniverse": "PlayStation 3 版单项目，首发生成",
  "smt-iii-nocturne": "PlayStation 2 版单项目，首发生成",
  "tourist-trophy": "PlayStation 2 版单项目，首发生成",
  "vib-ribbon": "PlayStation 版单项目，首发生成",
  "amped-2": "Xbox 版单项目，首发生成",
  "gti-club-plus": "PlayStation 3 版单项目，首发生成",
  "dodonpachi-daioujou": "Arcade 版单项目，首发生成",
  "phantasy-star-online-blue-burst": "Windows / Mac 版单项目，首发生成",
  "crusader-no-remorse": "Windows / Mac 版单项目，首发生成",
  "comix-zone": "Sega Genesis 版单项目，首发生成",
  "sonic-generations": "Xbox 360 版单项目，首发生成",
  "risen": "Windows / Mac 版单项目，首发生成",
  "futurama": "Xbox 版单项目，首发生成",
  "thps-underground": "PlayStation 2 版单项目，首发生成",
  "tokimeki-memorial": "PlayStation 版单项目，首发生成",
  "zoids-vs-ii": "Nintendo GameCube 版单项目，首发生成",
  "super-mario-galaxy-2": "Nintendo Wii 版单项目，首发生成",
  "mass-effect": "Xbox 360 版单项目，首发生成",
  "blur": "Xbox 360 版单项目，首发生成",
  "majesty-gold-hd": "Windows / Mac 版单项目，首发生成",
  "patapon-3": "PlayStation Portable 版单项目，首发生成",
  "gain-ground": "Arcade 版单项目，首发生成",
  "drakengard-2": "PlayStation 2 版单项目，首发生成",
  "vs-super-mario-bros": "Arcade 版单项目，首发生成",
  "digimon-world-4": "Xbox 版单项目，首发生成",
  "saru-get-you-psp": "PlayStation Portable 版单项目，首发生成",
  "persona-digital-collection": "Windows / Mac 版单项目，首发生成",
  "marc-eckos-getting-up": "Windows / Mac 版单项目，首发生成",
  "virtua-tennis-3": "Arcade 版单项目，首发生成",
  "digimon-rumble-arena": "PlayStation 版单项目，首发生成",
  "lego-ninjago-tournament": "iOS / Android 版单项目，首发生成",
  "professor-layton-azran-legacy": "Nintendo 3DS 版单项目，首发生成",
  "everybodys-tennis": "PlayStation Portable 版单项目，首发生成",
  "dark-planet": "Windows / Mac 版单项目，首发生成",
  "street-fighter-iii-3rd-strike": "Xbox 版单项目，首发生成",
  "teen-titans": "Xbox 版单项目，首发生成",
  "jetstrike": "Windows / Mac 版单项目，首发生成",
  "ultima-vi": "Windows / Mac 版单项目，首发生成",
  "guitar-hero-iii": "Windows / Mac 版单项目，首发生成",
  "shark-tale": "Windows / Mac 版单项目，首发生成",
  "tengai-makyou-ziria": "Xbox 360 版单项目，首发生成",
  "pushover": "Windows / Mac 版单项目，首发生成",
  "rerally3d": "J2ME Mobile 版单项目，首发生成",
  "a2-racer-4": "Windows / Mac 版单项目，首发生成",
  "bean-dreams": "iOS / Android 版单项目，首发生成",
  "bounce-j2me": "J2ME Mobile 版单项目，首发生成",
  "the-forest": "Windows / Mac 版单项目，首发生成",
  "disco-elysium": "Windows / Mac 版单项目，首发生成",
  "transformers-the-game": "Xbox 360 版单项目，首发生成",
  "syphon-filter-omega-strain": "PlayStation 2 版单项目，首发生成",
  "sonic-spinball": "Sega Genesis 版单项目，首发生成",
  "marble-knights": "iOS / Android 版单项目，首发生成",
  "castlevania-belmonts-curse": "iOS / Android 版单项目，首发生成",
  "cosmology-of-kyoto": "Windows / Mac 版单项目，首发生成",
  "fa-18-interceptor": "Windows / Mac 版单项目，首发生成",
  "drakan-ancient-gates": "PlayStation 2 版单项目，首发生成",
  "star-wars-battlefront-ii": "Xbox 版单项目，首发生成",
  "summoner-2": "PlayStation 2 版单项目，首发生成",
  "zelda-four-swords-adventures": "Nintendo GameCube 版单项目，首发生成",
  "fun-tracks": "Windows / Mac 版单项目，首发生成",
  "p4-decomp": "PS2 版反编译",
  "mhgu-ios": "iOS / iPadOS 原生",
  "ac3-decomp": "PS1 日版原生运行",
  "xenogears-decomp": "匹配反编译",
  "max-payne-mac": "Apple Silicon 原生",
  "ico-decomp": "1:1 匹配反编译",
  "mmx4-decomp": "PS1 版反编译",
  "sonicheroes-decomp": "逐字节匹配反编译",
  "fable2-mac": "Metal 渲染，Retina",
  "gt5-pc": "PS3 版重编译",
  "sfa-decomp": "GC 版反编译",
  "galaxy-native": "五平台原生移植",
  "thps2-source2": "PC 版反编译重构建",
  "prototype-pc-slop": "4K / 240 帧",
  "crashwoc-ps2-decomp": "PS2 版反编译",
  "orta-native-recomp": "Vulkan 渲染",
  "albw-pc-recomp": "单屏 + 宽屏",
  "pe-linux-port": "1:1 精度，双平台",
  "medievil-pal-recomp": "三平台 + 宽屏",
  "rugrats-recomp-psx": "研究占位工程",
  "re4-ios-recomp": "iOS 版重编译",
  "fm4-recomp-2": "ReXGlue 运行时",
  "burnout3-decomp": "PS2 版匹配反编译",
  "gt2-decomp": "三区版本匹配反编译",
  "pop2-windows": "Windows / Mac 版单项目，首发生成",
  "openfodder": "Windows / Mac 版单项目，首发生成",
  "f15-strike-eagle-ii": "Windows / Mac 版单项目，首发生成",
  "open-titus": "Windows / Mac 版单项目，首发生成",
  "tyrian-2000": "Windows / Mac 版单项目，首发生成",
  "rise-of-the-triad-94": "Windows / Mac 版单项目，首发生成",
  "mad-tv": "Windows / Mac 版单项目，首发生成",
  "prehistorik-2": "Windows / Mac 版单项目，首发生成",
  "time-gate": "Windows / Mac 版单项目，首发生成",
  "cnc-tiberian-dawn": "Windows / Mac 版单项目，首发生成",
  "warcraft-ii": "Windows / Mac 版单项目，首发生成",
  "serious-sam-first-encounter": "Windows / Mac 版单项目，首发生成",
  "ssf2t-dos-remastered": "Windows / Mac 版单项目，首发生成",
  "spore-re": "Windows / Mac 版单项目，首发生成",
  "painkiller-android": "Windows / Mac 版单项目，首发生成",
  "crashday-redline": "Windows / Mac 版单项目，首发生成",
  "outlast-android": "Windows / Mac 版单项目，首发生成",
  "watch-dogs-android": "Windows / Mac 版单项目，首发生成",
  "hat-in-time-android": "Windows / Mac 版单项目，首发生成",
  "trackmania-turbo-android": "Windows / Mac 版单项目，首发生成",
  "battlefield-bc2-android": "Windows / Mac 版单项目，首发生成",
  "frostpunk-android": "Windows / Mac 版单项目，首发生成",
  "no-im-not-a-human": "Windows / Mac 版单项目，首发生成",
  "sims-legacy-android": "Windows / Mac 版单项目，首发生成",
  "ac-brotherhood-android": "Windows / Mac 版单项目，首发生成",
  "ac-revelations-android": "Windows / Mac 版单项目，首发生成",
  "far-cry-2-android": "Windows / Mac 版单项目，首发生成",
  "witcher-3-switch2-mac": "Nintendo Switch 2 版单项目，首发生成",
  "hydro-thunder-hurricane": "Xbox 360 版单项目，首发生成",
  "neverdeth": "Xbox 360 版单项目，首发生成",
  "manhunt-xbox": "Xbox 版单项目，首发生成",
  "wwe-12": "Xbox 360 版单项目，首发生成",
  "peggle-2-mac": "Xbox 360 版单项目，首发生成",
  "naruto-storm-generations": "Xbox 360 版单项目，首发生成",
  "lego-marvel-super-heroes": "Xbox 360 版单项目，首发生成",
  "skylanders-spyros-adventure": "Xbox 360 版单项目，首发生成",
  "armored-core-v": "PlayStation 3 版单项目，首发生成",
  "armored-core-verdict-day": "PlayStation 3 版单项目，首发生成",
  "motorstorm-pacific-rift": "PlayStation 3 版单项目，首发生成",
  "battle-stadium-don": "PlayStation 2 版单项目，首发生成",
  "parasite-eve-ii": "PlayStation 版单项目，首发生成",
  "tomb-raider-chronicles": "PlayStation 版单项目，首发生成",
  "shadow-hearts": "PlayStation 2 版单项目，首发生成",
  "metroid-fusion": "Game Boy Advance 版单项目，首发生成",
  "metroid-zero-mission": "Game Boy Advance 版单项目，首发生成",
  "avatar-last-airbender": "Game Boy Advance 版单项目，首发生成",
  "sonic-advance-2": "Game Boy Advance 版单项目，首发生成",
  "pokemon-black-2": "Nintendo DS 版单项目，首发生成",
  "rhythm-tengoku": "Game Boy Advance 版单项目，首发生成",
  "wwf-wrestlefest": "Arcade 版单项目，首发生成",
  "dig-dug": "Arcade 版单项目，首发生成",
  "tetris-tgm2-plus": "Arcade 版单项目，首发生成",
  "mario-kart-arcade-gp-2": "Arcade 版单项目，首发生成",
  "house-of-the-dead-rewrithe": "Arcade 版单项目，首发生成",
  "sims-3-ds": "Nintendo DS 版单项目，首发生成",
  "super-robot-taisen-z": "PlayStation 2 版单项目，首发生成",
  "excite-truck": "Nintendo Wii 版单项目，首发生成",
  "little-big-adventure-2": "Nintendo 64 版单项目，首发生成",
  "simtower": "Windows / Mac 版单项目，首发生成",
  "gods": "Windows / Mac 版单项目，首发生成",
  "lemmings": "Windows / Mac 版单项目，首发生成",
  "robot-odyssey": "Windows / Mac 版单项目，首发生成",
  "battle-engine-aquila": "Windows / Mac 版单项目，首发生成",
  "american-mcgee-alice": "Windows / Mac 版单项目，首发生成",
  "tunic-ios": "Windows / Mac 版单项目，首发生成",
  "nfs2-se-apple": "Windows / Mac 版单项目，首发生成",
  "el-chavo-kart": "Xbox 360 版单项目，首发生成",
  "gt5-prologue": "PlayStation 3 版单项目，首发生成",
  "tekken-tag-hd": "PlayStation 3 版单项目，首发生成",
  "project-diva-f": "PlayStation 3 版单项目，首发生成",
  "re-revelations-android": "Nintendo 3DS 版单项目，首发生成",
  "tokyo-xanadu-ex-plus": "PlayStation 4 版单项目，首发生成",
  "madden-12": "Xbox 360 版单项目，首发生成",
  "castlevania-adventure-rebirth": "Nintendo Wii 版单项目，首发生成",
  "pokemon-x": "Nintendo 3DS 版单项目，首发生成",
  "resident-evil-2": "PlayStation 版单项目，首发生成",
  "1-vs-100": "Xbox 360 版单项目，首发生成",
  "ziggurat": "iOS / Android 版单项目，首发生成",
  "amateur-surgeon": "iOS / Android 版单项目，首发生成",
  "ultima-underworld": "Windows / Mac 版单项目，首发生成",
  "rainbow-six-3": "Xbox 版单项目，首发生成",
  "americas-army-rise-of-a-soldier": "Xbox 版单项目，首发生成",
  "moh-rising-sun": "Xbox 版单项目，首发生成",
  "yugioh-dawn-of-destiny": "Xbox 版单项目，首发生成",
  "blupimania-2": "Windows / Mac 版单项目，首发生成",
  "dbz-grande-legende": "Sega Saturn 版单项目，首发生成",
  "saturn-bomberman": "Sega Saturn 版单项目，首发生成",
  "daytona-usa-deluxe": "Windows / Mac 版单项目，首发生成",
  "asphalt-urban-gt-2": "Nintendo DS 版单项目，首发生成",
  "escape-from-colditz": "Windows / Mac 版单项目，首发生成",
  "stunt-car-racer": "Windows / Mac 版单项目，首发生成",
  "orbitals": "Windows / Mac 版单项目，首发生成",
  "fun-tracks-recomp": "Windows / Mac 版单项目，首发生成",
  "golden-axe-revenge-death-adder": "Arcade 版单项目，首发生成",
  "streets-of-rage": "Sega Genesis 版单项目，首发生成",
  "blake-stone-planet-strike": "Windows / Mac 版单项目，首发生成",
  "freestyle-bmx": "Windows / Mac 版单项目，首发生成",
  "kiloblaster": "Windows / Mac 版单项目，首发生成",
  "hypercycles": "Windows / Mac 版单项目，首发生成",
  "mindmaze": "Windows / Mac 版单项目，首发生成",
  "midnight3-metal-ios": "iOS / Apple Silicon 原生",
  "scct-ios-macos": "iOS / macOS 原生",
  "ufc3-android": "Android 原生",
  "max-payne-3-ios": "iOS 原生",
  "splatoon-1-pc": "Wii U 版反编译",
  "tekken-6-ios": "iOS 原生",
  "ac1-android": "Android 原生",
  "simpsons-game-android": "Android 原生",
  "impulse-fnv-android": "Android 原生",
  "re3-android": "Android 原生",
  "mkds-ios": "iOS 原生",
  "rayman2-dc-pc": "DC 版重编译",
  "ssx-tricky-pc": "Xbox 版重编译",
  "sunset-riders-pc": "街机版反编译",
  "ddpdoj-pc": "逐字节匹配反编译",
  "open-outbreak-pc": "PC / Mac 原生",
  "fe8-pc-port": "GBA 版重编译",
  "pikmin-macos-ios": "macOS / iOS 原生",
  "skate-pc": "360 版反编译",
  "saints-row-2-pc": "PC 版反编译",
  "open-thievius-pc": "PS2 版反编译",
  "dark-cloud-pc": "PC 原生 + 联机",
  "hybrid-heaven-pc": "N64 版重编译",
  "cruisn-usa-macos": "Apple Silicon 原生",
  "thps1-64-recomp": "N64 版重编译",
  "wacky-wheels": "Windows / Mac 版单项目，首发生成",
  "blake-stone-aliens-of-gold": "Windows / Mac 版单项目，首发生成",
  "epic-pinball": "Windows / Mac 版单项目，首发生成",
  "syndicate-plus": "Windows / Mac 版单项目，首发生成",
  "gabriel-knight-sins-of-the-fathers": "Windows / Mac 版单项目，首发生成",
  "civilization": "Windows / Mac 版单项目，首发生成",
  "xcom-ufo-defense": "Windows / Mac 版单项目，首发生成",
  "rogue": "Windows / Mac 版单项目，首发生成",
  "zork-i": "Windows / Mac 版单项目，首发生成",
  "space-quest-i": "Windows / Mac 版单项目，首发生成",
  "mario-is-missing-cd-rom-deluxe": "Windows / Mac 版单项目，首发生成",
  "jazz-jackrabbit": "Windows / Mac 版单项目，首发生成",
  "wolfenstein-3d": "Windows / Mac 版单项目，首发生成",
  "jill-of-the-jungle": "Windows / Mac 版单项目，首发生成",
  "saboteur-ii-avenging-angel": "Windows / Mac 版单项目，首发生成",
  "bud-tucker-in-double-trouble": "Windows / Mac 版单项目，首发生成",
  "cyberia": "Windows / Mac 版单项目，首发生成",
  "mass-destruction": "Windows / Mac 版单项目，首发生成",
  "war-of-genesis": "Windows / Mac 版单项目，首发生成",
  "fire-and-forget-ii": "Windows / Mac 版单项目，首发生成",
  "dangerous-dave-haunted-mansion": "Windows / Mac 版单项目，首发生成",
  "ducktales-quest-for-gold": "Windows / Mac 版单项目，首发生成",
  "descent": "Windows / Mac 版单项目，首发生成",
  "descent-ii": "Windows / Mac 版单项目，首发生成",
  "clannad": "Windows / Mac 版单项目，首发生成",
  "angband": "Windows / Mac 版单项目，首发生成",
  "eden-world-builder": "iOS / Android 版单项目，首发生成",
  "flow": "Windows / Mac 版单项目，首发生成",
  "darius-gaiden": "Arcade 版单项目，首发生成",
  "r-type": "Arcade 版单项目，首发生成",
  "violent-storm": "Arcade 版单项目，首发生成",
  "kaiser-knuckle": "Arcade 版单项目，首发生成",
  "gunlock": "Arcade 版单项目，首发生成",
  "arabian-fight": "Arcade 版单项目，首发生成",
  "hook": "Arcade 版单项目，首发生成",
  "street-fighter-ii-world-warrior": "Arcade 版单项目，首发生成",
  "mega-man-2-power-fighters": "Arcade 版单项目，首发生成",
  "star-wars-arcade": "Arcade 版单项目，首发生成",
  "super-off-road": "Arcade 版单项目，首发生成",
  "trouble-witches-neo": "Xbox 360 版单项目，首发生成",
  "crisis-zone": "Arcade 版单项目，首发生成",
  "lady-sia": "Game Boy Advance 版单项目，首发生成",
  "zoids-legacy": "Game Boy Advance 版单项目，首发生成",
  "lego-star-wars-ii-original-trilogy": "Nintendo DS 版单项目，首发生成",
  "nostalgia": "Nintendo DS 版单项目，首发生成",
  "moon": "Nintendo DS 版单项目，首发生成",
  "lufia-curse-of-the-sinistrals": "Nintendo DS 版单项目，首发生成",
  "magicians-quest-mysterious-times": "Nintendo DS 版单项目，首发生成",
  "yugioh-gx-duel-academy": "Game Boy Advance 版单项目，首发生成",
  "mr-bones": "Sega Saturn 版单项目，首发生成",
  "shrek-2": "Game Boy Advance 版单项目，首发生成",
  "bangai-o": "Dreamcast 版单项目，首发生成",
  "kuru-kuru-kururin": "Game Boy Advance 版单项目，首发生成",
  "star-wars-demolition": "Dreamcast 版单项目，首发生成",
  "jump-ultimate-stars": "Nintendo DS 版单项目，首发生成",
  "digimon-story-lost-evolution": "Nintendo DS 版单项目，首发生成",
  "ffxii-revenant-wings": "Nintendo DS 版单项目，首发生成",
  "hamster-monogatari-64": "Nintendo 64 版单项目，首发生成",
  "kirby-64-crystal-shards": "Nintendo 64 版单项目，首发生成",
  "super-paper-mario": "Nintendo Wii 版单项目，首发生成",
  "warioware-gold": "Nintendo 3DS 版单项目，首发生成",
  "trauma-team": "Nintendo Wii 版单项目，首发生成",
  "wii-play": "Nintendo Wii 版单项目，首发生成",
  "pokepark-wii": "Nintendo Wii 版单项目，首发生成",
  "one-piece-unlimited-cruise": "Nintendo Wii 版单项目，首发生成",
  "mysims-agents": "Nintendo Wii 版单项目，首发生成",
  "sims-2-castaway": "Nintendo Wii 版单项目，首发生成",
  "harvest-moon-a-wonderful-life": "Nintendo GameCube 版单项目，首发生成",
  "worms-3d": "Nintendo GameCube 版单项目，首发生成",
  "conduit-2": "Nintendo Wii 版单项目，首发生成",
  "dragon-quest-swords": "Nintendo Wii 版单项目，首发生成",
  "arc-rise-fantasia": "Nintendo Wii 版单项目，首发生成",
  "die-hard-arcade": "Arcade 版单项目，首发生成",
  "vectorman": "Sega Genesis 版单项目，首发生成",
  "arcus-odyssey": "Sega Genesis 版单项目，首发生成",
  "james-pond-3": "Sega Genesis 版单项目，首发生成",
  "mega-man-wily-wars": "Sega Genesis 版单项目，首发生成",
  "motorstorm": "PlayStation 3 版单项目，首发生成",
  "ace-combat-04": "PlayStation 2 版单项目，首发生成",
  "dynasty-warriors-2": "PlayStation 2 版单项目，首发生成",
  "ridge-racer-v-arcade-battle": "Arcade 版单项目，首发生成",
  "outlaw-golf-2": "Xbox 版单项目，首发生成",
  "the-bouncer": "PlayStation 2 版单项目，首发生成",
  "whiplash": "Xbox 版单项目，首发生成",
  "star-wars-clone-wars": "Xbox 版单项目，首发生成",
  "backbreaker": "Xbox 360 版单项目，首发生成",
  "prey": "Xbox 360 版单项目，首发生成",
  "iron-man": "Xbox 360 版单项目，首发生成",
  "beatles-rock-band": "Xbox 360 版单项目，首发生成",
  "lma-manager-2007": "Xbox 360 版单项目，首发生成",
  "pacific-rim": "Xbox 360 版单项目，首发生成",
  "castle-crashers": "Xbox 360 版单项目，首发生成",
  "bounty-hounds": "PlayStation Portable 版单项目，首发生成",
  "pes-6": "PlayStation Portable 版单项目，首发生成",
  "albert-odyssey": "Sega Saturn 版单项目，首发生成",
  "virus": "Sega Saturn 版单项目，首发生成",
  "spyro-a-heros-tail": "Xbox 版单项目，首发生成",
  "rayman-2-revolution": "PlayStation 2 版单项目，首发生成",
  "guitar-hero": "PlayStation 2 版单项目，首发生成",
  "daytona-usa-2": "Arcade 版单项目，首发生成",
  "pdz-restored-pc": "PC 原生 · DX12",
  "paper-mario-pc-upload": "N64 版 PC 移植",
  "sm64ds-enhanced-pc": "PC 增强移植",
  "cbfd-recomp-pc": "N64 版重编译",
  "sbk2-android": "Android 原生",
  "wind-waker-pc-native": "GC 版反编译",
  "lm-ios": "iOS 原生",
  "sotc-macos": "macOS 原生",
  "ttt2-wiiu-pc": "Wii U 版重编译",
  "gta4-reliberty": "360 版重编译",
  "gears2-android": "Android 原生",
  "ds2-android": "Android 原生",
  "fh2-pc": "360 版重编译",
  "nfshp2-native": "PS2 引擎重写",
  "p4-izanagi": "PS2 版原生移植",
  "ngb-pc-native": "Xbox 版原生移植",
  "mh3u-pc": "Wii U 版重编译",
  "twisted-metal-2012-pc": "PS3 版重编译",
  "burnout-revenge-macos": "Apple Silicon 原生",
  "nightfire-native-pc": "PS2 版重建",
  "ttt-decomp-pc": "匹配反编译",
  "lbp-pc": "PS3 版重编译",
  "drakengard3-pc": "PS3 版重编译",
  "wotm-android": "Android 原生",
  "3rd-birthday-android": "Android 原生",
  "settlers-ii": "Windows / Mac 版单项目，首发生成",
  "tmnt-iv-turtles-in-time": "Super Nintendo 版单项目，首发生成",
  "links-awakening-dx": "Game Boy 版单项目，首发生成",
  "simcity-4": "Windows / Mac 版单项目，首发生成",
  "grand-theft-auto": "Windows / Mac 版单项目，首发生成",
  "pod-gold": "Windows / Mac 版单项目，首发生成",
  "strike-gunner-stg": "Super Nintendo 版单项目，首发生成",
  "rise-of-legends": "Windows / Mac 版单项目，首发生成",
  "gt-racing-motor-academy": "iOS / Android 版单项目，首发生成",
  "unreal-ii-the-awakening": "Windows / Mac 版单项目，首发生成",
  "pica-pau": "Sega Genesis 版单项目，首发生成",
  "fury3": "Windows / Mac 版单项目，首发生成",
  "recoil": "Windows / Mac 版单项目，首发生成",
  "simcity-2000": "Windows / Mac 版单项目，首发生成",
  "doom-snes": "Super Nintendo 版单项目，首发生成",
  "hayarigami": "Nintendo Switch 版单项目，首发生成",
  "mlb-the-show-26": "Nintendo Switch 版单项目，首发生成",
  "sonic-4-episode-ii": "Xbox 360 版单项目，首发生成",
  "looney-tunes-b-ball": "Super Nintendo 版单项目，首发生成",
  "mega-man-7": "Super Nintendo 版单项目，首发生成",
  "incredible-crash-dummies": "Super Nintendo 版单项目，首发生成",
  "super-mario-kart": "Super Nintendo 版单项目，首发生成",
  "alisia-dragoon": "Sega Genesis 版单项目，首发生成",
  "nocturne": "Windows / Mac 版单项目，首发生成",
  "shufflepuck-cafe": "Windows / Mac 版单项目，首发生成",
  "star-trek-generations": "Windows / Mac 版单项目，首发生成",
  "gravity-rush": "PlayStation 版单项目，首发生成",
  "diablo-ii": "Windows / Mac 版单项目，首发生成",
  "star-wars-galactic-battlegrounds": "Windows / Mac 版单项目，首发生成",
  "nitemare-3d": "Windows / Mac 版单项目，首发生成",
  "kiss-psycho-circus": "Windows / Mac 版单项目，首发生成",
  "prince-of-persia-2": "Windows / Mac 版单项目，首发生成",
  "black-and-white-2": "Windows / Mac 版单项目，首发生成",
  "look-outside": "Windows / Mac 版单项目，首发生成",
  "prinny-1-2": "Nintendo Switch 版单项目，首发生成",
  "urban-strike": "Super Nintendo 版单项目，首发生成",
  "evo-search-for-eden": "Super Nintendo 版单项目，首发生成",
  "beavis-and-butt-head": "Super Nintendo 版单项目，首发生成",
  "mmpr-the-movie": "Super Nintendo 版单项目，首发生成",
  "captain-toad-treasure-tracker": "Nintendo Wii U 版单项目，首发生成",
  "ghost-squad-evolution": "Arcade 版单项目，首发生成",
  "tribes-2": "Windows / Mac 版单项目，首发生成",
  "hellbender": "Windows / Mac 版单项目，首发生成",
  "simant": "Windows / Mac 版单项目，首发生成",
  "brutal-legend": "Xbox 360 版单项目，首发生成",
  "catz": "Windows / Mac 版单项目，首发生成",
  "soldier-of-fortune": "Windows / Mac 版单项目，首发生成",
  "star-trek-tng-final-unity": "Windows / Mac 版单项目，首发生成",
  "deep-fear": "Sega Saturn 版单项目，首发生成",
  "the-evil-within": "Xbox 360 版单项目，首发生成",
  "super-monkey-ball-jr": "Game Boy Advance 版单项目，首发生成",
  "pangya-fantasy-golf": "PlayStation Portable 版单项目，首发生成",
  "re-mercenaries-3d": "Nintendo 3DS 版单项目，首发生成",
  "blackthorne": "Super Nintendo 版单项目，首发生成",
  "klonoa-2-dream-champ-tournament": "Game Boy Advance 版单项目，首发生成",
  "klonoa-heroes": "Game Boy Advance 版单项目，首发生成",
  "gta-advance": "Game Boy Advance 版单项目，首发生成",
  "golden-sun-the-lost-age": "Game Boy Advance 版单项目，首发生成",
  "castlevania-circle-of-the-moon": "Game Boy Advance 版单项目，首发生成",
  "golden-sun": "Game Boy Advance 版单项目，首发生成",
  "micro-maniacs": "PlayStation 版单项目，首发生成",
  "star-wars-rebellion": "Windows / Mac 版单项目，首发生成",
  "destrega": "PlayStation 版单项目，首发生成",
  "fallout-tactics": "Windows / Mac 版单项目，首发生成",
  "msh-vs-street-fighter": "Arcade 版单项目，首发生成",
  "championship-manager-01-02": "Windows / Mac 版单项目，首发生成",
  "trails-in-the-sky-fc": "Windows / Mac 版单项目，首发生成",
  "mechwarrior-2": "Windows / Mac 版单项目，首发生成",
  "lets-go-jungle": "Arcade 版单项目，首发生成",
  "pokemon-lets-go-pikachu": "Nintendo Switch 版单项目，首发生成",
  "uniracers": "Super Nintendo 版单项目，首发生成",
  "duke-nukem-advance": "Game Boy Advance 版单项目，首发生成",
  "castlevania-harmony-of-dissonance": "Game Boy Advance 版单项目，首发生成",
  "in-the-hunt": "Arcade 版单项目，首发生成",
  "mechcommander-2": "Windows / Mac 版单项目，首发生成",
  "civnet": "Windows / Mac 版单项目，首发生成",
  "super-mario-land": "Game Boy 版单项目，首发生成",
  "stronghold-2": "Windows / Mac 版单项目，首发生成",
  "super-ghouls-n-ghosts": "Super Nintendo 版单项目，首发生成",
  "mikie": "Arcade 版单项目，首发生成",
  "one-must-fall-battlegrounds": "Windows / Mac 版单项目，首发生成",
  "rugrats-in-paris-the-movie": "Game Boy 版单项目，首发生成",
  "yugioh-joey-the-passion": "Windows / Mac 版单项目，首发生成",
  "dinopark-tycoon": "Windows / Mac 版单项目，首发生成",
  "coaster": "Windows / Mac 版单项目，首发生成",
  "star-wars-force-commander": "Windows / Mac 版单项目，首发生成",
  "x-wing-vs-tie-fighter": "Windows / Mac 版单项目，首发生成",
  "operation-neptune": "Windows / Mac 版单项目，首发生成",
  "apb": "Arcade 版单项目，首发生成",
  "sekiro-shadows-die-twice": "Windows / Mac 版单项目，首发生成",
  "bomberman-kart": "PlayStation 2 版单项目，首发生成",
  "yoshis-woolly-world": "Nintendo Wii U 版单项目，首发生成",
  "the-punisher": "Xbox 版单项目，首发生成",
  "half-minute-hero": "PlayStation Portable 版单项目，首发生成",
  "midnight-club-la-remix": "PlayStation Portable 版单项目，首发生成",
  "pokemon-super-mystery-dungeon": "Nintendo 3DS 版单项目，首发生成",
  "mario-is-missing-snes": "Super Nintendo 版单项目，首发生成",
  "fifa-23": "Nintendo Switch 版单项目，首发生成",
  "ea-sports-fc-27": "Nintendo Switch 版单项目，首发生成",
  "rock-band-unplugged": "PlayStation Portable 版单项目，首发生成",
  "nfsmw-recomp-macos": "macOS 原生 · recomp-kit",
  "nfsmw-android": "Android 原生",
  "fh2-ios": "iOS 原生",
  "oot-pc-vulkan": "PC 原生 · Vulkan",
  "chrono-trigger-recomp": "SFC 版重编译",
  "pokemon-stadium-2-pc": "多平台原生",
  "redshell-linux": "Linux 原生",
  "p3fes-jp-recomp": "PS2 版重编译",
  "gow2-android": "Android 原生",
  "hotd-web-recomp": "PC 版重编译",
  "killer-instinct-recomp": "街机版重编译",
  "simpsons-game-pc": "PS3 版重编译",
  "sims-bustin-out-native": "GBA 版重编译",
  "wet-macos": "macOS 原生",
  "oot-asahi": "Asahi Linux 实验",
  "sf2-cps1-recomp": "CPS-1 重编译",
  "syphon-filter-recomp": "PS1 版重编译",
  "castlevania-gos-pc": "macOS 版反移植",
  "dantes-inferno-ios": "iOS 原生",
  "trespasser-recomp": "Win32 重编译",
  "jsrf-macos": "macOS 原生",
  "sega-rally-pc": "土星版重编译",
  "mhgu-ipad-recomp": "iOS 原生",
  "dq8-3ds-pc": "3DS 版重编译",
  "ct3-linux-native": "Linux 原生",
};
