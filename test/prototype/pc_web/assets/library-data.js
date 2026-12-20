/* =========================================================
   PC Web v2.4 · 双语书库权威数据（20 本）
   - 保留 v2.3 的 BK001~BK012 全部 id 与内容，新增 BK013~BK020
   - 一级分类 pair（语言对） / 二级分级 level（阅读难度）
   - category 降级为学科标签；sample.en 为原文（不限于英语），sample.zh 为中文译文
   - 本轮刻意过渡态：prototype/shared/library_books.js 仍为 v2.3（12 本），
     M0.8-B 对齐后以本文件为唯一源反向同步，见 docs/requirements.md §16.5
   ========================================================= */
var LIBRARY_BOOKS = [
  {
    "id": "BK001",
    "title": "傲慢与偏见",
    "titleOriginal": "Pride and Prejudice",
    "author": "Jane Austen",
    "category": "文学小说",
    "lang": "英语",
    "year": 1813,
    "summary": "19 世纪英国乡绅社会的婚恋与偏见，逐段中英对照，适合精读。",
    "chapters": [
      "第一章 尼日斐花园",
      "第二章 彬格莱先生",
      "第三章 麦里屯舞会"
    ],
    "sample": [
      {
        "en": "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
        "zh": "凡是有钱的单身汉，总想娶位太太，这已经成了一条举世公认的真理。"
      },
      {
        "en": "I have been meditating on the very great pleasure which a pair of fine eyes in the face of a pretty woman can bestow.",
        "zh": "我一直在想，一张漂亮脸蛋上的一双美眼，能给人带来多大的快乐。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 2.4,
    "downloads": 12840,
    "rating": 4.9,
    "coverBg": "#f7d9cf",
    "coverIcon": "🌹",
    "pair": "英中双语",
    "level": "中级"
  },
  {
    "id": "BK002",
    "title": "了不起的盖茨比",
    "titleOriginal": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "category": "文学小说",
    "lang": "英语",
    "year": 1925,
    "summary": "爵士时代与美国梦的破碎，双语对照保留原作修辞节奏。",
    "chapters": [
      "第一章 东卵与西卵",
      "第二章 灰烬谷",
      "第三章 长岛的宴会"
    ],
    "sample": [
      {
        "en": "In my younger and more vulnerable years my father gave me some advice.",
        "zh": "在我年轻、更容易受伤的岁月里，父亲给过我一些忠告。"
      },
      {
        "en": "So we beat on, boats against the current, borne back ceaselessly into the past.",
        "zh": "于是我们继续奋力向前，逆水行舟，被不断地推回往昔。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 1.8,
    "downloads": 9630,
    "rating": 4.7,
    "coverBg": "#d7e7f5",
    "coverIcon": "🥂",
    "pair": "英中双语",
    "level": "高级"
  },
  {
    "id": "BK003",
    "title": "计算机程序的构造和解释",
    "titleOriginal": "Structure and Interpretation of Computer Programs",
    "author": "Abelson & Sussman",
    "category": "计算机",
    "lang": "英语",
    "year": 1996,
    "summary": "SICP 经典教材双语版，代码与术语保持原貌，段落级对照。",
    "chapters": [
      "第 1 章 构造过程抽象",
      "第 2 章 构造数据抽象",
      "第 3 章 模块化与对象"
    ],
    "sample": [
      {
        "en": "A computational process is indeed much like a sorcerer's idea of a spirit.",
        "zh": "计算过程确实很像巫师心目中的精灵。"
      },
      {
        "en": "Programs must be written for people to read, and only incidentally for machines to execute.",
        "zh": "程序首先是写给人读的，只是顺便让机器执行。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 6.7,
    "downloads": 7210,
    "rating": 4.9,
    "coverBg": "#dcd6f7",
    "coverIcon": "💻",
    "pair": "英中双语",
    "level": "高级"
  },
  {
    "id": "BK004",
    "title": "设计模式",
    "titleOriginal": "Design Patterns",
    "author": "Erich Gamma 等",
    "category": "计算机",
    "lang": "英语",
    "year": 1994,
    "summary": "GoF 23 种设计模式双语对照，UML 说明保留英文术语。",
    "chapters": [
      "第 1 章 引言",
      "第 2 章 创建型模式",
      "第 3 章 结构型模式"
    ],
    "sample": [
      {
        "en": "Program to an interface, not an implementation.",
        "zh": "针对接口编程，而不是针对实现编程。"
      },
      {
        "en": "Favor object composition over class inheritance.",
        "zh": "优先使用对象组合，而不是类继承。"
      }
    ],
    "formats": [
      "pdf",
      "epub"
    ],
    "sizeMB": 8.2,
    "downloads": 6850,
    "rating": 4.8,
    "coverBg": "#d3e9dd",
    "coverIcon": "🧩",
    "pair": "英中双语",
    "level": "高级"
  },
  {
    "id": "BK005",
    "title": "国富论",
    "titleOriginal": "The Wealth of Nations",
    "author": "Adam Smith",
    "category": "经济管理",
    "lang": "英语",
    "year": 1776,
    "summary": "古典经济学奠基作，长段落按语义分块后逐段双语对照。",
    "chapters": [
      "第一篇 论劳动生产力",
      "第二篇 论资本",
      "第三篇 论不同国家的财富增长"
    ],
    "sample": [
      {
        "en": "The greatest improvement in the productive powers of labour seems to have been the effects of the division of labour.",
        "zh": "劳动生产力上最大的增进，似乎都是分工的结果。"
      },
      {
        "en": "It is not from the benevolence of the butcher, the brewer, or the baker that we expect our dinner.",
        "zh": "我们的晚餐并非来自屠夫、酿酒师或面包师的仁慈。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 9.6,
    "downloads": 5120,
    "rating": 4.6,
    "coverBg": "#f2e2c4",
    "coverIcon": "📈",
    "pair": "英中双语",
    "level": "高级"
  },
  {
    "id": "BK006",
    "title": "精益创业",
    "titleOriginal": "The Lean Startup",
    "author": "Eric Ries",
    "category": "经济管理",
    "lang": "英语",
    "year": 2011,
    "summary": "构建—衡量—学习循环，双语版适合创业课程案例精读。",
    "chapters": [
      "第 1 章 开端",
      "第 2 章 定义",
      "第 3 章 学习"
    ],
    "sample": [
      {
        "en": "A startup is a human institution designed to create a new product or service under conditions of extreme uncertainty.",
        "zh": "新创企业是一种在极端不确定条件下开发新产品或服务的人类组织。"
      },
      {
        "en": "The only way to win is to learn faster than anyone else.",
        "zh": "唯一的取胜之道，就是比任何人都学得更快。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 3.1,
    "downloads": 8340,
    "rating": 4.7,
    "coverBg": "#f8d7d7",
    "coverIcon": "🚀",
    "pair": "英中双语",
    "level": "中级"
  },
  {
    "id": "BK007",
    "title": "史记选译",
    "titleOriginal": "Records of the Grand Historian (Selected)",
    "author": "Sima Qian",
    "category": "历史人文",
    "lang": "英语",
    "year": 1993,
    "summary": "英译史记名篇回译对照，人名地名采用统一术语表。",
    "chapters": [
      "项羽本纪",
      "陈涉世家",
      "廉颇蔺相如列传"
    ],
    "sample": [
      {
        "en": "The world had long been weary of war.",
        "zh": "天下苦战久矣。"
      },
      {
        "en": "A man of great ambition need not concern himself with small matters.",
        "zh": "大行不顾细谨，大礼不辞小让。"
      }
    ],
    "formats": [
      "pdf",
      "epub"
    ],
    "sizeMB": 4.5,
    "downloads": 3210,
    "rating": 4.8,
    "coverBg": "#e7dcc8",
    "coverIcon": "🏛️",
    "pair": "英中双语",
    "level": "高级"
  },
  {
    "id": "BK008",
    "title": "全球通史",
    "titleOriginal": "A Global History",
    "author": "L. S. Stavrianos",
    "category": "历史人文",
    "lang": "英语",
    "year": 1970,
    "summary": "从史前到 20 世纪的全球视角通史，章节级双语对照。",
    "chapters": [
      "第一编 史前人类",
      "第二编 古典文明",
      "第三编 中世纪文明"
    ],
    "sample": [
      {
        "en": "The task is not to see what has never been seen before, but to think what has never been thought about what is seen every day.",
        "zh": "任务不是去看从未见过之物，而是去思考司空见惯之物中从未被想过的一面。"
      },
      {
        "en": "History is the record of human interaction with environment.",
        "zh": "历史是人类与环境相互作用的记录。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 11.3,
    "downloads": 4470,
    "rating": 4.6,
    "coverBg": "#dce6d5",
    "coverIcon": "🌍",
    "pair": "英中双语",
    "level": "高级"
  },
  {
    "id": "BK009",
    "title": "新概念英语 第三册",
    "titleOriginal": "New Concept English 3",
    "author": "L. G. Alexander",
    "category": "语言学习",
    "lang": "英语",
    "year": 1967,
    "summary": "经典精读教材，逐句双语对照并标注重点句型。",
    "chapters": [
      "Lesson 1 A puma at large",
      "Lesson 2 Thirteen equals one",
      "Lesson 3 An unknown goddess"
    ],
    "sample": [
      {
        "en": "Pumas are large, cat-like animals which are found in America.",
        "zh": "美洲狮是一种体形似猫的大动物，产于美洲。"
      },
      {
        "en": "Our vicar is always raising money for one cause or another.",
        "zh": "我们的牧师总是在为各种事情筹款。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 2.9,
    "downloads": 15620,
    "rating": 4.9,
    "coverBg": "#d9e8f7",
    "coverIcon": "📖",
    "pair": "英中双语",
    "level": "中级"
  },
  {
    "id": "BK010",
    "title": "大家的日语 中级",
    "titleOriginal": "みんなの日本語 中級",
    "author": "スリーエーネットワーク",
    "category": "语言学习",
    "lang": "日语",
    "year": 2005,
    "summary": "日中对照中级教材，会话与读解文逐段对照。",
    "chapters": [
      "第 1 課 あいさつ",
      "第 2 課 仕事の依頼",
      "第 3 課 新聞記事"
    ],
    "sample": [
      {
        "en": "日本語の勉強は楽しいですか。",
        "zh": "学习日语开心吗？"
      },
      {
        "en": "この本は読めば読むほどおもしろくなります。",
        "zh": "这本书越读越有意思。"
      }
    ],
    "formats": [
      "pdf",
      "epub"
    ],
    "sizeMB": 5.1,
    "downloads": 5890,
    "rating": 4.7,
    "coverBg": "#f7dfe7",
    "coverIcon": "🗾",
    "pair": "日中双语",
    "level": "中级"
  },
  {
    "id": "BK011",
    "title": "时间简史",
    "titleOriginal": "A Brief History of Time",
    "author": "Stephen Hawking",
    "category": "自然科学",
    "lang": "英语",
    "year": 1988,
    "summary": "宇宙起源与黑洞科普经典，专业术语经术语表统一。",
    "chapters": [
      "第 1 章 我们的宇宙图像",
      "第 2 章 空间和时间",
      "第 3 章 膨胀的宇宙"
    ],
    "sample": [
      {
        "en": "The universe is not a fixed thing but an evolving process.",
        "zh": "宇宙并非静止之物，而是一个不断演化的过程。"
      },
      {
        "en": "A well-known scientist once gave a public lecture on astronomy.",
        "zh": "一位著名科学家曾做过一次关于天文学公开演讲。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 4.2,
    "downloads": 11200,
    "rating": 4.8,
    "coverBg": "#d5d9f2",
    "coverIcon": "🌌",
    "pair": "英中双语",
    "level": "中级"
  },
  {
    "id": "BK012",
    "title": "自私的基因",
    "titleOriginal": "The Selfish Gene",
    "author": "Richard Dawkins",
    "category": "自然科学",
    "lang": "英语",
    "year": 1976,
    "summary": "基因视角的进化论科普，双语对照保留论证层次。",
    "chapters": [
      "第 1 章 为什么是基因",
      "第 2 章 复制因子",
      "第 3 章 不朽的螺旋圈"
    ],
    "sample": [
      {
        "en": "We are survival machines, robot vehicles blindly programmed to preserve the selfish molecules known as genes.",
        "zh": "我们是生存机器，是被盲目编程用来保存那些名为基因的自私分子的机器人载体。"
      },
      {
        "en": "The argument of this book is that we, and all other animals, are machines created by our genes.",
        "zh": "本书的论点是：我们以及所有其他动物，都是由我们的基因所创造的机器。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 3.8,
    "downloads": 6730,
    "rating": 4.8,
    "coverBg": "#dcefe9",
    "coverIcon": "🧬",
    "pair": "英中双语",
    "level": "高级"
  },
  {
    "id": "BK013",
    "title": "新概念英语 第一册",
    "titleOriginal": "New Concept English 1",
    "author": "L. G. Alexander",
    "category": "语言学习",
    "lang": "英语",
    "year": 1967,
    "summary": "零基础入门教材，短句逐句对照并标注高频词，适合初级精读。",
    "chapters": [
      "Lesson 1 Excuse me!",
      "Lesson 2 Is this your handbag?",
      "Lesson 3 Sorry sir."
    ],
    "sample": [
      {
        "en": "Excuse me! Yes? Is this your handbag?",
        "zh": "对不起！什么事？这是您的手提包吗？"
      },
      {
        "en": "Thank you very much.",
        "zh": "非常感谢。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 1.6,
    "downloads": 18920,
    "rating": 4.9,
    "coverBg": "#e0f2fe",
    "coverIcon": "🔤",
    "pair": "英中双语",
    "level": "初级"
  },
  {
    "id": "BK014",
    "title": "夏洛的网",
    "titleOriginal": "Charlotte's Web",
    "author": "E. B. White",
    "category": "文学小说",
    "lang": "英语",
    "year": 1952,
    "summary": "温暖易读的儿童文学，句子短、词汇高频，是初级双语阅读的经典起点。",
    "chapters": [
      "第 1 章 早饭前",
      "第 2 章 威尔伯",
      "第 3 章 逃跑"
    ],
    "sample": [
      {
        "en": "Where's Papa going with that ax?",
        "zh": "爸爸拿着那把斧头要去哪儿？"
      },
      {
        "en": "It is a very simple story about a pig and a spider, and friendship.",
        "zh": "这是一个关于小猪、蜘蛛与友谊的很简单故事。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 1.9,
    "downloads": 10240,
    "rating": 4.8,
    "coverBg": "#fef3c7",
    "coverIcon": "🕸️",
    "pair": "英中双语",
    "level": "初级"
  },
  {
    "id": "BK015",
    "title": "小王子（英文版）",
    "titleOriginal": "The Little Prince",
    "author": "Antoine de Saint-Exupéry",
    "category": "文学小说",
    "lang": "英语",
    "year": 1943,
    "summary": "英文转译本逐句对照，篇幅短、句式简单，适合初级读者建立双语阅读习惯。",
    "chapters": [
      "第 1 章 一幅画",
      "第 2 章 沙漠里的相遇",
      "第 3 章 来自哪颗星球"
    ],
    "sample": [
      {
        "en": "Once when I was six years old I saw a magnificent picture in a book.",
        "zh": "我六岁的时候，在一本书里看到过一幅壮丽的图画。"
      },
      {
        "en": "What is essential is invisible to the eye.",
        "zh": "真正重要的东西，用眼睛是看不见的。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 1.2,
    "downloads": 17360,
    "rating": 4.9,
    "coverBg": "#dbeafe",
    "coverIcon": "🌹",
    "pair": "英中双语",
    "level": "初级"
  },
  {
    "id": "BK016",
    "title": "大家的日语 初级",
    "titleOriginal": "みんなの日本語 初級",
    "author": "スリーエーネットワーク",
    "category": "语言学习",
    "lang": "日语",
    "year": 1998,
    "summary": "五十音起步的日中对照教材，假名标注与逐句译文，适合日语零基础。",
    "chapters": [
      "第 1 課 わたしは 学生です",
      "第 2 課 これは 本です",
      "第 3 課 今 何時ですか"
    ],
    "sample": [
      {
        "en": "わたしは 学生です。",
        "zh": "我是学生。"
      },
      {
        "en": "これは わたしの 本です。",
        "zh": "这是我的书。"
      }
    ],
    "formats": [
      "pdf",
      "epub"
    ],
    "sizeMB": 3.4,
    "downloads": 9120,
    "rating": 4.7,
    "coverBg": "#fce7f3",
    "coverIcon": "🎌",
    "pair": "日中双语",
    "level": "初级"
  },
  {
    "id": "BK017",
    "title": "挪威的森林",
    "titleOriginal": "ノルウェイの森",
    "author": "村上春樹",
    "category": "文学小说",
    "lang": "日语",
    "year": 1987,
    "summary": "现代日本文学长篇，长段落与细腻心理描写，适合高级日语精读。",
    "chapters": [
      "第 1 章 三十七歳の秋",
      "第 2 章 過去の風景",
      "第 3 章 直子との再会"
    ],
    "sample": [
      {
        "en": "僕は三十七歳で、そのときボーイング747のシートに座っていた。",
        "zh": "我三十七岁，那时正坐在波音 747 的座位上。"
      },
      {
        "en": "死は生の対極としてではなく、その一部として存在している。",
        "zh": "死并非生的对立面，而是作为生的一部分存在着。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 4.8,
    "downloads": 7620,
    "rating": 4.8,
    "coverBg": "#e0e7ff",
    "coverIcon": "🌲",
    "pair": "日中双语",
    "level": "高级"
  },
  {
    "id": "BK018",
    "title": "小王子（法文版）",
    "titleOriginal": "Le Petit Prince",
    "author": "Antoine de Saint-Exupéry",
    "category": "文学小说",
    "lang": "法语",
    "year": 1943,
    "summary": "法语原文逐句对照，短句与基础语法，法中双语初级入门首选。",
    "chapters": [
      "Chapitre I Le dessin",
      "Chapitre II La rencontre",
      "Chapitre III La planète"
    ],
    "sample": [
      {
        "en": "Lorsque j'avais six ans, j'ai vu une magnifique image dans un livre.",
        "zh": "我六岁的时候，在一本书里看到过一幅壮丽的图画。"
      },
      {
        "en": "On ne voit bien qu'avec le cœur.",
        "zh": "只有用心才能看得清楚。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 1.3,
    "downloads": 5860,
    "rating": 4.9,
    "coverBg": "#fef9c3",
    "coverIcon": "⭐",
    "pair": "法中双语",
    "level": "初级"
  },
  {
    "id": "BK019",
    "title": "悲惨世界（节译）",
    "titleOriginal": "Les Misérables (extraits)",
    "author": "Victor Hugo",
    "category": "文学小说",
    "lang": "法语",
    "year": 1862,
    "summary": "经典长篇节译，段落级法中对照，从句与叙述层次适中，适合中级进阶。",
    "chapters": [
      "第一部 芳汀 · 卷一",
      "第一部 芳汀 · 卷二",
      "第二部 珂赛特 · 卷一"
    ],
    "sample": [
      {
        "en": "Tant qu'il y aura sur la terre ignorance et misère, des livres de cette nature pourront ne pas être inutiles.",
        "zh": "只要世上还存在愚昧与贫困，这类书籍就不会是没有用处的。"
      },
      {
        "en": "Il n'y a rien de plus terrible que la joie d'un homme qui a longtemps souffert.",
        "zh": "没有什么比一个长期受苦的人的喜悦更令人心惊。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 7.4,
    "downloads": 3980,
    "rating": 4.7,
    "coverBg": "#ede9fe",
    "coverIcon": "📜",
    "pair": "法中双语",
    "level": "中级"
  },
  {
    "id": "BK020",
    "title": "追忆似水年华（选段）",
    "titleOriginal": "À la recherche du temps perdu (extraits)",
    "author": "Marcel Proust",
    "category": "文学小说",
    "lang": "法语",
    "year": 1913,
    "summary": "长句、嵌套从句与密集修辞，法中双语高阶精读的代表性文本。",
    "chapters": [
      "第一卷 在斯万家那边 · 开篇",
      "第一卷 贡布雷",
      "第二卷 在少女们身旁"
    ],
    "sample": [
      {
        "en": "Longtemps, je me suis couché de bonne heure.",
        "zh": "在很长一段时期里，我都是很早就上床睡了。"
      },
      {
        "en": "La vraie vie, la vie enfin découverte et éclaircie, la seule vie par conséquent pleinement vécue, c'est la littérature.",
        "zh": "真正的生活、终于被揭示与照亮的生活，因而也是唯一被充分体验过的生活，就是文学。"
      }
    ],
    "formats": [
      "epub",
      "pdf"
    ],
    "sizeMB": 9.1,
    "downloads": 2410,
    "rating": 4.6,
    "coverBg": "#e8eaf6",
    "coverIcon": "🕰️",
    "pair": "法中双语",
    "level": "高级"
  }
];

var LIBRARY_PAIRS = ["全部", "英中双语", "日中双语", "法中双语"];

var LIBRARY_LEVELS = ["初级", "中级", "高级"];

var LEVEL_NOTES = {
  "初级": "短句为主、高频词汇、逐句对照，适合入门精读",
  "中级": "段落级对照、常见从句与习语，适合有基础的读者",
  "高级": "长段落、专业术语与修辞密集，适合进阶研读"
};

var SUBJECT_TAGS = ["全部学科", "文学小说", "计算机", "经济管理", "历史人文", "语言学习", "自然科学"];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LIBRARY_BOOKS: LIBRARY_BOOKS, LIBRARY_PAIRS: LIBRARY_PAIRS,
    LIBRARY_LEVELS: LIBRARY_LEVELS, LEVEL_NOTES: LEVEL_NOTES, SUBJECT_TAGS: SUBJECT_TAGS };
}
