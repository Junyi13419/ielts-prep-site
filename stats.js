/* ============================================================
 * 雅思备考网 · 访站统计
 * ------------------------------------------------------------
 * 两层统计：
 *   1) 本地统计（始终可用）——记录本访客的累计到访、访问日期、
 *      浏览深度、来源渠道、停留时长，存 localStorage。
 *   2) 远程计数（可插拔）——在 window.SITE_STATS.remote 配置一个
 *      计数接口即可变成「全站真实访客数」。接口需满足：
 *        GET  <url>          → 返回 { count: 数字 } 或纯数字
 *        POST <url>/inc      → 返回 { count: 数字 }（可选，用于自增）
 *      未配置时自动降级为本地统计，页面不会出现报错。
 * ============================================================ */

(function () {
  const KEY = 'ielts_visit_stats';
  const TODAY_KEY = 'ielts_visit_days';

  // ===== 配置区（可自行填写远程计数地址 / 第三方统计 ID）=====
  const CONFIG = {
    // 远程计数接口，留空则只用本地统计
    remote: '',
    // 第三方统计脚本（如百度统计 hm.js / Google Analytics gtag.js），留空则不加载
    thirdParty: '',
    // 展示位置元素 id（逗号分隔），留空则不自动插入
    mount: '#visitCounter',
  };

  function today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // ===== 本地统计 =====
  function readLocal() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch (e) { return {}; }
  }

  function writeLocal(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }

  function recordVisit() {
    const d = readLocal();
    const t = today();

    d.firstVisit = d.firstVisit || new Date().toISOString();
    d.lastVisit = new Date().toISOString();
    d.totalVisits = (d.totalVisits || 0) + 1;
    d.pageViews = (d.pageViews || 0) + 1;
    d.uniqueDays = d.uniqueDays || [];

    if (!d.uniqueDays.includes(t)) {
      d.uniqueDays.push(t);
      // 只保留最近 400 天，避免无限增长
      if (d.uniqueDays.length > 400) d.uniqueDays = d.uniqueDays.slice(-400);
    }

    // 记录来源渠道
    const ref = document.referrer;
    if (ref) {
      let src = '外部链接';
      try {
        const h = new URL(ref).hostname;
        if (h.includes('xiaohongshu')) src = '小红书';
        else if (h.includes('bilibili')) src = 'B站';
        else if (h.includes('baidu')) src = '百度';
        else if (h.includes('google')) src = 'Google';
        else if (h.includes('zhihu')) src = '知乎';
        else src = h;
      } catch (e) {}
      d.sources = d.sources || {};
      d.sources[src] = (d.sources[src] || 0) + 1;
    }

    writeLocal(d);
    return d;
  }

  function markViewDepth() {
    const d = readLocal();
    const key = 'depth_' + location.pathname;
    d.depth = d.depth || {};
    d.depth[key] = (d.depth[key] || 0) + 1;
    writeLocal(d);
  }

  // ===== 远程计数（可插拔）=====
  async function fetchRemoteCount() {
    const url = (CONFIG.remote || '').trim();
    if (!url) return null;
    try {
      // 先尝试自增（POST），失败再退回只读（GET）
      try {
        const res = await fetch(url + '/inc', { method: 'POST', mode: 'cors', cache: 'no-store' });
        if (res.ok) {
          const j = await res.json();
          const n = typeof j === 'number' ? j : (j && j.count);
          if (typeof n === 'number') return n;
        }
      } catch (e) {}
      const res = await fetch(url, { mode: 'cors', cache: 'no-store' });
      if (!res.ok) return null;
      const j = await res.json();
      const n = typeof j === 'number' ? j : (j && (j.count ?? j.value ?? j.visits));
      return typeof n === 'number' ? n : null;
    } catch (e) {
      return null;
    }
  }

  // ===== 渲染展示 =====
  function render(d, remoteCount) {
    const mountSel = CONFIG.mount.trim();
    if (!mountSel) return;
    const els = document.querySelectorAll(mountSel);
    if (!els.length) return;

    els.forEach((el) => {
      const localTotal = d.totalVisits || 1;
      const days = (d.uniqueDays || []).length;
      const shown = typeof remoteCount === 'number' && remoteCount > 0 ? remoteCount : localTotal;

      el.innerHTML = `
        <span class="vc-item"><span class="vc-ico">👥</span>访客 <b>${shown.toLocaleString('zh-CN')}</b> 人</span>
        <span class="vc-sep"></span>
        <span class="vc-item"><span class="vc-ico">📄</span>本页第 <b>${(d.depth && d.depth[location.pathname]) || 1}</b> 次到访</span>
        <span class="vc-sep"></span>
        <span class="vc-item"><span class="vc-ico">📅</span>累计 <b>${days}</b> 天到访</span>
        ${remoteCount == null ? '<span class="vc-tip" title="当前为本地统计；配置远程计数接口后可显示全站访客数">本地统计</span>' : '<span class="vc-tip live">全站统计</span>'}
      `;
    });
  }

  // ===== 第三方统计脚本（可选）=====
  function loadThirdParty() {
    const src = (CONFIG.thirdParty || '').trim();
    if (!src) return;
    const s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  function boot() {
    const d = recordVisit();
    markViewDepth();
    render(d, null);
    loadThirdParty();

    // 异步取远程计数，成功后刷新展示
    fetchRemoteCount().then((n) => {
      if (typeof n === 'number') render(readLocal(), n);
    });

    // 停留时长统计（离开时记录）
    const start = Date.now();
    window.addEventListener('beforeunload', () => {
      const dd = readLocal();
      dd.totalSeconds = (dd.totalSeconds || 0) + Math.round((Date.now() - start) / 1000);
      writeLocal(dd);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
