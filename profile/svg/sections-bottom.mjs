import { MONO, SANS, esc, renderIconSvg, sectionHeader, svgShell, truncate, wrapText } from './utils.mjs';

export function renderProjectsBoxCard(config, projectMeta, palette, { mobile = false } = {}) {
  const projects = config.projects || [];
  const w = mobile ? 420 : 860;
  const pad = mobile ? 20 : 24;

  if (!mobile) {
    const colW = 398;
    const colGap = 16;
    const rowGap = 16;
    const subCardH = 204;
    const cards = projects.map((p, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = pad + col * (colW + colGap);
      const y = 74 + row * (subCardH + rowGap);
      const meta = projectMeta?.[p.id] || null;
      const descLines = wrapText(p.description, 44, 3);

      let cx = x + 16;
      let cy = y + 132;
      const chips = [];
      p.technologies.forEach((tech) => {
        const chipW = Math.round(16 + tech.length * 7.4);
        if (cx + chipW > x + colW - 14) {
          cx = x + 16;
          cy += 26;
        }
        chips.push(`
          <rect x="${cx}" y="${cy}" width="${chipW}" height="22" rx="4" fill="${palette.bg}" stroke="${palette.border}" stroke-width="1"/>
          <text x="${cx + 8}" y="${cy + 15}" font-family="${MONO}" font-size="12" font-weight="600" fill="${palette.text}">${esc(tech)}</text>
        `);
        cx += chipW + 6;
      });

      const metaParts = [];
      if (meta?.stars != null) metaParts.push(`★ ${meta.stars}`);
      if (meta?.pushedAt) metaParts.push(`Updated ${meta.pushedAt}`);
      const metaText = metaParts.join(' · ') || 'Verified repository';

      return `
        <g>
          <rect x="${x}" y="${y}" width="${colW}" height="${subCardH}" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
          <text x="${x + 16}" y="${y + 28}" font-family="${SANS}" font-size="16" font-weight="700" fill="${palette.heading}">${esc(truncate(p.title, 26))}</text>
          <text x="${x + colW - 16}" y="${y + 27}" text-anchor="end" font-family="${MONO}" font-size="12" fill="${palette.headingAlt}">${esc(p.repo)} ↗</text>
          <text x="${x + 16}" y="${y + 48}" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${palette.muted}">${esc(truncate(p.subtitle, 44))}</text>
          ${descLines
            .map((line, i) => `<text x="${x + 16}" y="${y + 74 + i * 20}" font-family="${SANS}" font-size="14" fill="${palette.text}">${esc(line)}</text>`)
            .join('')}
          ${chips.join('')}
          <text x="${x + 16}" y="${y + subCardH - 12}" font-family="${MONO}" font-size="12" fill="${palette.muted}">${esc(metaText)}</text>
        </g>
      `;
    });

    const h = 74 + 2 * subCardH + rowGap + 24;
    const body = `
      ${sectionHeader('06', 'FEATURED PROJECTS', 'verified repositories', palette, w, pad)}
      ${cards.join('')}
    `;

    return svgShell({
      width: w,
      height: h,
      title: '06 Featured Projects — NiyamGraph, SETU, HomeTalent, Anti Spoofing',
      palette,
      body
    });
  }

  // Mobile 420px stacked layout inside one SVG box
  const boxW = w - pad * 2;
  let curY = 72;
  const cards = [];

  projects.forEach((p) => {
    const meta = projectMeta?.[p.id] || null;
    const descLines = wrapText(p.description, 42, 3);
    let cx = pad + 14;
    let cy = curY + 128;
    const chips = [];
    p.technologies.forEach((tech) => {
      const chipW = Math.round(16 + tech.length * 7.4);
      if (cx + chipW > pad + boxW - 14) {
        cx = pad + 14;
        cy += 26;
      }
      chips.push(`
        <rect x="${cx}" y="${cy}" width="${chipW}" height="22" rx="4" fill="${palette.bg}" stroke="${palette.border}" stroke-width="1"/>
        <text x="${cx + 8}" y="${cy + 15}" font-family="${MONO}" font-size="12" font-weight="600" fill="${palette.text}">${esc(tech)}</text>
      `);
      cx += chipW + 6;
    });

    const subH = (cy - curY) + 52;
    const metaText = meta?.pushedAt ? `Updated ${meta.pushedAt}` : 'Verified repository';

    cards.push(`
      <g>
        <rect x="${pad}" y="${curY}" width="${boxW}" height="${subH}" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <text x="${pad + 14}" y="${curY + 26}" font-family="${SANS}" font-size="16" font-weight="700" fill="${palette.heading}">${esc(truncate(p.title, 24))}</text>
        <text x="${pad + boxW - 14}" y="${curY + 26}" text-anchor="end" font-family="${MONO}" font-size="12" fill="${palette.headingAlt}">${esc(truncate(p.repo, 18))} ↗</text>
        <text x="${pad + 14}" y="${curY + 46}" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${palette.muted}">${esc(truncate(p.subtitle, 40))}</text>
        ${descLines
          .map((line, i) => `<text x="${pad + 14}" y="${curY + 70 + i * 20}" font-family="${SANS}" font-size="14" fill="${palette.text}">${esc(line)}</text>`)
          .join('')}
        ${chips.join('')}
        <text x="${pad + 14}" y="${curY + subH - 12}" font-family="${MONO}" font-size="12" fill="${palette.muted}">${esc(metaText)}</text>
      </g>
    `);
    curY += subH + 14;
  });

  const body = `
    ${sectionHeader('06', 'FEATURED PROJECTS', '', palette, w, pad)}
    ${cards.join('')}
  `;

  return svgShell({
    width: w,
    height: curY + 8,
    title: '06 Featured Projects — NiyamGraph, SETU, HomeTalent, Anti Spoofing',
    palette,
    body
  });
}

function renderBadgeGlyph(badgeName, x, y, palette) {
  const lower = badgeName.toLowerCase();
  if (lower.includes('200')) {
    return `
      <rect x="${x}" y="${y}" width="22" height="22" rx="4" fill="${palette.pixels[4]}"/>
      <text x="${x + 11}" y="${y + 15}" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="800" fill="#ffffff">200</text>
    `;
  }
  if (lower.includes('100')) {
    return `
      <rect x="${x}" y="${y}" width="22" height="22" rx="4" fill="${palette.pixels[3]}"/>
      <text x="${x + 11}" y="${y + 15}" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="800" fill="#ffffff">100</text>
    `;
  }
  if (lower.includes('50')) {
    return `
      <rect x="${x}" y="${y}" width="22" height="22" rx="4" fill="${palette.pixels[2]}"/>
      <text x="${x + 11}" y="${y + 15}" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="800" fill="#ffffff">50</text>
    `;
  }
  return `
    <rect x="${x}" y="${y}" width="22" height="22" rx="4" fill="${palette.pixels[1]}" stroke="${palette.border}" stroke-width="1"/>
    <polygon points="${x + 11},${y + 4} ${x + 13},${y + 9} ${x + 18},${y + 9} ${x + 14},${y + 13} ${x + 15},${y + 18} ${x + 11},${y + 15} ${x + 7},${y + 18} ${x + 8},${y + 13} ${x + 4},${y + 9} ${x + 9},${y + 9}" fill="${palette.heading}"/>
  `;
}

export function renderLeetCodeCard(data, palette, { mobile = false } = {}) {
  const lc = data.leetcode;
  const v = lc?.value || {};
  const isManual = lc?.freshness === 'manual';
  const statusTag = isManual ? `Manual snapshot, ${lc.date}` : `Live · ${lc?.date || 'N/A'}`;

  const totalSolved = v.totalSolved ?? 'N/A';
  const totalOut = v.totalQuestions != null ? `${totalSolved} / ${v.totalQuestions}` : `${totalSolved}`;
  const easyStr = v.easyTotal != null ? `${v.easy} / ${v.easyTotal}` : `${v.easy ?? 'N/A'}`;
  const medStr = v.mediumTotal != null ? `${v.medium} / ${v.mediumTotal}` : `${v.medium ?? 'N/A'}`;
  const hardStr = v.hardTotal != null ? `${v.hard} / ${v.hardTotal}` : `${v.hard ?? 'N/A'}`;

  const diffRows = [
    { label: 'Easy', val: v.easy, max: v.easyTotal || totalSolved, labelVal: easyStr, shade: palette.pixels[2] },
    { label: 'Medium', val: v.medium, max: v.mediumTotal || totalSolved, labelVal: medStr, shade: palette.pixels[3] },
    { label: 'Hard', val: v.hard, max: v.hardTotal || totalSolved, labelVal: hardStr, shade: palette.pixels[4] }
  ];

  const statsList = [
    { k: 'Contest Rating', v: v.contestRating != null ? `${v.contestRating}` : 'N/A' },
    { k: 'Submissions', v: v.submissions != null ? `${v.submissions}` : 'N/A' },
    { k: 'Active Days', v: v.totalActiveDays != null ? `${v.totalActiveDays} days` : 'N/A' },
    { k: 'Max Streak', v: v.streak != null ? `${v.streak} days` : 'N/A' }
  ];

  const targetBadges = (v.badges || []).filter((b) =>
    /200|100|50|jul/i.test(b.name)
  ).slice(0, 4);

  const periodNote = v.submissionsPeriod || 'Past 12 months';
  const calDays = Array.isArray(v.calendarDays) && v.calendarDays.length > 0 ? v.calendarDays : null;

  if (!mobile) {
    const w = 860;
    const h = 440;
    const pad = 24;

    // Top Left: Total Solved + E/M/H bars
    const barW = 148;
    const diffMarkup = diffRows.map((d, i) => {
      const y = 148 + i * 32;
      const pct = typeof d.val === 'number' && typeof d.max === 'number' && d.max > 0 ? Math.max(8, Math.round((d.val / d.max) * barW)) : 18;
      return `
        <text x="${pad + 16}" y="${y + 13}" font-family="${MONO}" font-size="13" font-weight="600" fill="${palette.text}">${d.label}</text>
        <rect x="${pad + 78}" y="${y + 3}" width="${barW}" height="11" rx="2" fill="${palette.bg}" stroke="${palette.border}" stroke-width="0.8"/>
        <rect x="${pad + 78}" y="${y + 3}" width="${pct}" height="11" rx="2" fill="${d.shade}"/>
        <text x="${pad + 382}" y="${y + 13}" text-anchor="end" font-family="${MONO}" font-size="13" font-weight="700" fill="${palette.text}">${d.labelVal}</text>
      `;
    }).join('');

    // Top Right: Rating, Submissions, Active Days, Max Streak
    const rx = 440;
    const rw = 396;
    const statMarkup = statsList.map((s, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const sx = rx + 16 + col * 190;
      const sy = 96 + row * 72;
      return `
        <text x="${sx}" y="${sy}" font-family="${SANS}" font-size="13" fill="${palette.muted}">${esc(s.k)}</text>
        <text x="${sx}" y="${sy + 28}" font-family="${MONO}" font-size="24" font-weight="800" fill="${palette.text}">${esc(s.v)}</text>
      `;
    }).join('');

    // Middle: Submission Heatmap (real data only; otherwise "Data unavailable")
    let heatmapMarkup = '';
    if (calDays) {
      const cell = 11;
      const gap = 3;
      const startX = pad + 16;
      const startY = 282;
      const firstDate = new Date(calDays[0].date + 'T00:00:00Z');
      const startOffset = firstDate.getUTCDay();
      const cells = [];
      calDays.forEach((d, idx) => {
        const pos = idx + startOffset;
        const col = Math.floor(pos / 7);
        const row = pos % 7;
        if (col >= 53) return;
        const x = startX + col * (cell + gap);
        const y = startY + row * (cell + gap);
        cells.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${palette.pixels[d.level ?? 0]}" stroke="${palette.border}" stroke-width="0.4"/>`);
      });
      heatmapMarkup = cells.join('');
    } else {
      heatmapMarkup = `<text x="${w / 2}" y="330" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${palette.muted}">Submission heatmap: Data unavailable</text>`;
    }

    // Bottom: Badges
    const badgeMarkup = targetBadges.map((b, i) => {
      const bx = pad + i * 206;
      const by = 396;
      return `
        <g>
          ${renderBadgeGlyph(b.name, bx, by, palette)}
          <text x="${bx + 30}" y="${by + 15}" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${palette.text}">${esc(truncate(b.name, 22))}</text>
        </g>
      `;
    }).join('');

    const body = `
      ${sectionHeader('05', 'LEETCODE ACTIVITY, HEATMAP & BADGES', `${statusTag} · NITHISH__SELVARAJ`, palette, w, pad)}

      <rect x="${pad}" y="72" width="398" height="176" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
      <text x="${pad + 16}" y="96" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${palette.heading}">PROBLEMS SOLVED</text>
      <text x="${pad + 16}" y="128" font-family="${MONO}" font-size="26" font-weight="800" fill="${palette.text}">${totalOut}</text>
      ${diffMarkup}

      <rect x="${rx}" y="72" width="${rw}" height="176" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
      ${statMarkup}
      <text x="${rx + 16}" y="232" font-family="${MONO}" font-size="12" fill="${palette.muted}">Period: ${esc(periodNote)}</text>

      <rect x="${pad}" y="260" width="${w - pad * 2}" height="124" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
      <text x="${pad + 16}" y="276" font-family="${MONO}" font-size="12" font-weight="700" fill="${palette.heading}">SUBMISSION HEATMAP (${esc(periodNote)})</text>
      ${heatmapMarkup}

      ${badgeMarkup}
    `;

    return svgShell({
      width: w,
      height: h,
      title: '05 LeetCode Activity, Heatmap and Badges — NITHISH__SELVARAJ',
      palette,
      body
    });
  }

  // Mobile 420px stacked layout
  const w = 420;
  const pad = 20;
  const boxW = w - pad * 2;
  const barW = 110;

  const diffMarkup = diffRows.map((d, i) => {
    const y = 144 + i * 30;
    const pct = typeof d.val === 'number' && typeof d.max === 'number' && d.max > 0 ? Math.max(8, Math.round((d.val / d.max) * barW)) : 18;
    return `
      <text x="${pad + 14}" y="${y + 12}" font-family="${MONO}" font-size="13" font-weight="600" fill="${palette.text}">${d.label}</text>
      <rect x="${pad + 76}" y="${y + 2}" width="${barW}" height="10" rx="2" fill="${palette.bg}" stroke="${palette.border}" stroke-width="0.8"/>
      <rect x="${pad + 76}" y="${y + 2}" width="${pct}" height="10" rx="2" fill="${d.shade}"/>
      <text x="${w - pad - 14}" y="${y + 12}" text-anchor="end" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${palette.text}">${d.labelVal}</text>
    `;
  }).join('');

  const statMarkup = statsList.map((s, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = pad + 14 + col * 184;
    const sy = 278 + row * 64;
    return `
      <text x="${sx}" y="${sy}" font-family="${SANS}" font-size="12.5" fill="${palette.muted}">${esc(s.k)}</text>
      <text x="${sx}" y="${sy + 26}" font-family="${MONO}" font-size="22" font-weight="800" fill="${palette.text}">${esc(s.v)}</text>
    `;
  }).join('');

  // Recent 26 weeks heatmap for mobile
  let heatmapMarkup = '';
  if (calDays) {
    const recent = calDays.slice(-182);
    const cell = 11;
    const gap = 3;
    const firstDate = new Date(recent[0].date + 'T00:00:00Z');
    const startOffset = firstDate.getUTCDay();
    const cells = [];
    recent.forEach((d, idx) => {
      const pos = idx + startOffset;
      const col = Math.floor(pos / 7);
      const row = pos % 7;
      if (col >= 26) return;
      const x = pad + 10 + col * (cell + gap);
      const y = 434 + row * (cell + gap);
      cells.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${palette.pixels[d.level ?? 0]}" stroke="${palette.border}" stroke-width="0.4"/>`);
    });
    heatmapMarkup = cells.join('');
  } else {
    heatmapMarkup = `<text x="${w / 2}" y="486" text-anchor="middle" font-family="${MONO}" font-size="13" fill="${palette.muted}">Heatmap: Data unavailable</text>`;
  }

  const badgeMarkup = targetBadges.map((b, i) => {
    const by = 556 + i * 30;
    return `
      <g>
        ${renderBadgeGlyph(b.name, pad, by, palette)}
        <text x="${pad + 32}" y="${by + 15}" font-family="${SANS}" font-size="13" font-weight="600" fill="${palette.text}">${esc(b.name)}</text>
      </g>
    `;
  }).join('');

  const h = 556 + targetBadges.length * 30 + 16;
  const body = `
    ${sectionHeader('05', 'LEETCODE PROGRESS', statusTag, palette, w, pad)}
    <rect x="${pad}" y="72" width="${boxW}" height="168" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <text x="${pad + 14}" y="96" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${palette.heading}">SOLVED</text>
    <text x="${pad + 14}" y="126" font-family="${MONO}" font-size="25" font-weight="800" fill="${palette.text}">${totalOut}</text>
    ${diffMarkup}

    <rect x="${pad}" y="252" width="${boxW}" height="142" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    ${statMarkup}
    <text x="${pad + 14}" y="382" font-family="${MONO}" font-size="12" fill="${palette.muted}">Period: ${esc(periodNote)}</text>

    <rect x="${pad}" y="406" width="${boxW}" height="136" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <text x="${pad + 14}" y="424" font-family="${MONO}" font-size="12" font-weight="700" fill="${palette.heading}">HEATMAP (26w)</text>
    ${heatmapMarkup}

    ${badgeMarkup}
  `;

  return svgShell({
    width: w,
    height: h,
    title: '05 LeetCode Activity, Heatmap and Badges — NITHISH__SELVARAJ',
    palette,
    body
  });
}

export function renderPlatformsBoxCard(config, platformsData, palette, { mobile = false } = {}) {
  const coding = config.platforms.coding.filter((p) => p.name && p.url);
  const daily = config.platforms.daily.filter((p) => p.name && p.url);
  const w = mobile ? 420 : 860;
  const pad = mobile ? 20 : 24;

  const renderSub = (p, x, y, cw, ch) => {
    const icon = renderIconSvg(p.name, x + 12, y + 14, 18, palette.headingAlt);
    const nameX = icon ? x + 38 : x + 14;
    const statusRec = platformsData?.[p.id];
    let sub = p.handle || 'profile';
    if (p.id === 'duolingo' && p.showStats && statusRec?.value?.streak != null) {
      sub = `${statusRec.value.streak}d streak · ${statusRec.value.totalXp ?? ''} XP`;
    }
    return `
      <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
      ${icon}
      <text x="${nameX}" y="${y + 28}" font-family="${SANS}" font-size="15" font-weight="700" fill="${palette.heading}">${esc(p.name)}</text>
      <text x="${x + cw - 12}" y="${y + 28}" text-anchor="end" font-family="${MONO}" font-size="12" fill="${palette.headingAlt}">↗</text>
      <text x="${x + 14}" y="${y + 54}" font-family="${MONO}" font-size="12" fill="${palette.muted}">${esc(truncate(sub, mobile ? 20 : 28))}</text>
    `;
  };

  if (!mobile) {
    const cw = 260;
    const gap = 16;
    const ch = 72;
    let curY = 74;

    const codingHeader = `<text x="${pad}" y="${curY + 14}" font-family="${SANS}" font-size="14" font-weight="700" fill="${palette.heading}">Coding &amp; Professional</text>`;
    curY += 26;
    const codingMarkup = coding.map((p, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      return renderSub(p, pad + col * (cw + gap), curY + row * (ch + 12), cw, ch);
    }).join('');
    curY += Math.ceil(coding.length / 3) * (ch + 12) + 12;

    const dailyHeader = `<text x="${pad}" y="${curY + 14}" font-family="${SANS}" font-size="14" font-weight="700" fill="${palette.heading}">Beyond Coding: Daily Consistency</text>`;
    curY += 26;
    const dailyMarkup = daily.map((p, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      return renderSub(p, pad + col * (cw + gap), curY + row * (ch + 12), cw, ch);
    }).join('');
    curY += Math.ceil(daily.length / 3) * (ch + 12) + 12;

    const body = `
      ${sectionHeader('07', 'PLATFORMS', 'coding & daily consistency', palette, w, pad)}
      ${codingHeader}
      ${codingMarkup}
      ${dailyHeader}
      ${dailyMarkup}
    `;

    return svgShell({
      width: w,
      height: curY,
      title: '07 Platforms — Coding & Professional and Beyond Coding',
      palette,
      body
    });
  }

  // Mobile 420px (2 columns inside box)
  const cw = 184;
  const gap = 12;
  const ch = 72;
  let curY = 72;

  const codingHeader = `<text x="${pad}" y="${curY + 14}" font-family="${SANS}" font-size="14" font-weight="700" fill="${palette.heading}">Coding &amp; Professional</text>`;
  curY += 26;
  const codingMarkup = coding.map((p, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    return renderSub(p, pad + col * (cw + gap), curY + row * (ch + 12), cw, ch);
  }).join('');
  curY += Math.ceil(coding.length / 2) * (ch + 12) + 12;

  const dailyHeader = `<text x="${pad}" y="${curY + 14}" font-family="${SANS}" font-size="14" font-weight="700" fill="${palette.heading}">Beyond Coding</text>`;
  curY += 26;
  const dailyMarkup = daily.map((p, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    return renderSub(p, pad + col * (cw + gap), curY + row * (ch + 12), cw, ch);
  }).join('');
  curY += Math.ceil(daily.length / 2) * (ch + 12) + 12;

  const body = `
    ${sectionHeader('07', 'PLATFORMS', '', palette, w, pad)}
    ${codingHeader}
    ${codingMarkup}
    ${dailyHeader}
    ${dailyMarkup}
  `;

  return svgShell({
    width: w,
    height: curY,
    title: '07 Platforms — Coding & Professional and Beyond Coding',
    palette,
    body
  });
}

export function renderFooterCard(palette, { mobile = false } = {}) {
  const w = mobile ? 420 : 860;
  const h = 116;
  const pad = mobile ? 20 : 24;

  const squares = mobile
    ? ''
    : [0, 1, 2, 3, 4, 3, 2, 1]
        .map((lvl, idx) => `<rect x="${w - pad - 210 + idx * 26}" y="48" width="18" height="18" rx="3" fill="${palette.pixels[lvl]}" class="px-pulse" style="animation-delay: ${(idx * 1.4).toFixed(1)}s"/>`)
        .join('');

  const body = `
    <text x="${pad}" y="38" font-family="${MONO}" font-size="14" font-weight="600" fill="${palette.muted}">nithish@github:~$ <tspan fill="${palette.text}">echo "Thanks for visiting"</tspan></text>
    <text x="${pad}" y="66" font-family="${MONO}" font-size="15" font-weight="700" fill="${palette.headingAlt}">Thanks for visiting</text>
    <rect x="${pad + 186}" y="52" width="9" height="16" fill="${palette.accent}" class="cursor-blink"/>
    <text x="${pad}" y="94" font-family="${MONO}" font-size="13.5" font-weight="600" fill="${palette.text}">nithishsportfolio.vercel.app <tspan fill="${palette.headingAlt}">↗</tspan></text>
    ${squares}
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'Thanks for visiting — nithishsportfolio.vercel.app',
    palette,
    body
  });
}
