// 对话中提到的陕西美食与中亚五国传统实物图鉴配置
window.XIAN_CULTURAL_ITEMS = {
  paomo: {
    id: "paomo",
    name: "西安牛羊肉泡馍",
    tag: "陕西非遗美食",
    origin: "中国 · 西安",
    img: "assets/items/paomo.jpg",
    desc: "吃泡馍最有仪式感的是亲手把馍掰成黄豆大小，再配上浓香骨汤、粉丝、糖蒜与辣酱，秋冬吃一碗浑身暖和！"
  },
  suzani_rug: {
    id: "suzani_rug",
    name: "中亚传统刺绣挂毯（Suzani）与花帽",
    tag: "中亚非遗织艺",
    origin: "中亚五国 · 丝路风物",
    img: "assets/items/suzani_rug.jpg",
    desc: "中亚家家户户喜爱的手工刺绣挂毯与民族花帽（Doppi），以石榴、花卉和几何纹样象征幸福、丰收与团圆。"
  },
  roujiamo: {
    id: "roujiamo",
    name: "西安肉夹馍 & 冰峰汽水",
    tag: "西安早八标配",
    origin: "中国 · 西安",
    img: "assets/items/roujiamo.jpg",
    desc: "外酥里嫩的白吉馍夹满热乎乎的卤肉，再配一瓶经典橙味冰峰汽水，许多中亚同学笑称它和家乡烤包子一样香！"
  },
  non_tea: {
    id: "non_tea",
    name: "中亚手工烤馕（Non）与热奶茶",
    tag: "中亚餐桌灵魂",
    origin: "中亚五国 · 传统饮食",
    img: "assets/items/non_tea.jpg",
    desc: "印着精美花纹的金色圆馕配上一碗滚烫香浓的传统奶茶，是中亚家庭招待客人时最温暖的礼遇。"
  },
  silkroad_camel: {
    id: "silkroad_camel",
    name: "丝路双峰骆驼",
    tag: "古丝路使者",
    origin: "长安 ↔ 中亚古道",
    img: "assets/items/silkroad_camel.jpg",
    desc: "两千多年前，满载丝绸、茶叶、香料与石榴的骆驼商队从长安出发，翻越天山与帕米尔高原，把中国与中亚紧密相连。"
  },
  plov_samsa: {
    id: "plov_samsa",
    name: "中亚手抓饭（Plov）与烤包子（Samsa）",
    tag: "中亚待客名菜",
    origin: "中亚五国 · 节庆美食",
    img: "assets/items/plov_samsa.jpg",
    desc: "用金黄胡萝卜、羊肉、葡萄干和大米焖制的手抓饭，搭配外皮酥脆的烤包子，是中亚五国最具代表性的经典美味！"
  },
  youpomian: {
    id: "youpomian",
    name: "陕西手工油泼面",
    tag: "关中面食之王",
    origin: "中国 · 陕西",
    img: "assets/items/youpomian.jpg",
    desc: "宽厚劲道的手工扯面铺上葱花、蒜末和秦椒面，滚油“滋啦”一泼香气四溢，和中亚拉条子（Lagman）可谓丝路面食亲戚！"
  },
  pomegranate_tea: {
    id: "pomegranate_tea",
    name: "临潼石榴 & 橘皮红茶",
    tag: "西域传入长安",
    origin: "西域 → 西安临潼",
    img: "assets/items/pomegranate_tea.jpg",
    desc: "西安最著名的临潼石榴，正是两千年前张骞出使西域（中亚）带回长安的！秋冬再配一杯晒干橘子皮泡的红茶，清香解腻。"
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
