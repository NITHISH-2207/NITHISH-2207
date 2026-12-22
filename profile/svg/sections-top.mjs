import { MONO, SANS, esc, renderIconSvg, sectionHeader, svgShell } from './utils.mjs';

export function renderHeaderCard(config, palette) {
  const w = 1280;
  const h = 236;
  const { displayName } = config.profile;

  // 5x7 pixel bitmap font for N, I, T, H, S
  const FONT = {
    N: [
      '10001',
      '11001',
      '10101',
      '10011',
      '10001',
      '10001',
      '10001'
    ],
    I: [
      '11111',
      '00100',
      '00100',
      '00100',
      '00100',
      '00100',
      '11111'
    ],
    T: [
      '11111',
      '00100',
      '00100',
      '00100',
      '00100',
      '00100',
      '00100'
    ],
    H: [
      '10001',
      '10001',
      '10001',
      '11111',
      '10001',
      '10001',
      '10001'
    ],
    S: [
      '01111',
      '10000',
      '10000',
      '01110',
      '00001',
      '00001',
      '11110'
    ]
  };

  const letters = displayName.toUpperCase().split('');
  const letterCols = 5;
  const letterRows = 7;
  const letterGapCols = 2;
  const totalCols = letters.length * letterCols + (letters.length - 1) * letterGapCols;

  const cell = 18;
  const gap = 4;
  const pitch = cell + gap;

  const gridW = totalCols * pitch - gap;
  const gridH = letterRows * pitch - gap;
  const startX = Math.round((w - gridW) / 2);
  const startY = Math.round((h - gridH) / 2);

  // Subtle heatmap-style background cells for the letter bounding grid
  const bgCells = [];
  for (let r = 0; r < letterRows; r++) {
    for (let c = 0; c < totalCols; c++) {
      const x = startX + c * pitch;
      const y = startY + r * pitch;
      bgCells.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${palette.surface}" stroke="${palette.border}" stroke-width="0.6" opacity="0.55"/>`
      );
    }
  }

  // Build active pixel squares for each letter
  const activeSquares = [];
  letters.forEach((ch, li) => {
    const glyph = FONT[ch];
    if (!glyph) return;
    const baseCol = li * (letterCols + letterGapCols);

    for (let r = 0; r < letterRows; r++) {
      for (let c = 0; c < letterCols; c++) {
        if (glyph[r][c] !== '1') continue;
        const col = baseCol + c;
        const x = startX + col * pitch;
        const y = startY + r * pitch;

        // Heatmap shades (levels 2, 3, 4) for depth while keeping high contrast
        const shadeIdx = ((col + r) % 3 === 0) ? 4 : ((col * 3 + r) % 5 === 0 ? 2 : 3);
        const fill = palette.pixels[shadeIdx];
        const revealDelay = (0.08 + col * 0.028 + r * 0.012).toFixed(3);
        const isGentleGlow = (col + r * 2) % 7 === 0;

        if (isGentleGlow) {
          const glowDelay = (2.1 + (col % 6) * 0.9).toFixed(2);
          activeSquares.push(
            `<rect class="px-sq px-sq-glow" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${fill}" style="animation: sqReveal 0.35s ease-out ${revealDelay}s forwards, sqGlow 11s ease-in-out ${glowDelay}s infinite"/>`
          );
        } else {
          activeSquares.push(
            `<rect class="px-sq" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${fill}" style="animation: sqReveal 0.35s ease-out ${revealDelay}s forwards"/>`
          );
        }
      }
    }
  });

  const styles = `
    .px-sq { opacity: 0; }
    @keyframes sqReveal {
      from { opacity: 0; transform: scale(0.85); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes sqGlow {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.72; }
    }
    @media (prefers-reduced-motion: reduce) {
      .px-sq, .px-sq-glow {
        opacity: 1 !important;
        animation: none !important;
        transform: none !important;
      }
    }
  `;

  const body = `
    <g>${bgCells.join('')}</g>
    <g>${activeSquares.join('')}</g>
  `;

  return svgShell({
    width: w,
    height: h,
    title: displayName,
    palette,
    styles,
    body
  });
}

export function renderAboutCard(config, palette) {
  const w = 1280;
  const h = 286;
  const hashes = ['a7f31c', 'b29e04', 'c4d812', 'd91a50', 'e58c22', 'f03b91'];

  const rows = config.about.map((line, i) => {
    const y = 112 + i * 26;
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
    <text x="34" y="84" font-family="${MONO}" font-size="12" fill="${palette.muted}">nithish@kec:~$ git log -n 6 --author="NITHISH" --oneline</text>
    <rect x="444" y="73" width="7" height="13" fill="${palette.accent}" class="cursor-blink"/>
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
  const h = 434;
  const categories = config.techStack;

  const blocks = categories.map((cat, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 28 + col * 620;
    const by = 76 + row * 112;
    const bw = 604;
    const bh = 98;

    // Layout pills inside the category box
    let px = bx + 16;
    let py = by + 44;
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
    ${sectionHeader('03', 'TECHNICAL SKILLS', 'worked with & studied', palette, w)}
    ${blocks.join('')}
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'Technical Skills — Languages, Web, Databases, Tools, Embedded/IoT, CS Fundamentals',
    palette,
    body
  });
}
