/* ============================================================
 * 雅思备考网 · 广告招商位数据配置
 * ------------------------------------------------------------
 * 想换广告？只改这个文件里的数组内容即可，页面自动更新。
 *
 * 字段说明：
 *   title  — 主标题（粗体大字）
 *   desc   — 副标题说明（一行小字）
 *   tag    — 左上角小标签，如「限时」「新品」
 *   cta    — 按钮文字
 *   href   — 点击跳转地址（站内相对路径 或 完整 http 链接）
 *   theme  — 配色主题：purple / blue / amber / green / rose
 *   icon   — 左侧图标（emoji 或任意字符）
 *   badge  — 右下角广告标识文字（合规要求，默认「广告」）
 *
 * 招商位：每个广告位都保留一条「招租中」占位卡（theme 为对应配色），
 * 招商真正成交后，直接把该条替换成广告主的素材即可，位置不变。
 * 落地页：/ad/index.html
 * ============================================================ */

// —— 顶部横幅轮播（导航下方 / 搜索工具栏上方）——
const ADS_TOP = [
  {
    icon: '📦',
    title: '雅思资料四件套 · 写作·口语·同义替换·Task1',
    desc: '全部整理成 PDF，打印就能背。合购 ¥49，一次买断',
    tag: '限时',
    cta: '立即查看',
    href: 'downloads/index.html',
    theme: 'purple',
  },
  {
    icon: '✨',
    title: '词光 Word Atlas · 7298 词一词一画',
    desc: '已完整内置到本站，无需注册，打开即背，进度只存你自己浏览器',
    tag: '已上线',
    cta: '开始背词',
    href: 'words/index.html?sharecode=ZPAPPTY4KA',
    theme: 'amber',
  },
  {
    icon: '🌐',
    title: '全网最全词库宝库 · 960+ 本词书导航',
    desc: '雅思 28 本核心词表直达，王陆807、真词汇、乱序版一站备齐',
    tag: '免费',
    cta: '查看导航',
    href: 'vocab/index.html?sharecode=ZPAPPTY4KA',
    theme: 'blue',
  },
  {
    // —— 招商占位：顶部横幅位对外招租，成交后用广告主素材替换本条 ——
    icon: '📢',
    title: '广告位招租中 · 顶部横幅',
    desc: '进站第一眼的首屏曝光位，适合课程、资料、社群、工具推广',
    tag: '招商中',
    cta: '查看合作方式',
    href: 'ad/index.html#top-slot',
    theme: 'rose',
  },
];

// —— 侧边竖版位（资源库区块右侧 / 学习中心等处）——
const ADS_SIDE = [
  {
    icon: '🤝',
    title: '雅思一对一陪跑',
    desc: '写作口语批改 + 计划督学',
    tag: '招生中',
    cta: '扫码咨询',
    href: 'service/index.html',
    theme: 'green',
  },
  {
    icon: '👩‍🏫',
    title: '老师入驻平台',
    desc: '上传资质即可上架课程，平台仅收 10% 维护费',
    tag: '开放',
    cta: '了解入驻',
    href: 'teacher/index.html',
    theme: 'rose',
  },
  {
    // —— 招商占位：资源库推荐位（横跨两列）对外招租 ——
    icon: '📌',
    title: '资源库推荐位招租',
    desc: '12 张资源卡末尾的横跨位，位置独立、点击意图明确',
    tag: '招商中',
    cta: '查看合作方式',
    href: 'ad/index.html#side-slot',
    theme: 'amber',
  },
];

// —— 底部横幅轮播（页脚上方）——
// 注意：本位是页脚上方（页面 7000px+ 处），用户多为滚到底才看到，
// 因此把重点推广放第 1 条，保证一滚到底就能看到，不会被 5 秒轮播错开。
const ADS_BOTTOM = [
  {
    icon: '🌐',
    title: 'DNSHE · 域名注册 + DNS 托管',
    desc: '免服务器费、无限域名解析，个人建站与开源项目适用',
    tag: '推荐',
    cta: '立即注册',
    href: 'https://my.dnshe.com/go.php?code=YCdmM9eDE9',
    theme: 'amber',
  },
  {
    icon: '🎯',
    title: '不知道该用哪个资源？',
    desc: '横向对比四大资源库，3 分钟帮你选对路子',
    tag: '新手指南',
    cta: '看看对比',
    href: '#compare',
    theme: 'blue',
  },
  {
    icon: '📱',
    title: '加微信领进阶资料',
    desc: '整理好的写作口语资料直接发你，长期更新',
    tag: '免费领',
    cta: '扫码领取',
    href: 'service/index.html',
    theme: 'purple',
  },
  {
    // —— 招商占位：底部横幅位长期对外招租 ——
    icon: '💼',
    title: '底部横幅位 · 长期合作',
    desc: '页脚上方横幅位，适合品牌长期曝光与常驻课程入口',
    tag: '招商中',
    cta: '查看合作方式',
    href: 'ad/index.html#bottom-slot',
    theme: 'green',
  },
];

// 页面初始化时挂到全局，供广告渲染脚本读取
window.ADS = {
  top: ADS_TOP,
  side: ADS_SIDE,
  bottom: ADS_BOTTOM,
};
