// 对话中提到的陕西美食与中亚五国传统实物图鉴配置（已修正图文一致性并增加俄语说明）
window.XIAN_CULTURAL_ITEMS = {
  paomo: {
    id: "paomo",
    name: "西安牛羊肉泡馍",
    nameRu: "Сианьский суп паомо с бараниной",
    tag: "陕西美食",
    origin: "中国 · 西安",
    img: "assets/items/paomo.jpg",
    desc: "吃泡馍最有仪式感的是自己用手把馍掰成黄豆大小，再配浓汤、粉丝、糖蒜和辣酱，天冷吃一碗特别暖和！",
    descRu: "Традиционно лепёшку ломают руками на мелкие кусочки и заливают горячим ароматным бульоном."
  },
  suzani_rug: {
    id: "suzani_rug",
    name: "中亚传统刺绣挂毯（Suzani）",
    nameRu: "Традиционная вышивка сюзане (Suzani)",
    tag: "中亚手工",
    origin: "乌兹别克斯坦 / 塔吉克斯坦等",
    img: "assets/items/suzani_rug.jpg",
    desc: "中亚家庭常用的手工刺绣挂毯，常见石榴、太阳和花卉图案，象征幸福、丰收和团圆，挂在宿舍里很有家乡味道。",
    descRu: "Вышитое панно с узорами граната, солнца и цветов — символ счастья и достатка в Центральной Азии."
  },
  roujiamo: {
    id: "roujiamo",
    name: "西安肉夹馍",
    nameRu: "Сианьский жоуцзямо (лепёшка с мясом)",
    tag: "西安早点",
    origin: "中国 · 西安",
    img: "assets/items/roujiamo.jpg",
    desc: "刚烤出来的白吉馍外皮脆脆的，夹进热乎乎的肉，很多中亚同学觉得它像家乡烤包子一样香！",
    descRu: "Хрустящая лепёшка с горячей начинкой из мяса — любимый завтрак студентов в Сиане."
  },
  non_tea: {
    id: "non_tea",
    name: "中亚传统手工烤馕（Non）",
    nameRu: "Традиционная среднеазиатская лепёшка (Нон / Нан)",
    tag: "中亚主食",
    origin: "中亚五国",
    img: "assets/items/non_tea.jpg",
    desc: "圆圆的烤馕上印着漂亮的花纹，外脆里软，配一杯热奶茶或清茶，是中亚家庭招待客人最温暖的礼遇。",
    descRu: "Круглая лепёшка с узором — символ гостеприимства во всех странах Центральной Азии."
  },
  silkroad_camel: {
    id: "silkroad_camel",
    name: "丝路双峰骆驼",
    nameRu: "Двугорбый верблюд Шёлкового пути",
    tag: "古丝路使者",
    origin: "长安 ↔ 中亚古道",
    img: "assets/items/silkroad_camel.jpg",
    desc: "两千多年前，满载丝绸、茶叶、香料与石榴的骆驼商队从长安出发，翻越天山与帕米尔高原，把中国和中亚连在一起。",
    descRu: "Более 2000 лет назад караваны верблюдов соединяли Чанъань (Сиань) с городами Центральной Азии."
  },
  plov_samsa: {
    id: "plov_samsa",
    name: "中亚手抓饭（Plov / Ош）",
    nameRu: "Среднеазиатский плов (Plov / Ош)",
    tag: "中亚名菜",
    origin: "中亚五国",
    img: "assets/items/plov_samsa.jpg",
    desc: "用胡萝卜、羊肉、大米和香料焖制的手抓饭，香气扑鼻，是中亚五国节日聚会和招待朋友最重要的菜肴之一。",
    descRu: "Ароматный плов с морковью, мясом и рисом — главное праздничное блюдо Центральной Азии."
  },
  youpomian: {
    id: "youpomian",
    name: "陕西手工油泼面",
    nameRu: "Шэньсийская лапша юпомянь (ручной работы)",
    tag: "陕西面食",
    origin: "中国 · 陕西",
    img: "assets/items/youpomian.jpg",
    desc: "宽厚劲道的手工面铺上蒜末、葱花和辣椒面，热油一泼特别香！和中亚拉条子（Лагман）很像“丝路面食亲戚”。",
    descRu: "Широкая ручная лапша с чесноком, луком и специями, залитая горячим маслом — «родственник» лагмана!"
  },
  pomegranate_tea: {
    id: "pomegranate_tea",
    name: "临潼石榴",
    nameRu: "Гранат из Линьтуна (привезён с Запада)",
    tag: "丝路水果",
    origin: "西域（中亚）→ 西安临潼",
    img: "assets/items/pomegranate_tea.jpg",
    desc: "西安最有名的临潼石榴又大又甜，正是两千年前张骞出使西域（今天的中亚）时带回长安的。",
    descRu: "Знаменитый сианьский гранат был привезён в Китай более 2000 лет назад из Центральной Азии."
  }
};

// 每幕关联展示的实物图鉴 ID
window.XIAN_CHAPTER_ITEMS = {
  ch1: ["paomo"],
  ch2: ["suzani_rug"],
  ch4: ["roujiamo"],
  ch5: ["non_tea", "roujiamo"],
  ch7: ["silkroad_camel"],
  ch8: ["plov_samsa", "youpomian"],
  ch9: ["youpomian"],
  ch10: ["pomegranate_tea"],
  ch11: ["non_tea", "paomo"],
  ch13: ["plov_samsa"]
};
