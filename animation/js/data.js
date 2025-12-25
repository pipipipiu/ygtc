const baseData = [
  {
    id: 1,
    title: "青蛇：劫起",
    logo: "../assets/images/0-logo.png",
    video: "../assets/videos/video_WebTitle/video_WebTitle.m3u8",
    poster: "../assets/images/2-1.png",
    description: "邂逅西湖一场景接古今的十年之约。主要讲述了小青在修罗城中的历险故事，通过精美的画面和震撼的特效，展现了一个光怪陆离的奇幻世界。",
    year: "2024",
    tags: ["#国漫", "#动作", "#奇幻"],
    episode: "01"
  },
  {
    id: 2,
    title: "庆余年",
    logo: "../assets/images/0-logo.png",
    video: "../assets/videos/video_WebTitle/video_WebTitle.m3u8",
    poster: "../assets/images/3-Global Text.png",
    description: "范闲十五岁的时候，父亲范建及监察院院长陈萍萍派用毒高手费介教他识毒用毒和武功，四年后范闲武力已属上乘。",
    year: "2024",
    tags: ["#古装", "#权谋", "#穿越"],
    episode: "02"
  },
  {
    id: 3,
    title: "神话世界红包群",
    logo: "../assets/images/0-logo.png",
    video: "../assets/videos/video_WebTitle/video_WebTitle.m3u8",
    poster: "../assets/images/cwFM.jpg",
    description: "当神话人物进入现代社交网络，会发生什么有趣的故事？",
    year: "2023",
    tags: ["#神话", "#搞笑", "#都市"],
    episode: "03"
  },
  {
    id: 4,
    title: "斗破苍穹",
    logo: "../assets/images/0-logo.png",
    video: "../assets/videos/video_WebTitle/video_WebTitle.m3u8",
    poster: "../assets/images/2-1.png",
    description: "萧炎被药老收为徒弟，在药老的帮助下，萧炎的实力突飞猛进，同时也结识了许多红颜知己。",
    year: "2023",
    tags: ["#玄幻", "#热血", "#冒险"],
    episode: "04"
  },
  {
    id: 5,
    title: "凡人修仙传",
    logo: "../assets/images/0-logo.png",
    video: "../assets/videos/video_WebTitle/video_WebTitle.m3u8",
    poster: "../assets/images/3-Global Text.png",
    description: "一个普通的山村穷小子，偶然之下，跨入到一个江湖小门派，虽然资质平庸，但依靠自身努力和合理算计最后修炼成仙。",
    year: "2022",
    tags: ["#修仙", "#励志", "#动作"],
    episode: "05"
  },
  {
    id: 6,
    title: "完美世界",
    logo: "../assets/images/0-logo.png",
    video: "../assets/videos/video_WebTitle/video_WebTitle.m3u8",
    poster: "../assets/images/cwFM.jpg",
    description: "一粒尘可填海，一根草斩尽日月星辰，弹指间天翻地覆。群雄并起，万族林立，诸圣争霸，乱天动地。",
    year: "2021",
    tags: ["#玄幻", "#战斗", "#特效"],
    episode: "06"
  },
  {
    id: 7,
    title: "吞噬星空",
    logo: "../assets/images/0-logo.png",
    video: "../assets/videos/video_WebTitle/video_WebTitle.m3u8",
    poster: "../assets/images/2-1.png",
    description: "地球经历一场大灾难后引发了各物种的变异，优胜劣汰，主角罗峰得到陨墨星主人传承，成为地球三强者之一。",
    year: "2020",
    tags: ["#科幻", "#机甲", "#未来"],
    episode: "07"
  },
  {
    id: 8,
    title: "一念永恒",
    logo: "../assets/images/0-logo.png",
    video: "../assets/videos/video_WebTitle/video_WebTitle.m3u8",
    poster: "../assets/images/3-Global Text.png",
    description: "白小纯生性怕死，致力于长生不老。在修仙之路上，他用自己独特的方式，搞出了一系列啼笑皆非的故事。",
    year: "2020",
    tags: ["#搞笑", "#修仙", "#日常"],
    episode: "08"
  },
  {
    id: 9,
    title: "武庚纪",
    logo: "../assets/images/0-logo.png",
    video: "../assets/videos/video_WebTitle/video_WebTitle.m3u8",
    poster: "../assets/images/cwFM.jpg",
    description: "纣王断然拒绝“天”的神谕，将之投入火炬里烧毁，公然发布反抗神族之宣言。神族之主——“天”为此勃然大怒。",
    year: "2019",
    tags: ["#神话", "#热血", "#反抗"],
    episode: "09"
  }
];

const merchData = [
  { id: 1, title: "青蛇·劫起 手办", price: "¥ 299", img: "../assets/images/2-1.png" },
  { id: 2, title: "白蛇：缘起 设定集", price: "¥ 158", img: "../assets/images/3-Global Text.png" },
  { id: 3, title: "哪吒重生 限量T恤", price: "¥ 99", img: "../assets/images/cwFM.jpg" },
  { id: 4, title: "杨戬 下凡记 徽章", price: "¥ 39", img: "../assets/images/2-1.png" },
  { id: 5, title: "姜子牙 萌宠公仔", price: "¥ 129", img: "../assets/images/3-Global Text.png" },
  { id: 6, title: "深海 粒子水杯", price: "¥ 89", img: "../assets/images/cwFM.jpg" }
];

const partnersData = Array(15).fill({
  name: "Partner",
  logo: "../assets/images/0-logo-b.png"
});

const heroData = baseData.map(item => ({ ...item }));
const originalData = baseData.map(item => ({ ...item }));
const classicsData = baseData.map(item => ({ ...item }));

export { heroData, originalData, classicsData, merchData, partnersData };
