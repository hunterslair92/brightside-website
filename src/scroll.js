function layoutTop(node) {
  let top = 0;
  let current = node;
  while (current) {
    top += current.offsetTop;
    current = current.offsetParent;
  }
  return top;
}

function estimateTop() {
  const target = document.getElementById('estimate');
  if (!target) return null;
  const header = document.querySelector('.site-header');
  const offset = (header?.getBoundingClientRect().bottom || 0) + 12;
  return Math.max(0, layoutTop(target) - offset);
}

export function scrollToId(id, { instant = false } = {}) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (id === 'estimate') {
    const top = estimateTop();
    if (top == null) return;
    window.scrollTo({
      top,
      behavior: reduce ? 'auto' : 'smooth',
    });
    return;
  }
  target.scrollIntoView({
    behavior: reduce ? 'auto' : 'smooth',
    block: 'start',
  });
}

export function settleEstimateScroll() {
  const land = () => scrollToId('estimate', { instant: true });
  land();
  requestAnimationFrame(() => requestAnimationFrame(land));
  window.setTimeout(land, 160);
}
