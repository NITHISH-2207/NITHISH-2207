import * as si from 'simple-icons';

export const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";
export const MONO = "'JetBrains Mono', 'Cascadia Code', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function truncate(str, maxLen) {
  const s = String(str ?? '');
  return s.length > maxLen ? s.slice(0, maxLen - 1) + '…' : s;
}

export function wrapText(text, maxChars, maxLines = 3) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const w of words) {
    const next = current ? `${current} ${w}` : w;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = truncate(lines[maxLines - 1], maxChars);
  }
  return lines;
}

const ICON_MAP = {
  Java: si.siOpenjdk,
  Python: si.siPython,
  C: si.siC,
  'C++': si.siCplusplus,
  HTML: si.siHtml5,
  CSS: si.siCss,
  JavaScript: si.siJavascript,
  React: si.siReact,
  'Node.js': si.siNodedotjs,
  'Express.js': si.siExpress,
  PostgreSQL: si.siPostgresql,
  MongoDB: si.siMongodb,
  Git: si.siGit,
  GitHub: si.siGithub,
  Streamlit: si.siStreamlit,
  ESP32: si.siEspressif,
  LeetCode: si.siLeetcode,
  GeeksforGeeks: si.siGeeksforgeeks,
  Duolingo: si.siDuolingo,
  TypeScript: si.siTypescript,
  FastAPI: si.siFastapi,
  Vite: si.siVite,
  'Tailwind CSS': si.siTailwindcss,
  OpenCV: si.siOpencv
};

export function getSimpleIconPath(name) {
  const icon = ICON_MAP[name];
  return icon ? icon.path : null;
}

export function renderIconSvg(name, x, y, size, color) {
  const pathData = getSimpleIconPath(name);
  if (pathData) {
    const scale = (size / 24).toFixed(4);
    return `<g transform="translate(${x}, ${y}) scale(${scale})"><path d="${pathData}" fill="${color}"/></g>`;
  }
  // Custom clean pixel/geometric glyphs for LinkedIn, Codolio, RNGdle, etc.
  if (name === 'LinkedIn') {
    return `<g transform="translate(${x}, ${y})">
      <rect x="0" y="0" width="${size}" height="${size}" rx="3" fill="none" stroke="${color}" stroke-width="1.6"/>
      <text x="${size / 2}" y="${size * 0.72}" text-anchor="middle" font-family="${SANS}" font-size="${Math.round(size * 0.56)}" font-weight="700" fill="${color}">in</text>
    </g>`;
  }
  return '';
}

export function pixelCorners(w, h, color) {
  const s = 4;
  return `
    <rect x="10" y="10" width="${s}" height="${s}" fill="${color}"/>
    <rect x="16" y="10" width="${s}" height="${s}" fill="${color}" opacity="0.5"/>
    <rect x="10" y="16" width="${s}" height="${s}" fill="${color}" opacity="0.5"/>
    <rect x="${w - 14}" y="10" width="${s}" height="${s}" fill="${color}"/>
    <rect x="${w - 20}" y="10" width="${s}" height="${s}" fill="${color}" opacity="0.5"/>
    <rect x="10" y="${h - 14}" width="${s}" height="${s}" fill="${color}"/>
    <rect x="${w - 14}" y="${h - 14}" width="${s}" height="${s}" fill="${color}"/>
  `;
}

export function sectionHeader(num, title, subtitle, t, w) {
  return `
    <g>
      <rect x="28" y="24" width="28" height="20" rx="2" fill="${t.pixels[0]}" stroke="${t.border}" stroke-width="1"/>
      <text x="42" y="38" text-anchor="middle" font-family="${MONO}" font-size="11" font-weight="700" fill="${t.accent}">${esc(num)}</text>
      <text x="66" y="38" font-family="${SANS}" font-size="16" font-weight="700" fill="${t.text}" letter-spacing="0.4">${esc(title)}</text>
      ${subtitle ? `<text x="${w - 28}" y="38" text-anchor="end" font-family="${MONO}" font-size="11" fill="${t.muted}">${esc(subtitle)}</text>` : ''}
      <line x1="28" y1="54" x2="${w - 28}" y2="54" stroke="${t.border}" stroke-width="1"/>
    </g>
  `;
}

export function svgShell({ width, height, title, palette, styles = '', defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  <defs>
    <pattern id="pxGrid" width="24" height="24" patternUnits="userSpaceOnUse">
      <rect x="0" y="0" width="1" height="1" fill="${palette.border}" opacity="0.65"/>
    </pattern>
    ${defs}
  </defs>
  <style>
    .bg-card { fill: ${palette.bg}; stroke: ${palette.border}; stroke-width: 1.5; }
    .px-pulse { animation: pxPulse 12s ease-in-out infinite; }
    .px-float { animation: pxFloat 13s ease-in-out infinite; }
    .cursor-blink { animation: blink 1.1s steps(2, start) infinite; }
    @keyframes pxPulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 0.95; } }
    @keyframes pxFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
      .reveal-clip { width: 100% !important; opacity: 1 !important; }
      .fade-in-once { opacity: 1 !important; transform: none !important; }
    }
    ${styles}
  </style>
  <rect class="bg-card" x="1" y="1" width="${width - 2}" height="${height - 2}" rx="8"/>
  <rect x="2" y="2" width="${width - 4}" height="${height - 4}" rx="7" fill="url(#pxGrid)" opacity="0.55"/>
  ${pixelCorners(width, height, palette.pixels[3])}
  ${body}
</svg>\n`;
}
