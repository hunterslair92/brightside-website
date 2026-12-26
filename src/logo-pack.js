const modules = import.meta.glob('../public/logos/set-a/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const finalModules = import.meta.glob('../public/logos/final/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const PACK = Object.fromEntries(
  Object.entries(modules).map(([path, svg]) => [path.split('/').pop(), svg]),
);

const FINAL = Object.fromEntries(
  Object.entries(finalModules).map(([path, svg]) => [path.split('/').pop(), svg]),
);

const CROPS = {
  v02: '68 112 708 270',
  v03: '60 104 716 292',
  v04: '40 132 720 280',
  v07: '44 90 728 320',
  v10: '68 114 714 272',
};

let seq = 0;

function adaptForDark(svg, pack) {
  let next = svg.replace(
    '<rect width="800" height="500" fill="#FFFFFF" />',
    '<rect width="800" height="500" fill="none" />',
  );
  next = next.replace(/fill="#64748B"/g, 'fill="#D5E2EE"');
  if (pack === 'v04') return next;
  next = next
    .replace(/(<text\b[^>]*fill=")(#081878|#141923|#0B0F19)(")/g, '$1#F7FBFF$3')
    .replace(/(<tspan\b[^>]*fill=")(#081878|#141923|#0B0F19)(")/g, '$1#F7FBFF$3')
    .replace(/stroke="#081878"/g, 'stroke="#E7F7FF"')
    .replace(/stroke="#141923"/g, 'stroke="#F6EBDD"')
    .replace(/stroke="#0B0F19"/g, 'stroke="#F4F7FB"');
  return next;
}

export function finalLogoSvg(file, alt) {
  const raw = FINAL[file];
  if (!raw) return '';
  const stamp = `final${++seq}`;
  return raw
    .replace(/\sid="([^"]+)"/g, ` id="$1-${stamp}"`)
    .replace(/url\(#([^)]+)\)/g, `url(#$1-${stamp})`)
    .replace('<svg ', `<svg role="img" aria-label="${alt}" focusable="false" `);
}

export function logoSvg(file, alt, pack) {
  const raw = PACK[file];
  if (!raw) return '';
  const stamp = `logo${++seq}`;
  const crop = CROPS[pack] || '0 0 800 500';
  return adaptForDark(raw, pack)
    .replace(/\sid="([^"]+)"/g, ` id="$1-${stamp}"`)
    .replace(/url\(#([^)]+)\)/g, `url(#$1-${stamp})`)
    .replace('viewBox="0 0 800 500"', `viewBox="${crop}"`)
    .replace(/\swidth="800"/, '')
    .replace(/\sheight="500"/, '')
    .replace('<svg ', `<svg role="img" aria-label="${alt}" focusable="false" `);
}
