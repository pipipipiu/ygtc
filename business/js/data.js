const caseData = [
  {
    id: 1,
    title: "未来回响",
    category: "technology",
    categoryLabel: "数码/3C",
    client: "Future Lab",
    year: "2024",
    size: "wide", // 宽幅大图 (Hero)
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "assets/images/商业广告/携程旅行.png",
    description: "探索科技与感官的边界。这款概念产品通过全息投影技术，将虚拟界面与现实环境无缝融合。",
    tags: ["#未来科技 #全息交互 #概念设计"],
    images: ["assets/images/商业广告/携程旅行.png"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 2,
    title: "绮丽梦境",
    category: "beauty",
    categoryLabel: "美妆/快消",
    client: "Lumière",
    year: "2023",
    size: "wide", // 竖幅高图 (Portrait)
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "assets/images/商业广告/10月10日 (1)(1).png",
    description: "为Lumière新品唇釉打造的视觉盛宴。灵感源自莫奈的睡莲，我们将色彩的流动与光泽的质感结合。",
    tags: ["#美妆 #色彩美学 #Lumière"],
    images: ["../assets/images/qingqingFM.jpg"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 3,
    title: "伊利金典",
    category: "auto",
    categoryLabel: "餐饮/食品",
    client: "Speed X",
    year: "2024",
    size: "stack", // 上下堆叠 (Standard) - Item 1
    heightRatio: 55, // 自定义高度比例（可选，55%）
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "assets/images/商业广告/金典封面.png",
    description: "捕捉速度的残影。这部短片全程使用高速摄影机拍摄，配合后期CGI特效。",
    tags: ["#极速 #跑车 #CGI"],
    images: ["../assets/images/2-1.png"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 4,
    title: "云端之上",
    category: "estate",
    categoryLabel: "金融/地产",
    client: "Skyline Group",
    year: "2023",
    size: "stack", // 上下堆叠 (Standard) - Item 2
    heightRatio: 44, // 自定义高度比例（可选，44%）
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "assets/images/商业广告/梦开始的地方-六版.png",
    description: "重新定义城市天际线。Skyline项目宣传片旨在传递高端、静谧与奢华的居住理念。",
    tags: ["#高端地产 #天际线 #建筑美学"],
    images: ["../assets/images/3-Global Text.png"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 5,
    title: "味蕾觉醒",
    category: "food",
    categoryLabel: "餐饮/食品",
    client: "Tasty Co.",
    year: "2024",
    size: "stack-uneven", // 不均匀堆叠 (6:4) - Item 1
    heightRatio: 62, // 自定义高度比例（可选，62%）
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "../assets/images/cwFM.jpg",
    description: "一次关于味道的微观探索。通过微距摄影展现食材在烹饪过程中的物理变化。",
    tags: ["#美食摄影 #微距 #味蕾"],
    images: ["../assets/images/cwFM.jpg"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 6,
    title: "潮流先锋",
    category: "fashion",
    categoryLabel: "服装/时尚",
    client: "VOGUE X",
    year: "2023",
    size: "stack-uneven", // 不均匀堆叠 (6:4) - Item 2
    heightRatio: 37, // 自定义高度比例（可选，37%）
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "../assets/images/qingqingFM.jpg",
    description: "打破常规，重塑经典。这组时尚大片采用拼贴与故障艺术风格。",
    tags: ["#时尚 #潮流 #Z世代"],
    images: ["../assets/images/qingqingFM.jpg"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 7,
    title: "星际远征",
    category: "game",
    categoryLabel: "游戏/娱乐",
    client: "Galaxy Games",
    year: "2024",
    size: "wide", // 宽幅大图
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "../assets/images/2-1.png",
    description: "史诗级的太空歌剧。作为年度3A大作的先导预告，我们构建了一个宏大的宇宙世界观。",
    tags: ["#游戏CG #太空歌剧 #3A大作"],
    images: ["../assets/images/2-1.png"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 8,
    title: "古韵新声",
    category: "culture",
    categoryLabel: "文化/宣传片",
    client: "National Museum",
    year: "2023",
    size: "wide",
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "../assets/images/3-Global Text.png",
    description: "让文物活起来。通过数字孪生技术，还原千年前的盛世景象。",
    tags: ["#传统文化 #数字博物馆"],
    images: ["../assets/images/3-Global Text.png"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 9,
    title: "三重奏",
    category: "technology",
    categoryLabel: "数码/3C",
    client: "Triple Studio",
    year: "2024",
    size: "stack-three", // 一列三行
    heightRatio: 40, // 自定义高度比例（可选，40%）
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "../assets/images/cwFM.jpg",
    description: "三个项目的垂直组合展示。",
    tags: ["#三重奏 #垂直布局"],
    images: ["../assets/images/cwFM.jpg"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 10,
    title: "三重奏二",
    category: "technology",
    categoryLabel: "数码/3C",
    client: "Triple Studio",
    year: "2024",
    size: "stack-three", // 一列三行
    heightRatio: 35, // 自定义高度比例（可选，35%）
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "../assets/images/qingqingFM.jpg",
    description: "三个项目的垂直组合展示。",
    tags: ["#三重奏 #垂直布局"],
    images: ["../assets/images/qingqingFM.jpg"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  },
  {
    id: 11,
    title: "三重奏三",
    category: "technology",
    categoryLabel: "数码/3C",
    client: "Triple Studio",
    year: "2024",
    size: "stack-three", // 一列三行
    heightRatio: 24, // 自定义高度比例（可选，24%）
    video: "../assets/videos/video_WebTitle1.mp4",
    poster: "../assets/images/2-1.png",
    description: "三个项目的垂直组合展示。",
    tags: ["#三重奏 #垂直布局"],
    images: ["../assets/images/2-1.png"],
    link: "https://mp.weixin.qq.com/s/H4o4x3kOe0GifRciMhw0YQ"
  }
];

const categories = [
  { id: "all", label: "全部" },
  { id: "celebrity", label: "明星艺人" },
  { id: "game", label: "游戏/娱乐" },
  { id: "technology", label: "数码/3C" },
  { id: "food", label: "餐饮/食品" },
  { id: "fashion", label: "服装/时尚" },
  { id: "estate", label: "金融/地产" },
  { id: "beauty", label: "美妆/快消" },
  { id: "culture", label: "文化/宣传片" },
  { id: "marketing", label: "节点/营销" }
];

export { caseData, categories };
