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
  if (name === 'LinkedIn') {
    return `<g transform="translate(${x}, ${y})">
      <rect x="0" y="0" width="${size}" height="${size}" rx="3" fill="none" stroke="${color}" stroke-width="1.6"/>
      <text x="${size / 2}" y="${size * 0.72}" text-anchor="middle" font-family="${SANS}" font-size="${Math.max(12, Math.round(size * 0.6))}" font-weight="700" fill="${color}">in</text>
    </g>`;
  }
  if (name === 'Portfolio') {
    return `<g transform="translate(${x}, ${y})">
      <circle cx="${size / 2}" cy="${size / 2}" r="${(size / 2) - 1.5}" fill="none" stroke="${color}" stroke-width="1.6"/>
      <ellipse cx="${size / 2}" cy="${size / 2}" rx="${size * 0.24}" ry="${(size / 2) - 1.5}" fill="none" stroke="${color}" stroke-width="1.4"/>
      <line x1="1.5" y1="${size / 2}" x2="${size - 1.5}" y2="${size / 2}" stroke="${color}" stroke-width="1.4"/>
    </g>`;
  }
  return '';
}

export function sectionHeader(num, title, subtitle, t, w, pad = 24) {
  return `
    <g>
      <rect x="${pad}" y="20" width="32" height="24" rx="4" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
      <text x="${pad + 16}" y="36" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="700" fill="${t.headingAlt}">${esc(num)}</text>
      <text x="${pad + 44}" y="37" font-family="${SANS}" font-size="17" font-weight="700" fill="${t.heading}" letter-spacing="0.3">${esc(title)}</text>
      ${subtitle ? `<text x="${w - pad}" y="36" text-anchor="end" font-family="${MONO}" font-size="12" fill="${t.muted}">${esc(subtitle)}</text>` : ''}
      <line x1="${pad}" y1="54" x2="${w - pad}" y2="54" stroke="${t.border}" stroke-width="1"/>
    </g>
  `;
}

export function svgShell({ width, height, title, palette, styles = '', defs = '', body, transparent = false }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  <defs>
    ${defs}
  </defs>
  <style>
    ${transparent ? '' : `.bg-card { fill: ${palette.bg}; stroke: ${palette.border}; stroke-width: 1.5; }`}
    .px-pulse { animation: pxPulse 12s ease-in-out infinite; }
    .cursor-blink { animation: blink 1.1s steps(2, start) infinite; }
    @keyframes pxPulse { 0%, 100% { opacity: 0.65; } 50% { opacity: 1; } }
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
    }
    ${styles}
  </style>
  ${transparent ? '' : `<rect class="bg-card" x="1" y="1" width="${width - 2}" height="${height - 2}" rx="8"/>`}
  ${body}
</svg>\n`;
}
