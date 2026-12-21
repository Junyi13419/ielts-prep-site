/* ============================================================
 * 广告招商位渲染器
 * ------------------------------------------------------------
 * 1. 从 ads.js 读取广告数据（window.ADS）
 * 2. 渲染到带 data-ad-slot 属性的容器
 * 3. 轮播：自动切换 + 左右箭头 + 指示点，鼠标悬停暂停
 * 4. 全部走本地文件，无需构建
 * ============================================================ */

(function () {
  const DATA = window.ADS || {};
  const THEME_BG = {
    purple: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
    blue: 'linear-gradient(135deg,#0ea5e9,#2563eb)',
    amber: 'linear-gradient(135deg,#f59e0b,#f97316)',
    green: 'linear-gradient(135deg,#10b981,#059669)',
    rose: 'linear-gradient(135deg,#f43f5e,#e11d48)',
  };

  /** 生成一张广告卡片 HTML */
  function cardHTML(ad, idx, total) {
    const theme = ad.theme || 'purple';
    const bg = THEME_BG[theme] || THEME_BG.purple;
    const isImg = /^https?:\/\//.test(ad.href || '') && /\.(png|jpe?g|webp|gif)$/i.test(ad.href);
    // 文字卡
    const textCard = `
      <div class="ad-card ad-card-text" style="--ad-bg:${bg}">
        ${ad.icon ? `<span class="ad-ico">${ad.icon}</span>` : ''}
        <div class="ad-body">
          ${ad.tag ? `<span class="ad-tag">${ad.tag}</span>` : ''}
          <h3 class="ad-title">${ad.title}</h3>
          <p class="ad-desc">${ad.desc || ''}</p>
        </div>
        <span class="ad-cta">${ad.cta || '了解更多'} →</span>
        <span class="ad-badge">广告</span>
      </div>`;
    // 图片卡
    const imgCard = `
      <div class="ad-card ad-card-img" style="--ad-bg:${bg}">
        <img src="${ad.href}" alt="${ad.title || '广告'}" loading="lazy" />
        <span class="ad-badge">广告</span>
      </div>`;
    return isImg ? imgCard : textCard;
  }

  /** 初始化单个广告位 */
  function initSlot(slotEl) {
    const key = slotEl.getAttribute('data-ad-slot');
    const list = DATA[key];
    if (!list || !list.length) return;

    // 支持轮播（多条）与单条（一条直接静态展示）
    const isCarousel = list.length > 1 && slotEl.getAttribute('data-ad-carousel') !== 'off';
    // 自动播放开关：data-ad-autoplay="off" 时不自动切换（用户可手动点箭头/指示点）
    // 用于页底等「用户滚到就该看清」的位置，避免 5 秒自动轮播把内容切走。
    const autoplay = slotEl.getAttribute('data-ad-autoplay') !== 'off';
    slotEl.classList.add('ad-slot');
    slotEl.classList.toggle('ad-slot-carousel', isCarousel);

    if (!isCarousel) {
      slotEl.innerHTML = `<a class="ad-link" href="${list[0].href}" ${/^https?:/.test(list[0].href) ? 'target="_blank" rel="noopener"' : ''}>${cardHTML(list[0], 0, 1)}</a>`;
      return;
    }

    slotEl.innerHTML = `
      <div class="ad-viewport">
        ${list.map((ad, i) => `<div class="ad-slide${i === 0 ? ' active' : ''}" data-i="${i}">${cardHTML(ad, i, list.length)}</div>`).join('')}
      </div>
      <button class="ad-arrow ad-prev" type="button" aria-label="上一条广告">‹</button>
      <button class="ad-arrow ad-next" type="button" aria-label="下一条广告">›</button>
      <div class="ad-dots">${list.map((_, i) => `<button class="ad-dot${i === 0 ? ' active' : ''}" data-i="${i}" type="button" aria-label="第${i + 1}条"></button>`).join('')}</div>`;

    const slides = [...slotEl.querySelectorAll('.ad-slide')];
    const dots = [...slotEl.querySelectorAll('.ad-dot')];
    let cur = 0;
    let timer = null;

    function go(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('active', k === cur));
      dots.forEach((d, k) => d.classList.toggle('active', k === cur));
    }
    function start() {
      if (timer) clearInterval(timer);
      if (!autoplay) return;          // 关闭自动播放时保持当前条不动
      timer = setInterval(() => go(cur + 1), 5000);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    slotEl.querySelector('.ad-prev').addEventListener('click', () => { go(cur - 1); start(); });
    slotEl.querySelector('.ad-next').addEventListener('click', () => { go(cur + 1); start(); });
    dots.forEach(d => d.addEventListener('click', () => { go(parseInt(d.dataset.i, 10)); start(); }));
    slotEl.addEventListener('mouseenter', stop);
    slotEl.addEventListener('mouseleave', start);

    // 触摸滑动
    let sx = 0;
    slotEl.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; stop(); }, { passive: true });
    slotEl.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) go(dx < 0 ? cur + 1 : cur - 1);
      start();
    });

    // 卡片点击跳转（事件委托，避免与箭头/指示点冲突）
    slotEl.querySelectorAll('.ad-slide').forEach(s => {
      s.addEventListener('click', (e) => {
        if (e.target.closest('.ad-arrow') || e.target.closest('.ad-dot')) return;
        const ad = list[parseInt(s.dataset.i, 10)];
        if (!ad) return;
        if (/^https?:/.test(ad.href)) window.open(ad.href, '_blank', 'noopener');
        else window.location.href = ad.href;
      });
    });

    start();
  }

  function boot() {
    document.querySelectorAll('[data-ad-slot]').forEach(initSlot);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
