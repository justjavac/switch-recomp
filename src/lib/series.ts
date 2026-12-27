import { games, type Game } from "@/lib/games";
import { platforms, type PlatformId, type Project } from "@/lib/projects";

export type SeriesDefinition = {
  slug: string;
  name: string;
  description: string;
};

export type Series = SeriesDefinition & {
  games: Game[];
  projects: Project[];
  stars: number;
  platforms: PlatformId[];
  playableCount: number;
};

export const seriesDefinitions: SeriesDefinition[] = [
  {
    slug: "zelda",
    name: "塞尔达传说",
    description: "围绕海拉鲁与三角力量展开的冒险系列，涵盖 2D、3D 与重制作品。",
  },
  {
    slug: "pokemon",
    name: "宝可梦",
    description: "以捕捉、培育和对战为核心的怪物收集 RPG，覆盖正传与衍生作品。",
  },
  {
    slug: "mario",
    name: "超级马力欧",
    description: "任天堂招牌平台动作系列，从 2D 横版到 3D 箱庭探索。",
  },
  {
    slug: "metroid",
    name: "密特罗德",
    description: "银河城类型的源头之一，以探索、射击与能力解锁为核心。",
  },
  {
    slug: "xenoblade",
    name: "异度神剑",
    description: "Monolith Soft 打造的宏大 JRPG 系列，以世界观、战斗与音乐见长。",
  },
  {
    slug: "fire-emblem",
    name: "火焰纹章",
    description: "战棋 SRPG 系列，以角色养成、支援对话与永久死亡机制闻名。",
  },
  {
    slug: "bayonetta",
    name: "猎天使魔女",
    description: "白金工作室的高速动作系列，以魔女时间与华丽连段著称。",
  },
  {
    slug: "mario-kart",
    name: "马力欧卡丁车",
    description: "任天堂的卡丁车竞速系列，道具、漂移与多人在线是核心乐趣。",
  },
  {
    slug: "diablo",
    name: "暗黑破坏神",
    description: "暗黑奇幻 ARPG 系列，围绕刷装备、技能构筑与地牢探索。",
  },
  {
    slug: "smash-bros",
    name: "任天堂明星大乱斗",
    description: "任天堂角色跨界的平台格斗系列，兼顾派对与竞技。",
  },
  {
    slug: "astral-chain",
    name: "异界锁链",
    description: "白金工作室的科幻动作 RPG，以双角色协同与锁链战斗为特色。",
  },
  {
    slug: "monster-hunter",
    name: "怪物猎人",
    description: "以狩猎大型怪物、制作装备为核心的共斗动作系列。",
  },
  {
    slug: "luigis-mansion",
    name: "路易吉洋馆",
    description: "路易吉使用吸尘器捉鬼的冒险系列，偏解谜与探索。",
  },
  {
    slug: "donkey-kong",
    name: "咚奇刚",
    description: "大金刚 / 咚奇刚系列，以平台动作与破坏场景为特色。",
  },
  {
    slug: "dark-souls",
    name: "黑暗之魂",
    description: "FromSoftware 的高难度暗黑奇幻动作 RPG，以探索、Boss 战与叙事闻名。",
  },
  {
    slug: "doom",
    name: "毁灭战士",
    description: "id Software 的高速第一人称射击系列，强调移动、资源管理与处决。",
  },
  {
    slug: "star-fox",
    name: "星际火狐",
    description: "任天堂的 3D 空战射击系列，以轨道射击与小队作战为特色。",
  },
  {
    slug: "splatoon",
    name: "斯普拉遁",
    description: "以墨水涂地对战为核心的第三人称射击系列，风格张扬。",
  },
  {
    slug: "yokai-watch",
    name: "妖怪手表",
    description: "Level-5 的妖怪收集 RPG 系列，围绕现世与妖怪界的日常冒险。",
  },
  {
    slug: "cruisn",
    name: "Cruis'n",
    description: "起源于街机的竞速系列，以夸张赛道与爽快漂移著称。",
  },
  {
    slug: "torchlight",
    name: "火炬之光",
    description: "轻量化的暗黑风 ARPG 系列，强调刷装备与随机地牢。",
  },
  {
    slug: "kirby",
    name: "星之卡比",
    description: "任天堂的粉色卡比系列，以吞噬复制能力与轻松平台动作为特色。",
  },
  {
    slug: "hyrule-warriors",
    name: "塞尔达无双",
    description: "《塞尔达传说》与无双玩法结合的衍生系列，主打大规模割草战场。",
  },
  {
    slug: "mario-strikers",
    name: "马力欧足球",
    description: "马力欧世界观下的足球竞技系列，强调冲撞、道具与必杀射门。",
  },
  {
    slug: "dead-or-alive",
    name: "死或生",
    description: "以格斗与海岛度假衍生作并行的系列，角色与演出是主要看点。",
  },
  {
    slug: "shadow-fight",
    name: "暗影格斗",
    description: "以剪影美术与武器连招为特色的格斗游戏系列。",
  },
  {
    slug: "divinity",
    name: "神界",
    description: "Larian 的奇幻 CRPG 系列，以元素互动与高自由度著称。",
  },
  {
    slug: "pillars-of-eternity",
    name: "永恒之柱",
    description: "黑曜石的等距视角 CRPG 系列，世界观围绕灵魂与轮回展开。",
  },
  {
    slug: "manosaba",
    name: "魔法少女ノ魔女裁判",
    description: "哥特悬疑风格的魔法少女推理冒险系列。",
  },
  {
    slug: "tomodachi",
    name: "朋友聚会",
    description: "任天堂的生活观察沙盒系列，以 Mii 居民的日常、社交与梦想为核心。",
  },
  {
    slug: "duskbloods",
    name: "黄昏血族",
    description: "FromSoftware 在 Switch 2 上的多人在线动作系列，围绕血族与「初血」的争夺展开。",
  },
  {
    slug: "eternal-darkness",
    name: "永恒黑暗",
    description: "以克苏鲁式恐怖与理智机制为核心的 GameCube 独占系列。",
  },
  {
    slug: "skies-of-arcadia",
    name: "永恒的阿卡迪亚",
    description: "世嘉的空贼题材 RPG 系列，以飞空船、空战与「发现」系统为特色。",
  },
  {
    slug: "f-zero",
    name: "F-Zero",
    description: "任天堂的高速未来竞速系列，以极速、能量管理和高难度赛道著称。",
  },
  {
    slug: "god-of-war",
    name: "战神",
    description: "以希腊与北欧神话为背景的动作系列，以链刃连招、QTE 与宏大 Boss 战闻名。",
  },
  {
    slug: "star-wars",
    name: "星球大战",
    description: "横跨电影与游戏的科幻系列，涵盖太空战、飞梭与光剑对决。",
  },
  {
    slug: "gears-of-war",
    name: "战争机器",
    description: "以掩体射击与兽族战争为核心的第三人称动作系列，以电锯枪与粗犷美术著称。",
  },
  {
    slug: "the-darkness",
    name: "黑暗",
    description: "改编自漫画的黑暗奇幻系列，围绕黑帮复仇与「黑暗之力」的触手能力展开。",
  },
  {
    slug: "midnight-club",
    name: "午夜俱乐部",
    description: "Rockstar 的开放世界街头竞速系列，以夜间都市巡游与即兴约战为特色。",
  },
  {
    slug: "ninja-gaiden",
    name: "忍者龙剑传",
    description: "以高速斩杀与高难度著称的动作系列，主角隼龙与龙剑是系列标志。",
  },
  {
    slug: "nfs",
    name: "极品飞车",
    description: "EA 的长寿竞速系列，覆盖街头改装、警匪追逐与赛道竞速等多种玩法。",
  },
  {
    slug: "simpsons",
    name: "辛普森一家",
    description: "改编自同名动画的喜剧冒险系列，以恶搞与家庭成员的超能力为看点。",
  },
  {
    slug: "call-of-duty",
    name: "使命召唤",
    description: "以电影化战役与多人对战为核心的第一人称射击系列，横跨二战到现代战争。",
  },
  {
    slug: "sonic",
    name: "索尼克",
    description: "世嘉的高速动作系列，以蓝色刺猬索尼克的速度感与环状关卡设计闻名。",
  },
  {
    slug: "silent-hill",
    name: "寂静岭",
    description: "心理恐怖系列，以迷雾小镇、象征性怪物与压抑叙事著称。",
  },
  {
    slug: "ridge-racer",
    name: "山脊赛车",
    description: "南梦宫的街机竞速系列，以漂移过弯与电子乐配乐为标志。",
  },
  {
    slug: "dragon-age",
    name: "龙腾世纪",
    description: "Bioware 的黑暗奇幻 RPG 系列，强调队友关系、抉择与战术战斗。",
  },
  {
    slug: "resident-evil",
    name: "生化危机",
    description: "卡普空的生存恐怖系列，从固定视角到越肩射击不断演变。",
  },
  {
    slug: "halo",
    name: "光环",
    description: "微软的科幻第一人称射击系列，围绕士官长、星盟与光环环带展开。",
  },
  {
    slug: "forza",
    name: "极限竞速",
    description: "微软的竞速系列，分为拟真赛道向的 Motorsport 与开放世界向的 Horizon。",
  },
  {
    slug: "killzone",
    name: "杀戮地带",
    description: "Guerrilla 的科幻射击系列，以赫尔加斯特与 ISA 的战争为主线，美术冷峻。",
  },
  {
    slug: "dragon-quest",
    name: "勇者斗恶龙",
    description: "日本的国民级 RPG 系列，以鸟山明人设、回合制战斗与王道冒险故事著称。",
  },
  {
    slug: "god-hand",
    name: "神之手",
    description: "PS2 时代的硬核动作邪典，以高难度连段与恶搞演出闻名。",
  },
  {
    slug: "tekken",
    name: "铁拳",
    description: "南梦宫的 3D 格斗系列，围绕三岛家族的血缘恩怨展开。",
  },
  {
    slug: "rayman",
    name: "雷曼",
    description: "育碧的无肢英雄平台动作系列，以拳击、直升机头发与奇幻美术为特色。",
  },
  {
    slug: "crackdown",
    name: "除暴战警",
    description: "Xbox 的开放世界动作系列，以超级警察与球体强化成长为核心。",
  },
  {
    slug: "dead-rising",
    name: "丧尸围城",
    description: "卡普空的丧尸生存动作系列，以合成武器、时间压力与荒诞演出著称。",
  },
  {
    slug: "battlefield",
    name: "战地",
    description: "EA 的大规模战场射击系列，以载具、可破坏场景与多人协同为特色。",
  },
  {
    slug: "wario",
    name: "瓦力欧",
    description: "任天堂的反英雄系列，以瓦力欧的贪财、蛮力与恶搞风格为标志。",
  },
  {
    slug: "army-of-two",
    name: "雇佣兵",
    description: "EA 的双人合作射击系列，以雇佣兵搭档与武器改装为特色。",
  },
  {
    slug: "wet",
    name: "WET",
    description: "风格化的复仇动作系列，以双枪刀剑、胶片闪回与摇滚配乐为标志。",
  },
  {
    slug: "rogue-galaxy",
    name: "侠盗银河",
    description: "Level-5 的太空海盗 RPG，以多星球冒险与工厂合成系统为特色。",
  },
  {
    slug: "timesplitters",
    name: "时空分裂者",
    description: "Free Radical 的快节奏射击系列，以时空穿越、多人对战与地图编辑器闻名。",
  },
  {
    slug: "wwe",
    name: "WWE",
    description: "以 WWE 摔角为主题的格斗游戏系列，涵盖生涯模式与多种硬核赛制。",
  },
  {
    slug: "shadow-of-rome",
    name: "罗马之影",
    description: "卡普空的古罗马动作冒险系列，融合角斗战斗与潜行解谜。",
  },
  {
    slug: "guitar-hero",
    name: "吉他英雄",
    description: "音乐节奏系列，以吉他控制器演奏摇滚名曲为核心玩法。",
  },
  {
    slug: "devil-may-cry",
    name: "鬼泣",
    description: "卡普空的动作系列，以但丁、双枪与风格评级系统为标志。",
  },
  {
    slug: "twisted-metal",
    name: "烈火战车",
    description: "车辆战斗系列，以武装车辆厮杀与黑暗剧情为特色。",
  },
  {
    slug: "demons-souls",
    name: "恶魔之魂",
    description: "FromSoftware 的魂系起点，以高难度探索、灵魂形态与关卡 Boss 为核心。",
  },
  {
    slug: "drakengard",
    name: "龙背上的骑兵",
    description: "横尾太郎执导的动作 RPG 系列，以骑龙空战、多结局与阴郁叙事闻名。",
  },
  {
    slug: "ratchet",
    name: "瑞奇与叮当",
    description: "Insomniac 的科幻平台射击系列，以武器改装、搭档协作与幽默演出为特色。",
  },
  {
    slug: "driveclub",
    name: "DriveClub",
    description: "强调俱乐部团队竞速的赛车系列，以动态天气与社交挑战为标志。",
  },
  {
    slug: "resistance",
    name: "抵抗",
    description: "Insomniac 的架空历史射击系列，围绕奇美拉入侵与人类抵抗军展开。",
  },
  {
    slug: "final-fantasy",
    name: "最终幻想",
    description: "Square Enix 的招牌 RPG 系列，涵盖正统编号作与战略版等衍生作品。",
  },
  {
    slug: "infamous",
    name: "声名狼藉",
    description: "Sucker Punch 的开放世界超能力动作系列，以善恶选择与城市攀爬为特色。",
  },
  {
    slug: "yakuza",
    name: "如龙",
    description: "世嘉的黑道题材动作冒险系列，以神室町、支线剧情与小游戏闻名。",
  },
  {
    slug: "gran-turismo",
    name: "跑车浪漫旅",
    description: "索尼的拟真赛车系列，强调车辆调校、驾照挑战与真实赛道。",
  },
  {
    slug: "soulcalibur",
    name: "灵魂能力",
    description: "以武器格斗与「灵魂能力」为特色的 3D 对战系列，客串角色是传统。",
  },
  {
    slug: "wave-race",
    name: "水上摩托",
    description: "任天堂的水上竞速系列，以浪面操作与浮标路线为核心。",
  },
  {
    slug: "pilotwings",
    name: "飞行俱乐部",
    description: "任天堂的飞行模拟系列，以滑翔、火箭背包与限时挑战为特色。",
  },
  {
    slug: "dragon-ball",
    name: "龙珠",
    description: "改编自鸟山明漫画的动作与 RPG 游戏系列，覆盖多个世代的剧情。",
  },
  {
    slug: "banjo",
    name: "班卓熊",
    description: "Rare 的 3D 平台收集系列，以熊鸟搭档与关卡探索为特色。",
  },
  {
    slug: "skate",
    name: "滑板",
    description: "EA 的滑板模拟系列，以双摇杆操控与真实地形闻名。",
  },
  {
    slug: "castlevania",
    name: "恶魔城",
    description: "科乐美的哥特动作系列，以鞭子、副武器与城堡探索为核心。",
  },
  {
    slug: "goldeneye",
    name: "黄金眼",
    description: "基于 007 电影的第一人称射击，主机多人对战的经典。",
  },
  {
    slug: "lost-odyssey",
    name: "失落的奥德赛",
    description: "坂口博信操刀的 Xbox 360 JRPG，以千年不死者与短篇小说见长。",
  },
  {
    slug: "dantes-inferno",
    name: "但丁地狱",
    description: "以《神曲》九层地狱为舞台的动作冒险，EA 发行。",
  },
  {
    slug: "grand-theft-auto",
    name: "侠盗猎车手",
    description: "Rockstar 的开放世界犯罪系列，以城市沙盒与叙事任务为核心。",
  },
  {
    slug: "fable",
    name: "神鬼寓言",
    description: "Lionhead 的奇幻 RPG 系列，以善恶选择与角色成长著称。",
  },
  {
    slug: "spider-man",
    name: "蜘蛛侠",
    description: "漫威蜘蛛侠题材的动作游戏系列，涵盖电影改编与原创故事。",
  },
  {
    slug: "conker",
    name: "Conker",
    description: "Rare 的成人向平台系列，以恶搞叙事与多样玩法闻名。",
  },
  {
    slug: "goemon",
    name: "五右卫门",
    description: "科乐美的和风动作系列，以石川五右卫门与伙伴的冒险为题材。",
  },
  {
    slug: "king-kong",
    name: "金刚",
    description: "改编自《金刚》电影的动作冒险系列，以巨兽与孤岛场景为特色。",
  },
  {
    slug: "harvest-moon",
    name: "牧场物语",
    description: "Marvelous 的农场生活模拟系列，以种植、畜牧与小镇社交为核心。",
  },
  {
    slug: "jet-force-gemini",
    name: "Jet Force Gemini",
    description: "Rare 的科幻第三人称射击，以小队协作与虫族战斗为特色。",
  },
  {
    slug: "perfect-dark",
    name: "完美黑暗",
    description: "Rare 的科幻射击系列，以谍战剧情与多人对战著称。",
  },
  {
    slug: "snowboard-kids",
    name: "滑雪板少年",
    description: "N64 的卡通滑雪竞速系列，以道具与夸张赛道为特色。",
  },
  {
    slug: "sin-and-punishment",
    name: "罪与罚",
    description: "Treasure 的轨道射击系列，以高速弹幕与双人协作为特色。",
  },
  {
    slug: "binding-of-isaac",
    name: "以撒的结合",
    description: "Edmund McMillen 的 roguelike 射击，以随机道具组合与多结局著称。",
  },
  {
    slug: "rush",
    name: "Rush",
    description: "Atari 的街机竞速系列，以特技跳跃与美式赛道为特色。",
  },
  {
    slug: "beetle-adventure-racing",
    name: "甲壳虫赛车",
    description: "N64 的甲壳虫主题竞速，以隐藏捷径与夸张碰撞闻名。",
  },
  {
    slug: "wwf",
    name: "WWF",
    description: "以世界摔角娱乐为题材的摔角游戏系列。",
  },
  {
    slug: "lamborghini",
    name: "Automobili Lamborghini",
    description: "以兰博基尼跑车为主题的竞速游戏。",
  },
  {
    slug: "super-robot-wars",
    name: "超级机器人大战",
    description: "万代的跨界战棋系列，集结多部机器人动画作品。",
  },
  {
    slug: "mario-party",
    name: "马力欧派对",
    description: "任天堂的派对游戏系列，以棋盘、小游戏与多人同乐为核心。",
  },
  {
    slug: "aerogauge",
    name: "AeroGauge",
    description: "N64 的未来竞速游戏，以悬浮赛车与高速赛道为特色。",
  },
  {
    slug: "wcw",
    name: "WCW",
    description: "以世界冠军摔角为题材的摔角游戏系列。",
  },
  {
    slug: "killer-instinct",
    name: "杀手本能",
    description: "Rare 的格斗系列，以连击系统与角色多样性著称。",
  },
  {
    slug: "starcraft",
    name: "星际争霸",
    description: "暴雪的科幻即时战略系列，以三族对抗与竞技平衡闻名。",
  },
  {
    slug: "angry-birds",
    name: "愤怒的小鸟",
    description: "Rovio 的物理弹射游戏系列，以鸟类与猪的对抗为主题。",
  },
  {
    slug: "body-harvest",
    name: "Body Harvest",
    description: "DMA Design 的开放世界动作游戏，以载具与外星入侵为特色。",
  },
  {
    slug: "iss",
    name: "ISS",
    description: "科乐美的足球游戏系列，以国际超级明星足球为名。",
  },
  {
    slug: "winback",
    name: "WinBack",
    description: "科乐美的第三人称掩体射击，被视为该类型的早期尝试。",
  },
  {
    slug: "hybrid-heaven",
    name: "Hybrid Heaven",
    description: "科乐美的科幻 RPG，以回合制格斗与地下设施探索为特色。",
  },
  {
    slug: "animal-crossing",
    name: "动物森友会",
    description: "任天堂的生活模拟系列，以慢节奏日常、钓鱼与岛屿建设为核心。",
  },
  {
    slug: "shin-megami-tensei",
    name: "真·女神转生",
    description: "Atlus 的暗黑 RPG 系列，以恶魔交涉、仲魔合成与多结局著称。",
  },
  {
    slug: "bomberman",
    name: "炸弹人",
    description: "科乐美的炸弹放置对战系列，以多人混战与关卡解谜为核心。",
  },
  {
    slug: "street-fighter",
    name: "街头霸王",
    description: "卡普空的格斗招牌系列，以必杀技输入与角色对决闻名。",
  },
  {
    slug: "lord-of-the-rings",
    name: "指环王",
    description: "改编自托尔金小说的游戏系列，涵盖动作、策略与 RPG。",
  },
  {
    slug: "blue-stinger",
    name: "蓝刺",
    description: "Dreamcast 时代的科幻动作冒险，以孤岛异变与怪诞演出为特色。",
  },
  {
    slug: "yoshi",
    name: "耀西",
    description: "任天堂的耀西平台系列，以吞蛋、投蛋与手工风格关卡为特色。",
  },
  {
    slug: "parasite-eve",
    name: "寄生前夜",
    description: "Square 的科幻恐怖 RPG 系列，以线粒体异变与纽约为舞台。",
  },
  {
    slug: "wipeout",
    name: "反重力赛车",
    description: "索尼的反重力竞速系列，以高速、武器与电子音乐为标志。",
  },
  {
    slug: "phantasy-star",
    name: "梦幻之星",
    description: "世嘉的科幻 RPG 系列，涵盖正统编号作与携带版等衍生作品。",
  },
  {
    slug: "baroque",
    name: "巴洛克",
    description: "以神经塔与扭曲世界观为核心的 Roguelike 动作 RPG 系列。",
  },
  {
    slug: "shining-force",
    name: "光明力量",
    description: "世嘉的战棋 RPG 系列，以兵种相克与大规模战场为特色。",
  },
  {
    slug: "fighters-megamix",
    name: "Fighters Megamix",
    description: "世嘉土星的跨界格斗，集结 AM2 旗下多部作品的角色。",
  },
  {
    slug: "mgs",
    name: "潜龙谍影",
    description: "小岛秀夫打造的潜入动作系列，以战术谍报与电影化叙事著称。",
  },
  {
    slug: "persona",
    name: "女神异闻录",
    description: "Atlus 的现代都市 RPG 系列，围绕 Persona 与校园生活展开。",
  },
  {
    slug: "jet-set-radio",
    name: "涂鸦小子",
    description: "世嘉的街头涂鸦动作系列，以嘻哈音乐与滑轮玩法闻名。",
  },
  {
    slug: "kid-icarus",
    name: "光神话",
    description: "任天堂以希腊神话为灵感的动作射击系列。",
  },
  {
    slug: "ape-escape",
    name: "捉猴啦",
    description: "索尼的捕获猴子主题平台动作系列，以双摇杆操作开创先河。",
  },
  {
    slug: "tomba",
    name: "汤姆巴",
    description: "Whoopee Camp 打造的 PS1 平台动作系列，以猪鼻主角与粉色头发闻名。",
  },
  {
    slug: "mega-man",
    name: "洛克人",
    description: "卡普空的动作平台系列，涵盖元祖、X、Zero 等多个分支。",
  },
  {
    slug: "yu-gi-oh",
    name: "游戏王",
    description: "改编自高桥和希漫画的卡牌对战 RPG 系列。",
  },
  {
    slug: "bloody-roar",
    name: "兽化格斗",
    description: "以人兽变身系统为核心的 3D 格斗系列。",
  },
  {
    slug: "disney",
    name: "迪士尼",
    description: "迪士尼授权的改编游戏系列，涵盖多部动画电影题材。",
  },
  {
    slug: "valkyrie-profile",
    name: "女神侧身像",
    description: "tri-Ace 的北欧神话 RPG 系列，以灵魂选定与连段战斗为特色。",
  },
  {
    slug: "vagrant-story",
    name: "放浪冒险谭",
    description: "松野泰己执导的暗黑动作 RPG，以武器合成与部位破坏闻名。",
  },
  {
    slug: "syphon-filter",
    name: "虹吸战士",
    description: "索尼的谍战射击系列，围绕特工加布·洛根的行动展开。",
  },
  {
    slug: "klonoa",
    name: "风之克罗诺亚",
    description: "南梦宫的 2.5D 平台动作系列，以风之弹与梦境世界为特色。",
  },
  {
    slug: "burnout",
    name: "火爆狂飙",
    description: "Criterion 打造的街机竞速系列，以危险驾驶、撞车演出与氮气加速闻名，汇总各代 Burnout 作品的原生移植与重编译项目。",
  },
  {
    slug: "black",
    name: "BLACK",
    description: "Criterion 打造的枪战 FPS，以可破坏场景与电影化演出著称。",
  },
  {
    slug: "wild-9",
    name: "Wild 9",
    description: "以可伸缩抓取器为核心的 PS1 横版动作系列。",
  },
  {
    slug: "disruptor",
    name: "破坏者",
    description: "Insomniac 的早期第一人称射击系列，结合枪战与超能力。",
  },
  {
    slug: "toy-story",
    name: "玩具总动员",
    description: "改编自皮克斯动画的电影游戏系列。",
  },
  {
    slug: "alien",
    name: "异形",
    description: "改编自《异形》电影系列的科幻恐怖游戏系列。",
  },
  {
    slug: "vigilante-8",
    name: "义警 8",
    description: "以改装车对战为核心的车辆战斗系列。",
  },
  {
    slug: "digimon",
    name: "数码宝贝",
    description: "改编自数码宝贝动画与游戏的养成 RPG 系列。",
  },
  {
    slug: "bushido-blade",
    name: "武士之刃",
    description: "以一击必杀与真实剑术为特色的 3D 格斗系列。",
  },
  {
    slug: "headhunter",
    name: "猎头者",
    description: "Dreamcast 时代的第三人称动作冒险系列。",
  },
  {
    slug: "splinter-cell",
    name: "细胞分裂",
    description: "汤姆·克兰西的潜入谍战系列，围绕山姆·费舍尔展开。",
  },
  {
    slug: "geist",
    name: "Geist",
    description: "GameCube 独占的超自然附身题材第一人称射击。",
  },
  {
    slug: "pn03",
    name: "P.N.03",
    description: "卡普空的科幻射击系列，以闪避与连射的节奏感为核心。",
  },
  {
    slug: "nfl-blitz",
    name: "NFL Blitz",
    description: "以冲撞与华丽动作著称的美式橄榄球街机游戏系列。",
  },
  {
    slug: "serious-sam",
    name: "英雄萨姆",
    description: "以海量敌人与爽快射击闻名的第一人称射击系列。",
  },
  {
    slug: "medievil",
    name: "骷髅骑士",
    description: "以骷髅骑士丹尼尔为主角的哥特动作冒险系列。",
  },
  {
    slug: "tenchu",
    name: "天诛",
    description: "以潜行暗杀为核心的和风忍者动作系列。",
  },
  {
    slug: "breath-of-fire",
    name: "龙战士",
    description: "卡普空的经典 RPG 系列，以龙变身与连携系统为特色。",
  },
  {
    slug: "armored-core",
    name: "装甲核心",
    description: "FromSoftware 的机甲定制动作系列。",
  },
  {
    slug: "moto-racer",
    name: "摩托英豪",
    description: "街机风格的摩托竞速系列，兼顾越野与公路赛道。",
  },
  {
    slug: "urban-reign",
    name: "Urban Reign",
    description: "南梦宫的街头群殴格斗系列。",
  },
  {
    slug: "shinobi",
    name: "Shinobi",
    description: "世嘉的忍者动作系列，以杀阵与高速连斩为特色。",
  },
  {
    slug: "def-jam",
    name: "Def Jam",
    description: "以嘻哈明星为主角的街头摔角格斗系列。",
  },
  {
    slug: "transformers",
    name: "变形金刚",
    description: "改编自变形金刚动画与电影的动作游戏系列。",
  },
  {
    slug: "ghost-recon",
    name: "幽灵行动",
    description: "汤姆·克兰西的战术射击系列，强调小队指挥。",
  },
  {
    slug: "road-rash",
    name: "公路狂飙",
    description: "以公路竞速与近身袭击为特色的摩托竞速系列。",
  },
  {
    slug: "c-12",
    name: "C-12",
    description: "以外星入侵为背景的第三人称射击系列。",
  },
  {
    slug: "point-blank",
    name: "Point Blank",
    description: "南梦宫的光枪射击系列，以迷你关卡与双人合作闻名。",
  },
  {
    slug: "spyro",
    name: "斯派罗",
    description: "紫色小龙斯派罗的 3D 平台冒险系列。",
  },
  {
    slug: "marvel",
    name: "漫威",
    description: "改编自漫威超级英雄的动作游戏系列。",
  },
  {
    slug: "daxter",
    name: "Daxter",
    description: "《杰克与达斯特》世界观的外传动作系列。",
  },
  {
    slug: "tony-hawk",
    name: "托尼霍克",
    description: "以职业滑板手托尼·霍克命名的滑板游戏系列。",
  },
  {
    slug: "medal-of-honor",
    name: "荣誉勋章",
    description: "以二战为背景的第一人称射击系列。",
  },
  {
    slug: "custom-robo",
    name: "组装机器人",
    description: "以机器人部件组装与竞技场对战为核心的动作 RPG 系列。",
  },
  {
    slug: "harry-potter",
    name: "哈利·波特",
    description: "改编自 J.K. 罗琳小说与同名电影的游戏系列，汇总各主机世代《哈利·波特》作品的移植与重编译项目。",
  },
  {
    slug: "rampage",
    name: "Rampage",
    description: "操控巨型怪兽破坏城市的街机动作系列。",
  },
  {
    slug: "valkyria-chronicles",
    name: "战场女武神",
    description: "世嘉的战术 RPG 系列，以 BLiTZ 战斗系统为特色。",
  },
  {
    slug: "space-channel-5",
    name: "Space Channel 5",
    description: "世嘉的节奏游戏系列，以太空主播乌拉拉为主角。",
  },
  {
    slug: "vandal-hearts",
    name: "Vandal Hearts",
    description: "以高难度与多结局著称的战术 RPG 系列。",
  },
  {
    slug: "driver",
    name: "车神",
    description: "以电影化追车与高难度驾驶闻名的竞速系列。",
  },
  {
    slug: "daytona",
    name: "Daytona USA",
    description: "世嘉 Model 2 街机赛车系列，以高速椭圆赛道、40 人同场与爽快漂移闻名。",
  },
  {
    slug: "mercenaries",
    name: "Mercenaries",
    description: "Pandemic 的开放世界破坏射击系列，以阵营委托、空袭与通缉系统为特色。",
  },
  {
    slug: "mortal-kombat",
    name: "真人快打",
    description: "以血腥终结技与跨维度格斗闻名的美式格斗系列，涵盖正传与动作外传。",
  },
  {
    slug: "lego",
    name: "乐高",
    description: "以乐高积木世界为舞台的跨界游戏系列，涵盖动作冒险与玩具互动玩法。",
  },
  {
    slug: "panzer-dragoon",
    name: "铁甲飞龙",
    description: "世嘉的轨道射击系列，以骑乘飞龙、变身与末日科幻世界观为特色。",
  },
  {
    slug: "zone-of-the-enders",
    name: "终极地带",
    description: "小岛秀夫监制的机甲动作系列，以高速空战与轨道兵器为核心。",
  },
  {
    slug: "rule-of-rose",
    name: "玫瑰法则",
    description: "以 1930 年代孤儿院为舞台的生存恐怖系列，以隐喻叙事与同伴系统闻名。",
  },
  {
    slug: "earthbound",
    name: "地球冒险",
    description: "糸井重里参与创作的现代背景 RPG 系列，以幽默日常与音乐战斗为标志。",
  },
  {
    slug: "project-gotham",
    name: "世界街头赛车",
    description: "微软的都市竞速系列，以 Kudos 技巧积分与真实城市赛道为特色。",
  },
  {
    slug: "ssx",
    name: "SSX",
    description: "EA 的极限滑雪系列，以夸张特技、整座雪山地图与电子音乐著称。",
  },
  {
    slug: "james-bond",
    name: "007",
    description: "改编自詹姆斯·邦德电影与原创剧情的动作游戏系列，涵盖射击、驾驶与潜行。",
  },
  {
    slug: "true-crime",
    name: "真实犯罪",
    description: "以都市执法与开放世界犯罪为题材的动作系列，强调善恶评价与街头案件。",
  },
  {
    slug: "crash-bandicoot",
    name: "古惑狼",
    description: "PlayStation 时代的袋狸平台动作系列，以旋转攻击、木箱与搞怪角色闻名。",
  },
  {
    slug: "blast-corps",
    name: "Blast Corps",
    description: "Rare 的爆破解谜系列，以驾驶工程车辆清除路障、为核弹运输车开路为核心玩法。",
  },
  {
    slug: "contra",
    name: "魂斗罗",
    description: "科乐美经典横向卷轴射击系列，Bill 和 Lance 对抗外星威胁与反叛军队。",
  },
  {
    slug: "crimson-skies",
    name: "深红天空",
    description: "架空 1930 年代的海盗空战冒险系列，驾驶战机对抗敌舰与飞艇。",
  },
  {
    slug: "far-cry",
    name: "孤岛惊魂",
    description: "育碧开放世界射击系列，在丛林、岛屿与雪山中对抗敌人与环境威胁。",
  },
  {
    slug: "otogi",
    name: "御伽",
    description: "FromSoftware 出品的和风动作系列，讨伐百鬼夜行的奇幻冒险。",
  },
  {
    slug: "blood-wake",
    name: "血醒",
    description: "Xbox 首发独占舰船战斗射击系列，海盗船长的复仇海战。",
  },
  {
    slug: "bully",
    name: "恶霸鲁尼",
    description: "Rockstar 校园沙盒经典，在布沃斯学院搞恶作剧与对抗校园帮派。",
  },
  {
    slug: "haunting-ground",
    name: "狂城丽影",
    description: "卡普空的生存恐怖系列，以古堡追猎、恐慌值与白狼同伴为核心机制。",
  },
  {
    slug: "ace-combat",
    name: "皇牌空战",
    description: "南梦宫的飞行射击系列，以近未来战争、架空机体与电影化空战演出闻名。",
  },
  {
    slug: "virtua-fighter",
    name: "虚拟战士",
    description: "世嘉的 3D 格斗系列，以严谨的帧数据、侧移系统与真实武术动作为特色。",
  },
  {
    slug: "scarface",
    name: "疤面煞星",
    description: "改编自电影《疤面煞星》的开放世界犯罪系列，以帝国重建、交火与地盘经营为核心。",
  },
  {
    slug: "the-sims",
    name: "模拟人生",
    description: "Maxis 的生活模拟系列，以建造房屋、安排日常与观察市民人生为核心玩法。",
  },
  {
    slug: "tactics-ogre",
    name: "皇家骑士团",
    description: "松野泰己创作的战棋 RPG 系列，以分支剧情、转职与道德选择闻名。",
  },
  {
    slug: "onimusha",
    name: "鬼武者",
    description: "卡普空的战国动作系列，以幻魔、鬼之笼手与「一闪」反击系统为标志。",
  },
  {
    slug: "the-suffering",
    name: "痛苦",
    description: "Midway 的恐怖射击系列，以监狱怪物、善恶选择与变身机制为核心。",
  },
  {
    slug: "war-of-the-monsters",
    name: "怪兽大战争",
    description: "以巨型怪兽拆城与竞技场格斗为卖点的动作系列，强调场景破坏与道具利用。",
  },
  {
    slug: "saint-seiya",
    name: "圣斗士星矢",
    description: "改编自车田正美漫画的对战系列，以小宇宙、圣衣与必杀技演出为特色。",
  },
  {
    slug: "50-cent",
    name: "50 Cent",
    description: "由说唱歌手 50 Cent 参与的动作射击系列，围绕黑帮复仇与 G-Unit 展开。",
  },
  {
    slug: "colin-mcrae",
    name: "科林麦克雷",
    description: "以苏格兰拉力车手命名的竞速系列，强调真实赛段、车辆损伤与职业模式。",
  },
  {
    slug: "breakdown",
    name: "崩溃",
    description: "Namco 的第一人称动作系列，以徒手格斗、超能力与沉浸视角为特色。",
  },
  {
    slug: "midtown-madness",
    name: "疯狂都市",
    description: "微软的开放都市竞速系列，以真实城市赛道、自由漫游与多人混战为核心。",
  },
  {
    slug: "auto-modellista",
    name: "自动模型",
    description: "卡普空的卡通渲染赛车系列，以描边画风、车辆改装与街机漂移为标志。",
  },
  {
    slug: "blinx",
    name: "BLiNX",
    description: "Xbox 的时间操控动作系列，以暂停、倒带、快进与录制时间解决关卡谜题。",
  },
  {
    slug: "shadow-tower",
    name: "暗影之塔",
    description: "FromSoftware 的第一人称地牢 RPG 系列，以黑暗世界观、部位破坏与高难度探索著称。",
  },
  {
    slug: "wii-series",
    name: "Wii 系列",
    description: "任天堂以 Wii 品牌推出的体感派对与休闲游戏系列，强调多人同乐。",
  },
  {
    slug: "unreal",
    name: "虚幻竞技场",
    description: "Epic 的科幻竞技场射击系列，以快节奏移动、多样武器与近战处决为特色。",
  },
  {
    slug: "star-trek",
    name: "星际迷航",
    description: "改编自《星际迷航》影视作品的动作冒险系列，涵盖太空战、舰内射击与探索。",
  },
  {
    slug: "dynasty-warriors",
    name: "真·三国无双",
    description: "光荣特库摩的割草动作系列，以三国武将与一骑当千的战场演出为核心。",
  },
  {
    slug: "dino-crisis",
    name: "恐龙危机",
    description: "卡普空的恐龙题材系列，从生存恐怖逐步转向快节奏动作射击。",
  },
  {
    slug: "virtua-tennis",
    name: "虚拟网球",
    description: "世嘉的街机网球系列，以易上手的操作、真实球星与多人双打为特色。",
  },
  {
    slug: "darkwatch",
    name: "暗夜守望",
    description: "西部哥特风的射击系列，以吸血鬼能力、双持武器与善恶抉择为核心。",
  },
  {
    slug: "turok",
    name: "恐龙猎人",
    description: "以恐龙与科幻武器混搭的射击系列，涵盖丛林狩猎、时间旅行与多人对战。",
  },
  {
    slug: "motorstorm",
    name: "机车风暴",
    description: "索尼的越野竞速系列，以多车辆混战、泥地物理与极限赛道为特色。",
  },
  {
    slug: "psi-ops",
    name: "超能力战警",
    description: "以念力、精神控制与场景互动为核心的科幻动作系列。",
  },
  {
    slug: "batman",
    name: "蝙蝠侠",
    description: "改编自 DC 漫画的动作冒险系列，以潜行、格斗与哥谭市的故事为特色。",
  },
  {
    slug: "naruto",
    name: "火影忍者",
    description: "改编自岸本齐史漫画的对战与冒险系列，以忍术、结印与角色羁绊为核心。",
  },
  {
    slug: "dark-cloud",
    name: "暗云",
    description: "Level-5 的地牢探索 RPG 系列，以随机迷宫、武器养成与村庄重建为特色。",
  },
  {
    slug: "fallout",
    name: "辐射",
    description: "以核战废土为舞台的角色扮演系列，涵盖回合制、实时射击与主机动作外传。",
  },
  {
    slug: "battletanx",
    name: "战斗坦克",
    description: "N64 时代的末日坦克动作系列，以城市废墟中的车辆混战与多人模式为特色。",
  },
  {
    slug: "mario-tennis",
    name: "马力欧网球",
    description: "马力欧世界观下的网球系列，以蓄力击球、角色属性与多样化场地为特色。",
  },
  {
    slug: "super-monkey-ball",
    name: "超级猴子球",
    description: "世嘉的滚球动作系列，通过倾斜赛道让猴子球抵达终点，兼具派对小游戏。",
  },
  {
    slug: "g-police",
    name: "G-Police",
    description: "以未来殖民地都市为舞台的飞行射击系列，围绕武装悬浮艇与警察行动展开。",
  },
  {
    slug: "mechassault",
    name: "机甲先锋",
    description: "Xbox 时代的机甲动作系列，以夺取机甲、载具支援与多人对战为特色。",
  },
  {
    slug: "max-payne",
    name: "马克思佩恩",
    description: "以子弹时间与黑色电影叙事闻名的第三人称射击系列。",
  },
  {
    slug: "sunset-riders",
    name: "落日骑士",
    description: "科乐美的西部跑射系列，以赏金猎人、多人合作与夸张演出为特色。",
  },
  {
    slug: "nightmare-creatures",
    name: "噩梦鬼魅",
    description: "维多利亚哥特风的动作恐怖系列，以连招战斗与变异怪物为特色。",
  },
  {
    slug: "vampire-night",
    name: "吸血鬼之夜",
    description: "世嘉与南梦宫合作的光枪射击系列，以哥特场景与吸血鬼狩猎为核心。",
  },
  {
    slug: "buffy",
    name: "吸血鬼猎人巴菲",
    description: "改编自同名剧集的动作系列，围绕桑尼代尔的吸血鬼与恶魔狩猎展开。",
  },
  {
    slug: "gradius",
    name: "宇宙巡航机",
    description: "科乐美的经典横版射击系列，以能量胶囊升级与多路线关卡为核心。",
  },
  {
    slug: "world-driver-championship",
    name: "世界车手锦标赛",
    description: "N64 时代的写实竞速作品，以高细节赛道与拟真驾驶手感为特色。",
  },
  {
    slug: "dragon-valor",
    name: "龙之勇者",
    description: "南梦宫的动作 RPG 系列，以龙骑士家族与多结局叙事为特色。",
  },
  {
    slug: "shinobido",
    name: "忍道",
    description: "Acquire 的忍者潜行动作系列，以高自由度任务与三方势力委托为核心。",
  },
  {
    slug: "inazuma-eleven",
    name: "闪电十一人",
    description: "Level-5 的足球收集养成 RPG 系列，以超必杀技与队伍养成为特色。",
  },
  {
    slug: "tiger-woods",
    name: "泰格伍兹",
    description: "EA 的高尔夫模拟系列，以职业球手、真实球场与生涯模式为核心。",
  },
  {
    slug: "destroy-all-humans",
    name: "毁灭全人类",
    description: "以 1950 年代外星人入侵为背景的动作系列，强调念力、飞碟与黑色幽默。",
  },
  {
    slug: "hogs-of-war",
    name: "猪战",
    description: "以一战为背景的回合制战术系列，用猪猡小队与搞笑武器展开战场对决。",
  },
  {
    slug: "muppet",
    name: "布偶",
    description: "以布偶家族为角色的游戏系列，涵盖竞速与派对玩法。",
  },
  {
    slug: "viewtiful-joe",
    name: "红侠乔伊",
    description: "四叶草工作室打造的风格化横版动作系列，以电影感的 VFX 技能著称。",
  },
  {
    slug: "illbleed",
    name: "Illbleed",
    description: "恐怖电影主题的生存冒险系列，以惊悚氛围和电影导演对抗为核心玩法。",
  },
  {
    slug: "metropolis-street-racer",
    name: "Metropolis Street Racer",
    description: "Dreamcast 平台的都市街机赛车系列，以三大真实都市为赛道。",
  },
  {
    slug: "project-diva",
    name: "初音未来 Project DIVA",
    description: "SEGA 发行的初音未来节奏游戏系列，以 Vocaloid 乐曲和可爱演出为特色。",
  },
  {
    slug: "ea-sports-fifa",
    name: "EA Sports FIFA",
    description: "EA Sports 发行的 FIFA 足球系列，涵盖主线作品、街头版本与各种衍生。",
  },
  {
    slug: "draconus",
    name: "Draconus",
    description: "以龙族传说和凯尔特神话为背景的奇幻动作冒险系列。",
  },
  {
    slug: "toy-commander",
    name: "Toy Commander",
    description: "No Cliché 打造的 Dreamcast 玩具兵团动作系列。",
  },
  {
    slug: "ecco",
    name: "Ecco",
    description: "Appaloosa Interactive 开发的海豚冒险系列，跨越多代主机。",
  },
  {
    slug: "hedgehog-sonic",
    name: "刺猬索尼克",
    description: "SEGA 标志性的蓝色刺猬索尼克系列，涵盖横版、竞速、派对等多种玩法。",
  },
  {
    slug: "despiria",
    name: "deSPIRIA",
    description: "Atlus Dreamcast 平台发行的暗黑幻想 RPG，以灵魂与身体分离为核心。",
  },
  {
    slug: "army-men",
    name: "玩具兵大战",
    description: "3DO 发行的玩具兵人系列，玩家在真人世界中指挥塑料士兵作战。",
  },
  {
    slug: "dc-comics",
    name: "DC Comics",
    description: "华纳旗下 DC 漫画改编的动作系列，以超级英雄与正义联盟为核心。",
  },
  {
    slug: "loco-roco",
    name: "LocoRoco",
    description: "Sony 创造的软萌平台系列，玩家通过倾斜场景引导 LocoRoco 球体穿越奇幻世界。",
  },
  {
    slug: "anarchy-reigns",
    name: "狂乱国度",
    description: "Platinum Games 打造的多人竞技场动作系列，Mad World 的精神续作，快节奏对战与独特视觉风格。",
  },
  {
    slug: "steambot",
    name: "蒸汽机器人",
    description: "Irem 蒸汽朋克机甲冒险系列。",
  },
  {
    slug: "the-warriors",
    name: "战士",
    description: "Rockstar 电影改编街头帮派动作系列。",
  },
  {
    slug: "riddick",
    name: "超世纪战警",
    description: "《星际传奇》电影改编的动作游戏系列。",
  },
  {
    slug: "maximo",
    name: "马克西莫",
    description: "卡普空《魔界村》衍生的 3D 动作系列。",
  },
  {
    slug: "gunvalkyrie",
    name: "枪之女武神",
    description: "世嘉 Smilebit 在 Xbox 上的科幻动作射击。",
  },
  {
    slug: "nba",
    name: "NBA",
    description: "Midway 街机篮球与后续授权 NBA 游戏系列。",
  },
  {
    slug: "time-crisis",
    name: "时间危机",
    description: "Namco 街机光枪系列，掩体射击与踏板换弹是招牌机制。",
  },
  {
    slug: "the-bigs",
    name: "The Bigs",
    description: "2K Sports 的街机风格棒球系列，强调夸张特技与快节奏。",
  },
  {
    slug: "ghosts-n-goblins",
    name: "魔界村",
    description: "Capcom 街机硬核平台动作系列，以亚瑟与极高难度闻名。",
  },
  {
    slug: "fighting-vipers",
    name: "格斗之蛇",
    description: "世嘉 AM2 的装甲格斗系列，护甲破坏是核心机制。",
  },
  {
    slug: "prince-of-persia",
    name: "波斯王子",
    description: "育碧的跑酷动作系列，时之沙三部曲以时间倒流机制著称。",
  },
  {
    slug: "skylanders",
    name: "小龙斯派罗",
    description: "动视的玩具互动系列，手办放到能量门上即可生成角色。",
  },
  {
    slug: "uno",
    name: "UNO",
    description: "经典纸牌游戏 UNO 的电子化版本。",
  },
  {
    slug: "blue-dragon",
    name: "蓝龙",
    description: "坂口博信与鸟山明合作的 Xbox 360 独占 RPG 系列。",
  },
  {
    slug: "elder-scrolls",
    name: "上古卷轴",
    description: "Bethesda 的开放世界 RPG 系列，以自由度与模组生态著称。",
  },
  {
    slug: "mario-rpg",
    name: "马力欧RPG",
    description: "马力欧与史克威尔艾尼克斯合作的回合制 RPG 分支。",
  },
  {
    slug: "duke-nukem",
    name: "毁灭公爵",
    description: "3D Realms 的动作射击系列，以硬汉台词与重火力闻名。",
  },
  {
    slug: "mushihimesama",
    name: "虫姬",
    description: "Cave 的弹幕射击系列，以虫与少女的世界观与高难度著称。",
  },
  {
    slug: "condemned",
    name: "死刑犯",
    description: "世嘉的惊悚动作系列，以近战格斗与犯罪现场取证为核心。",
  },
  {
    slug: "billy-hatcher",
    name: "比利哈彻",
    description: "Sonic Team 的滚蛋平台动作系列。",
  },
  {
    slug: "ghoulies",
    name: "抓鬼",
    description: "Rare 的卡通恐怖动作系列。",
  },
  {
    slug: "rhythm-heaven",
    name: "节奏天国",
    description: "任天堂的节奏游戏系列，以荒诞演出与极简操作著称。",
  },
  {
    slug: "punch-out",
    name: "拳无虚发",
    description: "任天堂的拳击游戏系列，读招与时机判定是核心。",
  },
  {
    slug: "earthworm-jim",
    name: "蚯蚓吉姆",
    description: "Shiny 的荒诞平台动作系列，以夸张演出与怪诞关卡著称。",
  },
  {
    slug: "einhander",
    name: "独臂战机",
    description: "Square 的横版射击系列，机械臂抓取武器是核心机制。",
  },
  {
    slug: "tmnt",
    name: "忍者神龟",
    description: "忍者神龟改编的清版动作系列，四人合作是招牌。",
  },
  {
    slug: "geometry-wars",
    name: "几何战争",
    description: "Bizarre Creations 的双摇杆射击系列，霓虹粒子与高分挑战。",
  },
  {
    slug: "quest-64",
    name: "魔法骑士",
    description: "Hiro 的 N64 魔法 RPG。",
  },
  {
    slug: "viva-pinata",
    name: "宝贝万岁",
    description: "Rare 的花园模拟系列。",
  },
  {
    slug: "command-and-conquer",
    name: "命令与征服",
    description: "Westwood 的即时战略系列。",
  },
  {
    slug: "asuras-wrath",
    name: "阿修罗之怒",
    description: "以演出为核心的 QTE 动作游戏。",
  },
  {
    slug: "initial-d",
    name: "头文字D",
    description: "街机赛车系列，山路漂移是核心。",
  },
  {
    slug: "half-life",
    name: "半条命",
    description: "Valve 的科幻射击系列。",
  },
  {
    slug: "pro-evolution-soccer",
    name: "实况足球",
    description: "科乐美的足球系列。",
  },
  {
    slug: "mario-and-luigi",
    name: "马力欧与路易吉",
    description: "马力欧的回合制 RPG 分支。",
  },
  {
    slug: "space-station-silicon-valley",
    name: "太空站硅谷",
    description: "DMA Design 的奇想平台动作。",
  },
  {
    slug: "fifa",
    name: "FIFA",
    description: "EA 的足球年货系列，覆盖各世代主机。",
  },
  {
    slug: "xeno",
    name: "异度",
    description: "Square 的科幻 RPG。",
  },
  {
    slug: "house-of-the-dead",
    name: "死亡之屋",
    description: "世嘉的光枪射击系列，街机时代的代表作。",
  },
  {
    slug: "x-men",
    name: "X 战警",
    description: "漫威变种人改编的动作游戏系列。",
  },
  {
    slug: "futurama",
    name: "飞出个未来",
    description: "动画改编的动作冒险。",
  },
  {
    slug: "virtua-cop",
    name: "VR 战警",
    description: "世嘉的光枪射击系列。",
  },
  {
    slug: "outrun",
    name: "OutRun",
    description: "世嘉的街机竞速系列。",
  },
  {
    slug: "resogun",
    name: "光电战机",
    description: "Housemarque 的射击系列。",
  },
  {
    slug: "infinite-undiscovery",
    name: "无尽未知",
    description: "tri-Ace 的 Xbox 360 RPG。",
  },
  {
    slug: "bourne",
    name: "谍影重重",
    description: "电影改编的动作系列。",
  },
  {
    slug: "dead-nation",
    name: "死亡国度",
    description: "Housemarque 的丧尸射击。",
  },
  {
    slug: "hot-shots",
    name: "大众网球",
    description: "索尼推出的休闲网球体育系列，涵盖大众网球与 Everybody's Tennis 等作品的移植项目。",
  },
  {
    slug: "chaves",
    name: "八号频道",
    description: "墨西哥动画改编的卡丁车游戏。",
  },
  {
    slug: "ecstatica",
    name: "魔幻狂想曲",
    description: "90 年代的怪诞生存冒险。",
  },
  {
    slug: "strider",
    name: "出击飞龙",
    description: "Capcom 的忍者动作系列。",
  },
  {
    slug: "gundam",
    name: "高达无双",
    description: "高达与无双的联动系列。",
  },
  {
    slug: "cave-shooter",
    name: "首领蜂",
    description: "Cave 的弹幕射击前身。",
  },
  {
    slug: "screamer",
    name: "尖叫拉力",
    description: "90 年代的拉力竞速。",
  },
  {
    slug: "pirates",
    name: "加勒比海盗",
    description: "电影改编的动作冒险。",
  },
  {
    slug: "ninja-blade",
    name: "忍者之刃",
    description: "FromSoftware 的忍者动作游戏。",
  },
  {
    slug: "bleach",
    name: "死神",
    description: "改编自漫画的动作游戏。",
  },
  {
    slug: "rumble-roses",
    name: "摔角玫瑰",
    description: "科乐美的女子摔角系列。",
  },
  {
    slug: "real-steel",
    name: "铁甲钢拳",
    description: "电影改编的机器人拳击。",
  },
  {
    slug: "enchanted-arms",
    name: "赋法战争",
    description: "FromSoftware 的 RPG。",
  },
  {
    slug: "white-knight-chronicles",
    name: "白骑士物语",
    description: "Level-5 的 PS3 RPG 系列。",
  },
  {
    slug: "superman",
    name: "超人",
    description: "电影改编的飞行动作。",
  },
  {
    slug: "streets-of-rage",
    name: "怒之铁拳",
    description: "世嘉的清版动作系列。",
  },
  {
    slug: "imsa-racing",
    name: "世界冠军赛车",
    description: "90 年代的拟真竞速。",
  },
  {
    slug: "theme-park",
    name: "主题公园",
    description: "Bullfrog 的经营模拟。",
  },
  {
    slug: "actraiser",
    name: "创世封魔录",
    description: "Quintet 的模拟 + 动作混合。",
  },
  {
    slug: "nhl",
    name: "NHL",
    description: "EA 的冰球年货系列。",
  },
  {
    slug: "spikeout",
    name: "街头格斗",
    description: "世嘉的街机 3D 清版动作。",
  },
  {
    slug: "izuna",
    name: "伊祖纳",
    description: "NDS 上的迷宫 RPG 系列。",
  },
  {
    slug: "hulk",
    name: "绿巨人",
    description: "漫威改编的开放都市动作。",
  },
  {
    slug: ".hack",
    name: "‥hack",
    description: "以网络世界为舞台的 RPG 系列。",
  },
  {
    slug: "chameleon-twist",
    name: "变色龙小子",
    description: "N64 上的舌头抓取平台动作。",
  },
  {
    slug: "jurassic-park",
    name: "侏罗纪公园",
    description: "电影改编的生存冒险。",
  },
  {
    slug: "haze",
    name: "战火防线",
    description: "PS3 独占的科幻射击。",
  },
  {
    slug: "illusion-of-gaia",
    name: "盖亚幻想纪",
    description: "Quintet 的 SNES 动作 RPG。",
  },
  {
    slug: "darkstalkers",
    name: "恶魔战士",
    description: "Capcom 的怪物格斗系列。",
  },
  {
    slug: "warioware",
    name: "瓦力欧制造",
    description: "五秒小游戏合集系列。",
  },
  {
    slug: "deception",
    name: "影牢",
    description: "以陷阱虐杀为核心的动作策略。",
  },
  {
    slug: "james-pond",
    name: "詹姆斯庞德",
    description: "90 年代的海洋特工平台动作。",
  },
  {
    slug: "juiced",
    name: "街头狂飙",
    description: "街头改装竞速。",
  },
  {
    slug: "god-eater",
    name: "噬神者",
    description: "万代的狩猎动作系列。",
  },
  {
    slug: "bioshock",
    name: "生化奇兵",
    description: "浮空城市中的第一人称叙事射击。",
  },
  {
    slug: "ben-10",
    name: "少年骇客",
    description: "改编自动画的变身动作。",
  },
  {
    slug: "trials",
    name: "特技摩托",
    description: "物理摩托特技系列。",
  },
  {
    slug: "dirt",
    name: "尘埃",
    description: "Codemasters 的拉力系列。",
  },
  {
    slug: "die-hard",
    name: "虎胆龙威",
    description: "电影改编的三合一动作合集。",
  },
  {
    slug: "wolfenstein",
    name: "德军总部",
    description: "MachineGames 的架空历史射击。",
  },
  {
    slug: "legend-of-legaia",
    name: "雷盖亚传说",
    description: "PS1 的武术指令 RPG。",
  },
  {
    slug: "quarantine",
    name: "隔离区",
    description: "90 年代的赛博出租车动作。",
  },
  {
    slug: "paper-mario",
    name: "纸片马力欧",
    description: "纸片风格的马力欧 RPG。",
  },
  {
    slug: "vocaloid",
    name: "初音未来",
    description: "以初音为题材的音乐节奏。",
  },
  {
    slug: "fuse",
    name: "Fuse",
    description: "四人合作的科幻射击。",
  },
  {
    slug: "iron-man",
    name: "钢铁侠",
    description: "电影改编的飞行格斗。",
  },
  {
    slug: "nfl",
    name: "NFL",
    description: "EA 的美式足球教练模拟。",
  },
  {
    slug: "mvp-baseball",
    name: "MVP 棒球",
    description: "EA 的棒球模拟系列。",
  },
  {
    slug: "kof",
    name: "拳皇",
    description: "SNK 的组队格斗系列。",
  },
  {
    slug: "top-gear",
    name: "Top Gear",
    description: "SNES 上的经典赛车。",
  },
  {
    slug: "toshinden",
    name: "斗神传",
    description: "PS1 首发 3D 格斗。",
  },
  {
    slug: "cartoon-network-racing",
    name: "卡通频道赛车",
    description: "动画角色卡丁车竞速。",
  },
  {
    slug: "metal-gear",
    name: "合金装备",
    description: "PSP 上的卡牌潜入。",
  },
  {
    slug: "pac-man",
    name: "吃豆人",
    description: "Namco 的经典重制。",
  },
  {
    slug: "saw",
    name: "电锯惊魂",
    description: "电影改编的恐怖解谜。",
  },
  {
    slug: "the-witcher",
    name: "巫师",
    description: "CDPR 的成人向奇幻 RPG。",
  },
  {
    slug: "1nsane",
    name: "1NSANE",
    description: "Codemasters 的越野竞速。",
  },
  {
    slug: "ddr",
    name: "热舞革命",
    description: "Bemani 的跳舞机系列。",
  },
  {
    slug: "stonekeep",
    name: "石堡",
    description: "90 年代的第一人称地牢 RPG。",
  },
  {
    slug: "muscle-march",
    name: "肌肉进行曲",
    description: "WiiWare 的搞怪节奏游戏。",
  },
  {
    slug: "splosion-man",
    name: "爆破人",
    description: "Twisted Pixel 的平台动作。",
  },
  {
    slug: "sega-rally",
    name: "世嘉拉力",
    description: "Model 2 街机拉力名作。",
  },
  {
    slug: "emergency-call-ambulance",
    name: "紧急救护车",
    description: "世嘉 Model 3 街机驾驶。",
  },
  {
    slug: "roll-away",
    name: "滚球大冒险",
    description: "PS1 的滚球解谜平台。",
  },
  {
    slug: "kojima",
    name: "小岛秀夫",
    description: "小岛的赛博朋克文字冒险。",
  },
  {
    slug: "marvel-vs-capcom",
    name: "漫威对卡普空",
    description: "Capcom 的跨界组队格斗。",
  },
  {
    slug: "guardians-of-heroes",
    name: "守护者英雄",
    description: "XBLA 的塔防动作。",
  },
  {
    slug: "alundra",
    name: "亚兰多拉",
    description: "Matrix 的 PS1 动作 RPG。",
  },
  {
    slug: "snoopy",
    name: "史努比",
    description: "XBLA 的空战射击。",
  },
  {
    slug: "mashed",
    name: "Mashed",
    description: "俯视角车辆格斗竞速。",
  },
  {
    slug: "south-park",
    name: "南方公园",
    description: "动画改编的 XBLA 平台动作。",
  },
  {
    slug: "marvel-ultimate-alliance",
    name: "漫威终极联盟",
    description: "漫威群像动作 RPG。",
  },
  {
    slug: "alone-in-the-dark",
    name: "鬼屋魔影",
    description: "生存恐怖系列。",
  },
  {
    slug: "monopoly",
    name: "大富翁",
    description: "经典桌游改编。",
  },
  {
    slug: "rock-band",
    name: "摇滚乐队",
    description: "Harmonix 的乐队节奏系列。",
  },
  {
    slug: "sega-gt",
    name: "世嘉 GT",
    description: "Xbox 的拟真竞速。",
  },
  {
    slug: "nba-jam",
    name: "NBA Jam",
    description: "街机篮球经典。",
  },
  {
    slug: "ys",
    name: "伊苏",
    description: "Falcom 的动作 RPG 系列。",
  },
  {
    slug: "fatal-frame",
    name: "零",
    description: "日式恐怖摄影系列。",
  },
  {
    slug: "mirrors-edge",
    name: "镜之边缘",
    description: "第一人称跑酷。",
  },
  {
    slug: "elden-ring",
    name: "艾尔登法环",
    description: "FromSoftware 的开放世界魂系。",
  },
  {
    slug: "sengoku-basara",
    name: "战国BASARA",
    description: "卡普空的无双式动作系列。",
  },
  {
    slug: "heroes-of-might-and-magic",
    name: "英雄无敌",
    description: "回合制奇幻策略系列。",
  },
  {
    slug: "scooby-doo",
    name: "史酷比",
    description: "动画改编的平台冒险。",
  },
  {
    slug: "deadpool",
    name: "死侍",
    description: "漫威反英雄改编的动作游戏。",
  },
  {
    slug: "mass-effect",
    name: "质量效应",
    description: "Bioware 的太空歌剧 RPG。",
  },
  {
    slug: "sleeping-dogs",
    name: "热血无赖",
    description: "香港背景的开放世界动作。",
  },
  {
    slug: "road-trip",
    name: "公路冒险",
    description: "Choro Q 风格的车辆冒险。",
  },
  {
    slug: "alice",
    name: "爱丽丝",
    description: "暗黑童话风格的动作冒险。",
  },
  {
    slug: "the-last-story",
    name: "最后的故事",
    description: "坂口博信的 Wii RPG。",
  },
  {
    slug: "dragons-crown",
    name: "龙之王冠",
    description: "香草社的横版动作 RPG。",
  },
  {
    slug: "the-last-guardian",
    name: "最后的守护者",
    description: "上田文人的巨鹰冒险。",
  },
  {
    slug: "downhill-domination",
    name: "极限山地速降",
    description: "PS2 的山地自行车竞速。",
  },
  {
    slug: "odin-sphere",
    name: "奥丁领域",
    description: "香草社的横版动作 RPG。",
  },
  {
    slug: "red-dead",
    name: "荒野大镖客",
    description: "Rockstar 的西部开放世界。",
  },
  {
    slug: "deadly-premonition",
    name: "致命预感",
    description: "末弘秀孝的怪异开放世界。",
  },
  {
    slug: "gravity-rush",
    name: "重力异想世界",
    description: "操控重力的都市冒险。",
  },
  {
    slug: "virtua-racing",
    name: "VR 赛车",
    description: "世嘉的 3D 竞速开山作。",
  },
  {
    slug: "saints-row",
    name: "黑道圣徒",
    description: "开放都市犯罪动作。",
  },
  {
    slug: "mdk",
    name: "MDK",
    description: "Shiny 的第三人称射击。",
  },
  {
    slug: "master-of-magic",
    name: "魔法门之主",
    description: "90 年代的奇幻 4X。",
  },
  {
    slug: "plants-vs-zombies",
    name: "植物大战僵尸",
    description: "塔防系列。",
  },
  {
    slug: "alienation",
    name: "异化国度",
    description: "Housemarque 的俯视角射击。",
  },
  {
    slug: "jak-and-daxter",
    name: "杰克与达斯特",
    description: "顽皮狗的 3D 平台系列。",
  },
  {
    slug: "catherine",
    name: "凯瑟琳",
    description: "Atlus 的成人向解谜冒险。",
  },
  {
    slug: "rocksmith",
    name: "摇滚史密斯",
    description: "吉他教学节奏游戏。",
  },
  {
    slug: "uncharted",
    name: "神秘海域",
    description: "顽皮狗系列的前传。",
  },
  {
    slug: "prototype",
    name: "虐杀原形",
    description: "开放都市变异动作。",
  },
  {
    slug: "shadow-of-the-colossus",
    name: "旺达与巨像",
    description: "上田文人的巨像挑战。",
  },
  {
    slug: "fist-of-the-north-star",
    name: "北斗神拳",
    description: "如龙引擎改编的北斗动作。",
  },
  {
    slug: "deltarune",
    name: "三角符文",
    description: "Toby Fox 的 RPG 续作。",
  },
  {
    slug: "ufc",
    name: "UFC",
    description: "THQ 的综合格斗。",
  },
  {
    slug: "asphalt",
    name: "狂野飙车",
    description: "Gameloft 的移动竞速。",
  },
  {
    slug: "civilization",
    name: "文明",
    description: "回合制策略的简化主机版。",
  },
  {
    slug: "socom",
    name: "SOCOM",
    description: "PS2 的战术射击。",
  },
  {
    slug: "xenosaga",
    name: "异度传说",
    description: "Monolith 的科幻 RPG 三部曲。",
  },
  {
    slug: "dead-space",
    name: "死亡空间",
    description: "EA 的太空恐怖射击。",
  },
  {
    slug: "quake",
    name: "雷神之锤",
    description: "id Tech 4 的科幻射击。",
  },
  {
    slug: "samurai-shodown",
    name: "侍魂",
    description: "SNK 的刀剑格斗系列。",
  },
  {
    slug: "left-4-dead",
    name: "求生之路",
    description: "Valve 的四人合作丧尸射击。",
  },
  {
    slug: "portal",
    name: "传送门",
    description: "Valve 的解谜名作。",
  },
  {
    slug: "dishonored",
    name: "羞辱",
    description: "Arkane 的潜入刺杀。",
  },
  {
    slug: "kameo",
    name: "卡美奥",
    description: "Rare 的变身动作冒险。",
  },
  {
    slug: "guilty-gear",
    name: "罪恶装备",
    description: "Arc 的摇滚格斗开山作。",
  },
  {
    slug: "second-sight",
    name: "超能力特工",
    description: "Free Radical 的超能力潜入。",
  },
  {
    slug: "crazy-taxi",
    name: "疯狂出租车",
    description: "世嘉的街机出租车竞速。",
  },
  {
    slug: "nba-street",
    name: "NBA 街头",
    description: "EA 的街头篮球。",
  },
  {
    slug: "lost-planet",
    name: "失落的星球",
    description: "卡普空的科幻射击。",
  },
  {
    slug: "nier",
    name: "尼尔",
    description: "横尾太郎主理的末世剧情系列。",
  },
  {
    slug: "the-last-of-us",
    name: "最后生还者",
    description: "顽皮狗的末世生存叙事系列。",
  },
  {
    slug: "the-order",
    name: "教团",
    description: "维多利亚时代的蒸汽朋克射击。",
  },
  {
    slug: "unicorn-overlord",
    name: "圣兽之王",
    description: "香草社的编队战术 RPG。",
  },
  {
    slug: "chrono",
    name: "时空之轮",
    description: "穿越时空的日式 RPG 经典。",
  },
  {
    slug: "wangan-midnight",
    name: "湾岸午夜",
    description: "首都高夜战的街机竞速系列。",
  },
  {
    slug: "pinball",
    name: "弹球",
    description: "桌面弹球与弹珠台玩法游戏的移植与重编译项目合集。",
  },
  {
    slug: "suikoden",
    name: "幻想水浒传",
    description: "以 108 星宿为核心的日式 RPG 系列。",
  },
  {
    slug: "assassins-creed",
    name: "刺客信条",
    description: "跨越历史城市的开放世界潜行系列。",
  },
  {
    slug: "sly-cooper",
    name: "狡狐大冒险",
    description: "卡通风格的潜行盗窃平台系列。",
  },
  {
    slug: "heart-of-darkness",
    name: "黑暗之心",
    description: "电影化叙事的平台冒险。",
  },
  {
    slug: "kingdom",
    name: "王国",
    description: "横版王国经营与防守系列。",
  },
  {
    slug: "stunts",
    name: "特技车手",
    description: "1990 年代的驾驶模拟经典。",
  },
  {
    slug: "pikmin",
    name: "皮克敏",
    description: "宫本茂打造的微观生态策略系列。",
  },
  {
    slug: "kingdom-hearts",
    name: "王国之心",
    description: "迪士尼与最终幻想联动的动作 RPG 系列。",
  },
  {
    slug: "men-in-black",
    name: "黑衣人",
    description: "改编自科幻喜剧电影的动作系列。",
  },
  {
    slug: "tsukihime",
    name: "月姬",
    description: "Type-Moon 的吸血鬼题材视觉小说。",
  },
  {
    slug: "oneshot",
    name: "Oneshot",
    description: "打破第四面墙的解谜叙事游戏。",
  },
  {
    slug: "geometry-dash",
    name: "几何冲刺",
    description: "跟着节奏跳跃的硬核平台游戏。",
  },
  {
    slug: "counter-strike",
    name: "反恐精英",
    description: "团队战术射击的经典分支。",
  },
  {
    slug: "way-of-the-samurai",
    name: "侍道",
    description: "幕末题材的多分支动作冒险系列。",
  },
  {
    slug: "megami-tensei",
    name: "女神转生",
    description: "恶魔交涉与末世设定的 RPG 系列。",
  },
  {
    slug: "alien-vs-predator",
    name: "异形大战铁血战士",
    description: "异形与铁血战士对战的跨界系列。",
  },
  {
    slug: "minecraft",
    name: "我的世界",
    description: "方块沙盒建造与生存的开放世界。",
  },
  {
    slug: "metal-slug",
    name: "合金弹头",
    description: "Nazca 打造的横版射击系列。",
  },
  {
    slug: "test-drive",
    name: "无限试驾",
    description: "以开放世界驾驶与车辆收集为核心的竞速系列。",
  },
  {
    slug: "serial-experiments-lain",
    name: "玲音",
    description: "改编自同名动画的心理恐怖冒险。",
  },
  {
    slug: "grandia",
    name: "格兰蒂亚",
    description: "以成长与冒险为主题的日式 RPG 系列。",
  },
  {
    slug: "stuntman",
    name: "特技人",
    description: "以电影特技拍摄为核心的驾驶系列。",
  },
  {
    slug: "madden-nfl",
    name: "麦登橄榄球",
    description: "长期连载的美式橄榄球模拟系列。",
  },
  {
    slug: "tetris",
    name: "俄罗斯方块",
    description: "方块下落解谜的开山系列。",
  },
  {
    slug: "gauntlet",
    name: "圣铠传说",
    description: "四人合作的奇幻地牢动作系列。",
  },
  {
    slug: "splashdown",
    name: "激流",
    description: "水上摩托竞速系列。",
  },
  {
    slug: "cars",
    name: "汽车总动员",
    description: "迪士尼皮克斯动画改编的赛车系列。",
  },
  {
    slug: "majin",
    name: "魔神王国",
    description: "以双人解谜为核心的奇幻动作游戏。",
  },
  {
    slug: "excitebike",
    name: "越野摩托",
    description: "任天堂的越野摩托竞速系列。",
  },
  {
    slug: "virtual-pro-wrestling",
    name: "虚拟职业摔角",
    description: "全日本职业摔角授权的 N64 摔角系列。",
  },
  {
    slug: "mario-golf",
    name: "马力欧高尔夫",
    description: "马力欧角色登场的高尔夫运动系列。",
  },
  {
    slug: "aegis-wing",
    name: "神盾之翼",
    description: "四人合作的横版射击游戏。",
  },
  {
    slug: "metropolismania",
    name: "我的城市",
    description: "以城市规划与居民交流为核心的模拟系列。",
  },
  {
    slug: "lollipop-chainsaw",
    name: "电锯甜心",
    description: "僵尸题材的动作砍杀游戏。",
  },
  {
    slug: "worms",
    name: "百战天虫",
    description: "回合制炮击战术系列。",
  },
  {
    slug: "donald-duck",
    name: "唐老鸭",
    description: "迪士尼角色改编的平台动作系列。",
  },
  {
    slug: "wayne-gretzky",
    name: "格雷茨基冰球",
    description: "以冰球名宿冠名的街机冰球系列。",
  },
  {
    slug: "espgaluda",
    name: "圣战之翼",
    description: "Cave 出品的弹幕射击系列。",
  },
  {
    slug: "freekstyle",
    name: "自由式越野",
    description: "极限越野摩托竞速游戏。",
  },
  {
    slug: "college-hoops",
    name: "大学篮球",
    description: "2K 出品的大学篮球模拟系列。",
  },
  {
    slug: "battlezone",
    name: "战争地带",
    description: "坦克对战与战略指挥结合的动作系列。",
  },
  {
    slug: "robotron",
    name: "机械暴动",
    description: "双摇杆射击的现代演绎。",
  },
  {
    slug: "sakura-wars",
    name: "樱花大战",
    description: "融合恋爱养成与战术战斗的系列。",
  },
  {
    slug: "naughty-bear",
    name: "顽皮熊",
    description: "以恶作剧屠杀为主题的黑色幽默动作游戏。",
  },
  {
    slug: "mma",
    name: "综合格斗",
    description: "EA 出品的综合格斗模拟系列。",
  },
  {
    slug: "captain-america",
    name: "美国队长",
    description: "改编自漫威电影的动作系列。",
  },
  {
    slug: "kingdom-under-fire",
    name: "炽焰帝国",
    description: "融合动作与战略的韩式奇幻系列。",
  },
  {
    slug: "rc-revenge",
    name: "遥控赛车",
    description: "遥控车竞速系列。",
  },
  {
    slug: "ratatouille",
    name: "料理鼠王",
    description: "迪士尼皮克斯电影改编的平台动作游戏。",
  },
  {
    slug: "shrek",
    name: "怪物史莱克",
    description: "梦工厂动画改编的卡丁车竞速系列。",
  },
  {
    slug: "samurai-warriors",
    name: "战国无双",
    description: "光荣的无双割草动作系列。",
  },
  {
    slug: "fatal-fury",
    name: "饿狼传说",
    description: "SNK 的格斗系列。",
  },
  {
    slug: "evergrace",
    name: "永恒恩典",
    description: "FromSoftware 早期的动作 RPG。",
  },
  {
    slug: "galaxy-angel",
    name: "银河天使",
    description: "融合恋爱养成与太空战斗的系列。",
  },
  {
    slug: "formula-one",
    name: "一级方程式",
    description: "官方 F1 授权的竞速系列。",
  },
  {
    slug: "kamaitachi-no-yoru",
    name: "镰鼬之夜",
    description: "以分支叙事闻名的日式音响小说系列。",
  },
  {
    slug: "scars",
    name: "S.C.A.R.S.",
    description: "未来风格车辆战斗竞速。",
  },
  {
    slug: "ghost-rider",
    name: "幽灵骑士",
    description: "改编自漫威漫画的动作游戏。",
  },
  {
    slug: "lifeline",
    name: "生命线",
    description: "语音指令操作的科幻冒险游戏。",
  },
  {
    slug: "xena",
    name: "女战士",
    description: "改编自同名奇幻剧集的动作游戏。",
  },
  {
    slug: "wonder-project-j",
    name: "奇迹计划 J",
    description: "Enix 的养成冒险系列。",
  },
  {
    slug: "motogp",
    name: "摩托 GP",
    description: "官方摩托赛事授权的竞速系列。",
  },
  {
    slug: "fight-night",
    name: "Fight Night",
    description: "EA 的拳击模拟系列。",
  },
  {
    slug: "sky-odyssey",
    name: "天空冒险",
    description: "以飞行冒险为主题的模拟游戏。",
  },
  {
    slug: "gex",
    name: "Gex",
    description: "以壁虎为主角的平台动作系列。",
  },
  {
    slug: "dr-mario",
    name: "马力欧医生",
    description: "马力欧角色登场的方块解谜系列。",
  },
  {
    slug: "bloodborne",
    name: "血源诅咒",
    description: "FromSoftware 打造的哥特猎奇动作 RPG。",
  },
  {
    slug: "mafia",
    name: "黑手党",
    description: "以黑帮史诗叙事为核心的开放世界动作系列。",
  },
  {
    slug: "3d-dot-game-heroes",
    name: "3D 点阵英雄",
    description: "以像素方块美术致敬经典动作冒险的单作。",
  },
  {
    slug: "pandora-tower",
    name: "潘多拉之塔",
    description: "融合动作与恋爱养成的 Wii 末期作品。",
  },
  {
    slug: "predator",
    name: "铁血战士",
    description: "改编自电影系列的科幻狩猎动作游戏。",
  },
  {
    slug: "hang-on",
    name: "攀爬摩托",
    description: "世嘉街机摩托竞速的经典系列。",
  },
  {
    slug: "eternal-champions",
    name: "永恒斗士",
    description: "世嘉打造的 2D 格斗作品。",
  },
  {
    slug: "dungeons-and-dragons",
    name: "龙与地下城",
    description: "改编自桌面规则的街机动作系列。",
  },
  {
    slug: "flatout",
    name: "FlatOut",
    description: "以车辆碰撞损毁物理效果闻名的竞速系列（FlatOut），当前收录相关作品的移植项目。",
  },
  {
    slug: "3-on-3",
    name: "三对三",
    description: "以街头三对三为规则的街机篮球系列。",
  },
  {
    slug: "jade-empire",
    name: "翡翠帝国",
    description: "以东方武侠为背景的动作 RPG。",
  },
  {
    slug: "oddworld",
    name: "奇异世界",
    description: "以救助同伴为核心的解谜平台系列。",
  },
  {
    slug: "guardians",
    name: "守护者",
    description: "Seta 出品的科幻清版动作系列。",
  },
  {
    slug: "mario-sluggers",
    name: "马力欧棒球",
    description: "马力欧角色登场的棒球运动系列。",
  },
  {
    slug: "aleste",
    name: "阿莱斯特",
    description: "M2 打造的纵版弹幕射击系列。",
  },
  {
    slug: "littlebigplanet",
    name: "小小大星球",
    description: "以自制关卡为核心的创意平台系列。",
  },
  {
    slug: "virtual-on",
    name: "电脑战机",
    description: "世嘉出品的机甲对战格斗系列。",
  },
  {
    slug: "mlb-power-pros",
    name: "MLB 强力职业棒球",
    description: "以卡通风格呈现的棒球模拟系列。",
  },
  {
    slug: "hexic",
    name: "六边形方块",
    description: "以六边形拼块消除为核心的益智游戏。",
  },
  {
    slug: "f-117a",
    name: "夜鹰",
    description: "MicroProse 出品的经典飞行模拟系列。",
  },
  {
    slug: "outtrigger",
    name: "终极触发",
    description: "世嘉街机风格的光枪与对战射击。",
  },
  {
    slug: "monster-rancher",
    name: "怪兽农场",
    description: "以培育与对战怪兽为核心的养成系列。",
  },
  {
    slug: "nhl-hitz",
    name: "NHL 重击",
    description: "以夸张冲撞为特色的街机冰球系列。",
  },
  {
    slug: "buzz",
    name: "问答大挑战",
    description: "配合 buzzer 手柄的家庭问答游戏系列。",
  },
  {
    slug: "parodius",
    name: "疯狂大射击",
    description: "以恶搞与合作为特色的横版射击系列。",
  },
  {
    slug: "armored-warriors",
    name: "装甲战士",
    description: "Capcom 出品的机甲题材清版动作。",
  },
  {
    slug: "outpost-kaloki",
    name: "卡洛基前哨站",
    description: "以太空站经营为核心的管理模拟。",
  },
  {
    slug: "winning-eleven",
    name: "胜利十一人",
    description: "科乐美出品的足球模拟系列日版。",
  },
  {
    slug: "mechwarrior",
    name: "机甲战士",
    description: "以机甲改装与战术对抗为核心的模拟系列。",
  },
  {
    slug: "primal-rage",
    name: "原始狂怒",
    description: "以巨型怪兽对战为题材的格斗游戏。",
  },
  {
    slug: "brave-fencer-musashi",
    name: "武藏",
    description: "史克威尔出品的动作 RPG。",
  },
  {
    slug: "igi",
    name: "I.G.I.",
    description: "以潜行狙击为核心的战术射击系列。",
  },
  {
    slug: "heavenly-sword",
    name: "天剑",
    description: "以电影化演出为卖点的动作游戏。",
  },
  {
    slug: "tales",
    name: "传说",
    description: "万代南梦宫的动作 RPG 长线系列。",
  },
  {
    slug: "spongebob",
    name: "海绵宝宝",
    description: "改编自动画电影的平台动作系列。",
  },
  {
    slug: "target-terror",
    name: "恐怖目标",
    description: "以反恐为题材的光枪射击街机作品。",
  },
  {
    slug: "warriors-of-the-eternal-sun",
    name: "永恒太阳武士",
    description: "基于龙与地下城规则的 MD 角色扮演。",
  },
  {
    slug: "sarpbc",
    name: "火箭战车",
    description: "以车辆足球为玩法的竞技系列，火箭联盟前身。",
  },
  {
    slug: "aggressive-inline",
    name: "极限轮滑",
    description: "以花式轮滑为核心的极限运动游戏。",
  },
  {
    slug: "fighting-force",
    name: "格斗力量",
    description: "可四人合作的清版动作游戏。",
  },
  {
    slug: "disgaea",
    name: "魔界战记",
    description: "以夸张数值与战棋玩法闻名的 SRPG 系列。",
  },
  {
    slug: "mlb-the-show",
    name: "MLB The Show",
    description: "索尼出品的写实棒球模拟系列。",
  },
  {
    slug: "kamen-rider",
    name: "假面骑士",
    description: "集结历代假面骑士的动作系列。",
  },
  {
    slug: "k-on",
    name: "轻音少女",
    description: "改编自同名动画的音乐节奏游戏。",
  },
  {
    slug: "esprade",
    name: "超能力大作战",
    description: "Cave 出品的纵版弹幕射击。",
  },
  {
    slug: "night-slashers",
    name: "暗夜屠夫",
    description: "Data East 出品的恐怖题材清版动作。",
  },
  {
    slug: "project-sylpheed",
    name: "塞菲德计划",
    description: "以太空战机战斗为核心的动作射击。",
  },
  {
    slug: "jetpack-joyride",
    name: "疯狂喷气机",
    description: "以喷气背包躲避障碍的跑酷手游。",
  },
  {
    slug: "animaniacs",
    name: "动画疯",
    description: "改编自同名动画的平台动作游戏。",
  },
  {
    slug: "golgo-13",
    name: "骷髅 13",
    description: "改编自同名漫画的狙击题材作品。",
  },
  {
    slug: "legend-of-hero-tonma",
    name: "英雄托玛",
    description: "Irem 出品的横版动作游戏。",
  },
  {
    slug: "ketsui",
    name: "决意",
    description: "Cave 出品的高难度纵版弹幕射击。",
  },
  {
    slug: "motor-raid",
    name: "摩托突袭",
    description: "世嘉 Model 2 平台的摩托竞速。",
  },
  {
    slug: "cricket-07",
    name: "EA 板球 07",
    description: "《EA 板球 07》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "legend-of-sword-and-fairy",
    name: "仙剑奇侠传",
    description: "《仙剑奇侠传》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cyberpunk-2077",
    name: "赛博朋克 2077",
    description: "《赛博朋克 2077》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "stronghold-hd",
    name: "要塞 HD",
    description: "《要塞 HD》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rune-classic",
    name: "符文",
    description: "《符文》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shadow-of-the-tomb-raider",
    name: "古墓丽影：暗影",
    description: "《古墓丽影：暗影》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pool-of-radiance",
    name: "光芒之池",
    description: "《光芒之池》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "phantom-crash",
    name: "幻影碰撞",
    description: "《幻影碰撞》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ravenfield",
    name: "乌鸦战场",
    description: "《乌鸦战场》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jet-moto-2",
    name: "喷射摩托 2",
    description: "《喷射摩托 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "extreme-g-2",
    name: "极限-G 2",
    description: "《极限-G 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rugrats-search-for-reptar",
    name: "小淘气：寻找雷普塔",
    description: "《小淘气：寻找雷普塔》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "carmageddon",
    name: "死亡赛车",
    description: "以车辆冲撞与末日驾驶战斗闻名的动作竞速系列（Carmageddon），当前收录相关移植项目。",
  },
  {
    slug: "shovel-knight",
    name: "铲子骑士",
    description: "《铲子骑士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jersey-devil",
    name: "泽西恶魔",
    description: "《泽西恶魔》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wacky-races",
    name: "疯狂赛车",
    description: "《疯狂赛车》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kessen-2",
    name: "决战 II",
    description: "《决战 II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "child-of-eden",
    name: "伊甸之子",
    description: "《伊甸之子》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bejeweled",
    name: "宝石迷阵",
    description: "《宝石迷阵》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "trails-in-the-sky-1st",
    name: "英雄传说：空之轨迹 the 1st",
    description: "《英雄传说：空之轨迹 the 1st》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "legend-of-mana",
    name: "圣剑传说：玛娜传奇",
    description: "《圣剑传说：玛娜传奇》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "octopath-traveler-2",
    name: "八方旅人 II",
    description: "《八方旅人 II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chocobos-dungeon",
    name: "陆行鸟不可思议迷宫",
    description: "《陆行鸟不可思议迷宫》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "champions-of-norrath",
    name: "诺拉斯勇士",
    description: "《诺拉斯勇士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "radiant-historia",
    name: "光辉物语",
    description: "《光辉物语》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fate-unlimited-codes",
    name: "Fate/unlimited codes",
    description: "《Fate/unlimited codes》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cosmos-cosmic-adventure",
    name: "宇宙冒险",
    description: "《宇宙冒险》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tobal-2",
    name: "托巴尔 2",
    description: "《托巴尔 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "smugglers-run",
    name: "走私者之路",
    description: "《走私者之路》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "smugglers-run-2",
    name: "走私者之路 2",
    description: "《走私者之路 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bust-a-groove",
    name: "动感节拍",
    description: "《动感节拍》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bugs-bunny-taz",
    name: "兔八哥与塔兹：时间破坏者",
    description: "《兔八哥与塔兹：时间破坏者》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rez",
    name: "Rez",
    description: "《Rez》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shadow-man-2",
    name: "影子人 2",
    description: "《影子人 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "metal-arms",
    name: "金属武器",
    description: "《金属武器》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dragon-blaze",
    name: "龙之烈焰",
    description: "《龙之烈焰》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "battalion-wars-2",
    name: "军团战争 2",
    description: "《军团战争 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "red-steel-2",
    name: "赤钢 2",
    description: "《赤钢 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "capcom-vs-snk-2",
    name: "卡普空对SNK 2",
    description: "《卡普空对SNK 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "galaxian",
    name: "小蜜蜂",
    description: "《小蜜蜂》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sinistar",
    name: "罪之星",
    description: "《罪之星》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "after-burner",
    name: "冲破火网",
    description: "世嘉经典街机飞行射击《冲破火网》（After Burner）系列，汇总相关街机与主机作品的移植项目。",
  },
  {
    slug: "parappa-the-rapper-2",
    name: "啪啦啪啦啪 2",
    description: "《啪啦啪啦啪 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "raptor-call-of-the-shadows",
    name: "猛禽：暗影召唤",
    description: "《猛禽：暗影召唤》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nba-jam-on-fire-edition",
    name: "NBA JAM 火力全开",
    description: "《NBA JAM 火力全开》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sin-and-punishment-star-successor",
    name: "罪与罚：宇宙的后继者",
    description: "《罪与罚：宇宙的后继者》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "knack",
    name: "钠克",
    description: "《钠克》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-matrix",
    name: "黑客帝国",
    description: "《黑客帝国》系列游戏的原生重编译与移植项目合集。",
  },
  {
    slug: "buffy-chaos-bleeds",
    name: "吸血鬼猎人巴菲：血色惊魂",
    description: "《吸血鬼猎人巴菲：血色惊魂》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "digital-devil-saga-series",
    name: "数码恶魔传说",
    description: "《数码恶魔传说》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "stargate",
    name: "星际之门",
    description: "《星际之门》系列游戏的原生重编译与移植项目合集。",
  },
  {
    slug: "playstation-all-stars",
    name: "索尼全明星大乱斗",
    description: "《索尼全明星大乱斗》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "klonoa-2",
    name: "风之克罗诺亚 2",
    description: "《风之克罗诺亚 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nightmare-before-christmas-oogie",
    name: "圣诞夜惊魂：乌基的复仇",
    description: "《圣诞夜惊魂：乌基的复仇》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "star-ocean",
    name: "星之海洋",
    description: "《星之海洋》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "skyroads",
    name: "天际公路",
    description: "《天际公路》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bookworm-adventures",
    name: "书虫大冒险",
    description: "《书虫大冒险》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pepsiman",
    name: "百事超人",
    description: "《百事超人》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sid-meier",
    name: "席德梅尔",
    description: "席德·梅尔系列策略游戏的原生重编译与移植项目合集。",
  },
  {
    slug: "golden-axe-series",
    name: "战斧",
    description: "《战斧》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "blitz-the-league-series",
    name: "闪电联盟",
    description: "《闪电联盟》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "age-of-empires",
    name: "帝国时代",
    description: "《帝国时代》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "robotech",
    name: "太空堡垒",
    description: "《太空堡垒》系列游戏的原生重编译与移植项目合集。",
  },
  {
    slug: "binding-of-isaac-rebirth",
    name: "以撒的结合：重生",
    description: "《以撒的结合：重生》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tourist-trophy",
    name: "摩托车浪漫旅",
    description: "《摩托车浪漫旅》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "vib-ribbon",
    name: "韵律节奏",
    description: "《韵律节奏》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "amped-2",
    name: "极限滑雪 2",
    description: "《极限滑雪 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gti-club-plus",
    name: "GTI 俱乐部+",
    description: "《GTI 俱乐部+》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "crusader-no-remorse",
    name: "十字军：无怨无悔",
    description: "《十字军：无怨无悔》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "comix-zone",
    name: "漫画地带",
    description: "《漫画地带》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "risen",
    name: "崛起",
    description: "《崛起》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tokimeki-memorial",
    name: "心跳回忆",
    description: "《心跳回忆》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "zoids-vs-ii",
    name: "机兽新世纪 VS II",
    description: "《机兽新世纪 VS II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blur",
    name: "极速模糊",
    description: "《极速模糊》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "majesty-gold-hd",
    name: "王权：黄金 HD",
    description: "《王权：黄金 HD》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "patapon",
    name: "啪嗒砰",
    description: "《啪嗒砰》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "gain-ground",
    name: "战场之狼",
    description: "《战场之狼》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "marc-eckos-getting-up",
    name: "马克·埃科的涂鸦之路",
    description: "《马克·埃科的涂鸦之路》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "professor-layton",
    name: "雷顿教授",
    description: "《雷顿教授》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "dark-planet",
    name: "黑暗星球",
    description: "《黑暗星球》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "teen-titans",
    name: "少年泰坦",
    description: "《少年泰坦》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jetstrike",
    name: "喷气打击",
    description: "《喷气打击》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ultima",
    name: "创世纪",
    description: "《创世纪》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "dreamworks",
    name: "梦工厂",
    description: "梦工厂动画改编游戏的原生重编译与移植项目合集。",
  },
  {
    slug: "tengai-makyou",
    name: "天外魔境",
    description: "《天外魔境》系列的原生重编译与移植项目合集。",
  },
  {
    slug: "pushover",
    name: "推倒",
    description: "《推倒》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rerally3d",
    name: "ReRally 3D",
    description: "《ReRally 3D》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "a2-racer-4",
    name: "A2 赛车 4",
    description: "《A2 赛车 4》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bean-dreams",
    name: "豆豆梦境",
    description: "《豆豆梦境》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-forest",
    name: "森林",
    description: "《森林》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "disco-elysium",
    name: "极乐迪斯科",
    description: "《极乐迪斯科》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "marble-knights",
    name: "弹珠骑士",
    description: "《弹珠骑士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cosmology-of-kyoto",
    name: "京都宇宙学",
    description: "《京都宇宙学》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fa-18-interceptor",
    name: "F/A-18 拦截机",
    description: "《F/A-18 拦截机》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "drakan-ancient-gates",
    name: "德雷肯：远古之门",
    description: "《德雷肯：远古之门》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "summoner-2",
    name: "召唤者 2",
    description: "《召唤者 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fun-tracks",
    name: "趣味赛道",
    description: "《趣味赛道》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "openfodder",
    name: "炮灰",
    description: "《炮灰》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "f15-strike-eagle-ii",
    name: "F-15 打击鹰 II",
    description: "《F-15 打击鹰 II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "open-titus",
    name: "狐狸泰特斯",
    description: "《狐狸泰特斯》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tyrian-2000",
    name: "泰瑞安 2000",
    description: "《泰瑞安 2000》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rise-of-the-triad-94",
    name: "三合会崛起",
    description: "《三合会崛起》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mad-tv",
    name: "疯狂电视台",
    description: "《疯狂电视台》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "prehistorik-2",
    name: "原始人 2",
    description: "《原始人 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "time-gate",
    name: "时空之门：骑士追击",
    description: "《时空之门：骑士追击》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "warcraft-ii",
    name: "魔兽争霸 II：黑暗之潮",
    description: "《魔兽争霸 II：黑暗之潮》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spore-re",
    name: "孢子",
    description: "《孢子》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "painkiller-android",
    name: "斩妖除魔",
    description: "《斩妖除魔》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "crashday-redline",
    name: "撞车之日",
    description: "《撞车之日》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "outlast-android",
    name: "逃生",
    description: "《逃生》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "watch-dogs-android",
    name: "看门狗",
    description: "《看门狗》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hat-in-time-android",
    name: "时光之帽",
    description: "《时光之帽》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "trackmania-turbo-android",
    name: "赛道狂飙：涡轮",
    description: "《赛道狂飙：涡轮》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "frostpunk-android",
    name: "冰汽时代",
    description: "《冰汽时代》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "no-im-not-a-human",
    name: "我不是人类",
    description: "《我不是人类》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hydro-thunder-hurricane",
    name: "激流快艇：飓风",
    description: "《激流快艇：飓风》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "neverdeth",
    name: "永生不死",
    description: "《永生不死》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "manhunt-xbox",
    name: "猎杀",
    description: "《猎杀》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "peggle-2-mac",
    name: "幻幻球 2",
    description: "《幻幻球 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "battle-stadium-don",
    name: "战斗竞技场 D.O.N",
    description: "《战斗竞技场 D.O.N》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tomb-raider-chronicles",
    name: "古墓丽影：历代记",
    description: "《古墓丽影：历代记》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shadow-hearts",
    name: "影之心",
    description: "《影之心》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "avatar-last-airbender",
    name: "降世神通",
    description: "《降世神通》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dig-dug",
    name: "打空气",
    description: "《打空气》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "excite-truck",
    name: "极限卡车",
    description: "《极限卡车》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "little-big-adventure-2",
    name: "小小大冒险 2",
    description: "《小小大冒险 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "simtower",
    name: "模拟大厦",
    description: "《模拟大厦》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gods",
    name: "神祇",
    description: "《神祇》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lemmings",
    name: "旅鼠总动员",
    description: "《旅鼠总动员》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "robot-odyssey",
    name: "机器人奥德赛",
    description: "《机器人奥德赛》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "battle-engine-aquila",
    name: "战斗引擎：天鹰",
    description: "《战斗引擎：天鹰》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "american-mcgee-alice",
    name: "爱丽丝梦游魔境",
    description: "《爱丽丝梦游魔境》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tunic-ios",
    name: "图尼克",
    description: "《图尼克》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "el-chavo-kart",
    name: "奇普与恰沃卡丁车",
    description: "《奇普与恰沃卡丁车》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tokyo-xanadu-ex-plus",
    name: "东京迷城 eX+",
    description: "《东京迷城 eX+》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "1-vs-100",
    name: "1 对 100",
    description: "《1 对 100》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ziggurat",
    name: "齐格拉特",
    description: "《齐格拉特》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "amateur-surgeon",
    name: "业余外科医生",
    description: "《业余外科医生》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rainbow-six-3",
    name: "彩虹六号 3",
    description: "《彩虹六号 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "americas-army-rise-of-a-soldier",
    name: "美国陆军：士兵崛起",
    description: "《美国陆军：士兵崛起》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blupimania-2",
    name: "布卢比狂热 2",
    description: "《布卢比狂热 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "escape-from-colditz",
    name: "逃离科尔迪茨",
    description: "《逃离科尔迪茨》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "stunt-car-racer",
    name: "特技赛车",
    description: "《特技赛车》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "orbitals",
    name: "轨道空间站",
    description: "《轨道空间站》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blake-stone-planet-strike",
    name: "布莱克·斯通：行星突击",
    description: "《布莱克·斯通：行星突击》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "freestyle-bmx",
    name: "自由式小轮车",
    description: "《自由式小轮车》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kiloblaster",
    name: "千兆爆破",
    description: "《千兆爆破》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hypercycles",
    name: "超级摩托",
    description: "《超级摩托》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mindmaze",
    name: "思维迷宫",
    description: "《思维迷宫》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wacky-wheels",
    name: "疯狂轮子",
    description: "《疯狂轮子》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blake-stone-aliens-of-gold",
    name: "布莱克·斯通：外星黄金",
    description: "《布莱克·斯通：外星黄金》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "epic-pinball",
    name: "史诗弹珠台",
    description: "《史诗弹珠台》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "syndicate-plus",
    name: "辛迪加加强版",
    description: "《辛迪加加强版》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gabriel-knight-sins-of-the-fathers",
    name: "盖伯瑞尔骑士：父辈之罪",
    description: "《盖伯瑞尔骑士：父辈之罪》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "xcom-ufo-defense",
    name: "X-COM：幽浮防御",
    description: "《X-COM：幽浮防御》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rogue",
    name: "盗贼",
    description: "《盗贼》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "zork-i",
    name: "魔域 I",
    description: "《魔域 I》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "space-quest-i",
    name: "太空探索 I",
    description: "《太空探索 I》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jazz-jackrabbit",
    name: "爵士兔",
    description: "《爵士兔》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wolfenstein-3d",
    name: "德军总部 3D",
    description: "《德军总部 3D》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jill-of-the-jungle",
    name: "丛林女杰",
    description: "《丛林女杰》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "saboteur-ii-avenging-angel",
    name: "破坏者 II：复仇天使",
    description: "《破坏者 II：复仇天使》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bud-tucker-in-double-trouble",
    name: "巴德·塔克：双重麻烦",
    description: "《巴德·塔克：双重麻烦》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cyberia",
    name: "赛博尼亚",
    description: "《赛博尼亚》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mass-destruction",
    name: "大规模毁灭",
    description: "《大规模毁灭》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "war-of-genesis",
    name: "创世纪战",
    description: "《创世纪战》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fire-and-forget-ii",
    name: "火焰与忘却 II",
    description: "《火焰与忘却 II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dangerous-dave-haunted-mansion",
    name: "危险戴夫：鬼屋",
    description: "《危险戴夫：鬼屋》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ducktales-quest-for-gold",
    name: "唐老鸭俱乐部：寻金之旅",
    description: "《唐老鸭俱乐部：寻金之旅》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "descent",
    name: "下降",
    description: "《下降》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "descent-ii",
    name: "下降 II",
    description: "《下降 II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "clannad",
    name: "团子大家族",
    description: "《团子大家族》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "angband",
    name: "安格班德",
    description: "《安格班德》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "eden-world-builder",
    name: "伊甸世界建造者",
    description: "《伊甸世界建造者》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "flow",
    name: "浮游",
    description: "《浮游》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "darius-gaiden",
    name: "大流士外传",
    description: "《大流士外传》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "r-type",
    name: "R 型",
    description: "《R 型》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "violent-storm",
    name: "暴力风暴",
    description: "《暴力风暴》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kaiser-knuckle",
    name: "帝王指节",
    description: "《帝王指节》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gunlock",
    name: "锁定射线",
    description: "《锁定射线》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "arabian-fight",
    name: "阿拉伯格斗",
    description: "《阿拉伯格斗》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hook",
    name: "铁钩船长",
    description: "《铁钩船长》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-off-road",
    name: "超级越野",
    description: "《超级越野》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "trouble-witches-neo",
    name: "麻烦魔女 Neo!",
    description: "《麻烦魔女 Neo!》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "crisis-zone",
    name: "危机地带",
    description: "《危机地带》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lady-sia",
    name: "希雅小姐",
    description: "《希雅小姐》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "zoids-legacy",
    name: "机兽传说",
    description: "《机兽传说》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nostalgia",
    name: "乡愁",
    description: "《乡愁》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "moon",
    name: "月球",
    description: "《月球》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lufia-curse-of-the-sinistrals",
    name: "露菲亚：罪之诅咒",
    description: "《露菲亚：罪之诅咒》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "magicians-quest-mysterious-times",
    name: "魔法师的任务：神秘时代",
    description: "《魔法师的任务：神秘时代》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "yugioh-gx-duel-academy",
    name: "游戏王 GX：决斗学院",
    description: "《游戏王 GX：决斗学院》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mr-bones",
    name: "骨头先生",
    description: "《骨头先生》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shrek-2",
    name: "怪物史莱克 2",
    description: "《怪物史莱克 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bangai-o",
    name: "爆裂无敌",
    description: "《爆裂无敌》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kuru-kuru-kururin",
    name: "转转鸟",
    description: "《转转鸟》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jump-ultimate-stars",
    name: "JUMP 究极明星",
    description: "《JUMP 究极明星》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hamster-monogatari-64",
    name: "仓鼠物语 64",
    description: "《仓鼠物语 64》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "trauma-team",
    name: "创伤小组",
    description: "《创伤小组》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wii-play",
    name: "Wii 动感",
    description: "《Wii 动感》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "one-piece",
    name: "海贼王",
    description: "以草帽一伙海上冒险为主题的动作与角色扮演游戏合集。",
  },
  {
    slug: "worms-3d",
    name: "百战天虫 3D",
    description: "《百战天虫 3D》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "conduit-2",
    name: "导管 2",
    description: "《导管 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "arc-rise-fantasia",
    name: "弧光幻想曲",
    description: "《弧光幻想曲》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "die-hard-arcade",
    name: "虎胆龙威街机",
    description: "《虎胆龙威街机》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "vectorman",
    name: "矢量人",
    description: "《矢量人》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "arcus-odyssey",
    name: "阿卡斯奥德赛",
    description: "《阿卡斯奥德赛》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "james-pond-3",
    name: "詹姆斯·庞德 3",
    description: "《詹姆斯·庞德 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "outlaw-golf-2",
    name: "亡命高尔夫 2",
    description: "《亡命高尔夫 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-bouncer",
    name: "保镖",
    description: "《保镖》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "whiplash",
    name: "鞭击",
    description: "《鞭击》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "backbreaker",
    name: "背摔",
    description: "《背摔》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "prey",
    name: "掠食",
    description: "《掠食》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lma-manager-2007",
    name: "LMA 足球经理 2007",
    description: "《LMA 足球经理 2007》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pacific-rim",
    name: "环太平洋",
    description: "《环太平洋》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "castle-crashers",
    name: "城堡破坏者",
    description: "《城堡破坏者》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bounty-hounds",
    name: "赏金猎犬",
    description: "《赏金猎犬》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "albert-odyssey",
    name: "阿尔伯特奥德赛：艾尔迪安传说",
    description: "《阿尔伯特奥德赛：艾尔迪安传说》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "virus",
    name: "病毒",
    description: "《病毒》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "daytona-usa-2",
    name: "梦游美国 2",
    description: "《梦游美国 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "settlers-ii",
    name: "工人物语 II",
    description: "《工人物语 II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "simcity-4",
    name: "模拟城市 4",
    description: "《模拟城市 4》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pod-gold",
    name: "POD 黄金版",
    description: "《POD 黄金版》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "strike-gunner-stg",
    name: "打击炮手 STG",
    description: "《打击炮手 STG》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rise-of-legends",
    name: "国家的崛起：传奇延续",
    description: "《国家的崛起：传奇延续》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gt-racing-motor-academy",
    name: "GT 赛车：摩托学院",
    description: "《GT 赛车：摩托学院》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "unreal-ii-the-awakening",
    name: "虚幻 II：觉醒",
    description: "《虚幻 II：觉醒》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pica-pau",
    name: "啄木鸟伍迪",
    description: "《啄木鸟伍迪》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fury3",
    name: "狂怒 3",
    description: "《狂怒 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "recoil",
    name: "后坐力",
    description: "《后坐力》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "simcity-2000",
    name: "模拟城市 2000",
    description: "《模拟城市 2000》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "doom-snes",
    name: "毁灭战士（SFC）",
    description: "《毁灭战士（SFC）》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hayarigami",
    name: "流行之神",
    description: "《流行之神》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "looney-tunes-b-ball",
    name: "乐一通篮球",
    description: "《乐一通篮球》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "incredible-crash-dummies",
    name: "不可思议的撞车假人",
    description: "《不可思议的撞车假人》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "alisia-dragoon",
    name: "阿莉西亚龙骑士",
    description: "《阿莉西亚龙骑士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nocturne",
    name: "夜曲",
    description: "《夜曲》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shufflepuck-cafe",
    name: "沙狐球咖啡馆",
    description: "《沙狐球咖啡馆》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nitemare-3d",
    name: "噩梦 3D",
    description: "《噩梦 3D》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kiss-psycho-circus",
    name: "KISS 精神病马戏团",
    description: "《KISS 精神病马戏团》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "black-and-white-2",
    name: "黑与白 2",
    description: "《黑与白 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "look-outside",
    name: "看看外面",
    description: "《看看外面》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "prinny-1-2",
    name: "普利尼 1•2：爆炸重载版",
    description: "《普利尼 1•2：爆炸重载版》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "urban-strike",
    name: "城市突袭",
    description: "《城市突袭》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "evo-search-for-eden",
    name: "E.V.O.：寻找伊甸园",
    description: "《E.V.O.：寻找伊甸园》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "beavis-and-butt-head",
    name: "瘪四与大头蛋",
    description: "《瘪四与大头蛋》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mmpr-the-movie",
    name: "恐龙战队：电影版",
    description: "《恐龙战队：电影版》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ghost-squad-evolution",
    name: "幽灵小队 进化",
    description: "《幽灵小队 进化》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tribes-2",
    name: "部落 2",
    description: "《部落 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hellbender",
    name: "地狱使者",
    description: "《地狱使者》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "simant",
    name: "模拟蚂蚁",
    description: "《模拟蚂蚁》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "brutal-legend",
    name: "野兽传奇",
    description: "《野兽传奇》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "catz",
    name: "猫咪",
    description: "《猫咪》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "soldier-of-fortune",
    name: "命运战士",
    description: "《命运战士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "deep-fear",
    name: "深海恐惧",
    description: "《深海恐惧》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-evil-within",
    name: "恶灵附身",
    description: "《恶灵附身》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pangya-fantasy-golf",
    name: "魔法飞球",
    description: "《魔法飞球》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blackthorne",
    name: "黑荆棘",
    description: "《黑荆棘》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "golden-sun",
    name: "黄金太阳",
    description: "Camelot 开发的 GBA 回合制 RPG 双子作及其重编译项目合集。",
  },
  {
    slug: "micro-maniacs",
    name: "微型狂人",
    description: "《微型狂人》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "destrega",
    name: "德斯崔加",
    description: "《德斯崔加》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "championship-manager-01-02",
    name: "冠军足球经理 01/02",
    description: "《冠军足球经理 01/02》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lets-go-jungle",
    name: "丛林探险！",
    description: "《丛林探险！》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "uniracers",
    name: "独轮赛车",
    description: "《独轮赛车》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "in-the-hunt",
    name: "海底大战争",
    description: "《海底大战争》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mechcommander-2",
    name: "机甲指挥官 2",
    description: "《机甲指挥官 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "stronghold-2",
    name: "要塞 2",
    description: "《要塞 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mikie",
    name: "米奇",
    description: "《米奇》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "one-must-fall-battlegrounds",
    name: "一击必杀：战场",
    description: "《一击必杀：战场》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rugrats-in-paris-the-movie",
    name: "小淘气巴黎历险记",
    description: "《小淘气巴黎历险记》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dinopark-tycoon",
    name: "恐龙公园大亨",
    description: "《恐龙公园大亨》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "coaster",
    name: "过山车",
    description: "《过山车》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "operation-neptune",
    name: "海王星行动",
    description: "《海王星行动》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "apb",
    name: "警车追逐",
    description: "《警车追逐》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sekiro-shadows-die-twice",
    name: "只狼：影逝二度",
    description: "《只狼：影逝二度》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-punisher",
    name: "惩罚者",
    description: "《惩罚者》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "half-minute-hero",
    name: "半分钟英雄",
    description: "《半分钟英雄》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "beast-busters-second-nightmare",
    name: "野兽破坏者：第二噩梦",
    description: "《野兽破坏者：第二噩梦》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wing-commander-ii",
    name: "银河飞将 II：基拉西的复仇",
    description: "《银河飞将 II：基拉西的复仇》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-x-files-game",
    name: "X 档案：游戏版",
    description: "《X 档案：游戏版》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "neon-genesis-evangelion",
    name: "新世纪福音战士",
    description: "《新世纪福音战士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "buriki-one",
    name: "武力 ONE",
    description: "《武力 ONE》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "boogerman",
    name: "布格人",
    description: "《布格人》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "atlantis-the-lost-tales",
    name: "亚特兰蒂斯：失落的传说",
    description: "《亚特兰蒂斯：失落的传说》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tiny-toon-adventures-busters-hidden-treasure",
    name: "兔八哥冒险：巴斯特的隐藏宝藏",
    description: "《兔八哥冒险：巴斯特的隐藏宝藏》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "total-annihilation-kingdoms",
    name: "横扫千军：王国",
    description: "《横扫千军：王国》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "warcraft",
    name: "魔兽争霸",
    description: "暴雪即时战略系列，从兽人与人类到亡灵天灾的史诗战役合集。",
  },
  {
    slug: "aidyn-chronicles-the-first-mage",
    name: "艾登编年史：第一位法师",
    description: "《艾登编年史：第一位法师》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "doshin-the-giant",
    name: "巨人多辛",
    description: "《巨人多辛》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "azure-dreams",
    name: "蔚蓝之梦",
    description: "《蔚蓝之梦》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "darkened-skye",
    name: "黑暗天空",
    description: "《黑暗天空》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "d",
    name: "D之食卓",
    description: "《D之食卓》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "advanced-daisenryaku",
    name: "大战略 加强版",
    description: "《大战略 加强版》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "vampire-rain",
    name: "吸血鬼之雨",
    description: "《吸血鬼之雨》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nascar-the-game-inside-line",
    name: "NASCAR：内线",
    description: "《NASCAR：内线》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "van-helsing",
    name: "范海辛",
    description: "《范海辛》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "in-extremis",
    name: "绝境",
    description: "《绝境》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "split-second",
    name: "分裂/第二秒",
    description: "《分裂/第二秒》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "amped-3",
    name: "极限滑雪 3",
    description: "《极限滑雪 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dune-2000",
    name: "沙丘 2000",
    description: "《沙丘 2000》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "eat-lead-the-return-of-matt-hazard",
    name: "吃子弹：马特·哈扎德的回归",
    description: "《吃子弹：马特·哈扎德的回归》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "carnage-heart-exa",
    name: "杀戮之心 EXA",
    description: "《杀戮之心 EXA》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tak-2-the-staff-of-dreams",
    name: "塔克 2：梦境之杖",
    description: "《塔克 2：梦境之杖》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "n2o-nitrous-oxide",
    name: "N2O：笑气",
    description: "《N2O：笑气》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "no-more-heroes-heroes-paradise",
    name: "英雄不再：英雄乐园",
    description: "《英雄不再：英雄乐园》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wonder-boy-in-monster-world",
    name: "神奇男孩：怪物世界",
    description: "《神奇男孩：怪物世界》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spawn-armageddon",
    name: "再生侠：末日之战",
    description: "《再生侠：末日之战》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "killer-is-dead",
    name: "杀手已死",
    description: "《杀手已死》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "american-pool",
    name: "美式台球",
    description: "《美式台球》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "air-hockey",
    name: "气垫球",
    description: "《气垫球》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sorcerers-maze",
    name: "巫师的迷宫",
    description: "《巫师的迷宫》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "double-dragon",
    name: "双截龙",
    description: "《双截龙》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "maplestory-ds",
    name: "冒险岛 DS",
    description: "《冒险岛 DS》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "progear",
    name: "侧翼战机",
    description: "《侧翼战机》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "1944-the-loop-master",
    name: "1944：循环大师",
    description: "《1944：循环大师》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "river-raid",
    name: "河流突袭",
    description: "《河流突袭》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "comanche",
    name: "科曼奇",
    description: "《科曼奇》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hexen",
    name: "异教徒",
    description: "《异教徒》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "heretic",
    name: "异端",
    description: "《异端》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "alien-soldier",
    name: "异形战士",
    description: "《异形战士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lumines-ii",
    name: "音乐方块 II",
    description: "《音乐方块 II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "secret-of-evermore",
    name: "永无岛的秘密",
    description: "《永无岛的秘密》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "commander-keen",
    name: "指挥官基恩",
    description: "《指挥官基恩》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mine-bombers",
    name: "矿工炸弹",
    description: "《矿工炸弹》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pararena-2",
    name: "帕拉竞技场 2",
    description: "《帕拉竞技场 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "umineko-no-naku-koro-ni-saku",
    name: "海猫鸣泣之时 咲",
    description: "《海猫鸣泣之时 咲》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "paperboy",
    name: "送报童",
    description: "《送报童》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "thousand-arms",
    name: "千剑物语",
    description: "《千剑物语》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "saka-tsuku-pro-soccer-club",
    name: "创造足球俱乐部！",
    description: "《创造足球俱乐部！》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "injustice-gods-among-us",
    name: "不义联盟：人间之神",
    description: "《不义联盟：人间之神》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-world-ends-with-you-final-remix",
    name: "美丽新世界：最终混音",
    description: "《美丽新世界：最终混音》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "snipperclips",
    name: "剪纸小搭档",
    description: "《剪纸小搭档》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "zero-tolerance",
    name: "零容忍",
    description: "《零容忍》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "akuji-the-demon",
    name: "恶魔阿库吉",
    description: "《恶魔阿库吉》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "michael-jacksons-moonwalker",
    name: "迈克尔·杰克逊 月球漫步者",
    description: "《迈克尔·杰克逊 月球漫步者》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-incredibles",
    name: "超人特攻队",
    description: "《超人特攻队》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tom-and-jerry-war-of-the-whiskers",
    name: "猫和老鼠：胡须之战",
    description: "《猫和老鼠：胡须之战》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "five-nights-at-freddys",
    name: "玩具熊的五夜后宫",
    description: "《玩具熊的五夜后宫》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nfl-street-2",
    name: "NFL 街头橄榄球 2",
    description: "《NFL 街头橄榄球 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chibi-robo",
    name: "小小机器人",
    description: "《小小机器人》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "marvel-super-heroes",
    name: "漫威超级英雄",
    description: "《漫威超级英雄》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dave-mirra-freestyle-bmx-2",
    name: "戴夫·米拉极限小轮车 2",
    description: "《戴夫·米拉极限小轮车 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ultraman-fighting-evolution-3",
    name: "奥特曼格斗进化 3",
    description: "《奥特曼格斗进化 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bloody-roar-4",
    name: "兽人格斗 4",
    description: "《兽人格斗 4》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spectral-force-chronicle",
    name: "圣魔战记编年史",
    description: "《圣魔战记编年史》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "extermination",
    name: "灭绝",
    description: "《灭绝》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jackass-the-game",
    name: "蠢蛋搞怪秀",
    description: "《蠢蛋搞怪秀》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "warriors-orochi",
    name: "无双大蛇",
    description: "《无双大蛇》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wrc-world-rally-championship",
    name: "世界拉力锦标赛",
    description: "《世界拉力锦标赛》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "disneys-extreme-skate-adventure",
    name: "迪士尼极限滑板冒险",
    description: "《迪士尼极限滑板冒险》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "n-plus",
    name: "N+",
    description: "《N+》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "heretic-ii",
    name: "异教徒 II",
    description: "《异教徒 II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "catacomb-3-d",
    name: "地下墓穴 3D",
    description: "《地下墓穴 3D》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dune-ii",
    name: "沙丘 II：王朝的建立",
    description: "《沙丘 II：王朝的建立》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "syobon-action",
    name: "悲伤君大冒险",
    description: "《悲伤君大冒险》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sensible-world-of-soccer",
    name: "感官足球世界",
    description: "《感官足球世界》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nuclear-throne",
    name: "核子王座",
    description: "《核子王座》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pole-position",
    name: "杆位",
    description: "《杆位》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "skifree",
    name: "滑雪达人",
    description: "《滑雪达人》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hunter-the-reckoning",
    name: "猎魔者：清算",
    description: "《猎魔者：清算》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tomb-raider-ii",
    name: "古墓丽影 II",
    description: "《古墓丽影 II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tyrian",
    name: "泰瑞安",
    description: "《泰瑞安》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nanosaur",
    name: "纳米恐龙",
    description: "《纳米恐龙》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "system-shock",
    name: "系统震撼",
    description: "《系统震撼》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cave-story",
    name: "洞窟物语",
    description: "《洞窟物语》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gravity-defied",
    name: "重力摩托车",
    description: "《重力摩托车》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gti-club-2",
    name: "GTI 俱乐部 2",
    description: "《GTI 俱乐部 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "white-album-2",
    name: "白色相簿 2",
    description: "《白色相簿 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "heavy-weapon",
    name: "重装武器",
    description: "《重装武器》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "populous-the-beginning",
    name: "上帝也疯狂：创世纪",
    description: "《上帝也疯狂：创世纪》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "heroes-lore-wind-of-soltia",
    name: "英雄传说：索尔提亚之风",
    description: "《英雄传说：索尔提亚之风》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gundam-extreme-vs-maxiboost-on",
    name: "机动战士高达 极限对决 Maxi Boost ON",
    description: "《机动战士高达 极限对决 Maxi Boost ON》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gothic-3-the-beginning",
    name: "哥特王朝 3：起源",
    description: "《哥特王朝 3：起源》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "insaniquarium-deluxe",
    name: "疯狂水族箱",
    description: "《疯狂水族箱》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gangstar-miami-vindication",
    name: "黑帮：迈阿密风云",
    description: "《黑帮：迈阿密风云》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "j-stars-victory-vs",
    name: "J 明星胜利对决",
    description: "《J 明星胜利对决》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "you-dont-know-jack",
    name: "你懂个啥",
    description: "《你懂个啥》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "scott-pilgrim-vs-the-world",
    name: "歪小子斯科特",
    description: "《歪小子斯科特》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tornado-outbreak",
    name: "龙卷风爆发",
    description: "《龙卷风爆发》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "breakers",
    name: "破格斗",
    description: "《破格斗》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sengoku-basara-4-sumeragi",
    name: "战国 BASARA 4 皇",
    description: "《战国 BASARA 4 皇》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "toro-lets-party",
    name: "派对猫！",
    description: "《派对猫！》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "warhawk",
    name: "战鹰",
    description: "《战鹰》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ironclad",
    name: "钢铁装甲",
    description: "《钢铁装甲》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "waku-waku-7",
    name: "雀跃 7",
    description: "《雀跃 7》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tokyo-jungle",
    name: "东京丛林",
    description: "《东京丛林》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mlb-15-the-show",
    name: "MLB 15 美国职棒",
    description: "《MLB 15 美国职棒》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pain",
    name: "疼痛",
    description: "《疼痛》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "deus-ex-human-revolution",
    name: "杀出重围：人类革命",
    description: "《杀出重围：人类革命》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kung-fu-chaos",
    name: "功夫混乱",
    description: "《功夫混乱》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rallisport-challenge-2",
    name: "拉力挑战赛 2",
    description: "《拉力挑战赛 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "brute-force",
    name: "暴力战士",
    description: "《暴力战士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "whacked",
    name: "疯狂乱斗",
    description: "《疯狂乱斗》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "alter-echo",
    name: "变形回响",
    description: "《变形回响》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pro-yakyuu-spirits-3",
    name: "职业棒球魂 3",
    description: "《职业棒球魂 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dead-island-riptide",
    name: "死亡岛：激流",
    description: "《死亡岛：激流》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "test-drive-eve-of-destruction",
    name: "Test Drive：毁灭前夕",
    description: "《Test Drive：毁灭前夕》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blinx-the-time-sweeper",
    name: "Blinx",
    description: "《Blinx》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wrc-rally-evolved",
    name: "WRC",
    description: "《WRC》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "quantum-redshift",
    name: "Quantum Redshift",
    description: "《Quantum Redshift》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blood-omen-legacy-of-kain",
    name: "凯恩的遗产",
    description: "《凯恩的遗产》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wipeout-xl",
    name: "Wipeout",
    description: "《Wipeout》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "galerians",
    name: "Galerians",
    description: "《Galerians》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "future-cop-l-a-p-d",
    name: "未来战警 L.A.P.D.",
    description: "《未来战警 L.A.P.D.》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "destruction-derby-2",
    name: "毁灭德比",
    description: "《毁灭德比》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spartan-total-warrior",
    name: "Spartan: Total Warrior",
    description: "《Spartan: Total Warrior》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hellnight",
    name: "Hellnight",
    description: "《Hellnight》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "koudelka",
    name: "Koudelka",
    description: "《Koudelka》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ghost-in-the-shell",
    name: "攻壳机动队",
    description: "《攻壳机动队》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shiritsu-justice-gakuen-nekketsu-seishun-nikki-2",
    name: "私立正义学园",
    description: "《私立正义学园》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "apocalypse",
    name: "Apocalypse",
    description: "《Apocalypse》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "colony-wars-red-sun",
    name: "Colony Wars",
    description: "《Colony Wars》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nightmare-creatures-2",
    name: "Nightmare Creatures",
    description: "《Nightmare Creatures》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sim-city",
    name: "模拟城市",
    description: "《模拟城市》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fade-to-black",
    name: "Fade to Black",
    description: "《Fade to Black》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tail-concerto",
    name: "Tail Concerto",
    description: "《Tail Concerto》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wild-arms",
    name: "荒野兵器",
    description: "《荒野兵器》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wreckless-the-yakuza-missions",
    name: "Wreckless: The Yakuza Missions",
    description: "《Wreckless: The Yakuza Missions》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jade-cocoon-story-of-the-tamamayu",
    name: "玉茧物语",
    description: "《玉茧物语》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "r-type-delta",
    name: "R-Type Delta",
    description: "《R-Type Delta》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "in-cold-blood",
    name: "In Cold Blood",
    description: "《In Cold Blood》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "top-gear-3000",
    name: "Top Gear 3000",
    description: "《Top Gear 3000》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "extreme-g",
    name: "Extreme-G",
    description: "《Extreme-G》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rollcage-stage-ii",
    name: "Rollcage Stage II",
    description: "《Rollcage Stage II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "silhouette-mirage",
    name: "Silhouette Mirage",
    description: "《Silhouette Mirage》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fear-effect",
    name: "Fear Effect",
    description: "《Fear Effect》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "virtua-fighter-5",
    name: "VR 战士",
    description: "《VR 战士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "threads-of-fate",
    name: "Threads of Fate",
    description: "《Threads of Fate》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rocket-knight-adventures",
    name: "火箭骑士",
    description: "《火箭骑士》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "r-racing-evolution",
    name: "R: Racing Evolution",
    description: "《R: Racing Evolution》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sword-of-the-berserk-guts-rage",
    name: "剑风传奇：格斯之怒",
    description: "《剑风传奇：格斯之怒》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "macross-vf-x2",
    name: "超时空要塞",
    description: "《超时空要塞》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "final-fight-3",
    name: "快打旋风",
    description: "《快打旋风》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tokyo-xtreme-racer-3",
    name: "Tokyo Xtreme Racer",
    description: "《Tokyo Xtreme Racer》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "advance-wars",
    name: "高级战争",
    description: "《高级战争》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "thrasher-skate-and-destroy",
    name: "Thrasher: Skate and Destroy",
    description: "《Thrasher: Skate and Destroy》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "radiant-silvergun",
    name: "闪亮银枪",
    description: "《闪亮银枪》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mobile-suit-gundam-side-story-i-senritsu-no-blue",
    name: "机动战士高达",
    description: "《机动战士高达》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "time-crisis-2",
    name: "Time Crisis",
    description: "《Time Crisis》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "seaman",
    name: "Seaman",
    description: "《Seaman》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "croc-2",
    name: "Croc 2",
    description: "《Croc 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blasto",
    name: "Blasto",
    description: "《Blasto》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fear-effect-2-retro-helix",
    name: "Fear Effect 2: Retro Helix",
    description: "《Fear Effect 2: Retro Helix》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "monster-rancher-2",
    name: "Monster Rancher",
    description: "《Monster Rancher》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bugs-bunny-lost-in-time",
    name: "Bugs Bunny: Lost in Time",
    description: "《Bugs Bunny: Lost in Time》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "alien-front-online",
    name: "Alien Front Online",
    description: "《Alien Front Online》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ikaruga",
    name: "斑鸠",
    description: "《斑鸠》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "looney-tunes-racing",
    name: "Looney Tunes Racing",
    description: "《Looney Tunes Racing》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "panzer-bandit",
    name: "Panzer Bandit",
    description: "《Panzer Bandit》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tomb-raider",
    name: "古墓丽影",
    description: "《古墓丽影》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "urban-chaos",
    name: "Urban Chaos",
    description: "《Urban Chaos》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chase-the-express",
    name: "Chase the Express",
    description: "《Chase the Express》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jackie-chan-stuntmaster",
    name: "成龙特技之王",
    description: "《成龙特技之王》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "silent-bomber",
    name: "Silent Bomber",
    description: "《Silent Bomber》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rollcage",
    name: "Rollcage",
    description: "《Rollcage》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "codename-tenka",
    name: "Codename: Tenka",
    description: "《Codename: Tenka》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rascal",
    name: "Rascal",
    description: "《Rascal》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "captain-rainbow",
    name: "Captain Rainbow",
    description: "《Captain Rainbow》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blast-wind",
    name: "Blast Wind",
    description: "《Blast Wind》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "general-chaos",
    name: "General Chaos",
    description: "《General Chaos》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "broken-sword-ii-the-smoking-mirror",
    name: "断剑",
    description: "《断剑》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jet-moto-3",
    name: "Jet Moto 3",
    description: "《Jet Moto 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fighting-force-2",
    name: "Fighting Force 2",
    description: "《Fighting Force 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wwf-war-zone",
    name: "WWF War Zone",
    description: "《WWF War Zone》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "crazy-frog-racer-2",
    name: "Crazy Frog Racer 2",
    description: "《Crazy Frog Racer 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rapid-reload",
    name: "Rapid Reload",
    description: "《Rapid Reload》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "clock-tower-ii-the-struggle-within",
    name: "钟楼",
    description: "《钟楼》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "soul-of-the-samurai",
    name: "Soul of the Samurai",
    description: "《Soul of the Samurai》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dark-rift",
    name: "Dark Rift",
    description: "《Dark Rift》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "forbidden-siren",
    name: "死魂曲",
    description: "《死魂曲》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chicken-run",
    name: "小鸡快跑",
    description: "《小鸡快跑》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pandemonium-2",
    name: "Pandemonium 2",
    description: "《Pandemonium 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sa-ga-frontier",
    name: "SaGa Frontier",
    description: "《SaGa Frontier》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tobal-no-1",
    name: "Tobal No. 1",
    description: "《Tobal No. 1》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-unholy-war",
    name: "The Unholy War",
    description: "《The Unholy War》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pandemonium",
    name: "Pandemonium!",
    description: "《Pandemonium!》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "warzone-2100",
    name: "Warzone 2100",
    description: "《Warzone 2100》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "final-doom",
    name: "Final Doom",
    description: "《Final Doom》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "amplitude",
    name: "Amplitude",
    description: "《Amplitude》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "virtual-pro-wrestling-2",
    name: "Virtual Pro Wrestling 2",
    description: "《Virtual Pro Wrestling 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pa-rappa-the-rapper",
    name: "PaRappa the Rapper",
    description: "《PaRappa the Rapper》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kula-world",
    name: "Kula World",
    description: "《Kula World》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "incredible-crisis",
    name: "Incredible Crisis",
    description: "《Incredible Crisis》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "stunt-race-fx",
    name: "Stunt Race FX",
    description: "《Stunt Race FX》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "team-buddies",
    name: "Team Buddies",
    description: "《Team Buddies》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "vampire-hunter-d",
    name: "Vampire Hunter D",
    description: "《Vampire Hunter D》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tokyo-highway-battle",
    name: "Tokyo Highway Battle",
    description: "《Tokyo Highway Battle》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dave-mirra-freestyle-bmx",
    name: "Dave Mirra Freestyle BMX",
    description: "《Dave Mirra Freestyle BMX》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "devil-dice",
    name: "Devil Dice",
    description: "《Devil Dice》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pitfall-3-d-beyond-the-jungle",
    name: "Pitfall 3D: Beyond the Jungle",
    description: "《Pitfall 3D: Beyond the Jungle》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "40-winks",
    name: "40 Winks",
    description: "《40 Winks》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shrek-superslam",
    name: "怪物史莱克：SuperSlam",
    description: "《怪物史莱克：SuperSlam》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mission-impossible",
    name: "碟中谍",
    description: "《碟中谍》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tom-and-jerry-in-house-trap",
    name: "猫和老鼠：家庭陷阱",
    description: "《猫和老鼠：家庭陷阱》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "trap-gunner",
    name: "Trap Gunner",
    description: "《Trap Gunner》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mat-hoffman-s-pro-bmx-2",
    name: "Mat Hoffman's Pro BMX 2",
    description: "《Mat Hoffman's Pro BMX 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "croc-legend-of-the-gobbos",
    name: "Croc",
    description: "《Croc》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-city-of-lost-children",
    name: "The City of Lost Children",
    description: "《The City of Lost Children》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "warpath-jurassic-park",
    name: "Warpath: Jurassic Park",
    description: "《Warpath: Jurassic Park》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "die-hard-trilogy-2-viva-las-vegas",
    name: "Die Hard Trilogy 2: Viva Las Vegas",
    description: "《Die Hard Trilogy 2: Viva Las Vegas》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wwf-in-your-house",
    name: "WWF In Your House",
    description: "《WWF In Your House》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kagero-deception-ii",
    name: "Kagero: Deception II",
    description: "《Kagero: Deception II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-raiden-project",
    name: "The Raiden Project",
    description: "《The Raiden Project》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spice-world",
    name: "Spice World",
    description: "《Spice World》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ninja-shadow-of-darkness",
    name: "Ninja: Shadow of Darkness",
    description: "《Ninja: Shadow of Darkness》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "discworld",
    name: "碟形世界",
    description: "《碟形世界》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "total-eclipse-turbo",
    name: "Total Eclipse Turbo",
    description: "《Total Eclipse Turbo》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spot-goes-to-hollywood",
    name: "Spot Goes to Hollywood",
    description: "《Spot Goes to Hollywood》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wing-commander-iii-heart-of-the-tiger",
    name: "Wing Commander III: Heart of the Tiger",
    description: "《Wing Commander III: Heart of the Tiger》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "top-gun-fire-at-will",
    name: "Top Gun: Fire at Will",
    description: "《Top Gun: Fire at Will》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tiny-toon-adventures-toonenstein",
    name: "Tiny Toon Adventures: Toonenstein",
    description: "《Tiny Toon Adventures: Toonenstein》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "soviet-strike",
    name: "Soviet Strike",
    description: "《Soviet Strike》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mizzurna-falls",
    name: "Mizzurna Falls",
    description: "《Mizzurna Falls》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wwf-attitude",
    name: "WWF Attitude",
    description: "《WWF Attitude》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wwf-smack-down",
    name: "WWF SmackDown!",
    description: "《WWF SmackDown!》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jet-moto",
    name: "Jet Moto",
    description: "《Jet Moto》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "colin-mc-rae-rally",
    name: "Colin McRae Rally",
    description: "《Colin McRae Rally》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dead-or-alive-xtreme-beach-volleyball",
    name: "死或生 极限沙滩排球",
    description: "《死或生 极限沙滩排球》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "disney-s-tarzan",
    name: "人猿泰山",
    description: "《人猿泰山》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ken-griffey-jr-s-slugfest",
    name: "Ken Griffey Jr.'s Slugfest",
    description: "《Ken Griffey Jr.'s Slugfest》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "knife-edge-nose-gunner",
    name: "Knife Edge: Nose Gunner",
    description: "《Knife Edge: Nose Gunner》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "poy-poy-2",
    name: "Poy Poy 2",
    description: "《Poy Poy 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "vanguard-bandits",
    name: "Vanguard Bandits",
    description: "《Vanguard Bandits》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jerry-glanville-s-pigskin-footbrawl",
    name: "Jerry Glanville's Pigskin Footbrawl",
    description: "《Jerry Glanville's Pigskin Footbrawl》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "felony-11-79",
    name: "Felony 11-79",
    description: "《Felony 11-79》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gradius-gaiden",
    name: "Gradius Gaiden",
    description: "《Gradius Gaiden》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "guardian-s-crusade",
    name: "Guardian's Crusade",
    description: "《Guardian's Crusade》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "syndicate-wars",
    name: "Syndicate Wars",
    description: "《Syndicate Wars》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tiny-tank",
    name: "Tiny Tank",
    description: "《Tiny Tank》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "herc-s-adventures",
    name: "Herc's Adventures",
    description: "《Herc's Adventures》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rhapsody-a-musical-adventure",
    name: "Rhapsody: A Musical Adventure",
    description: "《Rhapsody: A Musical Adventure》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shadow-man",
    name: "Shadow Man",
    description: "《Shadow Man》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "vigilante-8-2nd-offense",
    name: "Vigilante 8: 2nd Offense",
    description: "《Vigilante 8: 2nd Offense》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "treasures-of-the-deep",
    name: "Treasures of the Deep",
    description: "《Treasures of the Deep》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "star-trek-invasion",
    name: "Star Trek: Invasion",
    description: "《Star Trek: Invasion》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pro-pinball-big-race-usa",
    name: "Pro Pinball: Big Race USA",
    description: "《Pro Pinball: Big Race USA》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "toy-story-racer",
    name: "玩具总动员赛车",
    description: "《玩具总动员赛车》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "toca-2-touring-cars",
    name: "TOCA 2 Touring Cars",
    description: "《TOCA 2 Touring Cars》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "project-overkill",
    name: "Project Overkill",
    description: "《Project Overkill》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "vandal-hearts-ii",
    name: "Vandal Hearts II",
    description: "《Vandal Hearts II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "g-darius",
    name: "G. Darius",
    description: "《G. Darius》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "poy-poy",
    name: "Poy Poy",
    description: "《Poy Poy》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "donkey-kong-country-2",
    name: "咚奇刚国度 2",
    description: "《咚奇刚国度 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "alundra-2",
    name: "Alundra 2",
    description: "《Alundra 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "beach-spikers",
    name: "Beach Spikers",
    description: "《Beach Spikers》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wolf-fang",
    name: "WolfFang",
    description: "《WolfFang》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "echo-night",
    name: "Echo Night",
    description: "《Echo Night》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fear-series",
    name: "F.E.A.R.",
    description: "第一人称射击恐怖游戏《F.E.A.R.》（极度恐慌）相关的原生移植项目合集。",
  },
  {
    slug: "guardian-heroes-series",
    name: "守护英雄",
    description: "《守护英雄》（Guardian Heroes）相关的原生移植与重编译项目合集。",
  },
  {
    slug: "devils-third",
    name: "Devil's Third",
    description: "《Devil's Third》（恶魔三人组）相关的原生移植与重编译项目合集。",
  },
  {
    slug: "disaster-report",
    name: "绝体绝命都市",
    description: "灾难生存冒险系列（Disaster Report / 绝体绝命都市）相关的原生移植项目合集。",
  },
  {
    slug: "top-spin",
    name: "Top Spin",
    description: "2K 旗下 Top Spin 网球模拟系列，当前收录《Top Spin 4》的原生移植项目。",
  },
  {
    slug: "borderlands",
    name: "无主之地",
    description: "Gearbox 开发的刷宝射击 RPG 系列，当前收录《无主之地 2》（Borderlands 2）等作品的移植项目。",
  },
  {
    slug: "afro-samurai",
    name: "武士阿非",
    description: "改编自同名作品的《武士阿非》（Afro Samurai）动作游戏移植与重编译项目合集。",
  },
  {
    slug: "atlus",
    name: "ATLUS",
    description: "ATLUS 发行作品的移植与重编译索引，当前收录《十三机兵防卫圈》（13 Sentinels: Aegis Rim）项目。",
  },
  {
    slug: "fast",
    name: "FAST",
    description: "Shin'en 开发的高速未来赛车系列（FAST），当前收录《FAST RMX》等作品的移植项目。",
  },
  {
    slug: "ico",
    name: "ICO",
    description: "《ICO》（古堡迷踪）相关的原生重编译与移植项目合集。",
  },
  {
    slug: "conan",
    name: "Conan",
    description: "《Conan》（2007 年动作游戏）相关的原生重编译与移植项目合集。",
  },
  {
    slug: "urban-chaos-riot-response",
    name: "Urban Chaos Riot Response",
    description: "《Urban Chaos Riot Response》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "crash-team-racing-nitro-fueled",
    name: "Crash Team Racing Nitro-Fueled",
    description: "《Crash Team Racing Nitro-Fueled》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "eternal-sonata",
    name: "Eternal Sonata",
    description: "《Eternal Sonata》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "forza-motorsport-2",
    name: "Forza Motorsport 2",
    description: "《Forza Motorsport 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "double-s-t-e-a-l-the-second-clash",
    name: "Double-S.T.E.A.L: The Second Clash",
    description: "《Double-S.T.E.A.L: The Second Clash》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "resistance-2",
    name: "Resistance 2",
    description: "《Resistance 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ridge-racer-v",
    name: "Ridge Racer V",
    description: "《Ridge Racer V》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rockstar-games-presents-table-tennis",
    name: "Rockstar Games presents Table Tennis",
    description: "《Rockstar Games presents Table Tennis》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shenmue-i-and-ii",
    name: "Shenmue I & II",
    description: "《Shenmue I & II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "indiana-jones-and-the-emperor-s-tomb",
    name: "Indiana Jones and the Emperor's Tomb",
    description: "《Indiana Jones and the Emperor's Tomb》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "doom-2",
    name: "DOOM",
    description: "《DOOM》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "naruto-the-broken-bond",
    name: "Naruto: The Broken Bond",
    description: "《Naruto: The Broken Bond》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "peggle-deluxe",
    name: "Peggle Deluxe",
    description: "《Peggle Deluxe》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "naruto-x-boruto-ultimate-ninja-storm-connections",
    name: "Naruto x Boruto: Ultimate Ninja Storm Connections",
    description: "《Naruto x Boruto: Ultimate Ninja Storm Connections》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "battletech",
    name: "BattleTech",
    description: "《BattleTech》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kingdom-under-fire-heroes",
    name: "Kingdom Under Fire: Heroes",
    description: "《Kingdom Under Fire: Heroes》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "samurai-shodown-2",
    name: "Samurai Shodown",
    description: "《Samurai Shodown》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "metal-marines",
    name: "Metal Marines",
    description: "《Metal Marines》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nuclear-strike",
    name: "Nuclear Strike",
    description: "《Nuclear Strike》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nhl-2k8",
    name: "NHL 2K8",
    description: "《NHL 2K8》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spaceengine",
    name: "SpaceEngine",
    description: "《SpaceEngine》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "castle-of-illusion",
    name: "Castle of Illusion",
    description: "《Castle of Illusion》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chaos-break",
    name: "Chaos Break",
    description: "《Chaos Break》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "countdown-vampires",
    name: "Countdown Vampires",
    description: "《Countdown Vampires》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bayonetta-2",
    name: "Bayonetta",
    description: "《Bayonetta》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-elder-scrolls-adventures-redguard",
    name: "The Elder Scrolls Adventures: Redguard",
    description: "《The Elder Scrolls Adventures: Redguard》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-simpsons-hit-and-run",
    name: "The Simpsons: Hit & Run",
    description: "《The Simpsons: Hit & Run》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "technomage",
    name: "TechnoMage",
    description: "《TechnoMage》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "conduit",
    name: "Conduit",
    description: "《Conduit》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "resident-evil-2",
    name: "Resident Evil",
    description: "《Resident Evil》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wizard-s-harmony",
    name: "Wizard's Harmony",
    description: "《Wizard's Harmony》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tactics-ogre-2",
    name: "Tactics Ogre",
    description: "《Tactics Ogre》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "final-fantasy-origins",
    name: "Final Fantasy Origins",
    description: "《Final Fantasy Origins》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wario-land-4",
    name: "Wario Land 4",
    description: "《Wario Land 4》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "porsche-challenge",
    name: "Porsche Challenge",
    description: "《Porsche Challenge》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cool-boarders-2001",
    name: "Cool Boarders 2001",
    description: "《Cool Boarders 2001》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nhl-rock-the-rink",
    name: "NHL Rock the Rink",
    description: "《NHL Rock the Rink》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "racing-lagoon",
    name: "Racing Lagoon",
    description: "《Racing Lagoon》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tomba-2-the-evil-swine-return",
    name: "Tomba! 2: The Evil Swine Return",
    description: "《Tomba! 2: The Evil Swine Return》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rock-n-roll-racing",
    name: "Rock N' Roll Racing",
    description: "《Rock N' Roll Racing》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "breath-of-fire-ii",
    name: "Breath of Fire II",
    description: "《Breath of Fire II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "skullmonkeys",
    name: "Skullmonkeys",
    description: "《Skullmonkeys》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "worms-revolution",
    name: "Worms Revolution",
    description: "《Worms Revolution》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shogo-mobile-armor-division",
    name: "Shogo: Mobile Armor Division",
    description: "《Shogo: Mobile Armor Division》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sly-3-honor-among-thieves",
    name: "Sly 3: Honor Among Thieves",
    description: "《Sly 3: Honor Among Thieves》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "quackattack",
    name: "QuackAttack",
    description: "《QuackAttack》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "project-delta",
    name: "Project Delta",
    description: "《Project Delta》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "from-dust",
    name: "From Dust",
    description: "《From Dust》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "urban-pirate",
    name: "Urban Pirate",
    description: "《Urban Pirate》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "alien-shooter",
    name: "Alien Shooter",
    description: "《Alien Shooter》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "digimon-story-time-stranger",
    name: "Digimon Story: Time Stranger",
    description: "《Digimon Story: Time Stranger》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cozy-grove",
    name: "Cozy Grove",
    description: "《Cozy Grove》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "naruto-ultimate-ninja-storm",
    name: "Naruto: Ultimate Ninja Storm",
    description: "《Naruto: Ultimate Ninja Storm》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dustbowl",
    name: "Dustbowl",
    description: "《Dustbowl》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fable-ii-pub-games",
    name: "Fable II Pub Games",
    description: "《Fable II Pub Games》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "guitar-hero-world-tour",
    name: "Guitar Hero World Tour",
    description: "《Guitar Hero World Tour》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "little-big-adventure",
    name: "Little Big Adventure",
    description: "《Little Big Adventure》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "far-cry-3",
    name: "Far Cry 3",
    description: "《Far Cry 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "driver-2",
    name: "Driver 2",
    description: "《Driver 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "final-fantasy-mystic-quest",
    name: "Final Fantasy: Mystic Quest",
    description: "《Final Fantasy: Mystic Quest》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "street-fighter-ex-plus-alpha",
    name: "Street Fighter EX Plus Alpha",
    description: "《Street Fighter EX Plus Alpha》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "yakuza-2",
    name: "Yakuza",
    description: "《Yakuza》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "toca-race-driver-3",
    name: "TOCA Race Driver 3",
    description: "《TOCA Race Driver 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "evil-dead-hail-to-the-king",
    name: "Evil Dead: Hail to the King",
    description: "《Evil Dead: Hail to the King》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tom-clancy-s-rainbow-six-3",
    name: "Tom Clancy's Rainbow Six 3",
    description: "《Tom Clancy's Rainbow Six 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "serious-sam-2",
    name: "Serious Sam",
    description: "《Serious Sam》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "demon-s-crest",
    name: "Demon's Crest",
    description: "《Demon's Crest》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ice-age-2-the-meltdown",
    name: "Ice Age 2: The Meltdown",
    description: "《Ice Age 2: The Meltdown》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gladius",
    name: "Gladius",
    description: "《Gladius》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-new-tetris",
    name: "The New Tetris",
    description: "《The New Tetris》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sled-storm",
    name: "Sled Storm",
    description: "《Sled Storm》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "akuji-the-heartless",
    name: "Akuji the Heartless",
    description: "《Akuji the Heartless》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "harvest-moon-a-wonderful-life-special-edition",
    name: "Harvest Moon: A Wonderful Life: Special Edition",
    description: "《Harvest Moon: A Wonderful Life: Special Edition》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bust-a-groove-2",
    name: "Bust A Groove 2",
    description: "《Bust A Groove 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "haven-call-of-the-king",
    name: "Haven: Call of the King",
    description: "《Haven: Call of the King》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "battle-hunter",
    name: "Battle Hunter",
    description: "《Battle Hunter》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "need-for-speed-ii",
    name: "Need for Speed II",
    description: "《Need for Speed II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dead-or-alive-2",
    name: "Dead or Alive",
    description: "《Dead or Alive》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "clock-tower",
    name: "Clock Tower",
    description: "《Clock Tower》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-tennis",
    name: "Super Tennis",
    description: "《Super Tennis》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kirby-s-dream-land-3",
    name: "Kirby's Dream Land 3",
    description: "《Kirby's Dream Land 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shadowrun",
    name: "Shadowrun",
    description: "《Shadowrun》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pro-evolution-soccer-6",
    name: "Pro Evolution Soccer 6",
    description: "《Pro Evolution Soccer 6》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "devil-kings",
    name: "Devil Kings",
    description: "《Devil Kings》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "front-mission-3",
    name: "Front Mission 3",
    description: "《Front Mission 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "overblood",
    name: "OverBlood",
    description: "《OverBlood》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chameleon-twist-2",
    name: "Chameleon Twist 2",
    description: "《Chameleon Twist 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "final-fantasy-tactics-a2-grimoire-of-the-rift",
    name: "Final Fantasy Tactics A2: Grimoire of the Rift",
    description: "《Final Fantasy Tactics A2: Grimoire of the Rift》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nascar-heat-2002",
    name: "NASCAR Heat 2002",
    description: "《NASCAR Heat 2002》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hotel-dusk-room-215",
    name: "Hotel Dusk: Room 215",
    description: "《Hotel Dusk: Room 215》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fossil-fighters-champions",
    name: "Fossil Fighters Champions",
    description: "《Fossil Fighters Champions》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "destroy-all-humans-big-willy-unleashed",
    name: "Destroy All Humans! Big Willy Unleashed",
    description: "《Destroy All Humans! Big Willy Unleashed》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "virtual-on-cyber-troopers",
    name: "Virtual On: Cyber Troopers",
    description: "《Virtual On: Cyber Troopers》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "magic-carpet",
    name: "Magic Carpet",
    description: "《Magic Carpet》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pilotwings-2",
    name: "Pilotwings",
    description: "《Pilotwings》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nascar-rumble",
    name: "NASCAR Rumble",
    description: "《NASCAR Rumble》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shadow-hearts-covenant",
    name: "Shadow Hearts: Covenant",
    description: "《Shadow Hearts: Covenant》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jikkyou-oshaberi-parodius",
    name: "Jikkyou Oshaberi Parodius",
    description: "《Jikkyou Oshaberi Parodius》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wayne-s-world",
    name: "Wayne's World",
    description: "《Wayne's World》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "eternal-ring",
    name: "Eternal Ring",
    description: "《Eternal Ring》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ms-saga-a-new-dawn",
    name: "MS Saga: A New Dawn",
    description: "《MS Saga: A New Dawn》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "forsaken",
    name: "Forsaken",
    description: "《Forsaken》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "destruction-derby",
    name: "Destruction Derby",
    description: "《Destruction Derby》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-army-war",
    name: "Super Army War",
    description: "《Super Army War》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "crash-bandicoot-2-n-tranced",
    name: "Crash Bandicoot 2: N-Tranced",
    description: "《Crash Bandicoot 2: N-Tranced》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-legend-of-dragoon",
    name: "The Legend of Dragoon",
    description: "《The Legend of Dragoon》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "monster-hunter-tri",
    name: "Monster Hunter Tri",
    description: "《Monster Hunter Tri》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mischief-makers",
    name: "Mischief Makers",
    description: "《Mischief Makers》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "smash-t-v",
    name: "Smash T.V.",
    description: "《Smash T.V.》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "harvest-moon-magical-melody",
    name: "Harvest Moon: Magical Melody",
    description: "《Harvest Moon: Magical Melody》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "phantom-dust",
    name: "Phantom Dust",
    description: "《Phantom Dust》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "resident-evil-outbreak-file-2",
    name: "Resident Evil: Outbreak: File 2",
    description: "《Resident Evil: Outbreak: File 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lagoon",
    name: "Lagoon",
    description: "《Lagoon》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "glover",
    name: "Glover",
    description: "《Glover》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "earthworm-jim-2",
    name: "Earthworm Jim 2",
    description: "《Earthworm Jim 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "maximo-ghosts-to-glory",
    name: "Maximo: Ghosts to Glory",
    description: "《Maximo: Ghosts to Glory》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-bomberman-5",
    name: "Super Bomberman 5",
    description: "《Super Bomberman 5》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "x-men-origins-wolverine",
    name: "X-Men Origins: Wolverine",
    description: "《X-Men Origins: Wolverine》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ducktales",
    name: "DuckTales",
    description: "《DuckTales》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "1080-snowboarding",
    name: "1080 Snowboarding",
    description: "《1080 Snowboarding》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "eternal-poison",
    name: "Eternal Poison",
    description: "《Eternal Poison》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "yakuza-2-2",
    name: "Yakuza 2",
    description: "《Yakuza 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-matrix-path-of-neo",
    name: "The Matrix: Path of Neo",
    description: "《The Matrix: Path of Neo》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-bomberman",
    name: "Super Bomberman",
    description: "《Super Bomberman》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "scooby-doo-mystery-mayhem",
    name: "Scooby-Doo! Mystery Mayhem",
    description: "《Scooby-Doo! Mystery Mayhem》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "conflict-global-terror",
    name: "Conflict: Global Terror",
    description: "《Conflict: Global Terror》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "i-ninja",
    name: "I-Ninja",
    description: "《I-Ninja》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mega-man-8",
    name: "Mega Man 8",
    description: "《Mega Man 8》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mortal-kombat-armageddon",
    name: "Mortal Kombat: Armageddon",
    description: "《Mortal Kombat: Armageddon》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "puyo-puyo-box",
    name: "Puyo Puyo Box",
    description: "《Puyo Puyo Box》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "um-jammer-lammy",
    name: "Um Jammer Lammy",
    description: "《Um Jammer Lammy》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "clock-tower-3",
    name: "Clock Tower 3",
    description: "《Clock Tower 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "godzilla-save-the-earth",
    name: "Godzilla: Save the Earth",
    description: "《Godzilla: Save the Earth》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kya-dark-lineage",
    name: "Kya: Dark Lineage",
    description: "《Kya: Dark Lineage》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fifa-street-2",
    name: "FIFA Street 2",
    description: "《FIFA Street 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jungle-strike",
    name: "Jungle Strike",
    description: "《Jungle Strike》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-king-of-fighters-neowave",
    name: "The King of Fighters: Neowave",
    description: "《The King of Fighters: Neowave》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mad-dash-racing",
    name: "Mad Dash Racing",
    description: "《Mad Dash Racing》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "indiana-jones-and-the-infernal-machine",
    name: "Indiana Jones and the Infernal Machine",
    description: "《Indiana Jones and the Infernal Machine》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-star-wars",
    name: "Super Star Wars",
    description: "《Super Star Wars》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "contra-iii-the-alien-wars",
    name: "Contra III: The Alien Wars",
    description: "《Contra III: The Alien Wars》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "advance-wars-dual-strike",
    name: "Advance Wars: Dual Strike",
    description: "《Advance Wars: Dual Strike》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "theme-park-world",
    name: "Theme Park World",
    description: "《Theme Park World》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tony-hawk-s-underground-2",
    name: "Tony Hawk's Underground 2",
    description: "《Tony Hawk's Underground 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kartia-the-word-of-fate",
    name: "Kartia: The Word of Fate",
    description: "《Kartia: The Word of Fate》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "prince-of-persia-warrior-within",
    name: "Prince of Persia: Warrior Within",
    description: "《Prince of Persia: Warrior Within》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "test-drive-6",
    name: "Test Drive 6",
    description: "《Test Drive 6》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "green-lantern-rise-of-the-manhunters",
    name: "Green Lantern: Rise of the Manhunters",
    description: "《Green Lantern: Rise of the Manhunters》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "worms-world-party",
    name: "Worms: World Party",
    description: "《Worms: World Party》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wild-arms-3",
    name: "Wild Arms 3",
    description: "《Wild Arms 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "california-speed",
    name: "California Speed",
    description: "《California Speed》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "street-fighter-ii",
    name: "Street Fighter II",
    description: "《Street Fighter II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "links-2004",
    name: "Links 2004",
    description: "《Links 2004》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "virtua-cop-2",
    name: "Virtua Cop",
    description: "《Virtua Cop》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kowloon-s-gate",
    name: "Kowloon's Gate",
    description: "《Kowloon's Gate》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "castlevania-portrait-of-ruin",
    name: "Castlevania: Portrait of Ruin",
    description: "《Castlevania: Portrait of Ruin》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cool-boarders-2",
    name: "Cool Boarders 2",
    description: "《Cool Boarders 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "thunder-force-v",
    name: "Thunder Force V",
    description: "《Thunder Force V》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ben-10-alien-force",
    name: "Ben 10: Alien Force",
    description: "《Ben 10: Alien Force》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mega-man-x8",
    name: "Mega Man X8",
    description: "《Mega Man X8》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "redcard-20-03",
    name: "RedCard 20-03",
    description: "《RedCard 20-03》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "astro-boy-omega-factor",
    name: "Astro Boy: Omega Factor",
    description: "《Astro Boy: Omega Factor》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ogre-battle-the-march-of-the-black-queen",
    name: "Ogre Battle: The March of the Black Queen",
    description: "《Ogre Battle: The March of the Black Queen》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pro-pinball-timeshock",
    name: "Pro Pinball: Timeshock!",
    description: "《Pro Pinball: Timeshock!》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ms-pac-man-maze-madness",
    name: "Ms. Pac-Man Maze Madness",
    description: "《Ms. Pac-Man Maze Madness》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ncaa-football-06",
    name: "NCAA Football 06",
    description: "《NCAA Football 06》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-street-fighter-ii",
    name: "Super Street Fighter II",
    description: "《Super Street Fighter II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-fifth-element",
    name: "The Fifth Element",
    description: "《The Fifth Element》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spawn-in-the-demon-s-hand",
    name: "Spawn: In the Demon's Hand",
    description: "《Spawn: In the Demon's Hand》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "f-zero-gp-legend",
    name: "F-Zero: GP Legend",
    description: "《F-Zero: GP Legend》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "garou-mark-of-the-wolves",
    name: "Garou: Mark of the Wolves",
    description: "《Garou: Mark of the Wolves》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "psychic-detective",
    name: "Psychic Detective",
    description: "《Psychic Detective》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bubsy-3d-furbitten-planet",
    name: "Bubsy 3D: Furbitten Planet",
    description: "《Bubsy 3D: Furbitten Planet》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chibi-robo-zip-lash",
    name: "Chibi-Robo! Zip Lash",
    description: "《Chibi-Robo! Zip Lash》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hamtaro-ham-ham-heartbreak",
    name: "Hamtaro: Ham-Ham Heartbreak",
    description: "《Hamtaro: Ham-Ham Heartbreak》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-incredibles-rise-of-the-underminer",
    name: "The Incredibles: Rise of the Underminer",
    description: "《The Incredibles: Rise of the Underminer》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pop-n-tanks",
    name: "Pop'n Tanks!",
    description: "《Pop'n Tanks!》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tiger-woods-pga-tour-2005",
    name: "Tiger Woods PGA Tour 2005",
    description: "《Tiger Woods PGA Tour 2005》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "digimon-world-ds",
    name: "Digimon World DS",
    description: "《Digimon World DS》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "manhunt-2",
    name: "Manhunt 2",
    description: "《Manhunt 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "galerians-ash",
    name: "Galerians: Ash",
    description: "《Galerians: Ash》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "destroy-all-humans-2",
    name: "Destroy All Humans! 2",
    description: "《Destroy All Humans! 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "saint-seiya-the-sanctuary",
    name: "Saint Seiya: The Sanctuary",
    description: "《Saint Seiya: The Sanctuary》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fire-emblem-2",
    name: "Fire Emblem",
    description: "《Fire Emblem》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "onimusha-3-demon-siege",
    name: "Onimusha 3: Demon Siege",
    description: "《Onimusha 3: Demon Siege》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "turrican",
    name: "Turrican",
    description: "《Turrican》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-terminator-dawn-of-fate",
    name: "The Terminator: Dawn of Fate",
    description: "《The Terminator: Dawn of Fate》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "star-wars-jedi-starfighter",
    name: "Star Wars: Jedi Starfighter",
    description: "《Star Wars: Jedi Starfighter》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "star-ocean-2",
    name: "Star Ocean",
    description: "《Star Ocean》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tomodachi-collection",
    name: "Tomodachi Collection",
    description: "《Tomodachi Collection》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "frogger-beyond",
    name: "Frogger Beyond",
    description: "《Frogger Beyond》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "frogger-ancient-shadow",
    name: "Frogger: Ancient Shadow",
    description: "《Frogger: Ancient Shadow》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "metal-gear-solid-vr-missions",
    name: "Metal Gear Solid: VR Missions",
    description: "《Metal Gear Solid: VR Missions》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kessen",
    name: "Kessen",
    description: "《Kessen》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dave-mirra-freestyle-bmx-maximum-remix",
    name: "Dave Mirra Freestyle BMX: Maximum Remix",
    description: "《Dave Mirra Freestyle BMX: Maximum Remix》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "motor-toon-grand-prix",
    name: "Motor Toon Grand Prix",
    description: "《Motor Toon Grand Prix》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "contra-shattered-soldier",
    name: "Contra: Shattered Soldier",
    description: "《Contra: Shattered Soldier》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "guilty-gear-x-plus",
    name: "Guilty Gear X Plus",
    description: "《Guilty Gear X Plus》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bit-trip-saga",
    name: "Bit.Trip Saga",
    description: "《Bit.Trip Saga》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wing-commander",
    name: "Wing Commander",
    description: "《Wing Commander》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cyberbots-fullmetal-madness",
    name: "Cyberbots: Fullmetal Madness",
    description: "《Cyberbots: Fullmetal Madness》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "deception-iii-dark-delusion",
    name: "Deception III: Dark Delusion",
    description: "《Deception III: Dark Delusion》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tiny-toon-adventures-the-great-beanstalk",
    name: "Tiny Toon Adventures: The Great Beanstalk",
    description: "《Tiny Toon Adventures: The Great Beanstalk》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tiny-toon-adventures-plucky-s-big-adventure",
    name: "Tiny Toon Adventures: Plucky's Big Adventure",
    description: "《Tiny Toon Adventures: Plucky's Big Adventure》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mvp-06-ncaa-baseball",
    name: "MVP 06 NCAA Baseball",
    description: "《MVP 06 NCAA Baseball》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rescue-shot",
    name: "Rescue Shot",
    description: "《Rescue Shot》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "street-fighter-alpha-warriors-dreams",
    name: "Street Fighter Alpha: Warriors' Dreams",
    description: "《Street Fighter Alpha: Warriors' Dreams》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "persona-2",
    name: "Persona",
    description: "《Persona》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chronicles-of-the-sword",
    name: "Chronicles of the Sword",
    description: "《Chronicles of the Sword》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "goemon-s-great-adventure",
    name: "Goemon's Great Adventure",
    description: "《Goemon's Great Adventure》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "new-super-mario-bros",
    name: "New Super Mario Bros.",
    description: "《New Super Mario Bros.》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tales-of-destiny",
    name: "Tales of Destiny",
    description: "《Tales of Destiny》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "puchi-carat",
    name: "Puchi Carat",
    description: "《Puchi Carat》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-king-of-fighters-2003",
    name: "The King of Fighters 2003",
    description: "《The King of Fighters 2003》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "cannon-spike",
    name: "Cannon Spike",
    description: "《Cannon Spike》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ehrgeiz-god-bless-the-ring",
    name: "Ehrgeiz: God Bless the Ring",
    description: "《Ehrgeiz: God Bless the Ring》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "timesplitters-2",
    name: "TimeSplitters",
    description: "《TimeSplitters》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tintin-destination-adventure",
    name: "Tintin: Destination Adventure",
    description: "《Tintin: Destination Adventure》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "samurai-western",
    name: "Samurai Western",
    description: "《Samurai Western》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "darkstalkers-the-night-warriors",
    name: "Darkstalkers: The Night Warriors",
    description: "《Darkstalkers: The Night Warriors》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "thunder-force-v-perfect-system",
    name: "Thunder Force V: Perfect System",
    description: "《Thunder Force V: Perfect System》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-bomberman-4",
    name: "Super Bomberman 4",
    description: "《Super Bomberman 4》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "contra-legacy-of-war",
    name: "Contra: Legacy of War",
    description: "《Contra: Legacy of War》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wing-commander-iv-the-price-of-freedom",
    name: "Wing Commander IV: The Price of Freedom",
    description: "《Wing Commander IV: The Price of Freedom》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "battle-arena-toshinden-3",
    name: "Battle Arena Toshinden 3",
    description: "《Battle Arena Toshinden 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "elemental-gearbolt",
    name: "Elemental Gearbolt",
    description: "《Elemental Gearbolt》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "x-men-mutant-academy",
    name: "X-Men: Mutant Academy",
    description: "《X-Men: Mutant Academy》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blues-brothers-2000",
    name: "Blues Brothers 2000",
    description: "《Blues Brothers 2000》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "harvest-moon-ds-sunshine-islands",
    name: "Harvest Moon DS: Sunshine Islands",
    description: "《Harvest Moon DS: Sunshine Islands》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "star-soldier-vanishing-earth",
    name: "Star Soldier: Vanishing Earth",
    description: "《Star Soldier: Vanishing Earth》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spyro-shadow-legacy",
    name: "Spyro: Shadow Legacy",
    description: "《Spyro: Shadow Legacy》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shining-the-holy-ark",
    name: "Shining the Holy Ark",
    description: "《Shining the Holy Ark》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "enemy-zero",
    name: "Enemy Zero",
    description: "《Enemy Zero》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kileak-the-dna-imperative",
    name: "Kileak: The DNA Imperative",
    description: "《Kileak: The DNA Imperative》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "maximum-chase",
    name: "Maximum Chase",
    description: "《Maximum Chase》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "007-quantum-of-solace",
    name: "007: Quantum of Solace",
    description: "《007: Quantum of Solace》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "knack-ii",
    name: "Knack II",
    description: "《Knack II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "naruto-shippuden-ultimate-ninja-storm-2",
    name: "Naruto Shippuden: Ultimate Ninja Storm 2",
    description: "《Naruto Shippuden: Ultimate Ninja Storm 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "naruto-shippuden-ultimate-ninja-storm-revolution",
    name: "Naruto Shippuden: Ultimate Ninja Storm Revolution",
    description: "《Naruto Shippuden: Ultimate Ninja Storm Revolution》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "armored-core-3",
    name: "Armored Core 3",
    description: "《Armored Core 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dino-crisis-3",
    name: "Dino Crisis 3",
    description: "《Dino Crisis 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mega-man-9",
    name: "Mega Man 9",
    description: "《Mega Man 9》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "monster-lab",
    name: "Monster Lab",
    description: "《Monster Lab》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fifa-road-to-world-cup-98",
    name: "FIFA: Road to World Cup 98",
    description: "《FIFA: Road to World Cup 98》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nine-sols",
    name: "Nine Sols",
    description: "《Nine Sols》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lego-the-lord-of-the-rings",
    name: "LEGO The Lord of the Rings",
    description: "《LEGO The Lord of the Rings》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fifa-2000",
    name: "FIFA 2000",
    description: "《FIFA 2000》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "disney-princess-enchanted-journey",
    name: "Disney Princess: Enchanted Journey",
    description: "《Disney Princess: Enchanted Journey》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "zoids-saga",
    name: "Zoids Saga",
    description: "《Zoids Saga》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rise-of-nations-extended-edition",
    name: "Rise of Nations: Extended Edition",
    description: "《Rise of Nations: Extended Edition》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "skate-it",
    name: "Skate It",
    description: "《Skate It》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "final-fantasy-iv-the-after-years",
    name: "Final Fantasy IV: The After Years",
    description: "《Final Fantasy IV: The After Years》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lost-eden",
    name: "Lost Eden",
    description: "《Lost Eden》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "black-and-bruised",
    name: "Black & Bruised",
    description: "《Black & Bruised》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "red-faction-guerrilla-re-mars-tered",
    name: "Red Faction Guerrilla Re-Mars-tered",
    description: "《Red Faction Guerrilla Re-Mars-tered》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-maw",
    name: "The Maw",
    description: "《The Maw》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nba-unrivaled",
    name: "NBA Unrivaled",
    description: "《NBA Unrivaled》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-last-blade-2",
    name: "The Last Blade 2",
    description: "《The Last Blade 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "terminator-2-d-no-fate",
    name: "Terminator 2 D: NO FATE",
    description: "《Terminator 2 D: NO FATE》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fable-iii",
    name: "Fable III",
    description: "《Fable III》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "call-of-juarez",
    name: "Call of Juarez",
    description: "《Call of Juarez》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ncaa-football-10",
    name: "NCAA Football 10",
    description: "《NCAA Football 10》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dead-ball-zone",
    name: "Dead Ball Zone",
    description: "《Dead Ball Zone》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tom-clancy-s-ghost-recon-advanced-warfighter",
    name: "Tom Clancy's Ghost Recon Advanced Warfighter",
    description: "《Tom Clancy's Ghost Recon Advanced Warfighter》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "marvel-vs-capcom-2",
    name: "Marvel vs. Capcom 2",
    description: "《Marvel vs. Capcom 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-monkey-ball-2",
    name: "Super Monkey Ball",
    description: "《Super Monkey Ball》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "yoshis-cookie",
    name: "Yoshi's Cookie",
    description: "《Yoshi's Cookie》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "xenoblade-chronicles",
    name: "Xenoblade Chronicles",
    description: "《Xenoblade Chronicles》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "harvest-moon-2",
    name: "Harvest Moon",
    description: "《Harvest Moon》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rumble-racing",
    name: "Rumble Racing",
    description: "《Rumble Racing》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dead-space-extraction",
    name: "Dead Space: Extraction",
    description: "《Dead Space: Extraction》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "metal-max-3",
    name: "Metal Max 3",
    description: "《Metal Max 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fuzion-frenzy",
    name: "Fuzion Frenzy",
    description: "《Fuzion Frenzy》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rugrats-scavenger-hunt",
    name: "Rugrats: Scavenger Hunt",
    description: "《Rugrats: Scavenger Hunt》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "alien-crush-returns",
    name: "Alien Crush Returns",
    description: "《Alien Crush Returns》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wetrix",
    name: "Wetrix",
    description: "《Wetrix》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "froggers-adventures-temple-of-the-frog",
    name: "Frogger's Adventures: Temple of the Frog",
    description: "《Frogger's Adventures: Temple of the Frog》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "muppet-monster-adventure",
    name: "Muppet Monster Adventure",
    description: "《Muppet Monster Adventure》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blazing-dragons",
    name: "Blazing Dragons",
    description: "《Blazing Dragons》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-misadventures-of-tron-bonne",
    name: "The Misadventures of Tron Bonne",
    description: "《The Misadventures of Tron Bonne》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lost-in-shadow",
    name: "Lost in Shadow",
    description: "《Lost in Shadow》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mojo",
    name: "Mojo!",
    description: "《Mojo!》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "atv-quad-power-racing-2",
    name: "ATV: Quad Power Racing 2",
    description: "《ATV: Quad Power Racing 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "final-fantasy-vi",
    name: "Final Fantasy VI",
    description: "《Final Fantasy VI》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-mummy",
    name: "The Mummy",
    description: "《The Mummy》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "painter-momopie",
    name: "Painter Momopie",
    description: "《Painter Momopie》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bmx-xxx",
    name: "BMX XXX",
    description: "《BMX XXX》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "blade-ii",
    name: "Blade II",
    description: "《Blade II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ridge-racer-revolution",
    name: "Ridge Racer Revolution",
    description: "《Ridge Racer Revolution》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hyper-street-fighter-ii-the-anniversary-edition",
    name: "Hyper Street Fighter II: The Anniversary Edition",
    description: "《Hyper Street Fighter II: The Anniversary Edition》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-firemen",
    name: "The Firemen",
    description: "《The Firemen》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "catherine-2",
    name: "Catherine",
    description: "《Catherine》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "prince-of-persia-the-fallen-king",
    name: "Prince of Persia: The Fallen King",
    description: "《Prince of Persia: The Fallen King》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wcw-backstage-assault",
    name: "WCW Backstage Assault",
    description: "《WCW Backstage Assault》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "undead-knights",
    name: "Undead Knights",
    description: "《Undead Knights》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "onimusha-3",
    name: "Onimusha 3",
    description: "《Onimusha 3》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "samurai-warriors-2-empires",
    name: "Samurai Warriors 2: Empires",
    description: "《Samurai Warriors 2: Empires》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nba-live-97",
    name: "NBA Live 97",
    description: "《NBA Live 97》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "madagascar",
    name: "Madagascar",
    description: "《Madagascar》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "warioware-d-i-y",
    name: "WarioWare: D.I.Y.",
    description: "《WarioWare: D.I.Y.》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "princess-crown",
    name: "Princess Crown",
    description: "《Princess Crown》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "gitaroo-man",
    name: "Gitaroo Man",
    description: "《Gitaroo Man》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "taz-wanted",
    name: "Taz: Wanted",
    description: "《Taz: Wanted》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "need-for-speed-porsche-unleashed",
    name: "Need for Speed: Porsche Unleashed",
    description: "《Need for Speed: Porsche Unleashed》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "eragon",
    name: "Eragon",
    description: "《Eragon》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "need-for-speed-v-rally",
    name: "Need for Speed: V-Rally",
    description: "《Need for Speed: V-Rally》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "final-fight-2",
    name: "Final Fight 2",
    description: "《Final Fight 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "clock-tower-the-first-fear",
    name: "Clock Tower: The First Fear",
    description: "《Clock Tower: The First Fear》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "one",
    name: "One",
    description: "《One》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "grandia-2",
    name: "Grandia",
    description: "《Grandia》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "rodland",
    name: "Rodland",
    description: "《Rodland》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "darksiders-ii",
    name: "Darksiders II",
    description: "《Darksiders II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dynasty-warriors-5-empires",
    name: "Dynasty Warriors 5: Empires",
    description: "《Dynasty Warriors 5: Empires》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "garfield-a-tail-of-two-kitties",
    name: "Garfield: A Tail of Two Kitties",
    description: "《Garfield: A Tail of Two Kitties》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tales-of-eternia",
    name: "Tales of Eternia",
    description: "《Tales of Eternia》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "saiyuki-journey-west",
    name: "Saiyuki: Journey West",
    description: "《Saiyuki: Journey West》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kings-field-iv",
    name: "King's Field IV",
    description: "《King's Field IV》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mafia-2",
    name: "Mafia",
    description: "《Mafia》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "boom-blox",
    name: "Boom Blox",
    description: "《Boom Blox》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lunar-silver-star-story-complete",
    name: "Lunar: Silver Star Story Complete",
    description: "《Lunar: Silver Star Story Complete》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "klonoa-empire-of-dreams",
    name: "Klonoa: Empire of Dreams",
    description: "《Klonoa: Empire of Dreams》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shadow-of-memories",
    name: "Shadow of Memories",
    description: "《Shadow of Memories》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "crusaders-of-might-and-magic",
    name: "Crusaders of Might and Magic",
    description: "《Crusaders of Might and Magic》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "x-com-terror-from-the-deep",
    name: "X-COM: Terror from the Deep",
    description: "《X-COM: Terror from the Deep》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jackie-chan-adventures",
    name: "Jackie Chan Adventures",
    description: "《Jackie Chan Adventures》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fire-emblem-radiant-dawn",
    name: "Fire Emblem: Radiant Dawn",
    description: "《Fire Emblem: Radiant Dawn》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "scooby-doo-mystery",
    name: "Scooby-Doo Mystery",
    description: "《Scooby-Doo Mystery》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lego-racers",
    name: "LEGO Racers",
    description: "《LEGO Racers》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "yoshis-safari",
    name: "Yoshi's Safari",
    description: "《Yoshi's Safari》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chaos-legion",
    name: "Chaos Legion",
    description: "《Chaos Legion》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "pursuit-force",
    name: "Pursuit Force",
    description: "《Pursuit Force》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hagane-the-final-conflict",
    name: "Hagane: The Final Conflict",
    description: "《Hagane: The Final Conflict》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "freedom-fighters",
    name: "Freedom Fighters",
    description: "《Freedom Fighters》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "red-faction-ii",
    name: "Red Faction II",
    description: "《Red Faction II》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "harvest-moon-friends-of-mineral-town",
    name: "Harvest Moon: Friends of Mineral Town",
    description: "《Harvest Moon: Friends of Mineral Town》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "x2-wolverines-revenge",
    name: "X2: Wolverine's Revenge",
    description: "《X2: Wolverine's Revenge》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "guitar-rock-tour",
    name: "Guitar Rock Tour",
    description: "《Guitar Rock Tour》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "terranigma",
    name: "Terranigma",
    description: "《Terranigma》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "brain-challenge",
    name: "Brain Challenge",
    description: "《Brain Challenge》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "kings-field-iii",
    name: "King's Field III",
    description: "《King's Field III》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "penny-racers",
    name: "Penny Racers",
    description: "《Penny Racers》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "zumas-revenge",
    name: "Zuma's Revenge",
    description: "《Zuma's Revenge》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "chaos-control",
    name: "Chaos Control",
    description: "《Chaos Control》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "superman-64",
    name: "Superman 64",
    description: "《Superman 64》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "devil-may-cry-4",
    name: "Devil May Cry 4",
    description: "《Devil May Cry 4》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nascar-98",
    name: "NASCAR 98",
    description: "《NASCAR 98》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "aero-fighters-assault",
    name: "Aero Fighters Assault",
    description: "《Aero Fighters Assault》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mega-man-x7",
    name: "Mega Man X7",
    description: "《Mega Man X7》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spider-man-shattered-dimensions",
    name: "Spider-Man: Shattered Dimensions",
    description: "《Spider-Man: Shattered Dimensions》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "granny-chapter-two",
    name: "Granny: Chapter Two",
    description: "《Granny: Chapter Two》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "lego-the-hobbit",
    name: "LEGO® The Hobbit™",
    description: "《LEGO® The Hobbit™》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "fury-of-the-furries",
    name: "Fury of the Furries",
    description: "《Fury of the Furries》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "jagged-alliance-2",
    name: "Jagged Alliance 2",
    description: "《Jagged Alliance 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "tom-clancy-s-ghost-recon-advanced-warfighter-2",
    name: "Tom Clancy's Ghost Recon Advanced Warfighter 2",
    description: "《Tom Clancy's Ghost Recon Advanced Warfighter 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "odell-down-under",
    name: "Odell Down Under",
    description: "《Odell Down Under》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dark-sector",
    name: "Dark Sector",
    description: "《Dark Sector》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mercs",
    name: "Mercs",
    description: "《Mercs》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spyro-year-of-the-dragon",
    name: "Spyro: Year of the Dragon",
    description: "《Spyro: Year of the Dragon》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spyro-2-riptos-rage",
    name: "Spyro 2: Ripto's Rage!",
    description: "《Spyro 2: Ripto's Rage!》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "far-cry-instincts-evolution",
    name: "Far Cry Instincts: Evolution",
    description: "《Far Cry Instincts: Evolution》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "populous",
    name: "Populous",
    description: "《Populous》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "shaun-palmers-pro-snowboarder",
    name: "Shaun Palmer's Pro Snowboarder",
    description: "《Shaun Palmer's Pro Snowboarder》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "the-suffering-ties-that-bind",
    name: "The Suffering: Ties That Bind",
    description: "《The Suffering: Ties That Bind》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "sports-car-gt",
    name: "Sports Car GT",
    description: "《Sports Car GT》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "viewtiful-joe-revival",
    name: "Viewtiful Joe Revival",
    description: "《Viewtiful Joe Revival》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "bahamut-lagoon",
    name: "Bahamut Lagoon",
    description: "《Bahamut Lagoon》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ape-escape-2",
    name: "Ape Escape 2",
    description: "《Ape Escape 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "circuit-breakers",
    name: "Circuit Breakers",
    description: "《Circuit Breakers》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "spore-creatures",
    name: "Spore Creatures",
    description: "《Spore Creatures》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "south-park-rally",
    name: "South Park Rally",
    description: "《South Park Rally》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "nppl-championship-paintball-2009",
    name: "NPPL Championship Paintball 2009",
    description: "《NPPL Championship Paintball 2009》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "medal-of-honor-heroes-2",
    name: "Medal of Honor: Heroes 2",
    description: "《Medal of Honor: Heroes 2》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "super-puzzle-fighter-ii-turbo",
    name: "Super Puzzle Fighter II Turbo",
    description: "《Super Puzzle Fighter II Turbo》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hydro-thunder",
    name: "Hydro Thunder",
    description: "《Hydro Thunder》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "hyper-duel",
    name: "Hyper Duel",
    description: "《Hyper Duel》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "street-fighter-ii-turbo",
    name: "Street Fighter II Turbo",
    description: "《Street Fighter II Turbo》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "trackmania-nations-forever",
    name: "TrackMania Nations Forever",
    description: "《TrackMania Nations Forever》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "take-no-prisoners",
    name: "Take No Prisoners",
    description: "《Take No Prisoners》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "killzone-mercenary",
    name: "Killzone Mercenary",
    description: "《Killzone Mercenary》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "raiden-fighters-remix-collection",
    name: "RAIDEN FIGHTERS REMIX COLLECTION",
    description: "《RAIDEN FIGHTERS REMIX COLLECTION》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "desperados-wanted-dead-or-alive",
    name: "Desperados: Wanted Dead or Alive",
    description: "《Desperados: Wanted Dead or Alive》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "over-g-fighters",
    name: "Over G Fighters",
    description: "《Over G Fighters》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "old-school-rally",
    name: "Old School Rally",
    description: "《Old School Rally》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "mega-man-battle-and-chase",
    name: "Mega Man Battle & Chase",
    description: "《Mega Man Battle & Chase》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "dungeon-siege",
    name: "地牢围攻",
    description: "《地牢围攻》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "ghost-squad",
    name: "幽灵特警",
    description: "《幽灵特警》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "crimson-sea",
    name: "Crimson Sea",
    description: "《Crimson Sea》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "wanted-weapons-of-fate",
    name: "Wanted",
    description: "《Wanted》相关的原生重编译、反编译与移植项目合集。",
  },
  {
    slug: "omega-boost",
    name: "Omega Boost",
    description: "《Omega Boost》相关的原生重编译、反编译与移植项目合集。",
  },

  {
    slug: "bayonetta-origins-cereza-and-the-lost-demon",
    name: "Bayonetta Origins: Cereza and the Lost Demon",
    description: "《Bayonetta Origins: Cereza and the Lost Demon》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "formula-one-championship-edition",
    name: "Formula One Championship Edition",
    description: "《Formula One Championship Edition》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "king-s-field",
    name: "King's Field",
    description: "《国王密令》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "pikmin-4",
    name: "Pikmin 4",
    description: "《皮克敏 4》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "tatsunoko-vs-capcom-ultimate-all-stars",
    name: "Tatsunoko vs. Capcom: Ultimate All-Stars",
    description: "《龙之子对卡普空：终极全明星》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "arms",
    name: "ARMS",
    description: "《神臂斗士》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "ghostbusters-the-video-game",
    name: "Ghostbusters: The Video Game",
    description: "《捉鬼敢死队：电子游戏》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "mag",
    name: "MAG",
    description: "《MAG》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "nfl-blitz-2000",
    name: "NFL Blitz 2000",
    description: "《NFL Blitz 2000》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "phantasy-star-online-episode-3-c-a-r-d-revolution",
    name: "Phantasy Star Online Episode 3 C.A.R.D. Revolution",
    description: "《梦幻之星在线 Episode 3：卡片革命》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "phantasy-star-zero",
    name: "Phantasy Star Zero",
    description: "《梦幻之星 ZERO》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "sega-superstars-tennis",
    name: "Sega Superstars Tennis",
    description: "《世嘉全明星网球》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "toejam-earl-iii-mission-to-earth",
    name: "ToeJam & Earl III: Mission to Earth",
    description: "《ToeJam & Earl III: Mission to Earth》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "trauma-center-second-opinion",
    name: "Trauma Center: Second Opinion",
    description: "《超执刀：第二次诊断》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "tropico",
    name: "Tropico",
    description: "《海岛大亨》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "x-men-legends-ii-rise-of-apocalypse",
    name: "X-Men Legends II: Rise of Apocalypse",
    description: "《X 战警传奇 II：天启崛起》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "rocket-robot-on-wheels",
    name: "Rocket: Robot on Wheels",
    description: "《Rocket: Robot on Wheels》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "stuntman-ignition",
    name: "Stuntman: Ignition",
    description: "《特技车手：点火》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "lufia-ii-rise-of-the-sinistrals",
    name: "Lufia II: Rise of the Sinistrals",
    description: "《四狂神战记 II》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "noita",
    name: "Noita",
    description: "《Noita》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "steel-battalion",
    name: "Steel Battalion",
    description: "《重铁骑》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "planet-harriers",
    name: "Planet Harriers",
    description: "《Planet Harriers》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "super-stardust-hd",
    name: "Super Stardust HD",
    description: "《超级星尘 HD》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "tna-impact",
    name: "TNA iMPACT!",
    description: "《TNA iMPACT!》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "vigilante-8-arcade",
    name: "Vigilante 8 Arcade",
    description: "《Vigilante 8 Arcade》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "wwe-2k16",
    name: "WWE 2K16",
    description: "《WWE 2K16》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "flappy-bird",
    name: "Flappy Bird",
    description: "《像素鸟》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "virtua-cop-2-2",
    name: "Virtua Cop 2",
    description: "《VR 战警 2》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "black-white",
    name: "Black & White",
    description: "《黑与白》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "heavy-metal-fakk2",
    name: "Heavy Metal: FAKK2",
    description: "《Heavy Metal: F.A.K.K.2》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "rings-of-power",
    name: "Rings of Power",
    description: "《Rings of Power》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "too-human",
    name: "Too Human",
    description: "《Too Human》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "wizardry-8",
    name: "Wizardry 8",
    description: "《巫术 8》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "ace-combat-6-fires-of-liberation",
    name: "Ace Combat 6: Fires of Liberation",
    description: "《皇牌空战 6：解放之火》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "hollow-knight-silksong",
    name: "Hollow Knight: Silksong",
    description: "《空洞骑士：丝之歌》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "descent-3",
    name: "Descent 3",
    description: "《天旋地转 3》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "space-rangers-hd-a-war-apart",
    name: "Space Rangers HD: A War Apart",
    description: "《太空游侠 HD：战争拆分》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "starbound",
    name: "Starbound",
    description: "《星界边境》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "barony",
    name: "Barony",
    description: "《巴罗尼》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "fighting-layer",
    name: "Fighting Layer",
    description: "《格斗争霸》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "return-to-castle-wolfenstein",
    name: "Return to Castle Wolfenstein",
    description: "《重返德军总部》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "hollow-knight",
    name: "Hollow Knight",
    description: "《空洞骑士》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "abuse",
    name: "Abuse",
    description: "《Abuse》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "zombies-ate-my-neighbors",
    name: "Zombies Ate My Neighbors",
    description: "《僵尸吃掉了我的邻居》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "street-rod-2",
    name: "Street Rod 2",
    description: "《Street Rod 2》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "bugdom-2",
    name: "Bugdom 2",
    description: "《Bugdom 2》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "theme-hospital",
    name: "Theme Hospital",
    description: "《主题医院》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "duke-nukem-3d",
    name: "Duke Nukem 3D",
    description: "《毁灭公爵 3D》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "shadow-warrior",
    name: "Shadow Warrior",
    description: "《影子武士（1997）》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "witchaven",
    name: "Witchaven",
    description: "《Witchaven》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "splatterhouse",
    name: "Splatterhouse",
    description: "《腐尸之屋（2010）》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "terraria",
    name: "Terraria",
    description: "《泰拉瑞亚》相关作品的原生移植与重编译项目汇总。",
  },
  {
    slug: "adventure-island",
    name: "高桥名人冒险岛",
    description: "Hudson Soft 经典横版动作《冒险岛》（Adventure Island）系列相关作品的静态重编译与原生移植项目汇总。",
  },
  {
    slug: "duck-hunt-series",
    name: "打鸭子",
    description: "任天堂经典光线枪射击游戏《打鸭子》（Duck Hunt）的原生重编译与鼠标光枪映射项目汇总。",
  },
  {
    slug: "faxanadu",
    name: "Faxanadu",
    description: "Falcom《Dragon Slayer》衍生的横版动作 RPG《Faxanadu》的原生静态重编译项目汇总。",
  },
  {
    slug: "yoshi-puzzle",
    name: "Yoshi",
    description: "任天堂 1991 年推出的下落式益智游戏《Yoshi》（耀西 FC 益智版）相关重编译项目汇总。",
  },
  {
    slug: "super-dodge-ball",
    name: "Super Dodge Ball",
    description: "热血系列躲避球竞技游戏《Super Dodge Ball》（超级躲避球）的原生重编译项目汇总。",
  },
  {
    slug: "crystalis",
    name: "Crystalis",
    description: "SNK 经典动作角色扮演游戏《Crystalis》的原生静态重编译与 Mod 扩展项目汇总。",
  },
  {
    slug: "bubble-bobble",
    name: "泡泡龙",
    description: "TAITO 经典街机益智动作游戏《泡泡龙》（Bubble Bobble）的原生移植与重编译项目汇总。",
  },
  {
    slug: "monster-party",
    name: "Monster Party",
    description: "Bandai 发行的怪诞风 NES 动作游戏《Monster Party》的原生重编译项目汇总。",
  },
  {
    slug: "rushn-attack",
    name: "Rush'n Attack",
    description: "科乐美经典潜入动作游戏《Rush'n Attack》（绿色兵团）的原生重编译项目汇总。",
  },
  {
    slug: "friday-the-13th-series",
    name: "Friday the 13th",
    description: "LJN 发行、Atlus 开发的 NES 恐怖电影改编游戏《Friday the 13th》（十三号星期五）相关重编译项目汇总。",
  },
  {
    slug: "a-nightmare-on-elm-street",
    name: "A Nightmare on Elm Street",
    description: "Rare 开发的 NES 恐怖动作游戏《A Nightmare on Elm Street》（猛鬼街）相关重编译项目汇总。",
  },
  {
    slug: "in-pursuit-of-greed",
    name: "In Pursuit of Greed",
    description: "1995 年科幻第一人称射击游戏《In Pursuit of Greed》的源码移植与重实现项目汇总。",
  },
  {
    slug: "marble-blast-series",
    name: "Marble Blast",
    description: "GarageGames 物理滚球闯关游戏《Marble Blast》系列的重实现与逆向工程项目汇总。",
  },
  {
    slug: "marble-marcher",
    name: "Marble Marcher",
    description: "分形物理滚球游戏《Marble Marcher》的原版源码与社区增强版项目汇总。",
  },
  {
    slug: "caesar",
    name: "凯撒大帝",
    description: "凯撒大帝相关作品的原生引擎重实现与开源移植项目汇总。",
  },
  {
    slug: "rollercoaster-tycoon",
    name: "过山车大亨",
    description: "过山车大亨相关作品的原生引擎重实现与开源移植项目汇总。",
  },
  {
    slug: "openttd",
    name: "OpenTTD",
    description: "OpenTTD相关作品的原生引擎重实现与开源移植项目汇总。",
  },

  {
    slug: "shantae",
    name: "桑塔",
    description: "桑塔相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "jackal",
    name: "赤色要塞",
    description: "赤色要塞相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "ncaa-football",
    name: "NCAA Football",
    description: "NCAA Football相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "fat-princess",
    name: "胖公主",
    description: "胖公主相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "stranglehold",
    name: "Stranglehold",
    description: "Stranglehold相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "atv-offroad-fury",
    name: "ATV Offroad Fury",
    description: "ATV Offroad Fury相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "wakfu",
    name: "Wakfu",
    description: "Wakfu相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "doritos-crash-course",
    name: "Doritos Crash Course",
    description: "Doritos Crash Course相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "recca",
    name: "Recca",
    description: "Recca相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "crimsonland",
    name: "血腥大地",
    description: "血腥大地相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "cut-the-rope",
    name: "割绳子",
    description: "割绳子相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "chuchu-rocket",
    name: "ChuChu Rocket!",
    description: "ChuChu Rocket!相关游戏的原生移植与开源重实现项目汇总。",
  },

  {
    slug: "sheep-dog-n-wolf",
    name: "Sheep, Dog 'n' Wolf",
    description: "Sheep, Dog 'n' Wolf相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "shadow-of-the-beast",
    name: "Shadow of the Beast",
    description: "Shadow of the Beast相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "railroad-tycoon",
    name: "铁路大亨",
    description: "铁路大亨相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "makai-toushi-saga",
    name: "魔界塔士 SaGa",
    description: "魔界塔士 SaGa相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "chili-con-carnage",
    name: "Chili Con Carnage",
    description: "Chili Con Carnage相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "gt-64",
    name: "GT 64",
    description: "GT 64相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "the-lost-vikings",
    name: "失落的维京人",
    description: "失落的维京人相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "djmax",
    name: "DJMAX",
    description: "DJMAX相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "go-go-ackman",
    name: "Go Go Ackman",
    description: "Go Go Ackman相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "nights-journey",
    name: "NiGHTS",
    description: "NiGHTS相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "toca-race-driver",
    name: "TOCA Race Driver",
    description: "TOCA Race Driver相关游戏的原生移植与开源重实现项目汇总。",
  },

  {
    slug: "axelay",
    name: "Axelay",
    description: "Axelay相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "ganpuru",
    name: "Ganpuru",
    description: "Ganpuru相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "the-last-blade",
    name: "The Last Blade",
    description: "The Last Blade相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "manx-tt",
    name: "Manx TT",
    description: "Manx TT相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "blades-of-steel",
    name: "Blades of Steel",
    description: "Blades of Steel相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "sega-alien-storm",
    name: "异形风暴",
    description: "异形风暴相关游戏的原生移植与开源重实现项目汇总。",
  },

  {
    slug: "dance-central",
    name: "Dance Central",
    description: "Harmonix 推出的 Xbox Kinect 体感舞蹈游戏系列，本系列收录其 Milo 引擎反编译与跨平台原生移植项目。",
  },
  {
    slug: "barnyard",
    name: "疯狂农庄",
    description: "根据派拉蒙与尼克动画电影改编的游戏《Barnyard（疯狂农庄）》相关的引擎反编译与重实现项目。",
  },
  {
    slug: "de-blob",
    name: "de Blob",
    description: "Blue Tongue Entertainment 开发的色彩动作平台游戏《de Blob（颜料宝贝）》系列相关的引擎重实现与反编译项目。",
  },
  {
    slug: "matterfall",
    name: "Matterfall",
    description: "Housemarque 开发的 PS4 横版弹幕射击游戏《Matterfall》相关的原生 PC 移植项目。",
  },
  {
    slug: "fuel",
    name: "Fuel",
    description: "Asobo Studio 开发的开放世界越野竞速游戏《FUEL（2009）》相关的 PC 反编译项目。",
  },
  {
    slug: "hot-shots-golf",
    name: "大众高尔夫",
    description: "索尼日本工作室推出的 Everybody's Golf（大众高尔夫 / 热射高尔夫）体育系列相关移植项目。",
  },
  {
    slug: "dreams-to-reality",
    name: "Dreams to Reality",
    description: "Cryo Interactive 于 1997 年推出的奇幻冒险游戏《Dreams to Reality》相关重编译移植项目。",
  },
  {
    slug: "singularity",
    name: "Singularity",
    description: "Raven Software 开发的 FPS 游戏《Singularity（奇点，2010）》相关的重编译与跨平台移植项目。",
  },
  {
    slug: "full-spectrum-warrior",
    name: "Full Spectrum Warrior",
    description: "Pandemic Studios 开发的战术小队指挥射击游戏《Full Spectrum Warrior》系列相关的原生移植项目。",
  },
  {
    slug: "advanced-vg",
    name: "Advanced V.G.",
    description: "TGL 在 PlayStation 平台推出的美少女格斗游戏《Advanced V.G.》系列相关重编译项目。",
  },

  {
    slug: "lufia-series",
    name: "四狂神战记",
    description: "四狂神战记相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "london-seirei-tanteidan",
    name: "伦敦精灵侦探团",
    description: "伦敦精灵侦探团相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "amped",
    name: "Amped",
    description: "Amped相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "test-drive-2",
    name: "Test Drive",
    description: "Test Drive相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "ncaa-basketball",
    name: "NCAA Basketball",
    description: "NCAA Basketball相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "2xtreme-series",
    name: "2Xtreme",
    description: "2Xtreme相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "floigan-bros",
    name: "Floigan Bros.",
    description: "Floigan Bros.相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "montezuma",
    name: "Montezuma",
    description: "Montezuma相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "nascar-franchise",
    name: "NASCAR",
    description: "NASCAR相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "burgertime",
    name: "BurgerTime",
    description: "BurgerTime相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "dragons-lair",
    name: "Dragon's Lair",
    description: "Dragon's Lair相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "gyruss",
    name: "Gyruss",
    description: "Gyruss相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "lode-runner-series",
    name: "Lode Runner",
    description: "Lode Runner相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "martian-panic",
    name: "Martian Panic",
    description: "Martian Panic相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "pooyan",
    name: "Pooyan",
    description: "Pooyan相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "dead-block",
    name: "Dead Block",
    description: "Dead Block相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "policenauts",
    name: "Policenauts",
    description: "Policenauts相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "joe-montana",
    name: "Joe Montana",
    description: "Joe Montana相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "madden-nfl-2",
    name: "Madden NFL",
    description: "Madden NFL相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "anno-franchise",
    name: "纪元",
    description: "纪元相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "mechwarrior-2",
    name: "MechWarrior",
    description: "MechWarrior相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "rugby-world-cup",
    name: "Rugby World Cup",
    description: "Rugby World Cup相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "grand-slam-tennis",
    name: "大满贯网球",
    description: "大满贯网球相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "super-stardust",
    name: "Super Stardust",
    description: "Super Stardust相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "jojos-bizarre-adventure",
    name: "JOJO 的奇妙冒险",
    description: "JOJO 的奇妙冒险相关游戏的原生移植与开源重实现项目汇总。",
  },

  {
    slug: "knights-contract",
    name: "Knights Contract",
    description: "Knights Contract相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "wasteland",
    name: "废土",
    description: "废土相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "lunar-franchise",
    name: "Lunar",
    description: "Lunar相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "asterix-obelix",
    name: "Asterix & Obelix",
    description: "Asterix & Obelix相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "mx-vs-atv",
    name: "MX vs. ATV",
    description: "MX vs. ATV相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "toca",
    name: "TOCA",
    description: "TOCA相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "lost",
    name: "Lost",
    description: "Lost相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "happy-wars",
    name: "Happy Wars",
    description: "Happy Wars相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "uncharted-waters",
    name: "大航海时代",
    description: "大航海时代相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "viper-racing",
    name: "Viper Racing",
    description: "Viper Racing相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "battle-chess",
    name: "Battle Chess",
    description: "Battle Chess相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "rengoku",
    name: "Rengoku",
    description: "Rengoku相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "super-meat-boy",
    name: "Super Meat Boy",
    description: "Super Meat Boy相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "blazing-star-series",
    name: "Blazing Star",
    description: "Blazing Star相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "bloody-roar-2",
    name: "Bloody Roar",
    description: "Bloody Roar相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "giga-wing",
    name: "Giga Wing",
    description: "Giga Wing相关游戏的原生移植与开源重实现项目汇总。",
  },

  {
    slug: "monster-high",
    name: "Monster High",
    description: "Monster High相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "hugo-franchise",
    name: "Hugo",
    description: "Hugo相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "10000-bullets",
    name: "10,000 Bullets",
    description: "10,000 Bullets相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "super-baseball",
    name: "Super Baseball",
    description: "Super Baseball相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "magna-carta",
    name: "Magna Carta",
    description: "Magna Carta相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "enthusia",
    name: "Enthusia",
    description: "Enthusia相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "18-wheeler",
    name: "18 Wheeler",
    description: "18 Wheeler相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "barbie-series",
    name: "Barbie",
    description: "Barbie相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "gauntlet-franchise",
    name: "Gauntlet",
    description: "Gauntlet相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "3d-pixel-racing",
    name: "3D Pixel Racing",
    description: "3D Pixel Racing相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "shoot-many-robots",
    name: "Shoot Many Robots",
    description: "Shoot Many Robots相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "mickey-mouse",
    name: "Mickey Mouse",
    description: "Mickey Mouse相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "jimmy-neutron",
    name: "天才小子吉米",
    description: "天才小子吉米相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "twinbee-franchise",
    name: "兵蜂",
    description: "兵蜂相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "nhl-2k",
    name: "NHL 2K",
    description: "NHL 2K相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "battalion-wars",
    name: "Battalion Wars",
    description: "Battalion Wars相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "bionicle-franchise",
    name: "Bionicle",
    description: "Bionicle相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "finding-nemo-series",
    name: "海底总动员",
    description: "海底总动员相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "power-rangers",
    name: "Power Rangers",
    description: "Power Rangers相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "smash-court-tennis",
    name: "Smash Court Tennis",
    description: "Smash Court Tennis相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "11eyes-franchise",
    name: "11eyes",
    description: "11eyes相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "time-travelers-franchise",
    name: "Time Travelers",
    description: "Time Travelers相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "nintendogs-franchise",
    name: "任天狗",
    description: "任天狗相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "tales-of-phantasia",
    name: "Tales of Phantasia",
    description: "Tales of Phantasia相关游戏的原生移植与开源重实现项目汇总。",
  },

  {
    slug: "thrill-kill-series",
    name: "Thrill Kill",
    description: "Thrill Kill相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "danganronpa",
    name: "弹丸论破",
    description: "弹丸论破相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "date-a-live",
    name: "约会大作战",
    description: "约会大作战相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "kung-fu-panda",
    name: "功夫熊猫",
    description: "功夫熊猫相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "gradius-2",
    name: "Gradius",
    description: "Gradius相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "fracture-game",
    name: "Fracture",
    description: "Fracture相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "godzilla-franchise",
    name: "哥斯拉",
    description: "哥斯拉相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "pulseman",
    name: "Pulseman",
    description: "Pulseman相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "ready-2-rumble",
    name: "Ready 2 Rumble",
    description: "Ready 2 Rumble相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "vexx-series",
    name: "Vexx",
    description: "Vexx相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "roadkill-game",
    name: "RoadKill",
    description: "RoadKill相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "darkwing-duck-series",
    name: "怪鸭历险记",
    description: "怪鸭历险记相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "scar-racing",
    name: "SCAR",
    description: "SCAR相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "jet-set-radio-2",
    name: "Jet Set Radio",
    description: "Jet Set Radio相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "bodycount",
    name: "Bodycount",
    description: "Bodycount相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "nba-street-2",
    name: "NBA Street",
    description: "NBA Street相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "fifa-street",
    name: "FIFA Street",
    description: "FIFA Street相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "rogue-trip",
    name: "Rogue Trip",
    description: "Rogue Trip相关游戏的原生移植与开源重实现项目汇总。",
  },

  {
    slug: "ninety-nine-nights",
    name: "九十九夜",
    description: "九十九夜相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "starflight-series",
    name: "Starflight",
    description: "Starflight相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "enclave-series",
    name: "Enclave",
    description: "Enclave相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "sid-meiers-pirates-series",
    name: "席德·梅尔的海盗",
    description: "席德·梅尔的海盗相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "shadowgate-series",
    name: "暗影之门",
    description: "暗影之门相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "sweet-home-series",
    name: "甜蜜的家",
    description: "甜蜜的家相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "yo-noid-series",
    name: "Yo! Noid",
    description: "Yo! Noid相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "soul-blazer-series",
    name: "Soul Blazer",
    description: "Soul Blazer相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "plok-series",
    name: "Plok",
    description: "Plok相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "phalanx-series",
    name: "Phalanx",
    description: "Phalanx相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "the-addams-family-series",
    name: "亚当斯一家",
    description: "亚当斯一家相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "billy-and-mandy-series",
    name: "比利与曼迪的恐怖冒险",
    description: "比利与曼迪的恐怖冒险相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "unreal-championship-series",
    name: "Unreal Championship",
    description: "Unreal Championship相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "mlb-2k-series",
    name: "MLB 2K",
    description: "MLB 2K相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "ed-edd-n-eddy-series",
    name: "Ed, Edd n Eddy",
    description: "Ed, Edd n Eddy相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "hyperdimension-neptunia-series",
    name: "超次元游戏：海王星",
    description: "超次元游戏：海王星相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "jeanne-darc-series",
    name: "Jeanne d'Arc",
    description: "Jeanne d'Arc相关游戏的原生移植与开源重实现项目汇总。",
  },

  {
    slug: "greg-hastings-series",
    name: "Greg Hastings",
    description: "Greg Hastings相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "gumshoe-series",
    name: "Gumshoe",
    description: "Gumshoe相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "mega-man-battle-network",
    name: "Mega Man Battle Network",
    description: "Mega Man Battle Network相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "rollercoaster-world-series",
    name: "RollerCoaster World",
    description: "RollerCoaster World相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "g-nome-series",
    name: "G-Nome",
    description: "G-Nome相关游戏的原生移植与开源重实现项目汇总。",
  },
  {
    slug: "tsumu-light-series",
    name: "Tsumu Light",
    description: "Tsumu Light相关游戏的原生移植与开源重实现项目汇总。",
  },

  {
    slug: "dissidia-final-fantasy",
    name: "最终幻想：纷争",
    description: "《最终幻想：纷争》系列游戏的原生移植与静态重编译项目汇总。",
  },
  {
    slug: "paranoia-scape-series",
    name: "Paranoia Scape",
    description: "《Paranoia Scape》相关游戏的原生移植项目汇总。",
  },
  {
    slug: "wild-thornberrys-series",
    name: "The Wild Thornberrys",
    description: "The Wild Thornberrys 系列游戏的原生移植项目汇总。",
  },
  {
    slug: "trag-series",
    name: "T.R.A.G.",
    description: "T.R.A.G. 相关游戏的原生移植项目汇总。",
  },
  {
    slug: "zack-and-wiki-series",
    name: "扎克与维基",
    description: "《扎克与维基》相关游戏的原生移植项目汇总。",
  },
  {
    slug: "carnevil-series",
    name: "CarnEvil",
    description: "街机游戏《CarnEvil》的原生移植项目汇总。",
  },
  {
    slug: "hover-1995-series",
    name: "Hover!",
    description: "微软 1995 年《Hover!》相关原生移植项目汇总。",
  },
  {
    slug: "mechcommander-series",
    name: "机甲指挥官",
    description: "机甲指挥官（MechCommander）系列游戏的静态重编译与原生移植汇总。",
  },
  {
    slug: "gunman-chronicles-series",
    name: "枪手编年史",
    description: "《Gunman Chronicles》相关原生移植项目汇总。",
  },
  {
    slug: "corridor-7-series",
    name: "7 号走廊",
    description: "《Corridor 7》相关静态重编译项目汇总。",
  },
  {
    slug: "afterlife-1996-series",
    name: "Afterlife",
    description: "LucasArts《Afterlife》相关静态重编译项目汇总。",
  },
  {
    slug: "despotism-3k-series",
    name: "暴君 3K",
    description: "《Despotism 3k》相关原生移植项目汇总。",
  },
  {
    slug: "monster-truck-madness-series",
    name: "怪兽卡车疯狂赛",
    description: "Monster Truck Madness 系列相关静态重编译项目汇总。",
  },
  {
    slug: "lumines-series",
    name: "音乐方块",
    description: "音乐方块（Lumines）系列游戏的原生移植与重编译项目汇总。",
  },
  {
    slug: "marvel-vs-capcom-3",
    name: "漫威 vs. 卡普空",
    description: "《漫威 vs. 卡普空》（Marvel vs. Capcom）系列游戏的原生移植与重编译项目汇总。",
  },
  {
    slug: "crysis",
    name: "孤岛危机",
    description: "《孤岛危机》（Crysis）系列游戏的静态重编译与原生移植项目汇总。",
  },
  {
    slug: "narnia-series",
    name: "纳尼亚传奇",
    description: "《纳尼亚传奇》系列影视改编游戏的原生移植项目汇总。",
  },
  {
    slug: "payday-series",
    name: "收获日",
    description: "《收获日》（Payday）系列游戏的原生移植项目汇总。",
  },
  {
    slug: "terminator-series",
    name: "终结者",
    description: "《终结者》（Terminator）系列游戏的原生移植与重编译项目汇总。",
  },
  {
    slug: "the-last-remnant-series",
    name: "最后的神迹",
    description: "《最后的神迹》（The Last Remnant）相关游戏的原生移植项目汇总。",
  },
  {
    slug: "spec-ops-series",
    name: "特殊行动",
    description: "《特殊行动》（Spec Ops）系列游戏的原生移植项目汇总。",
  },

  {
    slug: "pharaoh-series",
    name: "法老王",
    description: "Impressions 古埃及城市建造游戏《法老王》（Pharaoh）相关原生移植项目汇总。",
  },
  {
    slug: "galaga",
    name: "Galaga",
    description: "《Galaga》（大蜜蜂 / 小蜜蜂）系列射击游戏的原生移植与重编译项目汇总。",
  },
  {
    slug: "comic-jumper-series",
    name: "Comic Jumper",
    description: "《Comic Jumper》相关游戏的原生移植项目汇总。",
  },
  {
    slug: "poker-smash-series",
    name: "Poker Smash",
    description: "Xbox Live Arcade 益智游戏《Poker Smash》的原生移植项目汇总。",
  },
  {
    slug: "aladdin-snes-series",
    name: "阿拉丁",
    description: "迪士尼《阿拉丁》相关游戏的原生移植项目汇总。",
  },
  {
    slug: "star-tropics-series",
    name: "StarTropics",
    description: "任天堂 NES《StarTropics》系列相关原生移植项目汇总。",
  },
  {
    slug: "face-raiders-series",
    name: "Face Raiders",
    description: "3DS《Face Raiders》相关原生移植项目汇总。",
  },
  {
    slug: "boktai-series",
    name: "Boktai",
    description: "《Boktai》（我们的太阳）系列相关原生重编译项目汇总。",
  },
  {
    slug: "v-rally-series",
    name: "V-Rally",
    description: "V-Rally 拉力赛车系列相关原生移植项目汇总。",
  },
  {
    slug: "gekido-series",
    name: "Gekido",
    description: "NAPS team《Gekido》系列清版动作游戏的原生重编译项目汇总。",
  },
  {
    slug: "carnage-heart-series",
    name: "杀戮之心",
    description: "Artdink《Carnage Heart》机甲编程策略游戏的原生移植项目汇总。",
  },
  {
    slug: "prism-arts-rally-series",
    name: "Prism Arts Rally",
    description: "Prism Arts 的 PS1 拉力赛车作品（Rally de Africa / Rally de Europe）原生重编译项目汇总。",
  },
  {
    slug: "shaolin-ps1-series",
    name: "Shaolin",
    description: "1999 年 PS1 武术格斗游戏《Shaolin》的原生重编译项目汇总。",
  },
  {
    slug: "disney-atlantis-series",
    name: "迪士尼：亚特兰蒂斯",
    description: "迪士尼《亚特兰蒂斯：失落的帝国》相关游戏的原生移植项目汇总。",
  },

  {
    slug: "commandos-series",
    name: "盟军敢死队",
    description: "《盟军敢死队》（Commandos）系列战术潜行游戏的原生移植与重编译项目汇总。",
  },
  {
    slug: "fast-and-furious-series",
    name: "速度与激情",
    description: "《速度与激情》（The Fast and the Furious）影视改编游戏的原生移植项目汇总。",
  },
  {
    slug: "kaido-battle-series",
    name: "Kaido Battle",
    description: "Genki 山路竞速《Kaido Battle / Kaido Racer》系列原生重编译项目汇总。",
  },
  {
    slug: "battle-gear-series",
    name: "Battle Gear",
    description: "Taito《Battle Gear》竞速系列原生重编译项目汇总。",
  },
  {
    slug: "korokoro-post-nin-series",
    name: "KoroKoro Post nin",
    description: "PS1 日版迷宫动作游戏《KoroKoro Post nin》原生重编译项目汇总。",
  },
  {
    slug: "beyblade-series",
    name: "爆旋陀螺",
    description: "《爆旋陀螺》（Beyblade）系列游戏的原生重编译与移植项目汇总。",
  },
  {
    slug: "samurai-jack-series",
    name: "Samurai Jack",
    description: "《Samurai Jack》（武士杰克）改编游戏的原生重编译项目汇总。",
  },
  {
    slug: "hello-kitty-series",
    name: "Hello Kitty",
    description: "Sanrio《Hello Kitty》（凯蒂猫）相关游戏的原生移植与重编译项目汇总。",
  },

  {
    slug: "linda-cubed-series",
    name: "Linda³",
    description: "Linda³（Linda Cube）系列 PS1 重编译项目汇总。",
  },
  {
    slug: "dolphin-blue-series",
    name: "Dolphin Blue",
    description: "Sammy Atomiswave 街机《Dolphin Blue》重编译项目汇总。",
  },
  {
    slug: "uefa-champions-league-series",
    name: "UEFA Champions League",
    description: "UEFA 欧洲冠军联赛官方游戏重编译项目汇总。",
  },
  {
    slug: "deadly-tide-series",
    name: "Deadly Tide",
    description: "微软 1996 年水上载具射击游戏《Deadly Tide》重编译项目汇总。",
  },
  {
    slug: "traffic-giant-series",
    name: "Traffic Giant",
    description: "JoWooD 交通模拟游戏《Traffic Giant》重编译项目汇总。",
  },
  {
    slug: "industry-giant-series",
    name: "Industry Giant",
    description: "JoWooD《Industry Giant》系列经营模拟游戏重编译项目汇总。",
  },
  {
    slug: "biker-mice-series",
    name: "Biker Mice",
    description: "《火星鼠骑士》（Biker Mice from Mars）改编游戏重编译项目汇总。",
  },
  {
    slug: "quantum-theory-series",
    name: "Quantum Theory",
    description: "Tecmo 射击游戏《Quantum Theory》重编译项目汇总。",
  },
  {
    slug: "ilomilo-series",
    name: "ilomilo",
    description: "可爱解谜游戏《ilomilo》移动版重编译项目汇总。",
  },
  {
    slug: "indiana-jones-series",
    name: "Indiana Jones",
    description: "夺宝奇兵（Indiana Jones）系列游戏原生移植与重编译项目汇总。",
  },
  {
    slug: "asuka-120-series",
    name: "Asuka 120%",
    description: "《Asuka 120%》（飞鸟120%）系列美少女格斗游戏重编译项目汇总。",
  },
  {
    slug: "racing-battle-series",
    name: "Racing Battle",
    description: "Genki《Racing Battle: C1 Grand Prix》重编译项目汇总。",
  },

  {
    slug: "all-pro-football-series",
    name: "All-Pro Football",
    description: "2K Sports《All-Pro Football》橄榄球游戏重编译项目汇总。",
  },
  {
    slug: "frogger-series",
    name: "Frogger",
    description: "青蛙过河（Frogger）系列游戏重编译与原生移植项目汇总。",
  },
  {
    slug: "space-hulk-series",
    name: "Space Hulk",
    description: "战锤40K《Space Hulk》系列游戏重编译项目汇总。",
  },
  {
    slug: "dust-series",
    name: "Dust",
    description: "90 年代西部题材冒险游戏《Dust: A Tale of the Wired West》重制移植项目汇总。",
  },
  {
    slug: "nba-showtime-series",
    name: "NBA Showtime",
    description: "Midway 街机篮球游戏《NBA Showtime》重编译项目汇总。",
  },
  {
    slug: "nora-time-studio-series",
    name: "Nora and the Time Studio",
    description: "NDS 炼金冒险游戏《诺拉与时间工坊》原生移植项目汇总。",
  },
  {
    slug: "magic-the-gathering-series",
    name: "Magic: The Gathering",
    description: "万智牌（Magic: The Gathering）电子游戏重编译项目汇总。",
  },
  {
    slug: "alan-wake-series",
    name: "Alan Wake",
    description: "Remedy《Alan Wake》（心灵杀手）系列游戏重编译项目汇总。",
  },
  {
    slug: "big-ol-bass-series",
    name: "Big Ol' Bass",
    description: "Konami《Fisherman's Bait / Big Ol' Bass》钓鱼游戏重编译项目汇总。",
  },
  {
    slug: "power-pro-series",
    name: "Power Pro",
    description: "KONAMI《实况强力职业棒球》（Powerful Pro Yakyuu）系列重编译项目汇总。",
  },
  {
    slug: "dark-tales-series",
    name: "Dark Tales",
    description: "PS1 日版暗黑迷宫 RPG《Dark Tales: From the Lost Soul》重编译项目汇总。",
  },
  {
    slug: "yuyu-hakusho-series",
    name: "幽游白书",
    description: "《幽游白书》（Yu Yu Hakusho）改编游戏重编译与原生移植项目汇总。",
  },

  {
    slug: "boom-boom-rocket-series",
    name: "Boom Boom Rocket",
    description: "Xbox Live Arcade 音乐节奏烟花游戏《Boom Boom Rocket》重编译与移植项目汇总。",
  },
  {
    slug: "swat-series",
    name: "SWAT",
    description: "《SWAT》特警战术射击系列重编译与原生移植项目汇总。",
  },
  {
    slug: "centurion-series",
    name: "Centurion",
    description: "DOS 经典战略游戏《Centurion: Defender of Rome》移植项目汇总。",
  },
  {
    slug: "kimikiss-series",
    name: "KimiKiss",
    description: "《君吻》（KimiKiss）恋爱冒险游戏重编译与原生移植项目汇总。",
  },

  {
    slug: "mx-offroad-series",
    name: "MX 越野摩托",
    description: "Rainbow Studios《MX》越野摩托系列重编译与原生移植项目汇总。",
  },
  {
    slug: "spy-hunter-series",
    name: "Spy Hunter",
    description: "Midway《Spy Hunter》特工赛车射击系列重编译与原生移植项目汇总。",
  },
  {
    slug: "battletoads-series",
    name: "忍者蛙",
    description: "《忍者蛙》（Battletoads）系列重编译与原生移植项目汇总。",
  },
  {
    slug: "desert-strike-series",
    name: "Desert Strike",
    description: "EA《Desert Strike》直升机突击系列重编译与原生移植项目汇总。",
  },
  {
    slug: "flashback-series",
    name: "Flashback",
    description: "Delphine《Flashback》电影化平台动作游戏重编译与移植项目汇总。",
  },
  {
    slug: "cricket-series",
    name: "Cricket",
    description: "板球（Cricket）体育游戏重编译与原生移植项目汇总。",
  },
  {
    slug: "stray-series",
    name: "Stray",
    description: "《Stray》（迷失，猫咪赛博城市冒险）重编译与原生移植项目汇总。",
  },

  {
    slug: "pitfall-series",
    name: "Pitfall",
    description: "《Pitfall!》（陷阱历险 / 玛雅大冒险）系列重编译与原生移植项目汇总。",
  },
  {
    slug: "operation-flashpoint-series",
    name: "Operation Flashpoint",
    description: "Bohemia Interactive《闪点行动》（Operation Flashpoint）军事模拟射击系列移植项目汇总。",
  },
  {
    slug: "drift-out-series",
    name: "Drift Out",
    description: "Visco《Drift Out》系列街机拉力赛车重编译与原生移植项目汇总。",
  },
  {
    slug: "microsoft-space-sim-series",
    name: "Microsoft Space Simulator",
    description: "Microsoft / Bruce Artwick《Space Simulator》太空飞行模拟移植项目汇总。",
  },
  {
    slug: "hitman-series",
    name: "杀手",
    description: "IO Interactive《Hitman》（杀手）系列重编译与原生移植项目汇总。",
  },
  {
    slug: "mewgenics-series",
    name: "Mewgenics",
    description: "《Mewgenics》猫咪策略 RPG 重编译与原生移植项目汇总。",
  },
  {
    slug: "rainbow-six-series",
    name: "彩虹六号",
    description: "Tom Clancy's Rainbow Six（彩虹六号）系列重编译与原生移植项目汇总。",
  },
  {
    slug: "delta-force-series",
    name: "三角洲部队",
    description: "NovaLogic《Delta Force》（三角洲部队）系列重编译与原生移植项目汇总。",
  },
  {
    slug: "homeworld-series",
    name: "Homeworld",
    description: "Relic / Gearbox《Homeworld》（家园）即时战略系列重编译与原生移植项目汇总。",
  },
  {
    slug: "raiden-trad-series",
    name: "Raiden Trad",
    description: "SNES《Raiden Trad》（雷电 Trad）重编译与重制移植项目汇总。",
  },
  {
    slug: "alex-kidd-series",
    name: "Alex Kidd",
    description: "Sega《Alex Kidd》系列重编译与原生移植项目汇总。",
  },
  {
    slug: "the-thing-series",
    name: "The Thing",
    description: "《The Thing》（怪形）改编恐怖射击游戏重编译与原生移植项目汇总。",
  },

  {
    slug: "mr-nutz-series",
    name: "Mr. Nutz",
    description: "Ocean《Mr. Nutz》平台动作游戏重编译与移植项目汇总。",
  },
  {
    slug: "pit-fighter-series",
    name: "Pit-Fighter",
    description: "Atari / Tengen《Pit-Fighter》格斗游戏重编译与移植项目汇总。",
  },
  {
    slug: "cobra-the-arcade-series",
    name: "Cobra",
    description: "街机光枪掩护射击游戏《Cobra: The Arcade》重编译与移植项目汇总。",
  },

  {
    slug: "action-man-series",
    name: "Action Man",
    description: "Action Man 玩具改编游戏的原生移植与静态重编译项目汇总。",
  },
  {
    slug: "dark-sun-series",
    name: "Dark Sun",
    description: "SSI 经典奇幻桌游改编 RPG《Dark Sun》系列的原生移植与重编译项目汇总。",
  },
  {
    slug: "nightmare-ned-series",
    name: "Nightmare Ned",
    description: "迪士尼 1997 年 PC 动作冒险游戏《Nightmare Ned》的原生移植与重编译项目汇总。",
  },
  {
    slug: "eyetoy-series",
    name: "EyeToy",
    description: "PlayStation 2 摄像头外设 EyeToy 系列游戏的原生重编译项目汇总。",
  },
  {
    slug: "simcopter-series",
    name: "SimCopter",
    description: "Maxis 经典直升机模拟游戏《SimCopter》的原生静态重编译项目汇总。",
  },
  {
    slug: "virtua-nba",
    name: "Virtua NBA",
    description: "世嘉 NAOMI 街机篮球游戏《Virtua NBA》的原生静态重编译项目汇总。",
  },
  {
    slug: "lord-of-apocalypse-series",
    name: "Lord of Apocalypse",
    description: "Square Enix 动作角色扮演游戏《Lord of Apocalypse》的原生重编译项目汇总。",
  },
  {
    slug: "demolition-man",
    name: "Demolition Man",
    description: "电影改编射击游戏《Demolition Man》3DO 版本的原生重编译项目汇总。",
  },
  {
    slug: "hydlide",
    name: "Hydlide",
    description: "《Hydlide（海德丽德）》系列作品的原生重编译项目汇总。",
  },
  {
    slug: "victorious",
    name: "Victorious",
    description: "Nickelodeon 剧集改编游戏《Victorious》的原生移植项目汇总。",
  },
  {
    slug: "super-solvers",
    name: "Super Solvers",
    description: "The Learning Company 经典教育益智游戏《Super Solvers》系列的原生静态重编译项目汇总。",
  },
  {
    slug: "hard-truck",
    name: "Hard Truck",
    description: "SoftLab-NSK《Hard Truck（硬核卡车）》系列的原生移植项目汇总。",
  },
  {
    slug: "redneck-racing",
    name: "Redneck Racing",
    description: "Rage Games 越野竞速游戏《Off-Road: Redneck Racing》的原生移植项目汇总。",
  },
  {
    slug: "ballistics-series",
    name: "Ballistics",
    description: "Grin 开发的高速管道竞速游戏《Ballistics》的原生移植项目汇总。",
  },

  {
    slug: "deathrow-series",
    name: "Deathrow",
    description: "2002 年 Xbox 独占竞技格斗运动游戏《Deathrow》的原生静态重编译项目汇总。",
  },
  {
    slug: "doraemon",
    name: "哆啦A梦",
    description: "藤子·F·不二雄《哆啦A梦（机器猫）》改编游戏的原生移植与重编译项目汇总。",
  },
  {
    slug: "sneak-king-series",
    name: "Sneak King",
    description: "Burger King 系列广告游戏（Sneak King 等）的原生重编译项目汇总。",
  },
  {
    slug: "the-neverhood-series",
    name: "The Neverhood",
    description: "DreamWorks 经典定格粘土动画冒险游戏《The Neverhood》的原生重编译项目汇总。",
  },

  {
    slug: "race-driver-grid-series",
    name: "Race Driver: GRID",
    description: "Codemasters 赛车游戏《Race Driver: GRID》系列的开源引擎重实现与原生移植项目汇总。",
  },

  {
    slug: "zoids-assault-series",
    name: "Zoids Assault",
    description: "Tommy 机兽（Zoids）题材 Xbox 360 战略动作游戏《Zoids Assault》的原生移植与静态重编译项目汇总。",
  },
  {
    slug: "red-asphalt-series",
    name: "Red Asphalt",
    description: "1998 年 PS1 战斗赛车游戏《Red Asphalt》的原生静态重编译与反编译移植项目汇总。",
  },
  {
    slug: "eggs-of-steel-series",
    name: "Eggs of Steel",
    description: "PS1 动作解谜游戏《Eggs of Steel: Charlie's Eggcellent Adventure》的原生静态重编译项目汇总。",
  },

  {
    slug: "tokyo-bus-guide-series",
    name: "Tokyo Bus Guide",
    description: "PS2 巴士驾驶模拟游戏《Tokyo Bus Guide / 东京巴士案内》系列（含第 1 代与第 2 代）的原生静态重编译项目汇总。",
  },
  {
    slug: "earthsiege-series",
    name: "EarthSiege",
    description: "Dynamix/Sierra 1990 年代经典机甲模拟游戏《EarthSiege》（地球围攻）系列的原生静态重编译项目汇总。",
  },
  {
    slug: "puyo-puyo-series",
    name: "Puyo Puyo",
    description: "经典下落消除游戏《噗哟噗哟》（Puyo Puyo）系列的原生移植与静态重编译项目汇总。",
  },

  {
    slug: "the-godfather-series",
    name: "The Godfather",
    description: "电影改编动作冒险游戏《教父》（The Godfather）系列的原生移植与静态重编译项目汇总。",
  },

  {
    slug: "soul-sacrifice-series",
    name: "Soul Sacrifice",
    description: "PS Vita 动作狩猎游戏《Soul Sacrifice》（灵魂献祭）系列的原生重编译移植项目汇总。",
  },
  {
    slug: "shaun-white-snowboarding-series",
    name: "Shaun White Snowboarding",
    description: "Ubisoft《Shaun White Snowboarding》（肖恩·怀特单板滑雪）系列游戏的原生移植与静态重编译项目汇总。",
  },

  {
    slug: "deus-ex",
    name: "Deus Ex",
    description: "Ion Storm《Deus Ex》（杀出重围，2000）系列游戏的原生重实现、移植与静态重编译项目汇总。",
  },

  {
    slug: "tiny-toon-adventures",
    name: "Tiny Toon Adventures",
    description: "Konami《Tiny Toon Adventures》（兔八哥历险）系列游戏的原生移植与静态重编译项目汇总。",
  },
  {
    slug: "dungeon-keeper",
    name: "Dungeon Keeper",
    description: "Bullfrog 经典策略《Dungeon Keeper》（地下城守护者）系列游戏的原生重编译与移植项目汇总。",
  },

  {
    slug: "mario-plus-rabbids",
    name: "Mario + Rabbids",
    description: "育碧与任天堂合作战术游戏《Mario + Rabbids》（马力欧+疯兔）系列的原生移植与静态重编译项目汇总。",
  },
  {
    slug: "rainbow-islands",
    name: "Rainbow Islands",
    description: "Taito《Rainbow Islands》（彩虹岛）系列游戏的原生重编译与移植项目汇总。",
  },
  {
    slug: "astonishia-story",
    name: "Astonishia Story",
    description: "Sonnori 经典 RPG《Astonishia Story》（阿斯托尼西亚物语）各版本的原生移植与静态重编译项目汇总。",
  },

  {
    slug: "landstalker",
    name: "Landstalker",
    description: "Climax / Sega 经典 MD 动作 RPG《Landstalker》（光之继承者 / 兰德斯塔克）的原生移植与重编译项目汇总。",
  },
  {
    slug: "tearaway",
    name: "Tearaway",
    description: "Media Molecule 创意平台游戏《Tearaway》（撕纸小邮差，PS Vita 原版）的原生静态重编译与移植项目汇总。",
  },

  {
    slug: "fatal-racing",
    name: "Fatal Racing",
    description: "Gremlin Graphics 1995 年 DOS 未来特技赛车《Fatal Racing》（欧版名《Whiplash》，与 2003 年 Xbox 同名动作游戏无关）的原生移植与重实现项目汇总。",
  },
  {
    slug: "woody-woodpecker",
    name: "Woody Woodpecker",
    description: "Eko Software / Cryo 2001 年 PC 平台冒险游戏《Woody Woodpecker: Escape from Buzz Buzzard Park》（啄木鸟伍迪，区别于 PS1 同系列其他作品）的原生移植与引擎重实现项目汇总。",
  },

  {
    slug: "the-settlers",
    name: "The Settlers",
    description: "Blue Byte 1993 年策略建造游戏《The Settlers》（初代，北美 DOS 版名《Serf City: Life is Feudal》，德文原名《Die Siedler》）的原生引擎重实现项目汇总，区别于 1996 年续作《The Settlers II》。",
  },
  {
    slug: "alpha-centauri",
    name: "Alpha Centauri",
    description: "Firaxis / Sid Meier 1999 年经典 4X 回合策略《Sid Meier's Alpha Centauri》（半人马座阿尔法，含资料片 Alien Crossfire 生态）的开源原生引擎重实现项目汇总。",
  },
  {
    slug: "motocross-madness",
    name: "Motocross Madness",
    description: "Rainbow Studios 开发、Microsoft 2000 年发行的 PC 越野摩托竞速《Motocross Madness 2》的原生开源引擎重实现项目汇总（与系列初代区分）。",
  },
  {
    slug: "simgolf",
    name: "SimGolf",
    description: "Firaxis / Sid Meier 2002 年高尔夫球场经营模拟《Sid Meier's SimGolf》的开源引擎重实现与网页/多端移植项目汇总。",
  },
  {
    slug: "banished",
    name: "Banished",
    description: "Shining Rock Software 2014 年中世纪城市生存建造《Banished》（放逐之城）的开源原生引擎重实现项目汇总。",
  },

  {
    slug: "darklands",
    name: "Darklands",
    description: "MicroProse 1992 年十五世纪德意志背景硬核开放世界角色扮演游戏《Darklands》（圣徒、炼金术、女巫与强盗骑士）的原生引擎重实现项目汇总。",
  },
  {
    slug: "eye-of-the-beholder",
    name: "Eye of the Beholder",
    description: "Westwood / SSI 1991–1993 年经典第一人称地下城角色扮演《Eye of the Beholder》（魔眼杀机）三部曲（I–III）的原生引擎重建与移植项目汇总。",
  },
  {
    slug: "gunstar-heroes",
    name: "Gunstar Heroes",
    description: "Treasure 1993 年 Mega Drive / Genesis 经典横版动作射击《Gunstar Heroes》（火枪英雄）的原生重实现与移植项目汇总。",
  },
  {
    slug: "gunship",
    name: "Gunship",
    description: "MicroProse 1991 年经典武装直升机战斗模拟《Gunship 2000》的原生重实现与现代化移植项目汇总。",
  },
  {
    slug: "aces-of-the-pacific",
    name: "Aces of the Pacific",
    description: "Dynamix / Sierra 1992 年二战太平洋空战飞行模拟经典《Aces of the Pacific》的原生引擎移植与画面增强项目汇总。",
  },
  {
    slug: "simfarm",
    name: "SimFarm",
    description: "Maxis 1993 年《模拟城市》姊妹篇农场经营模拟《SimFarm》的开源原生引擎重实现项目汇总。",
  },
  {
    slug: "crusader-of-centy",
    name: "Crusader of Centy",
    description: "Atlus / Sega 1994 年 Mega Drive / Genesis 动作角色扮演游戏《Crusader of Centy》（日版 Shin Souseiki Ragnacenty、欧版 Soleil）的原生静态重编译项目汇总。",
  },
  {
    slug: "greendog",
    name: "Greendog",
    description: "Sega 1992 年 Mega Drive / Genesis 横版动作冒险《Greendog: The Beached Surfer Dude!》（加勒比海岛冲浪少年动作游戏）的原生静态重编译项目汇总。",
  },
  {
    slug: "tfx",
    name: "TFX",
    description: "Digital Image Design 开发、Ocean Software 1993 年发行的 DOS 超音速战机飞行模拟《TFX（Tactical Fighter Experiment）》的原生重编译与画面增强项目汇总（与 EF2000 等 DID 其它作品区分）。",
  },
  {
    slug: "solomons-key",
    name: "Solomon's Key",
    description: "Tecmo 在 NES / FC 上推出的推箱子冰块解谜游戏所罗门之钥系列（本作为系列第二代，美版名 Fire 'n Ice、欧版名 Solomon's Key 2）的原生引擎重实现项目汇总。",
  },
  {
    slug: "witch-on-the-holy-night",
    name: "魔法使之夜",
    description: "TYPE-MOON 视觉小说《魔法使之夜》（Witch on the Holy Night / Mahoutsukai no Yoru，2012 年初版与 2022 年 Switch 高清版）的原生引擎移植项目汇总。",
  },
  {
    slug: "fate-stay-night",
    name: "Fate/stay night",
    description: "TYPE-MOON 经典视觉小说《Fate/stay night》2024 年《Fate/stay night REMASTERED》高清重制版的开源引擎重实现与原生移植项目汇总。",
  },

  {
    slug: "seiken-densetsu",
    name: "圣剑传说",
    description: "Square（现 Square Enix）圣剑传说（Seiken Densetsu / Mana）系列作品的原生重编译与无模拟重制项目汇总。",
  },
  {
    slug: "onechanbara",
    name: "Onechanbara",
    description: "Tamsoft / D3 Publisher 美少女僵尸斩击动作系列《Onechanbara》（御姐玫瑰）的原生重编译与移植项目汇总。",
  },
  {
    slug: "covert-action",
    name: "Covert Action",
    description: "MicroProse / Sid Meier 1990 年间谍题材策略动作游戏《Covert Action》的原生引擎重写与忠实重实现项目汇总。",
  },
  {
    slug: "wizards-and-warriors",
    name: "Wizards & Warriors",
    description: "D.W. Bradley / Heuristic Park 2000 年第一人称小队角色扮演《Wizards & Warriors》（巫师与战士）的原生重写项目汇总。",
  },
  {
    slug: "beyond-oasis",
    name: "Beyond Oasis",
    description: "Sega / Ancient 1994 年 Mega Drive / Genesis 动作角色扮演《Beyond Oasis》（欧版名 The Story of Thor）的原生重编译项目汇总。",
  },
  {
    slug: "street-rod",
    name: "Street Rod",
    description: "California Dreams 1989 年 DOS 街头改装赛车《Street Rod》及其数据盘的原生重实现项目汇总。",
  },
  {
    slug: "kether",
    name: "Kether",
    description: "Infogrames 1993 年 Philips CD-i 奇幻迷宫射击冒险《Kether》的静态重编译项目汇总。",
  },
  {
    slug: "mutant-rampage",
    name: "Mutant Rampage",
    description: "Animation Magic 在 Philips CD-i 推出的街机风格清版动作格斗《Mutant Rampage: Bodyslam》的重编译项目汇总。",
  },
  {
    slug: "the-7th-guest",
    name: "The 7th Guest",
    description: "Trilobyte 经典全动态影像解谜游戏《The 7th Guest》（第七位访客）各主机平台版本的原生重编译项目汇总。",
  },
  {
    slug: "alien-gate",
    name: "Alien Gate",
    description: "SPC Vision 1993 年 Philips CD-i 太空射击游戏《Alien Gate》的原生重编译项目汇总。",
  },
  {
    slug: "christmas-crisis",
    name: "Christmas Crisis",
    description: "Philips 1995 年 CD-i 圣诞题材街机动作游戏《Christmas Crisis》的原生重编译项目汇总。",
  },
  {
    slug: "thunder-in-paradise",
    name: "Thunder in Paradise",
    description: "Schwartz Bonnan / Philips 1995 年 CD-i 互动影视与轨道射击游戏《Thunder in Paradise》的原生重编译项目汇总。",
  },
  {
    slug: "voyeur",
    name: "Voyeur",
    description: "Philips POV 1993 年 CD-i 悬疑冒险游戏《Voyeur》（初代，非 Voyeur II）的原生重编译项目汇总。",
  },
  {
    slug: "wacky-world-of-miniature-golf",
    name: "Wacky World of Miniature Golf",
    description: "Philips Sidewalk Studio 1993 年 CD-i 迷你高尔夫游戏《The Wacky World of Miniature Golf with Eugene Levy》的原生重编译项目汇总。",
  },
  {
    slug: "zombie-dinos",
    name: "Zombie Dinos",
    description: "Philips POV 1992 年 CD-i 奇幻冒险游戏《Zombie Dinos from Planet Zeltoid》的原生重编译项目汇总。",
  },

  {
    slug: "supaplex",
    name: "Supaplex",
    description: "Elmer Productions 1991 年 DOS 经典动作解谜《Supaplex》（滚石类推箱/Infotron 收集解谜）的开源重实现与移植汇总。",
  },
  {
    slug: "betrayal-at-krondor",
    name: "Betrayal at Krondor",
    description: "Sierra / Dynamix 1993 年经典奇幻角色扮演《Betrayal at Krondor》（基于雷蒙·费斯特《魔法师》小说世界的中土奇幻 CRPG）的引擎重实现项目汇总。",
  },
  {
    slug: "badman",
    name: "Badman",
    description: "Acquire / Sony 推出的 PSP 地下城建造策略游戏《勇者别嚣张》（Holy Invasion of Privacy, Badman!）系列的原生重编译项目汇总。",
  },
  {
    slug: "gish",
    name: "Gish",
    description: "Cryptic Sea 与 Edmund McMillen 2004 年物理平台解谜《Gish》的开源引擎移植与社区数据重制项目汇总。",
  },

  {
    slug: "sailor-moon",
    name: "美少女战士",
    description: "《美少女战士》（Sailor Moon / Bishoujo Senshi Sailor Moon）系列游戏的原生静态重编译与移植项目汇总。",
  },
  {
    slug: "armour-geddon",
    name: "Armour-Geddon",
    description: "Psygnosis 1992 年 DOS 科幻载具战斗模拟《Armour-Geddon》（坦克与飞行器战略攻防）的原生重编译项目汇总。",
  },
  {
    slug: "le-fetiche-maya",
    name: "Le Fétiche Maya",
    description: "Silmarils 1989 年 Amiga 奇幻动作冒险《Le Fétiche Maya》（玛雅冒险）的原生静态重编译移植项目汇总。",
  },
  {
    slug: "lale-savascilari",
    name: "Lale Savaşçıları",
    description: "土耳其 DOS 角色扮演游戏《İstanbul Efsaneleri: Lale Savaşçıları》（伊斯坦布尔传奇：郁金香战士，1996）的反编译移植项目汇总。",
  },
  {
    slug: "good-job",
    name: "Good Job!",
    description: "Paladin Studios 开发、任天堂 2020 年发行的 Switch 办公室物理破坏解谜游戏《Good Job!》的原生静态重编译项目汇总。",
  },
  {
    slug: "the-incredible-machine",
    name: "The Incredible Machine",
    description: "Dynamix / Sierra 经典鲁布·戈德堡机械解谜《The Incredible Machine》系列的开源重写与网页移植项目汇总。",
  },
  {
    slug: "oxyd",
    name: "Oxyd",
    description: "Dongleware 经典滚珠物理解谜《Oxyd》系列的开源网页移植与逆向工程项目汇总。",
  },
  {
    slug: "nitro-racers",
    name: "Nitro Racers",
    description: "Torc Interactive 1997 年 DOS 俯视角赛车游戏《Nitro Racers》的开源网页移植与逆向工程项目汇总。",
  },
  {
    slug: "prehistorik",
    name: "Prehistorik",
    description: "Titus 1991 年 DOS 动作平台游戏《Prehistorik》（史前原始人初代，非 1993 年二代）的原生重写与移植项目汇总。",
  },
  {
    slug: "deathtrack",
    name: "Deathtrack",
    description: "Dynamix / Activision 1989 年 DOS 武装赛车游戏《Deathtrack》的开源网页移植与现代锦标赛重制项目汇总。",
  },
  {
    slug: "moon-patrol",
    name: "Moon Patrol",
    description: "Irem 1982 年街机月球车射击《Moon Patrol》的原生重制项目汇总。",
  },

  {
    slug: "locomotion",
    name: "Locomotion",
    description: "Chris Sawyer's Locomotion 交通模拟游戏的引擎重实现与增强移植。",
  },
  {
    slug: "might-and-magic",
    name: "Might and Magic",
    description: "New World Computing《魔法门》（Might and Magic）正统角色扮演游戏的开源引擎重实现与移植项目。",
  },
  {
    slug: "nox",
    name: "Nox",
    description: "Westwood Studios 2000 年动作角色扮演游戏《Nox》的开源引擎重实现与扩展。",
  },
  {
    slug: "x-com",
    name: "X-COM",
    description: "Mythos Games / MicroProse《X-COM》系列外星防御策略游戏的开源引擎重实现与重编译项目。",
  },
  {
    slug: "one-must-fall",
    name: "One Must Fall",
    description: "Diversions Entertainment《One Must Fall》机器人格斗系列的开源引擎重实现与移植。",
  },
  {
    slug: "gabriel-knight",
    name: "盖伯瑞尔骑士",
    description: "Sierra On-Line《盖伯瑞尔骑士》（Gabriel Knight）悬疑冒险系列的重实现与重编译项目。",
  },
  {
    slug: "septerra-core",
    name: "Septerra Core",
    description: "Monolith Productions 1999 年回合制 RPG《Septerra Core》的静态重编译移植。",
  },
  {
    slug: "total-annihilation",
    name: "横扫千军",
    description: "Cavedog《横扫千军》（Total Annihilation）经典即时战略游戏的引擎重实现项目。",
  },
  {
    slug: "chasm-the-rift",
    name: "Chasm: The Rift",
    description: "ActionForms 1997 年第一人称射击游戏《Chasm: The Rift》的引擎重实现项目。",
  },
  {
    slug: "kenshi",
    name: "Kenshi",
    description: "Lo-Fi Games 开放世界沙盒 RPG《Kenshi》的引擎重实现与扩展项目。",
  },

  {
    slug: "bugdom",
    name: "Bugdom",
    description: "Pangea Software 经典 3D 昆虫动作冒险游戏《Bugdom》的官方授权再发行与移植项目。",
  },
  {
    slug: "cro-mag-rally",
    name: "Cro-Mag Rally",
    description: "Pangea Software 2000 年原始人主题街机赛车游戏《Cro-Mag Rally》的官方授权现代移植项目。",
  },
  {
    slug: "otto-matic",
    name: "Otto Matic",
    description: "Pangea Software 2001 年太空机器人动作冒险游戏《Otto Matic》的官方授权现代移植项目。",
  },
  {
    slug: "mighty-mike",
    name: "Mighty Mike",
    description: "Pangea Software 经典玩具店动作射击游戏（原名 Power Pete）的官方授权现代移植项目。",
  },
  {
    slug: "billy-frontier",
    name: "Billy Frontier",
    description: "Pangea Software 2003 年“太空西部牛仔”动作街机游戏《Billy Frontier》的官方授权现代移植项目。",
  },
  {
    slug: "marathon",
    name: "Marathon",
    description: "Bungie《Marathon》科幻第一人称射击系列（Marathon、Marathon 2、Marathon Infinity）的开源引擎与现代移植项目。",
  },
  {
    slug: "cry-of-fear",
    name: "Cry of Fear",
    description: "Team Psykskallar 心理恐怖射击游戏《Cry of Fear》的反编译重建与修复增强项目。",
  },
  {
    slug: "the-elder-scrolls",
    name: "The Elder Scrolls",
    description: "Bethesda Softworks《上古卷轴》（The Elder Scrolls）系列的引擎重实现与原生移植项目。",
  },

  {
    slug: "ambermoon",
    name: "Ambermoon",
    description: "Thalion 1993 年经典奇幻 CRPG《Ambermoon》（琥珀之月）的开源重实现与现代移植项目。",
  },
  {
    slug: "gothic",
    name: "Gothic",
    description: "Piranha Bytes《哥特王朝》（Gothic）系列角色扮演游戏的开源引擎重实现项目。",
  },
  {
    slug: "victoria",
    name: "Victoria",
    description: "Paradox Development Studio《维多利亚》（Victoria）系列历史大战略游戏的引擎重实现与移植项目。",
  },
  {
    slug: "zeus",
    name: "Zeus",
    description: "Impressions Games 古希腊题材城市建造经营游戏《宙斯：众神之王》（含资料片《波塞冬》）的开源引擎重实现项目。",
  },

  {
    slug: "blood",
    name: "Blood",
    description: "Monolith Productions 1997 年 Build 引擎邪典射击游戏《Blood》（血祭）的原生移植与重实现项目。",
  },
  {
    slug: "arx-fatalis",
    name: "Arx Fatalis",
    description: "Arkane Studios 第一人称奇幻角色扮演游戏《Arx Fatalis》（地城迷踪）的开源引擎移植项目。",
  },
  {
    slug: "ballance",
    name: "Ballance",
    description: "Cyparade / Atari 经典 3D 物理滚球解谜游戏《Ballance》（平衡球）的开源运行时重实现与移植项目。",
  },
  {
    slug: "machines",
    name: "Machines",
    description: "Acclaim 1999 年 3D 即时战略游戏《Machines: Wired for War》的开源引擎移植与社区维护项目。",
  },

  {
    slug: "drakan",
    name: "Drakan",
    description: "Surreal Software 开发的《Drakan》动作冒险系列（含初代 PC 与 PS2 续作）的原生移植与重实现项目。",
  },
  {
    slug: "battle-isle",
    name: "Battle Isle",
    description: "Blue Byte 经典回合制战术系列 Battle Isle（战争岛）及其外传作品的原生移植与重实现项目。",
  },
  {
    slug: "z-bitmap-brothers",
    name: "Z",
    description: "The Bitmap Brothers 于 1996 年推出的快节奏即时战略游戏《Z》的原生移植与重实现项目。",
  },
  {
    slug: "gruntz",
    name: "Gruntz",
    description: "Monolith Productions 1999 年动作解谜游戏《Gruntz》的原生引擎重实现项目。",
  },
  {
    slug: "silver",
    name: "Silver",
    description: "Spiral House 开发、Infogrames 1999 年发行的动作角色扮演游戏《Silver》（银色幻想）的原生重实现项目。",
  },
  {
    slug: "heavy-gear",
    name: "Heavy Gear",
    description: "Activision 根据 Dream Pod 9 机甲桌游改编的《Heavy Gear》机甲模拟射击系列原生移植与重实现项目。",
  },
  {
    slug: "it-came-from-the-desert",
    name: "It Came from the Desert",
    description: "Cinemaware 于 1989 年在 Amiga 首发的 B 级科幻怪兽电影风动作冒险游戏《It Came from the Desert》的原生重实现项目。",
  },
  {
    slug: "pray-for-death",
    name: "Pray for Death",
    description: "Lightshock Software 开发、Virgin Interactive 于 1996 年发行的 DOS/主机格斗游戏《Pray for Death》的原生重实现与重制项目。",
  },

  {
    slug: "clayfighter",
    name: "ClayFighter",
    description: "Interplay 出品的经典粘土定格动画风格斗游戏《ClayFighter》系列的原生移植与重实现项目。",
  },
  {
    slug: "a2-racer",
    name: "A2 Racer",
    description: "荷兰 Davilex Games 开发的经典荷兰公路赛车《A2 Racer》系列的原生移植与引擎重实现项目。",
  },
  {
    slug: "go-vacation",
    name: "Go Vacation",
    description: "Bandai Namco 2011 年在 Wii 推出的度假村运动与聚会游戏《Go Vacation》的原生重实现项目。",
  },
  {
    slug: "wii-music",
    name: "Wii Music",
    description: "任天堂 2008 年在 Wii 推出的体感音乐演奏游戏《Wii Music》的原生重实现项目。",
  },
  {
    slug: "courier-crisis",
    name: "Courier Crisis",
    description: "1997 年 PlayStation 摩托快递员动作游戏《Courier Crisis》的静态重编译项目。",
  },
  {
    slug: "steel-reign",
    name: "Steel Reign",
    description: "1997 年索尼在 PlayStation 发行的坦克动作射击游戏《Steel Reign》的反编译与原生移植项目。",
  },
  {
    slug: "bionic-commando",
    name: "Bionic Commando",
    description: "Capcom《Bionic Commando》（生化尖兵）系列的重制与原生移植项目。",
  },
  {
    slug: "the-treasures-of-montezuma",
    name: "The Treasures of Montezuma",
    description: "Alawar Entertainment 发行的阿兹特克主题经典三消游戏《蒙特祖玛的宝藏》系列的原生重编译项目。",
  },

  {
    slug: "lands-of-lore",
    name: "Lands of Lore",
    description: "Westwood Studios 奇幻第一人称角色扮演游戏《Lands of Lore》（魔法师传奇）系列的原生移植与重编译项目。",
  },
  {
    slug: "extreme-assault",
    name: "Extreme Assault",
    description: "Blue Byte 1997 年推出的飞行与步行机甲动作射击游戏《Extreme Assault》的原生静态重编译项目。",
  },
  {
    slug: "freelancer",
    name: "Freelancer",
    description: "Digital Anvil 开发、微软 2003 年发行的太空飞行模拟沙盒游戏《Freelancer》（自由枪骑兵）的原生重实现项目。",
  },
  {
    slug: "sacred",
    name: "Sacred",
    description: "Ascaron 开发的经典暗黑风动作角色扮演游戏《Sacred》（圣域）及其资料片整合版本的原生重实现项目。",
  },
  {
    slug: "startopia",
    name: "StarTopia",
    description: "Mucky Foot Productions 2001 年开发的太空空间站模拟经营游戏《StarTopia》的原生重实现项目。",
  },
  {
    slug: "microsoft-flight-simulator",
    name: "Microsoft Flight Simulator",
    description: "微软飞行模拟系列的开山之作（1982 年 IBM PC 版，Bruce Artwick / subLOGIC 开发）的原生移植与重实现项目。",
  },

  {
    slug: "widget-workshop",
    name: "Widget Workshop",
    description: "Maxis 1995 年推出的科学玩具与装置搭建沙盒《Widget Workshop: A Mad Scientist's Laboratory》（瑞典版 Uppfinnarverkstan、法文版 Eurêka, le Laboratoire du savant fou）的原生移植与重实现项目。",
  },
  {
    slug: "cadillacs-and-dinosaurs",
    name: "Cadillacs and Dinosaurs",
    description: "Capcom 1993 年 CPS-1 QSound 街机清版动作游戏《Cadillacs and Dinosaurs》（改编自 Mark Schultz 漫画《Xenozoic Tales》，国内街机厅俗称“恐龙快打”）的原生重编译移植项目。",
  },
  {
    slug: "super-bowling",
    name: "Super Bowling",
    description: "Athena / KID 推出的保龄球体育游戏《Super Bowling》系列（1992 年 SNES 原版与 1999 年 Nintendo 64 三维重制版 Super Bowling 64，日版 N64 名为 Super Bowling）的原生移植与重实现项目。",
  },
  {
    slug: "slave-zero",
    name: "Slave Zero",
    description: "Infogrames 1999 年推出的 60 英尺巨型机甲动作射击游戏《Slave Zero》（登陆 Windows 与 Dreamcast 平台）的开源引擎重实现与原生移植项目。",
  },

  {
    slug: "tokyo-ghoul",
    name: "东京喰种",
    description: "万代南梦宫根据石田翠漫画《东京喰种》改编的 PS Vita 游戏（含视觉小说与卡牌 RPG 作品 JAIL）相关原生移植与重实现项目汇总。",
  },
  {
    slug: "vangers",
    name: "Vangers",
    description: "K-D Lab 于 1998 年推出的机械战车驾驶、载具战斗与角色扮演混合游戏 Vangers（Вангеры）的开源引擎与重实现项目汇总。",
  },

  {
    slug: "celeste",
    name: "蔚蓝",
    description: "Maddy Makes Games 于 2018 年推出的像素精准平台跳跃游戏 Celeste（蔚蓝）及其社区移植与重实现项目汇总。",
  },
  {
    slug: "penumbra",
    name: "Penumbra",
    description: "Frictional Games 基于自研开源 HPL1 引擎推出的第一人称恐怖冒险系列（含首作 Penumbra: Overture）相关原生移植与重实现项目汇总。",
  },
  {
    slug: "rain-world",
    name: "雨世界",
    description: "Videocult 开发、Akupara Games 等发行的生态系统生存平台游戏 Rain World（雨世界）及其原生移植与模组项目汇总。",
  },

  {
    slug: "the-adventures-of-elliot",
    name: "The Adventures of Elliot",
    description: "Square Enix 与 Claytechworks 推出的 HD-2D 动作角色扮演游戏《The Adventures of Elliot: The Millennium Tales》相关移植与重编译项目。",
  },
  {
    slug: "sega-touring-car-championship",
    name: "Sega Touring Car Championship",
    description: "世嘉 1990 年代街机与 Sega Saturn 平台房车竞速作品《Sega Touring Car Championship》相关原生移植项目。",
  },
  {
    slug: "modnation",
    name: "ModNation",
    description: "索尼发行、以强大用户生成内容（赛道、角色与卡丁车编辑分享）闻名的卡丁车竞速游戏 ModNation 系列。",
  },

  {
    slug: "minority-report",
    name: "Minority Report",
    description: "改编自菲利普·迪克同名小说与斯皮尔伯格电影《少数派报告》（Minority Report）的跨平台动作游戏相关移植项目。",
  },
  {
    slug: "xenon",
    name: "Xenon",
    description: "The Bitmap Brothers 于 1989 年开创的 Xenon 系列垂直卷轴射击游戏及其原生静态重编译与增强移植项目。",
  },
  {
    slug: "tekwar",
    name: "TekWar",
    description: "改编自 William Shatner 同名科幻小说的 Capstone Software 1995 年 Build 引擎 FPS《TekWar》相关源码移植项目。",
  },
  {
    slug: "sewer-shark",
    name: "Sewer Shark",
    description: "Digital Pictures 于 1992 年推出的经典真人实拍 FMV 轨道射击游戏《Sewer Shark》相关原生移植项目。",
  },

  {
    slug: "mario-and-sonic",
    name: "马力欧与索尼克",
    description: "马力欧与索尼克奥运跨界合作系列游戏的原生静态重编译与 PC 移植项目汇总，均需自备正版游戏转储。",
  },

  {
    slug: "blades-of-time",
    name: "时光之刃",
    description: "《时光之刃》（Blades of Time）系列游戏的原生重编译与移植项目汇总。",
  },
  {
    slug: "valhalla-knights",
    name: "瓦尔哈拉骑士",
    description: "《瓦尔哈拉骑士》（Valhalla Knights）系列游戏的原生重编译与移植项目汇总。",
  },

  {
    slug: "vay",
    name: "Vay",
    description: "《Vay》（Sega CD / Mega-CD 奇幻角色扮演游戏）的原生重编译与移植项目汇总。",
  },

  {
    slug: "sin",
    name: "SiN",
    description: "Ritual Entertainment 经典射击游戏 SiN 系列及其资料片、源码移植与重编译项目汇总。",
  },
  {
    slug: "top-gun",
    name: "Top Gun",
    description: "Top Gun（壮志凌云）题材相关游戏及其原生重编译、移植项目汇总。",
  },
  {
    slug: "nintendo-switch-2",
    name: "Nintendo Switch 2",
    description: "Nintendo Switch 2 世代主机相关游戏与官方体验软件的原生移植、静态重编译项目汇总。",
  },
  {
    slug: "ignition",
    name: "Ignition",
    description: "1997 年俯视视角赛车游戏 Ignition（德版 Bleifuss Fun）的静态重编译与多平台移植项目汇总。",
  },

  {
    slug: "evil-night",
    name: "Evil Night",
    description: "Konami 1998 年街机恐怖光枪射击游戏 Evil Night（日版 Hell Night）的原生重编译与相关移植项目汇总。",
  },
  {
    slug: "sega-bass-fishing",
    name: "Sega Bass Fishing",
    description: "世嘉经典钓鱼游戏 Sega Bass Fishing（日版 Get Bass）系列及其原生重编译与移植项目汇总。",
  },
  {
    slug: "pure",
    name: "Pure",
    description: "Black Rock Studio 开发的 ATV 全地形车特技竞速游戏 Pure（2008）的原生重编译与移植项目汇总。",
  },
  {
    slug: "kunio-kun",
    name: "热血高校",
    description: "Technos Japan 开发的国夫君 / 热血高校（Kunio-kun / Nekketsu Koukou）系列 FC 游戏及其静态重编译移植项目汇总。",
  },

  {
    slug: "new-legends",
    name: "New Legends",
    description: "THQ 2002 年初代 Xbox 动作游戏 New Legends 的 Windows 静态重编译项目汇总。",
  },

  {
    slug: "until-dawn",
    name: "Until Dawn",
    description: "2015 年 PS4 互动恐怖游戏 Until Dawn（直到黎明）的 PC 原生重编译与非官方移植项目汇总。",
  },

  {
    slug: "full-auto",
    name: "Full Auto",
    description: "SEGA 于 2006 年发行的 Xbox 360 战斗赛车系列，以可破坏城市街道与车载武器竞速为特色，后续有《Full Auto 2》续作。",
  },
  {
    slug: "hot-wheels",
    name: "风火轮",
    description: "风火轮（Hot Wheels）题材游戏围绕合金玩具小车与夸张特技赛道展开，涵盖竞速、飞跃特技与车辆收集等街机玩法。",
  },

  {
    slug: "xg",
    name: "XG 极限机车",
    description: "XG（Extreme G）是以未来高速机车竞速为核心的系列游戏，强调极限速度、机车物理与赛道对抗，XGIII 为该系列在 PS2 上的第三代作品。",
  },

  {
    slug: "power-stone",
    name: "能量宝石",
    description: "能量宝石（Power Stone）是卡普空推出的 3D 场景道具格斗系列，玩家在立体舞台中争夺武器与能量宝石展开热血对战。",
  },
  {
    slug: "ori",
    name: "奥日",
    description: "Moon Studios 开发的银河恶魔城风格动作冒险系列，以森林精灵奥日的跳跃探索、能力解锁与情感叙事为特色。",
  },
];

export const seriesList: Series[] = seriesDefinitions
  .map((definition) => {
    const seriesGames = games
      .filter((game) => game.series === definition.name)
      .sort((a, b) => b.stars - a.stars);
    const seriesProjects = seriesGames.flatMap((game) => game.projects);
    const platformSet = new Set<PlatformId>();
    seriesGames.forEach((game) =>
      game.platforms.forEach((platform) => platformSet.add(platform)),
    );

    return {
      ...definition,
      games: seriesGames,
      projects: seriesProjects,
      stars: seriesGames.reduce((total, game) => total + game.stars, 0),
      platforms: platforms
        .map((platform) => platform.id)
        .filter((platform) => platformSet.has(platform)),
      playableCount: seriesProjects.filter(
        (project) => project.status === "playable",
      ).length,
    };
  })
  .filter((series) => series.games.length > 0)
  .sort((a, b) => b.games.length - a.games.length || b.stars - a.stars);

export function getSeries(slug: string) {
  return seriesList.find((series) => series.slug === slug);
}

export function getSeriesSlug(name: string) {
  return seriesDefinitions.find((series) => series.name === name)?.slug;
}
