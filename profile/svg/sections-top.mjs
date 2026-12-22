import { MONO, SANS, esc, renderIconSvg, sectionHeader, svgShell } from './utils.mjs';

export function renderHeaderCard(config, palette) {
  const w = 1280;
  const h = 300;
  const { displayName, role, location } = config.profile;

  // Subtle decorative background pixel cluster on right side
  const bgPixels = [];
  const pattern = [
    [0,0,1],[1,0,2],[3,0,0],[5,0,3],
    [1,1,3],[2,1,1],[4,1,2],[6,1,4],
    [0,2,2],[3,2,4],[4,2,1],[5,2,2],
    [2,3,3],[3,3,1],[6,3,2],[7,3,0],
    [1,4,0],[4,4,3],[5,4,4],[7,4,1]
  ];
  pattern.forEach(([cx, cy, level], idx) => {
    const x = 950 + cx * 34;
    const y = 66 + cy * 34;
    const delay = ((idx % 5) * 2.1).toFixed(1);
    bgPixels.push(
      `<rect x="${x}" y="${y}" width="22" height="22" rx="2" fill="${palette.pixels[level]}" class="px-float" style="animation-delay: ${delay}s; opacity: ${level === 4 ? 0.85 : 0.65}"/>`
    );
  });

  const defs = `
    <clipPath id="nameRevealClip">
      <rect class="reveal-clip" x="72" y="74" width="0" height="88"/>
    </clipPath>
    <linearGradient id="sweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${palette.bg}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${palette.pixels[4]}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${palette.bg}" stop-opacity="0"/>
    </linearGradient>
  `;

  const styles = `
    .grid-appear { animation: gridIn 0.8s ease-out forwards; }
    .reveal-clip { animation: revealName 1.2s steps(14, end) 0.4s forwards; }
    .sweep-bar { animation: lightSweep 1.1s ease-in-out 1.6s forwards; opacity: 0; }
    .fade-in-once { opacity: 0; animation: fadeInUp 0.7s ease-out 2.2s forwards; }
    @keyframes gridIn { from { opacity: 0; } to { opacity: 0.9; } }
    @keyframes revealName { from { width: 0px; } to { width: 620px; } }
    @keyframes lightSweep {
      0% { transform: translateX(60px); opacity: 0; }
      20% { opacity: 1; }
      80% { opacity: 1; }
      100% { transform: translateX(480px); opacity: 0; }
    }
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;

  const body = `
    <g class="grid-appear">
      ${bgPixels.join('\n      ')}
    </g>
    <rect x="72" y="54" width="44" height="6" rx="1" fill="${palette.accent}"/>
    <g clip-path="url(#nameRevealClip)">
      <text x="72" y="140" font-family="${SANS}" font-size="64" font-weight="800" letter-spacing="4" fill="${palette.text}">${esc(displayName)}</text>
    </g>
    <rect class="sweep-bar" x="0" y="80" width="90" height="72" fill="url(#sweepGrad)"/>
    <g class="fade-in-once">
      <text x="74" y="188" font-family="${SANS}" font-size="21" font-weight="600" fill="${palette.text}">${esc(role)}</text>
      <rect x="74" y="218" width="8" height="8" rx="1" fill="${palette.accent}"/>
      <text x="92" y="226" font-family="${MONO}" font-size="14" font-weight="500" fill="${palette.muted}">${esc(location)}</text>
    </g>
  `;

  return svgShell({
    width: w,
    height: h,
    title: `${displayName} — ${role} (${location})`,
    palette,
    defs,
    styles,
    body
  });
}

export function renderAboutCard(config, palette) {
  const w = 1280;
  const h = 276;
  const hashes = ['a7f31c', 'b29e04', 'c4d812', 'd91a50', 'e58c22', 'f03b91'];

  const rows = config.about.map((line, i) => {
    const y = 104 + i * 26;
    const hash = hashes[i % hashes.length];
    return `
      <g>
        <rect x="34" y="${y - 9}" width="6" height="6" fill="${palette.pixels[(i % 3) + 2]}"/>
        <text x="50" y="${y}" font-family="${MONO}" font-size="13" fill="${palette.accent}">${hash}</text>
        <text x="112" y="${y}" font-family="${MONO}" font-size="13" fill="${palette.muted}">HEAD${i === 0 ? ' -> main' : `~${i}`}</text>
        <text x="218" y="${y}" font-family="${SANS}" font-size="14" fill="${palette.text}">${esc(line)}</text>
      </g>
    `;
  });

  const body = `
    ${sectionHeader('02', 'ABOUT ME', 'git log -n 6 --oneline', palette, w)}
    <text x="34" y="78" font-family="${MONO}" font-size="12" fill="${palette.muted}">nithish@kec:~$ git log -n 6 --author="NITHISH" --oneline</text>
    <rect x="444" y="67" width="7" height="13" fill="${palette.accent}" class="cursor-blink"/>
    ${rows.join('')}
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'About NITHISH — B.Tech IT Student at Kongu Engineering College',
    palette,
    body
  });
}

export function renderTechStackCard(config, palette) {
  const w = 1280;
  const h = 420;
  const categories = config.techStack;

  const blocks = categories.map((cat, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 28 + col * 620;
    const by = 72 + row * 110;
    const bw = 604;
    const bh = 96;

    // Layout pills inside the category box
    let px = bx + 16;
    let py = by + 42;
    const pills = cat.items.map((item, itemIdx) => {
      const hasIcon = Boolean(renderIconSvg(item, 0, 0, 14, palette.text));
      const textWidth = item.length * 7.6;
      const pillW = Math.round((hasIcon ? 34 : 20) + textWidth);
      if (px + pillW > bx + bw - 14) {
        px = bx + 16;
        py += 30;
      }
      const x = px;
      const y = py;
      px += pillW + 8;

      const iconMarkup = hasIcon ? renderIconSvg(item, x + 9, y + 5, 14, palette.accent) : '';
      const textX = hasIcon ? x + 28 : x + 10;
      const delay = (((idx * 3 + itemIdx) % 6) * 1.8).toFixed(1);

      return `
        <g>
          <rect x="${x}" y="${y}" width="${pillW}" height="24" rx="4" fill="${palette.bg}" stroke="${palette.border}" stroke-width="1"/>
          <rect x="${x}" y="${y}" width="3" height="24" rx="1" fill="${palette.pixels[(itemIdx % 3) + 2]}" class="px-pulse" style="animation-delay: ${delay}s"/>
          ${iconMarkup}
          <text x="${textX}" y="${y + 16}" font-family="${MONO}" font-size="11.5" font-weight="600" fill="${palette.text}">${esc(item)}</text>
        </g>
      `;
    });

    return `
      <g>
        <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <rect x="${bx + 14}" y="${by + 15}" width="8" height="8" rx="1" fill="${palette.accent}"/>
        <text x="${bx + 30}" y="${by + 23}" font-family="${SANS}" font-size="13" font-weight="700" fill="${palette.text}">${esc(cat.category)}</text>
        ${pills.join('')}
      </g>
    `;
  });

  const body = `
    ${sectionHeader('03', 'TECH STACK', 'worked with & studied', palette, w)}
    ${blocks.join('')}
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'Tech Stack — Languages, Web, Databases, Tools, Embedded/IoT, CS Fundamentals',
    palette,
    body
  });
}
