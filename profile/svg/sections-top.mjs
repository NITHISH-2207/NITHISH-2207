import { MONO, SANS, esc, renderIconSvg, sectionHeader, svgShell, wrapText } from './utils.mjs';

export function renderHeaderCard(config, palette, { mobile = false } = {}) {
  const w = mobile ? 420 : 860;
  const h = mobile ? 104 : 184;
  const { displayName } = config.profile;

  const FONT = {
    N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110']
  };

  const letters = displayName.toUpperCase().split('');
  const letterCols = 5;
  const letterRows = 7;
  const letterGapCols = 2;
  const totalCols = letters.length * letterCols + (letters.length - 1) * letterGapCols;

  const cell = mobile ? 6 : 13;
  const gap = mobile ? 2 : 3;
  const pitch = cell + gap;

  const gridW = totalCols * pitch - gap;
  const gridH = letterRows * pitch - gap;
  const startX = Math.round((w - gridW) / 2);
  const startY = Math.round((h - gridH) / 2);

  const rects = [];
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
        const delay = (col * 0.032).toFixed(3);
        // Fixed position: no transform/movement; default fill is final bright green
        rects.push(
          `<rect class="px-wave" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="${mobile ? 1.5 : 2.5}" fill="${palette.pixels[4]}" style="animation: greenWave 0.75s ease-out ${delay}s backwards"/>`
        );
      }
    }
  });

  const styles = `
    @keyframes greenWave {
      0% { fill: ${palette.pixels[0]}; }
      30% { fill: ${palette.pixels[1]}; }
      60% { fill: ${palette.pixels[2]}; }
      85% { fill: ${palette.pixels[3]}; }
      100% { fill: ${palette.pixels[4]}; }
    }
    @media (prefers-reduced-motion: reduce) {
      .px-wave {
        animation: none !important;
        fill: ${palette.pixels[4]} !important;
      }
    }
  `;

  return svgShell({
    width: w,
    height: h,
    title: displayName,
    palette,
    styles,
    body: `<g>${rects.join('')}</g>`
  });
}

export function renderAboutCard(config, palette, { mobile = false } = {}) {
  const w = mobile ? 420 : 860;
  const pad = mobile ? 20 : 24;
  const hashes = ['a7f31c', 'b29e04', 'c4d812', 'd91a50', 'e58c22', 'f03b91'];

  if (!mobile) {
    const h = 256;
    const rows = config.about.map((line, i) => {
      const y = 114 + i * 23;
      const hash = hashes[i % hashes.length];
      return `
        <g>
          <rect x="${pad}" y="${y - 9}" width="7" height="7" rx="1" fill="${palette.pixels[(i % 3) + 2]}"/>
          <text x="${pad + 16}" y="${y}" font-family="${MONO}" font-size="13" font-weight="600" fill="${palette.headingAlt}">${hash}</text>
          <text x="${pad + 80}" y="${y}" font-family="${MONO}" font-size="13" fill="${palette.muted}">HEAD${i === 0 ? ' -> main' : `~${i}`}</text>
          <text x="${pad + 186}" y="${y}" font-family="${SANS}" font-size="14.5" fill="${palette.text}">${esc(line)}</text>
        </g>
      `;
    });

    const body = `
      ${sectionHeader('01', 'ABOUT ME', 'git log -n 6', palette, w, pad)}
      <text x="${pad}" y="84" font-family="${MONO}" font-size="13" fill="${palette.muted}">nithish@kec:~$ <tspan fill="${palette.text}">git log -n 6 --oneline</tspan></text>
      <rect x="${pad + 298}" y="72" width="8" height="14" fill="${palette.accent}" class="cursor-blink"/>
      ${rows.join('')}
    `;

    return svgShell({
      width: w,
      height: h,
      title: '01 About Me — NITHISH',
      palette,
      body
    });
  }

  // Mobile 420px stacked layout with >= 14px body
  let curY = 108;
  const rows = [];
  config.about.forEach((line, i) => {
    const hash = hashes[i % hashes.length];
    const wrapped = wrapText(line, 40, 2);
    rows.push(`<rect x="${pad}" y="${curY - 9}" width="7" height="7" rx="1" fill="${palette.pixels[(i % 3) + 2]}"/>`);
    rows.push(`<text x="${pad + 14}" y="${curY}" font-family="${MONO}" font-size="12.5" font-weight="600" fill="${palette.headingAlt}">${hash}</text>`);
    wrapped.forEach((wl, li) => {
      rows.push(`<text x="${pad + 74}" y="${curY + li * 21}" font-family="${SANS}" font-size="14" fill="${palette.text}">${esc(wl)}</text>`);
    });
    curY += wrapped.length * 21 + 10;
  });

  const h = curY + 14;
  const body = `
    ${sectionHeader('01', 'ABOUT ME', 'git log', palette, w, pad)}
    <text x="${pad}" y="82" font-family="${MONO}" font-size="12.5" fill="${palette.muted}">nithish@kec:~$ git log -n 6</text>
    ${rows.join('')}
  `;

  return svgShell({
    width: w,
    height: h,
    title: '01 About Me — NITHISH',
    palette,
    body
  });
}

export function renderTechStackCard(config, palette, { mobile = false } = {}) {
  const w = mobile ? 420 : 860;
  const pad = mobile ? 20 : 24;
  const categories = config.techStack;

  if (!mobile) {
    const colW = 398;
    const colGap = 16;
    const boxHeights = [];
    const blocks = [];

    // Compute dynamic height for each 2-column row
    for (let row = 0; row < Math.ceil(categories.length / 2); row++) {
      const pair = categories.slice(row * 2, row * 2 + 2);
      const rowY = 74 + boxHeights.reduce((a, b) => a + b + 14, 0);

      const renderedPair = pair.map((cat, col) => {
        const bx = pad + col * (colW + colGap);
        let px = bx + 14;
        let py = rowY + 42;
        const pills = [];

        cat.items.forEach((item, itemIdx) => {
          const hasIcon = Boolean(renderIconSvg(item, 0, 0, 14, palette.text));
          const textWidth = item.length * 7.8;
          const pillW = Math.round((hasIcon ? 36 : 22) + textWidth);
          if (px + pillW > bx + colW - 14) {
            px = bx + 14;
            py += 34;
          }
          const x = px;
          const y = py;
          px += pillW + 8;

          const iconMarkup = hasIcon ? renderIconSvg(item, x + 9, y + 6, 14, palette.headingAlt) : '';
          const textX = hasIcon ? x + 29 : x + 11;
          pills.push(`
            <g>
              <rect x="${x}" y="${y}" width="${pillW}" height="26" rx="4" fill="${palette.bg}" stroke="${palette.border}" stroke-width="1"/>
              ${iconMarkup}
              <text x="${textX}" y="${y + 17}" font-family="${MONO}" font-size="12" font-weight="600" fill="${palette.text}">${esc(item)}</text>
            </g>
          `);
        });

        const bh = py - rowY + 40;
        return { bx, bh, cat, pills };
      });

      const maxH = Math.max(...renderedPair.map((p) => p.bh));
      boxHeights.push(maxH);

      renderedPair.forEach(({ bx, cat, pills }) => {
        blocks.push(`
          <g>
            <rect x="${bx}" y="${rowY}" width="${colW}" height="${maxH}" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
            <rect x="${bx + 14}" y="${rowY + 14}" width="8" height="8" rx="1" fill="${palette.accent}"/>
            <text x="${bx + 30}" y="${rowY + 23}" font-family="${SANS}" font-size="14" font-weight="700" fill="${palette.heading}">${esc(cat.category)}</text>
            ${pills.join('')}
          </g>
        `);
      });
    }

    const totalH = 74 + boxHeights.reduce((a, b) => a + b + 14, 0) + 12;
    const body = `
      ${sectionHeader('02', 'TECHNICAL SKILLS', 'worked with & studied', palette, w, pad)}
      ${blocks.join('')}
    `;

    return svgShell({
      width: w,
      height: totalH,
      title: '02 Technical Skills — NITHISH',
      palette,
      body
    });
  }

  // Mobile 420px single-column layout
  let curY = 72;
  const blocks = [];
  const boxW = w - pad * 2;

  categories.forEach((cat) => {
    let px = pad + 12;
    let py = curY + 40;
    const pills = [];

    cat.items.forEach((item) => {
      const hasIcon = Boolean(renderIconSvg(item, 0, 0, 14, palette.text));
      const textWidth = item.length * 7.8;
      const pillW = Math.round((hasIcon ? 34 : 20) + textWidth);
      if (px + pillW > pad + boxW - 12) {
        px = pad + 12;
        py += 34;
      }
      const x = px;
      const y = py;
      px += pillW + 8;

      const iconMarkup = hasIcon ? renderIconSvg(item, x + 8, y + 6, 14, palette.headingAlt) : '';
      const textX = hasIcon ? x + 27 : x + 10;
      pills.push(`
        <g>
          <rect x="${x}" y="${y}" width="${pillW}" height="26" rx="4" fill="${palette.bg}" stroke="${palette.border}" stroke-width="1"/>
          ${iconMarkup}
          <text x="${textX}" y="${y + 17}" font-family="${MONO}" font-size="12" font-weight="600" fill="${palette.text}">${esc(item)}</text>
        </g>
      `);
    });

    const bh = py - curY + 38;
    blocks.push(`
      <g>
        <rect x="${pad}" y="${curY}" width="${boxW}" height="${bh}" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <rect x="${pad + 12}" y="${curY + 14}" width="8" height="8" rx="1" fill="${palette.accent}"/>
        <text x="${pad + 28}" y="${curY + 23}" font-family="${SANS}" font-size="14" font-weight="700" fill="${palette.heading}">${esc(cat.category)}</text>
        ${pills.join('')}
      </g>
    `);
    curY += bh + 12;
  });

  const body = `
    ${sectionHeader('02', 'TECHNICAL SKILLS', '', palette, w, pad)}
    ${blocks.join('')}
  `;

  return svgShell({
    width: w,
    height: curY + 10,
    title: '02 Technical Skills — NITHISH',
    palette,
    body
  });
}
