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
];

// —— 底部横幅轮播（页脚上方）——
const ADS_BOTTOM = [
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
];

// 页面初始化时挂到全局，供广告渲染脚本读取
window.ADS = {
  top: ADS_TOP,
  side: ADS_SIDE,
  bottom: ADS_BOTTOM,
};
