import { games } from "./games";
import { platforms, projects } from "./projects";
import { projectUpdates } from "./project-updates";
import { siteConfig } from "./site";

export type ArticleTable = {
  headers: string[];
  rows: string[][];
};

export type ArticleLink = {
  label: string;
  href: string;
  note?: string;
};

export type ArticleSection = {
  heading: string;
  paragraphs?: string[];
  afterTableParagraphs?: string[];
  bullets?: string[];
  table?: ArticleTable;
  links?: ArticleLink[];
};

export type Article = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  tags: string[];
  lead: string;
  sections: ArticleSection[];
};

type ArticleInput = Omit<Article, "readingMinutes">;

function articleCharCount(article: ArticleInput) {
  return article.sections.reduce((total, section) => {
    const para = (section.paragraphs ?? []).join("").length + (section.afterTableParagraphs ?? []).join("").length;
    const bullets = (section.bullets ?? []).join("").length;
    const cells = (section.table?.rows ?? [])
      .flat()
      .concat(section.table?.headers ?? [])
      .join("").length;
    return total + para + bullets + cells;
  }, article.lead.length);
}

const activeProjects = projects.filter((project) => !project.repoState);
const activePlayableCount = projects.filter(
  (project) => project.status === "playable" && !project.repoState,
).length;
const stateCounts = {
  archived: projects.filter((project) => project.repoState === "archived").length,
  missing: projects.filter((project) => project.repoState === "missing").length,
  unmaintained: projects.filter((project) => project.repoState === "unmaintained").length,
  outdated: projects.filter((project) => project.repoState === "outdated").length,
};
const multiProjectGames = games.filter((game) => game.projects.length >= 2).length;
const cutoff30Days = new Date(
  Date.parse(`${siteConfig.updatedAt}T00:00:00Z`) - 30 * 24 * 60 * 60 * 1000,
)
  .toISOString()
  .slice(0, 10);
const pushedWithin30Days = activeProjects.filter((project) => {
  const date = projectUpdates[project.repo];
  return Boolean(date && date >= cutoff30Days);
}).length;
const pushedWithin30Pct = (
  (pushedWithin30Days * 100) / Math.max(1, activeProjects.length)
).toFixed(1);
const playableActivePct = (
  (activePlayableCount * 100) / Math.max(1, activeProjects.length)
).toFixed(1);
const osActiveCounts = Object.fromEntries(
  platforms.map((platform) => [
    platform.id,
    activeProjects.filter((project) => project.platforms.includes(platform.id))
      .length,
  ]),
) as Record<(typeof platforms)[number]["id"], number>;

const articlesPartA: ArticleInput[] = [
  {
    slug: "what-is-static-recompilation",
    title: "静态重编译是什么？和模拟器、反编译与源码移植有什么不同",
    description:
      "从机器码翻译、运行时层与图形管线四个层面讲清静态重编译的工作方式，对比模拟器 JIT、匹配反编译与源码移植的差别，解释为什么仍然需要自备游戏文件、为什么不同项目进度差异很大。",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-22",
    tags: ["技术原理", "静态重编译", "入门指南"],
    lead:
      "在本站的仓库说明里，“静态重编译（Static Recompilation）”“反编译（Decompilation）”“原生运行时（Native Runtime）”经常同时出现，有时作者还会在 README 里特意强调“这不是模拟器”。本文不做泛泛的比喻，而是从代码在构建期和运行期分别发生了什么出发，解释这几种路线的真实边界、各自的开销来源，以及你在项目列表里看到不同完成度时背后的技术原因。",
    sections: [
      {
        heading: "四种常见路线：先看代码在什么时候被翻译",
        paragraphs: [
          "判断一个项目的本质，最直接的问题是：原主机的机器码是在运行时翻译，还是在构建时翻译？程序逻辑是机器自动生成的 C 代码，还是人重写出来或还原出来的源码？下面这张表按“代码来源”和“运行期是否执行指令翻译”两条标准把常见路线分开。",
          "模拟器并不低级、静态重编译也不天然完美。模拟器的强项是通用性与容错性：未覆盖的指令、自修改代码、特殊硬件行为都能在运行时由解释器或 JIT 兜住。静态重编译把大量工作前置到构建期，换取运行期更直接的本地执行，但它对函数边界识别、间接跳转恢复和主机硬件接口补全的要求极高，漏掉任何关键模块都可能卡在启动画面。",
        ],
        table: {
          headers: ["路线", "代码何时生成", "运行期做什么", "典型优势", "主要代价"],
          rows: [
            [
              "模拟器（解释 / JIT）",
              "运行时翻译基本块（JIT）或逐条解释",
              "持续做指令模拟，并用 HLE/LLE 处理系统服务与硬件",
              "通用性强，一份模拟器支持多款游戏，能兜底未预见代码",
              "运行期翻译与状态切换有额外开销；不同游戏兼容性差异大",
            ],
            [
              "静态重编译",
              "构建期把目标机器码按函数提前翻译成 C / C++",
              "执行已编译的原生机器码，调用为重编译补写的 Runtime 层",
              "主逻辑无运行时指令翻译，易接入 Vulkan / D3D12 / Metal 增强",
              "间接跳转、覆盖层、特殊硬件交互需要逐一补齐；针对单游戏适配",
            ],
            [
              "匹配反编译",
              "逆向分析后写出可编译的 C 源码，并与原版二进制比对",
              "直接运行重新编译出的源码，或基于反编译做原生移植",
              "源码可读、可验证，便于做精确修改、模组与跨平台移植",
              "逐函数匹配极耗时间；反编译 100% 不等于 PC 移植已完成",
            ],
            [
              "源码移植 / 引擎重实现",
              "基于官方公开代码、文档或社区重写的人读引擎代码",
              "运行人类可维护的引擎代码，读取原版美术与关卡资产",
              "可维护性最好，平台移植与功能扩展灵活",
              "只能覆盖少数已有源码或成熟重实现的游戏",
            ],
          ],
        },
      },
      {
        heading: "静态重编译流水线的四个阶段",
        paragraphs: [
          "以我们库里采用 N64Recomp、XenonRecomp、ReXGlue、PSXRecomp 或自研 lifter 的项目为例，完整链路大致可以拆成四步：先解析可执行文件与模块布局，再切分函数并翻译指令，接着链接原生运行时，最后处理图形与音频管线。理解这四步，就能看懂 README 里“生成了多少 C 文件”“还有哪些 overlay 没编译”“为什么第一次启动要十几分钟”这些说明。",
          "第一步是可执行文件解析与函数边界恢复。卡带或光盘里的主程序往往不是一整块连续代码：PS1 游戏会有大量运行时加载的 overlay（例如某些重编译项目专门处理启动 EXE 外加十几个 A.VFS 覆盖模块），Switch 游戏会包含主 NSO 以及 subsdk、动态加载的 .nro 插件。只翻译入口 EXE 而不处理动态加载模块，游戏可能能进标题画面却在读档或进关卡时报错。",
          "第二步是指令翻译与跳转恢复。PowerPC、MIPS、ARM64 的指令语义会被逐条映射成 C 语句，寄存器保存在统一的上下文结构体里。难点在于间接跳转表（switch 跳转）、函数指针、尾调用与栈帧假设：如果 lifter 找不到某个跳转分支，运行到那里就会触发未映射地址异常。因此很多项目会在 README 列出已翻译函数数量、剩余未覆盖地址，或者保留受控的解释回退。",
          "第三步是主机运行时替代层（Runtime / HLE）。游戏原本调用的是主机的操作系统服务（文件系统、线程、内存分配、手柄、音频 DSP、图形驱动）。重编译只解决了 CPU 指令，开发者必须为 Windows、Linux、macOS 或手机系统重新实现这些服务：比如用 SDL3 接入手柄与窗口，用文件目录映射虚拟光盘与存档卡，用音频回调替代 SPU2 或 AX DSP。",
          "第四步才是最容易被玩家感知的图形后端。原游戏提交的是主机的 GPU 指令（例如 GameCube 的 GX、PS3 的 RSX、Switch 的 NVN、Xbox 360 的 Xenos）。现代重编译项目通常不再逐条模拟 GPU 管线，而是把着色器与渲染状态映射到 Vulkan、Direct3D 12、OpenGL 或 Metal。这也是重编译版能较方便地实现内部分辨率翻倍、16:9/21:9 宽屏、高帧率或 FSR/DLSS 升频的原因，但首次渲染新画面时需要编译着色器，所以“刚进新区域卡一下、之后变顺”非常常见。",
        ],
      },
      {
        heading: "为什么 PS4 / PC 游戏和 PowerPC / ARM 游戏的重编译体验不同",
        paragraphs: [
          "在浏览项目时，你可能注意到 PS4 或老 PC 游戏的移植仓库和 N64、PS2、Switch 项目写法不太一样。原因在于指令集架构（ISA）是否相同：N64 是 MIPS、PS2 是 MIPS R5900、GameCube/Wii 是 PowerPC Gekko/Broadway、PS3 和 Xbox 360 都使用 PowerPC 系列核心，而它们移植到 x86-64 PC 属于跨指令集翻译。",
          "PS4 本身使用 x86-64 CPU，移植到 Windows x64 时主程序的 CPU 指令集与宿主一致，很多所谓“原生运行时”项目是让 x86-64 代码配合重写的 PS4 系统库接口运行，图形层使用源自 shadPS4 等开源项目的渲染实现；但如果把 PS4 游戏带到 Apple Silicon（ARM64）Mac，就重新变成跨 ISA 问题，因此同仓库里 Intel Mac、Apple Silicon Mac 和 Windows 后端常常走三条完全不同的技术分支。阅读多平台仓库时，不能只看一行“支持 macOS”，而要看它写的是 Intel 还是 Apple Silicon、是 Metal 还是 MoltenVK。",
        ],
      },
      {
        heading: "为什么仍然需要你自备游戏文件",
        paragraphs: [
          "静态重编译主要转换的是程序指令，不重新创作游戏的美术、音乐、关卡和文本。模型、贴图、音频、过场动画与字体都存放在原版卡带或光盘的数据区里，它们依然是受版权保护的作品。把整套游戏资源打包进仓库分发，就等于直接再发行商业游戏资产，这正是成熟社区项目严格避免的行为。",
          "因此典型的使用方式是“自备副本 + 本机生成”：你在启动器或安装脚本里指定自己从卡带或光盘转储的文件，程序先校验文件大小、SHA-1/SHA-256 或 Title ID，再把资产提取到本地目录并链接生成的原生代码。部分项目还提供在 Windows/Linux 上把光盘镜像现场编译成原生可执行文件的配方，第一次构建可能需要几十分钟到数小时，生成后的二进制包含你的游戏代码，不能公开分享。",
        ],
      },
      {
        heading: "读懂本站项目状态与仓库状态（这是两个维度）",
        paragraphs: [
          "很多读者会把“测试版”和“已归档”混在一起看。前者描述游戏完成度，后者描述仓库维护状态，二者相互独立。一个已经通关验证的移植项目，作者也可能因为满意现状而归档仓库；一个还在高频提交代码的仓库，也可能仍处于无法通关的实验阶段。",
        ],
        table: {
          headers: ["标签类别", "标签名", "含义与使用建议"],
          rows: [
            ["完成度状态", "可玩（playable）", "公开说明或验证记录显示主要流程可推进或完整通关；仍需核对适配的游戏版本。"],
            ["完成度状态", "测试版（beta）", "核心功能大体可用，但部分关卡、渲染、联机或性能场景仍有问题。"],
            ["完成度状态", "实验性（experimental）", "早期工程或原型阶段，可能仅能启动、进菜单或跑局部场景，不适合当作稳定版游玩。"],
            ["仓库状态", "已归档（archived）", "GitHub 仓库被设为只读归档，作者不再通过该仓库接受常规维护。"],
            ["仓库状态", "停止维护（unmaintained）", "作者在 README 或公告中明确声明不再维护、停止开发或暂停支持。"],
            ["仓库状态", "已过时（outdated）", "项目已迁移、被新实现取代，或作者明确标注该仓库/版本过时。"],
            ["仓库状态", "仓库失效（missing）", "仓库当前返回 404、被禁用或转为私有，原链接已无法正常获取代码。"],
          ],
        },
        links: [
          {
            label: "看一个多路线并存的实例：Star Fox 64（3 个不同路线项目）",
            href: "/games/star-fox-64",
            note: "可对比 N64Recomp + RT64 静态重编译与 SF64 反编译原生移植",
          },
          {
            label: "继续阅读：多项目同场对比案例集",
            href: "/articles/multi-project-comparison-cases",
            note: "用 5 组真实游戏数据拆解重编译、反编译移植与专用运行时的差别",
          },
        ],
      },
    ],
  },
  {
    slug: "how-to-choose-a-port",
    title: "同一款游戏好几个项目，怎么选？一套可操作的五步筛选法",
    description:
      "不再只看 Star 数：结合完成度状态、仓库维护状态、最近推送时间、构建产物形态与目标平台验证情况，一步步选出适合你设备的原生重编译项目，并学会避开钓鱼下载站与失效分支。",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-22",
    tags: ["项目选择", "避坑指南", "仓库状态"],
    lead:
      "当你在本站搜索一款游戏，看到两三个甚至十几个仓库时，很容易直接点 Star 最高的那个。但 Star 衡量的是历史关注度，不是今天的可玩性：有的高 Star 仓库已经归档、合并进了新项目，有的甚至已经不再可访问；反过来，一个只有几百 Star 的新仓库可能已经是完成度更高的版本。下面这套流程按实际排雷顺序排列，通常五分钟内就能把候选缩到一两个。",
    sections: [
      {
        heading: "第一步：先剔除“仓库不可用或已被取代”的项目",
        paragraphs: [
          "先扫一眼项目卡片右上角的仓库状态角标，再决定是否往下读。已归档、停止维护、已过时和仓库失效这四类项目，本站都会在排序时放到最后、降低卡片饱和度并显示对应标签。它们不是绝对不能运行——很多归档仓库仍可正常构建游玩——但你应当把它们视为“维护冻结的历史版本”。",
          "特别留意“已过时（outdated）”标签：这类项目往往是作者主动留下了迁移地址，或者两个开发组合并成了同一个仓库。此时最省事的做法是去 README 顶部横幅里找作者给出的后继仓库链接，或者在本站同游戏列表里找未标记过时、仍在更新的分支。",
          "仓库失效（missing）则意味着我们核查时该地址已返回 404 或被禁用。Star 字段保留的是最后一次成功同步时的数值，不代表你现在还能下载到。如果网上某篇旧教程还在推荐这个仓库名，不要顺着第三方网盘链接去找“补档整合包”。",
        ],
      },
      {
        heading: "第二步：区分完成度状态里的“可玩、测试、实验”",
        paragraphs: [
          "在本站收录的全部项目中，真正仍在维护且标注为“可玩”的比例并不高。很多玩家踩坑的根源，是把“能进游戏画面”当成了“能玩完”。阅读仓库状态时，建议对照 README 的 Status / Known Issues 段落，确认它到底走到了哪一步。",
        ],
        table: {
          headers: ["README 常见表述", "更接近的真实含义", "适合谁"],
          rows: [
            ["Fully playable / Can be completed from start to finish", "有验证者完成或接近完成主线通关（注意限定版本与地区）", "以通关为首要目标的普通玩家"],
            ["Playable, some graphical glitches / Beta", "大部分流程可玩，但可能有光影错误、崩溃点、音频瑕疵", "愿意自己排查并换设置的用户"],
            ["Boots to menu / Reaches first area / In-game", "能进菜单或首个场景，但关卡推进、存档或战斗尚未验证", "只想研究技术的尝鲜者"],
            ["Pre-alpha / Proof of concept / Lifter workbench", "重编译器、函数匹配或启动调试阶段，离游玩还很远", "开发者或逆向工程爱好者"],
          ],
        },
      },
      {
        heading: "第三步：看“最近推送时间”，但不要机械地把久未推送等同烂尾",
        paragraphs: [
          "项目卡片和详情页里的最近更新来自仓库的最近推送时间（pushed_at 日期快照）。在本站游戏页，你可以横向比较同一款游戏各个分支最近一次代码推送的时间，这对判断“哪个分支正在跟进新驱动修复”非常直观。",
          "不过推送时间要结合游戏类型解读。一款流程固定、依赖已稳定的主机重编译作品，如果作者宣布功能完成并进入维护收尾，几个月没有提交并不代表坏掉；相反，一个两周没推送但明确声明“已停止维护”的仓库，即使 issue 区有人求助也不会有人合并修复。判断顺序应当是：先看有没有明确的停更/归档声明，再看最近推送时间与 Issue 处理活跃度，最后才看 Star。",
        ],
      },
      {
        heading: "第四步：弄清 Release 里装的是什么——三种常见分发形态",
        paragraphs: [
          "不同项目的 Release 差异极大，下载前先看清楚分发形态，能避免下载几百 MB 后才发现还要自己装编译环境。",
        ],
        bullets: [
          "完整源码配方（Source recipe / Kit）：仓库只含安装器、运行时源码和重编译脚本，不含预编译游戏代码。优点是完全合规透明；代价是你必须自备指定区域/版本的游戏文件，并在本机跑几十分钟的编译流程。",
          "本机转换器（Local translator / Converter）：提供一个小型启动器或命令行工具，在你电脑上读取你的光盘/ROM 后现场翻译并编译出原生程序。注意首次运行可能需要安装 Visual Studio Build Tools、CMake 或 Rust 工具链。",
          "含预编译游戏代码的安装包（Prebuilt code / Installer）：部分项目会在 Release 直接附带已生成的游戏代码或 EXE（例如部分混合重编译或闭源分发分支）。它装起来最快，但要特别留意是否只支持单一版本（如特定 SLUS 或 USA Rev 1）以及分发方式是否涉及版权争议。",
          "纯配方（Recipe only，移动端常见）：iOS 或部分 macOS 仓库的 Release 里甚至没有 IPA 或 .app，只有一份构建配置，需要在 Mac 上借助 Xcode 或对应打包工具自行编译并签名侧载。",
        ],
      },
      {
        heading: "第五步：避开 SEO 钓鱼站与假整合包",
        paragraphs: [
          "随着重编译话题升温，搜索“某游戏 PC 重编译下载”时会出现一批高仿仓库或引导站。它们的典型特征在搜索结果里很好认：仓库描述高度模板化、README 大量堆砌关键词、正文引导你去某个非 GitHub 的个人静态站下载“一键安装包”、要求加入只有公告的 Discord，或者页面挂着加密货币钱包地址却没有真实代码提交记录。",
          "安全的默认动作只有两个：第一，只从项目仓库自身的 GitHub / GitLab 页面、其 Releases 页或 README 明确给出的官方构建文档获取内容；第二，如果某个下载页要求你关闭杀毒软件、运行来源不明的可执行文件或用网盘二次分发“已内置游戏文件”的压缩包，直接关掉。",
        ],
        links: [
          {
            label: "实操演练：比较《王国之泪》的多个活跃分支",
            href: "/games/tears-of-the-kingdom",
            note: "覆盖 Win/Linux、Android、Apple 平台与已归档分支，可现场练习本指南的五步法",
          },
          {
            label: "遇到黑屏、闪退或卡顿？看故障排查手册",
            href: "/articles/recomp-troubleshooting",
            note: "按图形后端、版本哈希、驱动与帧率逻辑逐项排查",
          },
        ],
      },
  {
    heading: "加餐：看懂 GitHub Release 与提交记录的四个细节",
    paragraphs: [
      "很多第一次进 GitHub 的用户会被页面上两个相似的下载区弄糊涂：页面往下拉看到的是 Releases 标签页里的版本包，而仓库首页最底部还有 GitHub 自动生成的“Source code (zip / tar.gz)”。后者只是打包了当前代码目录的快照，不含编译好的游戏程序，也不含预生成的代码；如果仓库本身不含生成代码，下载它你还得从游戏镜像开始完整跑一遍工具链。",
      "另一个容易误读的信号是 CI 徽章（比如绿色的“build passing”或 Actions 通过标志）。它通常只代表代码能成功编译出二进制文件，或者通过了单元测试，并不保证游戏在图形界面里能正常渲染、读档和通关。要判断可玩性，永远优先看 README 的实机截图、Status 表和 Issue 区里真实玩家的反馈，而不是一个绿色的编译通过徽章。",
    ],
    bullets: [
      "看 Release 附件列表：作者手动上传的资产会列在“Assets”下面（例如 .exe、win-x64.zip、AppImage、.dmg），通常有具体文件名和体积大小；只有“Source code”两行时，说明作者没有提供预编译程序。",
      "核对校验和：部分项目在 Release 说明里附上 SHA-256 列表（或 sha256sums.txt），下载后用系统的哈希工具比对一下，能确认文件下载完整且未被二次篡改。",
      "看提交内容而不只看次数：在仓库的 Commits 页面扫一眼最近几条提交说明，持续修复渲染、崩溃、手柄映射的提交，比单纯批量更新 README 或格式化代码更能说明项目在推进。",
      "看分支名：有些仓库默认分支是 dev 或重写分支，README 顶部 Release 链接指向的却是 stable 分支——普通游玩应下载 Releases 里标记 Latest 的版本，而不是直接拉默认分支的最新代码。",
    ],
  },
    ],
  },
  {
    slug: "game-files-and-legal-notes",
    title: "游戏文件、版本匹配与版权边界：为什么重编译总是挑 ROM 版本",
    description:
      "解释重编译项目校验哈希、限定区域与 Title Update 版本的技术原因，梳理常见文件格式与版本标识，说明自备副本的合规边界，以及为什么不要寻找来路不明的“内置游戏数据整合包”。",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-22",
    tags: ["版本匹配", "合规说明", "游戏文件"],
    lead:
      "几乎每个刚接触重编译的人都会问同一个问题：为什么我都已经下载了启动器，导入自己的游戏镜像还是被拒绝？答案是“重编译代码是针对特定二进制指令地址生成的”。原版游戏哪怕只是发了一个小补丁，函数的内存地址就可能整体偏移，为旧版本生成的重编译代码去读新版本的数据结构，轻则贴图错乱，重则直接崩溃。",
    sections: [
      {
        heading: "为什么版本号、区域码和修订号如此重要",
        paragraphs: [
          "静态重编译生成的 C 代码本质上绑定了一组特定的函数地址与数据布局。以 PS2 游戏为例，同一个游戏的美版（SLUS-xxxxx）、欧版（SLES/SCES-xxxxx）和日版（SLPM/SCPS-xxxxx）不仅文字不同，程序编译结果也可能不同；同一个美版还有 Greatest Hits、Rev 1 等压盘修订版，程序指令地址同样可能发生变化。",
          "Switch 和 Xbox 360 游戏还多了一层“更新补丁”的概念。很多重编译项目只针对某一特定版本的程序代码适配（例如只支持 1.0.0，或者要求基础版加 1.4.3 更新），作者在 README 里写明的 Title ID 与版本号就是重编译输出严格对齐的目标。还有些项目会把多个版本的地址偏移做成映射表，比如同时支持 1.1.0、1.2.1 与 1.4.3，这种能力必须靠作者专门维护，不是自动兼容的。",
          "因此，当你看到项目用 SHA-256 或 CRC32 拒绝你的文件时，它通常不是在故意为难你，而是在防止你把不匹配的机器码和数据硬拼在一起造成不可预料的错误。",
        ],
      },
      {
        heading: "常见镜像格式与项目校验时在看什么",
        table: {
          headers: ["来源平台", "常见文件形态", "版本核对时重点看什么"],
          rows: [
            ["N64 / GBA", ".z64 / .n64 / .v64（字节序可能不同）、.gba", "ROM 内部标题、卡带代码与 SHA-1；部分工具要求字节序转换后的标准转储"],
            ["PS1 / PS2", ".iso、.bin/.cue、.chd", "盘片序列号（如 SLUS-xxxxx）与可执行文件版本；部分 PS1 重编译还要求零售 BIOS 转储"],
            ["GameCube / Wii", ".iso、.rvz（压缩镜像，部分工具不直接支持）", "Game ID（如 GBQE78）、版本号与是否包含 Update 分区；注意 .rvz 需先按文档转换"],
            ["Xbox / Xbox 360", "default.xbe 提取目录、.xiso、.iso 或 XBLA 包", "XEX2/XBE 版本指纹、默认程序哈希与 Title Update 编号"],
            ["Switch", "提取后的 ExeFS / RomFS 目录，或自备 NSP / XCI 转储（按项目要求）", "Title ID（如 0100...）与游戏版本号；部分项目还需自备 prod.keys 用于本机解包"],
          ],
        },
        paragraphs: [
          "注意文件后缀相同不代表内容可用。例如压缩格式的 .rvz 是为节省空间设计的容器，许多基于原始扇区偏移工作的提取脚本必须先转成普通 ISO 才能识别；Switch 的 NSP 与 XCI 包含加密层，不同项目对“你先自己提取目录”还是“把 NSP 交给本地安装器”的要求也各不相同。一切以对应仓库 README 的 Input / Requirements 段落为准。",
        ],
      },
      {
        heading: "为什么美术、音乐与文本资产不会出现在仓库里",
        paragraphs: [
          "重编译项目分发的核心是重新表达程序逻辑的源代码、重编译工具与运行时适配层。即使某些代码片段来自逆向分析，社区项目也会尽量不在仓库里直接存放原版贴图、模型、语音、动画或整个关卡包，而是通过启动时从你提供的原版文件中读取或解压。",
          "理解这一点后，你就能分辨两类看起来矛盾的现象：一方面项目 README 写着“不附带任何版权文件”，另一方面它的 Releases 或安装包里可能有几百 MB 甚至几 GB 的文件——后者可能是启动器、着色器缓存、运行时依赖或第三方开源库；也有一些仓库确实会直接附带预编译的游戏程序代码，本站会在项目简介中把这一点写清楚（例如“安装器含预编译游戏代码”），方便你自行判断其来源与风险。",
        ],
      },
      {
        heading: "本站的收录边界与合规原则",
        bullets: [
          "只链接公开仓库：本站收录 GitHub、GitLab 上公开可访问的项目主页，不托管游戏文件、不解压分发 ROM、不提供磁力或网盘下载。",
          "不提供破解与绕过指导：本站文章解释技术原理、状态与版本概念，但不提供获取密钥、解密商业加密内容或绕过数字版权保护工具的操作教程。",
          "不代购、不推荐“整合包”：任何声称付费代装、售卖内置游戏资源的“一键包”都与本站无关。使用重编译项目的前提是你已经合法持有相应游戏副本，并遵守所在司法辖区与游戏许可协议。",
          "版权与下架：游戏封面取自官方商店公开宣传图、libretro 真实盒绘归档等真实来源，仅用于识别与介绍作品；权利人对收录或图片有异议时，可通过本站联系页提供的 GitHub 渠道提交具体页面与权利依据，核实后会移除或调整。",
        ],
        links: [
          {
            label: "看一个严格限定版本号的实例：《王国之泪》各分支版本要求",
            href: "/games/tears-of-the-kingdom",
            note: "不同分支分别面向 1.0.0、1.4.3 或多版本支持，可见版本校验差异",
          },
          {
            label: "阅读《如何判断一个移植项目是否值得尝试》",
            href: "/articles/how-to-choose-a-port",
            note: "了解来源可信构建与安全下载的核对顺序",
          },
        ],
      },
  {
    heading: "常见版本混用事故与自查清单",
    paragraphs: [
      "为什么改版的游戏镜像不能简单替换原版？重编译或原生移植在生成代码时，不仅记录了指令地址，还记录了资源表、关卡编号、字符串偏移甚至指针大小等隐式约定。打了非官方汉化补丁的 ROM 往往会重新排列字库、文本块和脚本数据，程序入口代码可能也随之被移动；跳过哈希检查强行运行，最常见的结果就是开场字幕变乱码、某段剧情对话处死机，或者读档时提示存档损坏。",
      "因此，“只要能打开工具”和“能正确读取资产”是两回事。遇到校验失败时，正确的顺序是回头核对序列号与 SHA-1/SHA-256，而不是在网上找修改版校验文件的补丁去绕过检查——绕过之后出了问题，仓库 Issue 区也不会受理。",
    ],
    table: {
      headers: ["常见事故场景", "底层原因", "正确做法"],
      rows: [
        ["打过汉化补丁的 ROM 无法通过校验", "程序与文本段偏移被改动，不再匹配重编译时使用的原版地址表", "使用与项目要求一致的原版区域镜像在本地生成；汉化支持需看项目是否官方声明支持"],
        ["把 PS2 美版镜像喂给 PS3 重编译启动器", "同名游戏不同主机版本的二进制格式完全不同（XEX/ELF/NSO 结构差异）", "先看清项目 README 标注的是哪个主机版本的重编译（如 PS3 版还是 Xbox 360 版）"],
        ["Switch 1.0.0 转储用于要求特定 Title Update 的分支", "官方补丁重排了 NSO 程序代码段，部分分支只匹配某一个版本", "按项目要求准备对应版本转储（或在项目支持多版本时选择对应配置文件）"],
        [".rvz / 自压缩镜像直接用于按扇区偏移提取的脚本", "压缩容器重排了文件内部偏移，未解压前原始扇区位置不可直接读取", "按 README 指定格式预先转换为标准 ISO 或目录后再交给本地转换器"],
      ],
    },
  },
    ],
  },
];

const articlesPartB: ArticleInput[] = [
  {
    slug: "switch-recomp-2026-landscape",
    title: "2026 年底主机游戏静态重编译生态观察：数据、合并潮与平台外溢",
    description:
      "基于 SwitchRecomp 当前真实收录快照，统计可玩项目比例、维护状态分布与近 30 天仓库活跃度，分析静态重编译从 Switch 外溢到 PS1/PS2/Xbox 360/PS3 的技术原因，以及今年频繁出现的项目合并与停更现象。",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-22",
    tags: ["生态观察", "真实数据", "趋势分析"],
    lead: `截至 ${siteConfig.snapshotDate} 快照，SwitchRecomp 共收录 ${games.length} 款游戏、${projects.length} 个社区项目。在这 ${projects.length} 个项目里，仍在维护（未标记归档、失效、停更或过时）的有 ${activeProjects.length} 个，其中标注为“可玩”的只有 ${activePlayableCount} 个，占活跃项目的 ${playableActivePct}%。这组数字比任何口号都更能说明 2026 年的重编译生态：工具链让新项目爆发式增长，但从“能跑”走到“能通关”仍然是一道窄门。`,
    sections: [
      {
        heading: "用快照数据看全景：数量繁荣与可玩率的落差",
        paragraphs: [
          "过去两年社区最明显的变化是重编译不再局限于少数经典 IP。得益于通用重编译框架、自动函数切分工具和 AI 辅助逆向，开源社区涌现出大量针对单一游戏的重编译工程。然而仓库数量的增长速度远快于完成度验证的速度。在我们当前收录的活跃项目中，约一半以上仍处于测试版或实验性阶段，用户真正需要做的就是学会区分“工程热度”和“游玩成熟度”。",
          `从代码活跃度看，在快照日前 30 天（即 ${cutoff30Days} 之后）有过代码推送的活跃仓库共有 ${pushedWithin30Days} 个，占全部活跃仓库的约 ${pushedWithin30Pct}%。换句话说，仍有相当一部分活跃仓库处于“能编译、低频维护”或等待版本验证的状态。这也解释了为什么同一个游戏的不同分支体验差距会非常大。`,
        ],
        table: {
          headers: ["统计指标", "当前快照数值", "解读"],
          rows: [
            ["收录游戏 / 社区项目总数", `${games.length} 款 / ${projects.length} 个`, "按游戏聚合展示多分支，避免同一游戏多个仓库彼此分散"],
            ["未标记维护异常的活跃项目", `${activeProjects.length} 个`, "排除了已归档、仓库失效、声明停更与已过时项目"],
            [
              "活跃且标注为可玩的项目",
              `${activePlayableCount} 个（${playableActivePct}%）`,
              "可玩并不等于零 Bug，但已跨过“只能进菜单”的早期阶段",
            ],
            ["至少有两个项目的游戏", `${multiProjectGames} 款`, "具备横向对比不同技术路线或平台实现的条件"],
            [
              "仓库状态标记：已归档 / 失效",
              `${stateCounts.archived} 个 / ${stateCounts.missing} 个`,
              "分别来自 GitHub 归档属性与 API 404 复核",
            ],
            [
              "仓库状态标记：停止维护 / 已过时",
              `${stateCounts.unmaintained} 个 / ${stateCounts.outdated} 个`,
              "分别来自作者停更声明与迁移/被取代声明的人工核对",
            ],
          ],
        },
      },
      {
        heading: "平台外溢：为什么今年不再只是“Switch 重编译”",
        paragraphs: [
          "本站早期以 Switch 静态重编译为起点，但从收录结构看，跨主机的重编译浪潮已经形成明显的梯队。Switch 的 ARM64 指令集与移动 SoC 接近，让 ARM64 原生的 Android 与 Apple Silicon 移植具备天然吸引力；而真正在今年放量爆发的，反而是多款经典非 Switch 平台。",
          "第一条主线是 Xbox 360 与初代 Xbox。随着 XenonRecomp 与 ReXGlue 等工具链成熟，大量当年没有 PC 版的 360 独占或主机优先游戏（例如格斗、赛车、动作冒险与街机小品）被系统性地尝试重编译。在本站可以清楚看到同一作者或同一工具链衍生出一批平台明确的仓库，例如围绕 ReXGlue 衍生的赛车与体育游戏移植，以及基于 xboxrecomp / XBERecomp 的初代 Xbox 原生 C++ 工程。",
          "第二条主线是 PlayStation 2、PS1 与 PSP。PS2 由于 EmotionEngine 的 VU 向量单元与复杂 DMA 结构，重编译难度远高于纯 CPU 翻译，社区因此分化出纯静态路线、混合预编译路线和匹配反编译路线三条分支——有的项目直接读取美版特定序列号光盘并在本机编译，有的项目把 EE 与 VU 代码提前生成再配合 PCSX2 GS 图形层渲染。PS1 则受益于 MIPS R3000A 指令集规整和 PSXRecomp 等生态，出现了大量单作重编译；PSP 也有 PSPRecomp 衍生的 Windows 原生移植。",
          "第三条主线是 N64 与 GameCube/Wii 的反编译原生移植。N64 因为多款第一方游戏完成了高质量匹配反编译，催生了 Ship of Harkinian、2S2H、SpaghettiKart、Ghostship、PaperBoat、Starship 等一批基于 libultraship 或专用运行时的成熟原生移植。它们严格说属于“反编译源码重编译”，但在玩家体验上与静态重编译殊途同归：都不需要运行传统 CPU 模拟器。",
        ],
      },
      {
        heading: "合并、迁移与停更：维护状态比 Star 更值得关注",
        paragraphs: [
          "观察今年下半年的项目变动，“合并”和“迁移”出现的频率明显上升。同一款游戏在上半年可能出现三四个个人实验仓库，到了年底，活跃的开发者发现重复维护运行时层成本太高，于是把各自分支合并到一个共同组织仓库，或者并入一个统一的多游戏启动器。",
          "本站今年就记录到了多起典型合并与迁移案例。例如任天堂明星大乱斗相关的重编译项目从早期的 ssbu-recomp 合并为 OpenSmash-Ultimate 下的统一项目，原仓库在 README 中明确引导用户前往新地址并停止在原地更新；《吸血鬼猎人：救世主》等 CPS-2 街机重编译被作者迁入统一的 CPS-2 Recomp 合集；《风之杖》的某个重编译分支宣布并入 BlueWake 并撤下原仓库的发布包；还有一些仓库直接从个人账号改名或转移所有者，GitHub 会自动重定向旧地址，但旧的仓库名写死在老教程里就会让人误以为项目已死。",
          "另一类变化是“作者主动停更”与“归档”：有的是个人精力有限，明确在 README 写上“Maintenance has been stopped”，例如部分 Android 实验移植；有的是小范围实验完成后转为“Community head start”，鼓励他人 Fork 继续开发。面对这类项目，普通玩家的最佳策略是顺着作者留下的线索找活跃后继者，而不是反复在旧仓库提交“还能用吗”的 Issue。",
        ],
        links: [
          {
            label: "合并实例：《任天堂明星大乱斗 特别版》项目对比",
            href: "/games/smash-ultimate",
            note: "可对比新合并项目 WindowSmash 的说明与原仓库状态",
          },
          {
            label: "阅读本站如何标记仓库维护状态（方法与边界）",
            href: "/articles/how-we-curate",
            note: "解释自动同步字段与人工复核规则",
          },
        ],
      },
      {
        heading: "接下来值得关注的方向",
        paragraphs: [
          "第一是多项目统一运行时和安装器生态。越来越多项目接入 RecompLauncher 或自制统一启动器，把“校验镜像哈希—翻译代码—编译—更新—启动”做成图形化流程，降低了普通用户的使用门槛。但选择这类启动器时仍要分清它是开源本地构建还是下载闭源预编译程序。",
          "第二是移动端与掌机适配从“能跑”转向“能长时间玩”。Android 端开始更细致地处理 Turnip 驱动版本、32 位旧库清理和存档备份；iOS 与 iPadOS 端则更依赖无 JIT 的原生执行与 Metal 后端，这正是静态重编译相比传统 JIT 模拟器在苹果平台上的结构性优势。",
          "第三是对索引与信息准确性的要求变高。仓库增长越快，越容易出现同名不同版本、旧教程推荐死仓库、下载站冒名顶替的问题。本站因此把“最近推送时间、仓库维护状态、具体适配版本号”放到比宣传口号更显眼的位置，并在项目说明里保留原版区域或序列号信息。",
        ],
        links: [
          {
            label: "按系列浏览活跃的系列收录",
            href: "/series/zelda",
            note: "塞尔达传说系列：多路线与跨平台项目集中",
          },
          {
            label: "浏览使命召唤系列",
            href: "/series/call-of-duty",
            note: "观察同一 IP 下不同代际与主机平台项目",
          },
        ],
      },
    ],
  },
  {
    slug: "target-platforms-guide",
    title: "Windows、Linux、macOS、Android、iOS 五大目标平台实战对比",
    description:
      "不只是列平台名：对比五个目标平台在图形后端、CPU 架构、编译耗时、驱动兼容性、安装签名和手柄触控上的真实差异，帮你避开“标注支持但本机跑不动”的常见坑。",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-22",
    tags: ["目标平台", "设备选择", "实战经验"],
    lead: `很多项目 README 开头会把 Windows、Linux、macOS、Android、iOS 五个名字一口气全写上，但这五个平台上的可用程度可能天差地别。在当前快照中，仍在维护的项目声明支持 Windows 的有 ${osActiveCounts.windows} 个、Linux 有 ${osActiveCounts.linux} 个、macOS 有 ${osActiveCounts.macos} 个、Android 有 ${osActiveCounts.android} 个、iOS 有 ${osActiveCounts.ios} 个。选择目标平台时，不能只看“支持”两个字，而要看它的图形 API、CPU 架构与构建方式。`,
    sections: [
      {
        heading: "一张表看懂五个平台的门槛",
        table: {
          headers: ["平台", "主流图形后端", "典型构建方式", "最大优势", "最常见踩坑点"],
          rows: [
            ["Windows", "Direct3D 12 / Vulkan / D3D11", "预编译 EXE 或本地 MSVC + CMake 构建", "首发支持最多、Issue 讨论最集中", "缺 Visual C++ 运行库、版本校验只认特定 EXE/ISO、杀毒误报自编译产物"],
            ["Linux / Steam Deck", "Vulkan / OpenGL", "源码编译、AppImage、发行版包或脚本构建", "开源驱动成熟，与重编译开源运行时契合度高", "Wayland 下输入/全屏细节差异、发行版 glibc 版本要求"],
            ["macOS", "Metal 或 MoltenVK / Vulkan", "Xcode / CMake 本地构建 .app，或 DMG 安装包", "Apple Silicon 统一内存与高带宽，Metal 渲染效率好", "Intel 与 ARM64 分支不同、未公证 .app 被 Gatekeeper 拦截"],
            ["Android", "Vulkan 为主（部分 OpenGL ES）", "APK 安装或在 PC/手机上本地生成代码后打包", "掌机与手机随时可玩、可接手柄", "Turnip 驱动版本、Adreno 与 Mali 差异、32 位旧组件在新芯片上无法运行"],
            ["iOS / iPadOS", "Metal 为主，部分 MoltenVK", "Xcode 编译 IPA、AltStore / Sideloadly 侧载或 TrollStore", "无 JIT 的静态重编译天然契合 iOS 限制，能效比好", "签名 7 天过期、免费证书数量限制、需要自备 Mac 打包"],
          ],
        },
      },
      {
        heading: "Windows：省心与“本机编译环境”的两种世界",
        paragraphs: [
          "Windows 是最省心的平台，但前提是你选对了分发形态。如果项目 Release 提供开箱即用的预编译程序，通常只需要安装最新的显卡驱动与 Visual C++ 可再发行组件（部分老项目还需要 DirectX 9 / DirectX 11 运行库）。",
          "越来越多重编译仓库为了合规不提供预编译游戏代码，而是提供一个几百 MB 甚至几十 MB 的安装器，由安装器调用你电脑上的编译器把游戏代码生成为 EXE 或 DLL。这意味着你要安装 Visual Studio 2022/2026 的“使用 C++ 的桌面开发”工作负载（含 MSVC 与 Windows SDK），有的还会拉取 Python、CMake 或 Ninja。第一次构建失败时，报错信息十有八九是缺少某个构建工具组件，而不是游戏本身不能玩。",
        ],
        links: [
          {
            label: "浏览支持 Windows 的原生移植项目",
            href: "/platforms/windows",
            note: "Windows 平台聚合页",
          },
        ],
      },
      {
        heading: "Linux 与 Steam Deck：原生 Linux 和 Proton 不要混为一谈",
        paragraphs: [
          "本站 Project.platforms 里标注的 Linux 指的是存在原生 Linux 构建目标的项目（例如提供 Linux 可执行文件、AppImage 或 Linux CMake 目标），不是“Windows 版能在 Proton 里跑”。这两者体验可能接近，但调试路径完全不同：原生 Linux 构建出问题时要查 Vulkan 驱动（Mesa RADV、NVIDIA 官方驱动）、SDL 手柄映射与 glibc 依赖；Proton 跑 Windows 构建则要走 Steam 兼容层前缀。",
          "对 Steam Deck 用户，优先找明确写了“Steam Deck / SteamOS 验证”或提供 Vulkan 原生 Linux 构建的项目。部分仓库会额外提供针对 Deck 手柄按键的映射配置或 Deck 图形预设；在桌面模式第一次跑通构建脚本后，再把生成的启动项添加为非 Steam 游戏，比直接复制 EXE 可靠得多。",
        ],
        links: [
          {
            label: "浏览 Linux 目标平台项目",
            href: "/platforms/linux",
            note: "Linux 原生移植聚合",
          },
        ],
      },
      {
        heading: "macOS：先问芯片是 Intel 还是 Apple Silicon",
        paragraphs: [
          "macOS 是第一要看 CPU 架构的平台。Apple Silicon（M1/M2/M3/M4 及后续）机器运行原生 ARM64 程序效率最高；如果项目把 Switch 的 ARM64 代码重编译到 Mac ARM64，再把 NVN 图形接口翻译到 Metal（例如部分 Mac 原生移植分支），整条链路非常干净。但也有一些项目用 MoltenVK 在 Metal 上跑 Vulkan，兼容性取决于 MoltenVK 对特定 Vulkan 扩展的实现程度。",
          "下载了未签名的 .app 后首次双击打不开，是 macOS 的正常安全机制（Gatekeeper），不代表文件损坏。规范做法是在“系统设置 → 隐私与安全性”里确认来源后允许打开，或在确认来源可靠的前提下按 README 移除隔离属性；不要为了省事直接关闭整台电脑的 SIP 或全局安全保护。",
        ],
        links: [
          {
            label: "浏览 macOS 目标平台项目",
            href: "/platforms/macos",
            note: "macOS 原生移植聚合",
          },
        ],
      },
      {
        heading: "Android：决定体验的不是 APK，而是 GPU 驱动",
        paragraphs: [
          "同样一个 Android 重编译 APK，在高通骁龙（Adreno GPU）和联发科天玑（Mali GPU）上的表现可能天差地别。原因很多重编译渲染后端基于桌面级 Vulkan 特性开发，而移动厂商默认闭源驱动对扩展支持和驱动 Bug 的处理差异很大。高通设备上社区普遍会搭配 Turnip（开源 Adreno Vulkan 驱动）的特定版本，README 里常会写明“推荐某版 Turnip 或官方驱动”。",
          "第二个坑是 32 位兼容。部分老游戏需要 32 位运行环境或引用了 32 位 ARM 库，而近两年的新一代 Arm CPU 已逐步取消 AArch32 支持，导致老安卓包在新手机上直接无法安装或启动。因此部分重编译项目会专门从游戏二进制重建 64 位（arm64）原生版本，而不是简单套壳旧安卓程序。",
          "第三点是安装后的文件准备。很多 Android 项目首次打开仍要在手机本地完成反编译代码生成或解压资产（可能要等 10–30 分钟并占用数 GB 空间），或者在电脑上先用脚本生成游戏数据再拷进手机指定目录。看到进度条卡住时先检查剩余存储空间与是否授予了“所有文件访问”或目录选择权限。",
        ],
        links: [
          {
            label: "浏览 Android 原生移植项目",
            href: "/platforms/android",
            note: "Android 目标平台聚合",
          },
        ],
      },
      {
        heading: "iOS：为什么静态重编译在 iPhone 上反而有优势",
        paragraphs: [
          "iOS 长期限制应用内 JIT（即时编译）可执行内存页的分配，传统模拟器在 iPhone 上常因无法开启 JIT 而大幅降速。静态重编译在构建阶段就已经把游戏代码编译成了原生机器码，运行时不需要申请 JIT 内存页——这正是许多 iOS 移植选择基于静态重编译运行时（例如部分基于 nxnative、LASRecomp 或特定 HLE 层）的根本原因。",
          "它的代价转移到了“安装”环节：绝大多数个人项目没有上架 App Store，你需要通过 Xcode、AltStore、Sideloadly 等方式用 Apple ID 签名侧载 IPA。免费开发者证书通常 7 天需要续签、同时侧载应用数量受限；一些项目还要求 iOS 版本较新（例如部分原生运行时要求较新的 iOS 版本以获取特定 Metal 特性），或者只提供构建脚本而没有现成 IPA。买设备前先看清楚 README 的最低系统版本与构建说明。",
        ],
        links: [
          {
            label: "浏览 iOS / iPadOS 原生移植项目",
            href: "/platforms/ios",
            note: "Apple 移动端目标平台聚合",
          },
          {
            label: "下一篇：移动端与桌面常见故障排查清单",
            href: "/articles/recomp-troubleshooting",
            note: "Android 驱动、iOS 侧载与桌面图形后端排错",
          },
        ],
      },
    ],
  },
  {
    slug: "recompilation-glossary",
    title: "重编译与原生移植术语表：读懂 README、Release 与 Issue 里的 32 个关键词",
    description:
      "按代码生成、主机硬件、游戏文件、图形性能、仓库维护五类整理 32 个高频术语，每条附具体语境解释，帮你独立读懂重编译项目的技术文档而不再被缩写劝退。",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-22",
    tags: ["术语表", "参考资料", "README 阅读"],
    lead:
      "重编译项目的 README 经常在一页里同时出现 AOT、HLE、Overlay、XBE、Turnip、PGXP、Rollback、Title Update 等缩写。作者写这些词时默认读者有逆向工程背景，但对普通玩家来说，卡住的往往不是编译本身，而是根本看不懂作者让你改哪个设置。下面把本站 README 和 Issue 里最常见的 32 个词按用途分组解释。",
    sections: [
      {
        heading: "一、代码生成与程序结构（8 个）",
        table: {
          headers: ["术语", "含义与在 README 里的语境"],
          rows: [
            ["AOT（Ahead-of-Time）", "提前编译。在构建期或首次安装期就把代码全部生成好，运行时不再临时翻译。"],
            ["JIT（Just-in-Time）", "即时编译。模拟器在运行游戏时把机器码块翻译并缓存执行；iOS 对 JIT 限制严格。"],
            ["Lifter（提升器）", "把低层机器指令“提升”为更高层表示（如 C 代码或中间 IR）的程序，是静态重编译器前端。"],
            ["Overlay（覆盖层）", "游戏运行时按需动态加载到同一内存区域的可执行代码块。PS1 游戏常见，漏翻译 overlay 会导致特定菜单或关卡崩溃。"],
            ["Matching Decompilation", "匹配反编译。要求用特定编译器重新编译后得到的机器码与原版逐字节一致，用来证明反编译源码逻辑无误。"],
            ["Symbol / Function Matching", "函数匹配与符号还原。为逆向出来的函数恢复有意义的名字（如 InitCamera）和数据类型，是反编译进度的计量单位。"],
            ["HLE（高级模拟）", "High-Level Emulation。不逐条模拟硬件微码，而是直接用人写的原生函数实现系统库功能（如文件读写、线程创建）。"],
            ["LLE（低级模拟）", "Low-Level Emulation。模拟具体硬件芯片或 DSP 指令行为；部分重编译项目会对音频 DSP 采用 LLE 保真声音。"],
          ],
        },
      },
      {
        heading: "二、主机硬件与图形接口（8 个）",
        table: {
          headers: ["术语", "含义与在 README 里的语境"],
          rows: [
            ["PowerPC / PPC", "GameCube、Wii、Xbox 360、PS3 主处理器使用的指令集架构。跨 ISA 重编译到 x86-64 时最常见的源语言。"],
            ["MIPS / MIPS64", "N64（MIPS64 架构）、PS1（MIPS R3000A）、PS2（MIPS R5900）使用的指令集体系。"],
            ["Xenon", "Xbox 360 的 IBM 定制 PowerPC 三核处理器代号，也是 XenonRecomp 名字的来源。"],
            ["EE / IOP / VU", "PS2 的 EmotionEngine 主 CPU、I/O 处理器与 Vector Unit 向量协处理器。PS2 重编译难点主要在 VU 与 DMA 配合。"],
            ["PPU / SPU（PS3）", "PS3 Cell 处理器的 PowerPC 主核心（PPU）与协处理核心（SPU）。SPU 任务并行度高，是 PS3 模拟与重编译的难点。"],
            ["NVN / GX2 / GX", "Switch 底层图形 API（NVN）、Wii U 图形 API（GX2）、GameCube/Wii 图形指令接口（GX）。"],
            ["NV2A / RSX", "初代 Xbox（NV2A）与 PS3（RSX）的图形处理器代号。见到“NV2A 转 Vulkan”即指把原 Xbox 图形指令映射到 Vulkan。"],
            ["XBLA / XEX / XBE", "Xbox Live Arcade 数字小游戏（XBLA）；Xbox 360 可执行格式（XEX）；初代 Xbox 可执行格式（XBE）。"],
          ],
        },
      },
      {
        heading: "三、游戏文件、版本与资产（6 个）",
        table: {
          headers: ["术语", "含义与在 README 里的语境"],
          rows: [
            ["Title ID / Game ID / Serial", "主机给游戏分配的编号。Switch 为 0100... 十六进制串，PS2 为 SLUS/SCES 等盘号，GameCube 为四到六位字母数字码。"],
            ["Title Update（TU）", "Xbox / Xbox 360 / Switch 游戏的官方更新补丁。很多重编译只支持某个 TU（如 TU8），不装或装错都会被拦截。"],
            ["ExeFS / RomFS / NSO / NRO", "Switch 程序文件系统（代码在 ExeFS/NSO）与资源文件系统（RomFS），NRO 是可动态加载的模块文件。"],
            ["prod.keys", "Switch 系统密钥文件，部分本地转换工具用它解开你自己 NSP 里的加密程序；本站不托管也不提供该文件。"],
            ["Redump / No-Intro", "社区维护的标准光盘与卡带原始转储哈希数据库。项目 README 常引用其校验值以确认你用的是未改动原版镜像。"],
            ["BYO（Bring Your Own）", "“自备副本”缩写，如 BYO ROM、BYO disc。强调用户自己提供合法游戏转储，项目不分发本体。"],
          ],
        },
      },
      {
        heading: "四、画面、帧率与移动端驱动（6 个）",
        table: {
          headers: ["术语", "含义与在 README 里的语境"],
          rows: [
            ["PGXP", "PS1 重编译/增强渲染常见的几何精度增强技术，用来减轻 PS1 原版多边形抖动（wobble）与纹理扭曲。"],
            ["RT64 / RDP", "N64 图形协处理器 RDP 的现代渲染实现。N64Recomp 项目常与 RT64 搭配以获得准确 N64 画面与高清增强。"],
            ["内部渲染分辨率（Internal Resolution）", "3D 场景实际绘制的分辨率，与最终窗口输出分辨率分开设置；提高它能显著变清晰但吃 GPU。"],
            ["帧生成 / 插帧（Frame Gen）", "在渲染帧之间合成中间帧提高显示帧数。可能带来输入延迟和 UI 重影，不能与原生 60 FPS 混为一谈。"],
            ["Turnip 驱动", "基于 Mesa 的开源高通 Adreno Vulkan 驱动。大量 Android 重编译在 Turnip 上的表现比手机自带闭源驱动稳定。"],
            ["MoltenVK", "把 Vulkan 接口翻译到 Apple Metal 的开源库。Mac 上标注“Vulkan”的项目实际常通过 MoltenVK 跑在 Metal 上。"],
          ],
        },
      },
      {
        heading: "五、仓库、发行与维护状态（4 个）",
        bullets: [
          "Release（发行版）：作者在 GitHub 代码页之外的 Releases 标签页提供的正式构建与说明。要区分里面放的是源码压缩包（GitHub 自动生成的 Source code zip）还是作者上传的 EXE / ZIP 资产。",
          "Pre-release（预发布版）：作者在 Releases 标记为 Pre-release 的测试构建，更新快但未经充分回归测试，不适合追求稳定的玩家。",
          "Archived（归档）与 Read-only（只读）：GitHub 仓库设置里的归档状态，归档后代码不可推送、Issue/PR 默认关闭，与“作者在个人签名里写一句暂停开发”不同。",
          "Superseded / Deprecated（已被取代 / 已弃用）：作者表示该项目已被另一个仓库或新实现替代，本站对应标记为“已过时”，建议顺着原说明前往后继项目。",
        ],
        links: [
          {
            label: "回到实战：五步筛选适合自己的项目",
            href: "/articles/how-to-choose-a-port",
            note: "把术语对应到实际筛选动作",
          },
          {
            label: "按系列浏览 PS2 与多平台项目（以战神系列为例）",
            href: "/series/god-of-war",
            note: "对比 PS2 重编译与 PS3 重编译在术语与平台上的差异",
          },
        ],
      },
    ],
  },
];

const articlesPartC: ArticleInput[] = [
  {
    slug: "how-we-curate",
    title: "本站如何收录、核验、标注状态与控制页面质量",
    description:
      "公开 SwitchRecomp 的数据来源、自动同步与人工复核分工、四种仓库状态标记的判定标准、为什么我们不展示虚拟评分与评论，以及 Sitemap 与 noindex 的收录控制原则。",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-22",
    tags: ["编辑原则", "透明度", "数据方法"],
    lead:
      "一个索引站值不值得信任，取决于它是否说清楚：哪些字段是程序从 GitHub 直接拉取的，哪些是人工阅读文档后判断的，哪些地方存在误差，以及遇到错误时如何纠正。本文把我们的数据流程、状态判定规则和索引控制标准完整公开，方便读者和合作方核查。",
    sections: [
      {
        heading: "收录范围与来源边界",
        paragraphs: [
          "SwitchRecomp 以“游戏”为单位组织社区项目，收录把主机游戏带到 Windows、Linux、macOS、Android 或 iOS 上原生运行的静态重编译、匹配反编译移植与游戏专用原生运行时项目。所有条目必须指向公开可访问的 GitHub（少量历史条目涉及 GitLab）仓库。",
          "我们不收录 ROM/ISO 下载站、网盘分流页、破解补丁站、需要付费购买才能看到的“神秘整合包”，也不收录只服务于模拟器本身且与特定游戏无关的通用插件（除非它本身就是某款游戏的原生构建载体）。仓库名字里有没有 recomp 并不是硬标准：很多成熟项目使用代号命名（如 Shipwright、Starship、Dusklight），我们会阅读其 README 确认实现方式后再归类。",
          "本站的聚合粒度是“同一款游戏对应多个项目”。需要特别注意：同名游戏的不同主机版本有时会被归到同一个游戏页下（例如 PS2 原版移植与 PS3 移植版重编译，或者 N64 原版与 Switch 2 重制版），因此阅读单个项目说明时务必留意它针对的是哪一个版本。",
        ],
      },
      {
        heading: "哪些字段自动同步，哪些靠人工阅读",
        table: {
          headers: ["信息类别", "来源与更新方式", "可能的误差边界"],
          rows: [
            ["Star 数、最近推送时间（pushed_at）", "通过 GitHub 公开 API 定期同步写入 projects 数据与 project-updates 快照", "快照到访问之间存在时间差，页面顶部与页脚标注快照日期"],
            ["是否已归档（archived）/ 是否禁用 / 是否 404", "GitHub API 的 isArchived / isDisabled 标志与 404 状态直接核实", "仓库可能在快照后恢复或重新公开；失效条目下次同步会重新核查"],
            ["完成度状态（可玩 / 测试版 / 实验性）", "编辑依据 README 的 Status、Known Issues、Release 说明归纳", "作者更新进度后文字可能滞后，且不同硬件实测表现可能不同"],
            ["目标平台（Win/Linux/macOS/Android/iOS）", "依据 README 声明的原生构建目标人工核对，不是主机原始平台", "README 常同时提到“源程序平台”和“宿主构建机”，偶有误判，欢迎纠错"],
            ["仓库维护状态（停更 / 过时）", "对 README 与描述中出现的停更、弃用、迁移关键词做初筛后，逐条阅读上下文人工确认", "仅统计明确声明，不会仅凭“很久没提交”就把完成的作品判成停更"],
          ],
        },
      },
      {
        heading: "为什么我们特别区分“停止维护”和“已过时”，又不靠提交间隔一刀切",
        paragraphs: [
          "很多索引站用“超过一年没 commit”自动给项目打上“停更”标签，这对重编译领域非常不公平。一款 1998 年的 PS1 游戏如果被完整静态重编译并验证通关，作者几年不改动一行代码是完全正常的——它已经完成它的工作了。因此，本站从不单纯因为推送时间久就标记停更。",
          "只有满足明确证据时才会打维护标签：GitHub 自身的归档或不可访问状态由机器核实；“停止维护”要求作者在说明中写出不再维护、停止开发、不再更新等表述（并且要排除“只有某个子模块不维护”“旧版构建不再提供”这类上下文误报）；“已过时”则对应作者写明 deprecated、superseded by、moved to、仓库合并或独立版退役等场景。标注后项目仍会保留在页面中供参考，但会在排序和推荐中靠后。",
        ],
      },
      {
        heading: "我们不做什么：没有虚拟用户评分，也没有编造的使用体验",
        paragraphs: [
          "本站不提供用户评分或评论区，也不展示模拟用户评论、虚拟游玩时长、虚构点赞数或综合推荐率等容易让人误以为来自真实玩家的内容。列表页的排序只使用基于真实仓库数据的指标，例如按可玩项目数量优先、按最近推送时间、按 Star 热度或按项目数量排列，避免用无法核实的打分干扰判断。",
          "现在卡片与排序使用的量化指标只有可核实的公开仓库数据：GitHub Star、最近推送时间、项目数量与编辑标注的状态。游戏是否好玩属于作品本身的体验，我们不伪装成一批虚拟玩家在评论区打分；本站的核心价值是告诉你“有哪些技术路线、各自支持什么设备、现在还能不能维护、最近谁在更新”。",
        ],
      },
      {
        heading: "搜索索引与 Sitemap 的质量控制",
        paragraphs: [
          `本站目前有 ${games.length} 款游戏页面。如果一款游戏只收录了 1 个仓库、又没有专门编写的上手指南，它的详情页本质上是单仓库摘要加通用链接，信息密度不足以成为一个独立的优质搜索落地页。因此我们对搜索引擎提交索引采取主动收缩策略：`,
        ],
        bullets: [
          "游戏详情页：只有当它包含至少 2 个可对比项目（且至少有一个未失效项目）或配有专门撰写的上手指南时，才标记为 index 并写入 sitemap.xml；其余页面正常开放给站内读者浏览，但设置 noindex, follow，不进入 Sitemap。",
          "系列页：只将包含至少 2 款游戏的多游戏系列页纳入索引与 Sitemap；只有单款游戏的归类标签页不重复占用索引配额。",
          "Sitemap 的 lastmod 字段：游戏与系列页使用其收录仓库真实的最近推送日期，不再让所有 URL 共用一个站点更新日期。",
        ],
      },
      {
        heading: "封面来源、广告独立性与纠错流程",
        paragraphs: [
          "游戏封面只使用真实来源的图片（任天堂官方商店公开图、官方商店艺术图、libretro-thumbnails 真实盒绘归档或维基百科词条封面等），统一压缩为适合网页展示的 JPEG 格式，不使用 AI 生成图冒充游戏盒绘。所有游戏名称、商标与画面版权归原权利人所有。",
          "本站代码与收录数据公开在 GitHub 仓库（justjavac/switch-recomp）中，由独立开发者 justjavac 维护。本站不收取项目方的收录费或排名费，不销售排名位置。页面上的广告由第三方平台自动投放，编辑不会根据广告收入调整项目状态标签。",
          "纠错是维持准确性的最后一环：发现错误状态、错误平台、失效链接或新的优质分支时，请前往联系页打开 GitHub Issue，附上本站页面地址、对应仓库 URL 和 README 中支持判断的原文片段。对于版权或商标下架请求，提供具体页面与权利证明即可，我们会在核实后尽快处理。",
        ],
        links: [
          {
            label: "前往联系与纠错页面",
            href: "/contact",
            note: "通过 GitHub Issue 公开提交补充与下架请求",
          },
          {
            label: "查看关于本站与状态标签说明",
            href: "/about",
            note: "了解标签含义、平台范围与免责声明",
          },
        ],
      },
    ],
  },
  {
    slug: "recomp-troubleshooting",
    title: "原生重编译游戏打不开、黑屏、闪退、卡顿？按顺序排查这 8 步",
    description:
      "从版本哈希校验、图形后端切换、着色器编译缓存、帧率与物理逻辑绑定，到 Android Turnip 驱动、macOS 未签名拦截与存档备份的完整自助排错流程，附高质量提交 Issue 模板。",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    tags: ["故障排查", "黑屏闪退", "实用手册"],
    lead:
      "重编译项目不是商业发行版，出问题时没有客服，但绝大多数故障都集中在几个固定环节。乱改一堆设置只会让问题更复杂。本文给出一套按优先级排序的排查顺序：先做零成本检查（版本与文件完整性），再动图形与驱动设置，最后才考虑清缓存、换分支或提交 Issue。",
    sections: [
      {
        heading: "第一步：先确认游戏版本与文件哈希——七成败因在这里",
        paragraphs: [
          "如果安装器或启动器在生成阶段直接报错退出，或者弹窗提示 hash mismatch / unsupported executable / wrong XEX / 校验失败，先不要怀疑电脑配置。重编译生成的代码地址与原版程序严格绑定，版本不对时最直接的解法永远是换对版本的原版转储，而不是跳过校验。",
          "重点核对三件事：一是区域（美版 USA 还是欧版 PAL 或日版），二是具体修订版（Rev 1、Greatest Hits 等），三是更新补丁版本（例如 README 写要 1.4.3 或 Title Update 8，你给的却是 1.0.0）。如果项目要求的是解包后的目录或特定序列号的光盘镜像，不要用模拟器自己改过的格式或压缩格式直接喂进去。",
        ],
      },
      {
        heading: "第二步：确认图形后端与显卡要求匹配",
        paragraphs: [
          "能进入启动器但一点“开始游戏”就黑屏或立刻退回桌面，最常见原因是图形 API 不被当前显卡或驱动支持。许多现代重编译要求 Vulkan 1.2/1.3 或 Direct3D 12（部分还需要特定的可变速率着色或执行资源视图特性）。",
        ],
        table: {
          headers: ["现象", "优先尝试的处理", "原因说明"],
          rows: [
            ["启动即黑屏但有声音", "切换窗口化运行，降低内部分辨率，关闭宽屏/超宽屏补丁，必要时在设置文件里把渲染后端从 Vulkan 改成 DX11/D3D12 或反向尝试", "窗口模式与备用后端能绕过部分全屏交换链或着色器编译问题"],
            ["提示缺少 Vulkan / 无法创建 Device", "从显卡官网安装最新正式版驱动，不要用 Windows Update 自带的旧驱动；核显机型确认项目不支持 Intel 核显的说明", "部分 ReXGlue 或现代后端项目明确要求 D3D12 ROVs 或特定 Vulkan 扩展"],
            ["刚进游戏场景特别卡、走几步就卡一下", "让游戏在该场景多运行一会儿，确认项目是否有“预编译着色器 / 预热缓存（shader pre-cache）”选项并开启", "首次绘制新特效时临时编译着色器会产生顿挫，缓存生成后二次进入会顺畅很多"],
            ["升级显卡驱动后突然闪退", "删除项目目录下的着色器缓存文件夹（按文档说明，别删存档）后重建缓存", "旧驱动编译缓存的二进制可能与新版驱动不兼容"],
          ],
        },
      },
      {
        heading: "第三步：帧率不是越高越好——搞清楚“逻辑帧绑定”",
        paragraphs: [
          "很多玩家看到项目支持解锁帧率就拉到 144 或 240 FPS，结果发现人物移动变快、跳跃高度不对、物理穿模或过场动画音画不同步。这不是显卡不够快，而是老游戏把游戏逻辑步进直接绑在了每秒 30 帧或 60 帧上：原代码假设每次循环过去 1/60 秒，你把循环频率翻倍，游戏内时间就流得更快。",
          "规范的重编译项目会重写帧间隔计算与物理步进逻辑（插值或固定逻辑步长），但绝大多数非官方项目在部分小场景或菜单里仍可能有残留假设。如果你遇到高帧率异常，先切回 30 或 60 FPS 原生上限验证：如果锁回原生帧率就一切正常，说明问题出在高帧率补丁的覆盖范围，而不是你的硬件。帧生成（Frame Generation）同理，它只是生成中间画面帧，不会让底层游戏逻辑变成 120 Hz。",
        ],
      },
      {
        heading: "第四步：超宽屏、高清材质与 Mod 一次只加一个",
        paragraphs: [
          "重编译版吸引人的地方就是宽屏、高清分辨率、高清材质包和各种增强 Mod，但这些功能改的是同一个渲染内存区域或游戏文件加载路径。出现 UI 元素被拉伸到屏幕两侧（横向超宽屏常见问题）、过场动画黑边裁切、特定材质闪烁紫色或模型错位时，请执行“最小化配置测试”。",
          "先恢复所有默认选项（原生 4:3 比例或项目自带标准 16:9、关闭 HD 材质包、清空 mods 文件夹、关闭作弊与补丁），确认基础版本能正常玩，再每次只打开一个增强项并重启测试。这样能立刻定位是哪一个 Mod 与当前版本冲突，比一次性装十个补丁再猜原因高效得多。",
        ],
      },
      {
        heading: "第五步：平台特有的系统层问题",
        bullets: [
          "Windows：提示缺少 VCRUNTIME140.dll / MSVCP140.dll 时安装微软官方 Visual C++ Redistributable（x64 版）；部分本地编译项目还需要在“Visual Studio Installer”里勾选 C++ 桌面开发与 Windows SDK，仅装 Community IDE 外壳不够。",
          "macOS：提示“已损坏，无法打开”或“无法验证开发者”时，先确认下载自项目官方 Release；在系统设置的“隐私与安全性”底部找到被拦截的应用点击“仍要打开”。不要把系统完整性保护（SIP）关掉。",
          "Android：闪退先查芯片与驱动。高通 Adreno 设备按 README 切换 Turnip 版本（新版不一定比旧版稳，部分游戏专门适配某个旧版 Turnip）；Mali 设备若项目明确只测了 Turnip，卡顿或贴图全黑很可能没有官方支持。同时保证内部存储剩余空间大于 10–20 GB，部分本机编译过程会生成巨大的临时 C 文件。",
          "iOS：突然打不开且桌面图标闪一下退回桌面，最常见是免费 Apple ID 签名到期（7 天周期），用 AltStore / SideStore 刷新签名即可，一般不需要删除重装（删除前注意导出存档）；若刚升级系统后打不开，查看项目是否要求特定 iOS 版本。",
          "Linux / Steam Deck：AppImage 无法运行时先 chmod +x 赋予执行权限，或在桌面环境检查 FUSE 支持；手柄无反应时用 Steam 输入或 SDL 环境变量排查是否被桌面控制器占用。",
        ],
      },
      {
        heading: "第六步：换分支或升级版本前，先备份存档",
        paragraphs: [
          "重编译项目的存档通常放在模拟器风格的虚拟记忆卡文件、项目自定义目录或系统 Documents/AppData 下，不同分支之间格式未必兼容。换分支、换版本或清理目录前，先把存档目录整个复制一份到别处。",
          "注意有些项目的存档与模拟器（如 PPSSPP、PCSX2）的存档格式不通用——即使后缀名相同，内部序列化结构也可能不同，强行混用可能让游戏在读取界面死循环。项目说明里提到“支持导入模拟器存档”时，也建议先用副本周转而不是覆盖原存档。",
        ],
      },
      {
        heading: "第七步：判断问题出在项目本身，还是你的环境",
        paragraphs: [
          "做完上述检查后，一个快速分界方法是去看项目 GitHub Issues 的最新页面，搜索你的报错关键词（例如关卡名、报错代码、显卡型号）。如果 Issue 列表里已有十几个相同反馈且作者还没关闭，这就是当前版本的已知问题，等补丁或回退上一个稳定 Release 比你重装系统有效得多。",
          "反之，如果别人都能正常运行、只有你完全启动不了，问题大概率出在本地环境差异：游戏文件哈希不符、显卡驱动太旧、缺少运行库、安全软件拦截了启动器释放临时文件。逐一对比你能控制的本地变量即可。",
        ],
      },
      {
        heading: "第八步：写一份维护者愿意回复的 Issue",
        bullets: [
          "标题写具体现象：例如“Vulkan 后端下第二关Boss出场 10 秒后崩溃（Windows 11，v0.4.2）”，不要只写“打不开求助”。",
          "必带环境信息：操作系统版本、CPU/GPU 型号、显卡驱动版本（例如 32.x 或 Mesa 版本号）、项目版本号或 commit 哈希、所用游戏版本与区域（不用上传游戏文件本身，也不要在 Issue 里贴网盘链接索要 ROM）。",
          "附上复现步骤与完整日志：从第几步操作开始出错、是必现还是偶发、日志文件或终端输出的完整报错文本（用代码块包裹，不要只截半句红字）。",
          "说明你已经排除过什么：比如“已确认 ROM 哈希与 README 列出的一致、切换到 DX12 后端同样崩溃、回退到 0.4.1 正常”，这能省下维护者大量来回追问的时间。",
        ],
        links: [
          {
            label: "在《战神》页面对比多个 PS2 分支的说明与版本要求",
            href: "/games/god-of-war",
            note: "6 个收录项目各有适配平台与构建要求",
          },
          {
            label: "在《火爆狂飙 3：复仇》页面看完整反编译与重编译分支并存",
            href: "/games/burnout-3-takedown",
            note: "特定 SLUS-21050 版本要求实例",
          },
        ],
      },
    ],
  },
  {
    slug: "multi-project-comparison-cases",
    title: "同一款游戏，五种完全不同的原生方案：五组真实多项目横向案例",
    description:
      "用本站真实收录的五组多项目游戏数据，横向拆解静态重编译、匹配反编译移植、专用运行时与多平台分支的差异，展示为什么“聚合多个项目横向比较”比单纯罗列仓库更有价值。",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    tags: ["横向对比", "案例研究", "多项目"],
    lead:
      "市面上有许多转载 GitHub 链接的清单站，但它们大多只是把搜到的仓库按 Star 排一遍。对玩家真正有用的信息往往藏在项目之间的差异里：为什么同样标着可玩，一个只支持美版而另一个支持多版本？为什么有的仓库是静态重编译，有的却是反编译移植？下面五组案例全部取自本站当前收录的真实项目，你可以点进对应游戏页核对每一个仓库链接与最新数据。",
    sections: [
      {
        heading: "案例一：《Star Fox 64》——同一款 N64 游戏，重编译与反编译正面对比",
        paragraphs: [
          "Star Fox 64（星际火狐 64）是理解“静态重编译 vs 反编译原生移植”最干净的一组对照。两条路线面向同一个 N64 原版游戏，都能在本站页面上直接对比平台与状态。",
        ],
        table: {
          headers: ["仓库", "技术路线", "当前状态 / 平台", "使用上的关键差异"],
          rows: [
            [
              "sonicdcer/Starfox64Recomp",
              "N64Recomp 静态重编译 + RT64",
              "测试版 · Windows / Linux / macOS",
              "把原 N64 机器码提前翻译为 C 并接 RT64 图形渲染，支持模组；macOS 用户可优先看它",
            ],
            [
              "HarbourMasters/Starship",
              "SF64 反编译源码 + HarbourMasters 运行时",
              "可玩 · Windows / Linux",
              "基于已完成的 SF64 反编译工程构建（v2.0.0），基础提取需美版 ROM，可追加欧/日语音",
            ],
          ],
        },
        afterTableParagraphs: [
          "选择逻辑很清晰：如果你使用 macOS，Starship 标注的原生平台只有 Windows 与 Linux，那么支持三平台的 Starfox64Recomp 就是更直接的选择；如果你在 Windows/Linux 上追求接近稳定版的反编译移植体验，Starship 当前被标注为可玩。同时也要注意二者的 ROM 提取要求细节不同，切换时先备份设置与存档。",
        ],
        links: [
          {
            label: "打开 Star Fox 64 详情页查看全部 3 个项目",
            href: "/games/star-fox-64",
            note: "含第三方分支 sf64-dc 的说明",
          },
        ],
      },
      {
        heading: "案例二：《Super Mario 64》——同样可玩，但目标完全不同",
        paragraphs: [
          "《超级马力欧 64》拥有世界上最早、最成熟的游戏反编译社区之一，也衍生出了目标完全不同的多个原生项目。它们在列表里可能都被标为“可玩”，但“你想拿它做什么”决定了该选哪一个。",
        ],
        table: {
          headers: ["仓库", "核心定位", "平台覆盖", "适合人群"],
          rows: [
            [
              "coop-deluxe/sm64coopdx",
              "多人联机合作与 Lua 模组平台",
              "Windows / Linux / macOS",
              "想和最多 16 名玩家联机闯关、安装角色或玩法模组的人",
            ],
            [
              "HarbourMasters/Ghostship",
              "libultraship 跨平台原生移植",
              "Win / Linux / Mac / Android / iOS",
              "想在手机、平板或桌面设备上玩美版/日版原版的用户",
            ],
            [
              "n64hub/super-mario-64-recomp",
              "静态重编译实现",
              "Windows",
              "想研究 N64 静态重编译路线而非反编译代码库的用户",
            ],
          ],
        },
        afterTableParagraphs: [
          "这个案例说明为什么 Star 数和单一“可玩”标签都不够：联机合作版为多人同步修改了大量逻辑，离线速通玩家可能更偏爱干净的单机移植；而手机玩家只需要看 Ghostship 是否列了 Android/iOS，桌面联机标签对它没有意义。",
        ],
        links: [
          {
            label: "打开 Super Mario 64 详情页对比全部项目",
            href: "/games/super-mario-64",
            note: "另含 sm64js 等其他路线",
          },
        ],
      },
      {
        heading: "案例三：《塞尔达传说：时之笛》——同名游戏，两种完全不同的原始版本",
        paragraphs: [
          "《时之笛》详情页里目前有十余个项目，但它们并不是同一款二进制！一部分是把 N64 原版反编译后移植到 PC，另一部分是把 Switch 2 上的《时之笛》重制版静态重编译到 PC。混用游戏文件是这类页面最常见的翻车原因。",
        ],
        table: {
          headers: ["代表项目", "针对的原版来源", "状态与平台", "你需要准备什么"],
          rows: [
            [
              "HarbourMasters/Shipwright（Ship of Harkinian）",
              "N64 原版《时之笛》",
              "可玩 · Win / Linux / Mac",
              "对应版本的 N64 原版 ROM（反编译移植从 ROM 提取资源）",
            ],
            [
              "sostenesfreitas/ocarina-recomp 等 Switch 2 分支",
              "Switch 2 重制版《时之笛》",
              "测试 / 实验性 · 多为 Windows",
              "自备对应 Switch 2 版本游戏转储（不能用 N64 ROM！）",
            ],
            [
              "dsi-hub/HookLink",
              "移动端重实现/重编译分支",
              "测试版 · iOS",
              "需在 Mac 上从自己的游戏文件构建并签名侧载",
            ],
            [
              "NotRexed/Hookshot（已在库内标为失效）",
              "Switch 2 重制版",
              "仓库失效（404）",
              "旧教程常推荐，但原仓库已无法访问，建议绕开",
            ],
          ],
        },
        afterTableParagraphs: [
          "这也是本站坚持给项目写清“针对 Switch 2 重制版”或“基于 N64 反编译”的原因。单看游戏标题都叫“时之笛”，但底层字节码和资产格式完全不同。",
        ],
        links: [
          {
            label: "打开《时之笛》详情页并阅读专属上手指南",
            href: "/games/ocarina-of-time",
            note: "页面内附区分两类来源版本的专属指南",
          },
          {
            label: "浏览塞尔达传说系列其他多项目作品",
            href: "/series/zelda",
            note: "系列页含多游戏横向数据表",
          },
        ],
      },
      {
        heading: "案例四：《王国之泪》——平台生态拼盘与维护更替",
        paragraphs: [
          "大型新作的移植往往呈“一个主平台先锋 + 多个平台分支追赶”的格局。《王国之泪》在本站收录的项目能同时看到桌面主力、Steam Deck 特化、Android 活跃分支、Apple 实验探索，以及已归档的旧分支。",
        ],
        bullets: [
          "Windows / Linux 主力候选：valentderah/totk-pc-recomp（totk-pc）为测试版并声明支持多个游戏版本（如 1.1.0 / 1.2.1 / 1.4.3），kuraeow/ultratears 针对 Steam Deck 做了优化并在本地构建。",
          "Android 候选：mamcjr/TOTKDroid 与 AurelioB/totk-android 都是测试版原生 Android 分支，强调触控、分辨率适配或存档管理，选择时要核对它们要求的游戏版本。",
          "Apple 平台：ly05010419/MacNativeGames 在 macOS 与 iOS 上进行 NVN 到 Metal 的实验探索，当前标为实验性；适合愿意测试与反馈的用户。",
          "维护更替样本：早期知名的 OJZen/totk-mobile（totk-mobile）已被 GitHub 标记归档，本站显示“已归档”标签并降低推荐优先级；找 Mac/iOS 新项目时不必再死磕它的 Issue 区。",
        ],
        links: [
          {
            label: "打开《王国之泪》详情页对比各平台分支",
            href: "/games/tears-of-the-kingdom",
            note: "页面列出 10 个项目的实时状态与平台标签",
          },
        ],
      },
      {
        heading: "案例五：《Majora's Mask》与《Burnout 3》——成熟反编译社区的两条分支路径",
        paragraphs: [
          "并不是所有对比都存在“谁碾压谁”。有些游戏的不同项目都很成熟，差异只在于实现路线与周边生态。例如《魔吉拉的面具》（Majora's Mask）页面上，Zelda64Recomp（静态重编译代表，RT64 渲染路线）与 2ship2harkinian（2S2H，Ship of Harkinian 家族反编译移植）目前都被标注为可玩且覆盖 Windows、Linux、macOS。",
          "在这类“双可玩”情况下，决策因素就变成了细节偏好：静态重编译通常依赖 RT64 的 N64 图形还原能力与模组生态，反编译移植则更偏向 libultraship/Aurora 家族的增强功能与补丁兼容性。你可以分别看两个项目的 Release 频率与 Issue 中对特定 Mod 的支持说明，甚至都下载试半个小时对比手感。",
          "另一个对照是《火爆狂飙 3：复仇》（Burnout 3: Takedown）：页面上同时存在标为可玩的匹配反编译原生重建（u0rhs/burnout3-native，完整可玩、要求美版 SLUS-21050）、同一作者的早期反编译仓库（burnout3-retail-decomp，实验性）以及多个第三方重编译分支。作者把已经能玩的成果移到新仓库继续维护时，旧实验仓库就会保留下来，不看仓库名和说明很容易误进旧工程。",
        ],
        links: [
          {
            label: "打开《魔吉拉的面具》对比 Zelda64Recomp 与 2S2H",
            href: "/games/majoras-mask",
            note: "两款均为可玩的三平台项目",
          },
          {
            label: "打开《火爆狂飙 3：复仇》查看各分支成熟度",
            href: "/games/burnout-3-takedown",
            note: "观察反编译原生与重编译分支并存",
          },
        ],
      },
    ],
  },
];

function computeReadingMinutes(article: ArticleInput) {
  return Math.max(6, Math.round(articleCharCount(article) / 380));
}

export const articles: Article[] = [
  ...articlesPartA,
  ...articlesPartB,
  ...articlesPartC,
].map((article) => ({
  ...article,
  readingMinutes: computeReadingMinutes(article),
}));

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}

export { articleCharCount };

export type FaqItem = {
  question: string;
  answer: string;
};

export const faqs: FaqItem[] = [
  {
    question: "SwitchRecomp 是什么网站？",
    answer:
      "SwitchRecomp 是一个中文的主机游戏静态重编译、反编译与原生移植项目索引站，由独立开发者 justjavac 维护。我们按游戏聚合 GitHub 等公开平台上的社区仓库，展示仓库地址、支持的目标平台、完成度状态、仓库维护状态、Star 快照与最近推送时间，方便玩家横向比较。",
  },
  {
    question: "本站提供游戏下载、ROM 或一键整合包吗？",
    answer:
      "不提供。本站只链接到原始公开仓库，不托管游戏文件、密钥或项目二进制安装包，也不提供绕过版权保护的工具或教程。绝大多数重编译项目需要你自己合法持有游戏副本并在本机提取或编译。",
  },
  {
    question: "为什么使用静态重编译项目还需要游戏文件？",
    answer:
      "静态重编译转换的是程序指令，游戏的美术、模型、音频、文本与关卡数据仍保存在原版游戏文件中并受版权保护。项目需要从你提供的游戏副本里读取这些资产，同时校验文件哈希或版本号，确保生成的重编译代码与程序指令地址匹配。",
  },
  {
    question: "页面上的“可玩”标签能保证我一定通关吗？",
    answer:
      "不能保证。完成度标签是编辑依据仓库 README 与 Release 公开说明归纳的参考信息，我们并未逐款在全部设备上完成全流程测试。不同显卡驱动、CPU 架构与游戏版本都可能影响实际表现，尝试前请阅读原仓库的 Known Issues 与最新 Release 说明。",
  },
  {
    question: "卡片上的“已归档、已过时、停止维护、仓库失效”分别是什么意思？",
    answer:
      "已归档指 GitHub 仓库已设为只读归档；停止维护指作者在说明中明确宣布不再维护或开发；已过时指作者注明已弃用、被新实现取代或迁移到其他仓库；仓库失效指原仓库地址当前返回 404 或被禁用。它们描述的是仓库维护状态，与游戏是否还能运行无关，但都会让项目排在列表后面。",
  },
  {
    question: "为什么不看 Star 数选项目？为什么很久没更新的项目不一定标了停更？",
    answer:
      "Star 代表历史关注度，不能代表今天的可玩性。一款已经完成且稳定的主机重编译作品可能几年都没有代码提交，但仍可正常运行；因此我们只在作者明确声明停更或仓库不可用时打维护标签，不会仅凭推送时间久就判停更。选择时建议综合状态、维护标签、最近推送时间和目标平台判断。",
  },
  {
    question: "本站卡片上的评分、评论和推荐率来自真实用户吗？",
    answer:
      "本站目前不提供用户评分或评论区，也不展示任何模拟用户口吻生成的评分、游玩时长或点赞数。卡片与列表排序只使用真实可核对的指标：仓库 Star 数、最近推送时间、可玩项目数量与编辑标注的状态。你可以在排序菜单中选择“可玩优先”“最近更新”“热度”或“项目数”。",
  },
  {
    question: "为什么同一款游戏会有多个项目？",
    answer:
      "同一个游戏可能有不同技术路线（静态重编译、反编译移植、专用运行时），或者面向不同平台（例如桌面 Vulkan 版、Android 触控版、iOS Metal 版）。此外同名游戏的不同原始版本（如 N64 原版与 Switch 2 重制版）也可能产生不同项目。详情页会把它们的来源说明、支持平台与仓库状态集中列出供你比较。",
  },
  {
    question: "为什么有些游戏页在 Sitemap 里找不到，或者标记为 noindex？",
    answer:
      "为了控制聚合页整体内容质量，我们只向搜索引擎提交信息较完整的页面：包含至少 2 个可对比项目（且至少有一个仍可用项目）或配有专门上手指南的游戏页，以及至少含 2 款游戏的系列页。只有单个仓库简介、缺乏独立对比信息的页面仍可正常访问和跳转，但会标注 noindex, follow 并暂不写入 Sitemap。",
  },
  {
    question: "本站的数据多久更新一次，Star 数为什么和 GitHub 页面略有不同？",
    answer:
      "Star、最近推送时间（pushed_at）与归档/失效状态来自 GitHub 公开 API 的定期同步，每次构建页面时写入静态快照，页脚会标注快照日期。两次同步之间的新变化不会立即体现在静态页面上，实时数据请以仓库页面为准。",
  },
  {
    question: "游戏封面来自哪里？是否有 AI 生成的占位图？",
    answer:
      "游戏封面只取自真实来源（任天堂官方商店公开宣传图、官方商店艺术图、libretro 真实盒绘归档或维基百科词条封面等），并压缩为统一的网页展示尺寸。本站不使用 AI 生成图冒充游戏封面。封面版权归原权利人所有，仅用于识别与介绍作品。",
  },
  {
    question: "如何报告错误链接、补充遗漏项目或申请版权下架？",
    answer:
      "请通过联系页提供的 GitHub Issue 提交，附上具体页面地址、问题说明与可核实的参考链接（例如对应仓库 README 的相关段落）。版权或商标下架请求请提供页面地址与权利依据，我们会在核实后尽快更新、修正或移除相关内容。",
  },
];
