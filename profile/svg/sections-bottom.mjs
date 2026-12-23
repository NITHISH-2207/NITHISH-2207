import { MONO, SANS, esc, renderIconSvg, sectionHeader, svgShell, truncate, wrapText } from './utils.mjs';

export function renderSectionBannerCard(num, title, subtitle, palette, { mobile = false } = {}) {
  const w = mobile ? 420 : 860;
  const h = 58;
  const pad = mobile ? 20 : 24;
  const body = `
    <rect x="${pad}" y="17" width="32" height="24" rx="4" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <text x="${pad + 16}" y="33" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="700" fill="${palette.headingAlt}">${esc(num)}</text>
    <text x="${pad + 44}" y="35" font-family="${SANS}" font-size="17" font-weight="700" fill="${palette.heading}">${esc(title)}</text>
    ${subtitle && !mobile ? `<text x="${w - pad}" y="34" text-anchor="end" font-family="${MONO}" font-size="12" fill="${palette.muted}">${esc(subtitle)}</text>` : ''}
  `;
  return svgShell({ width: w, height: h, title: `${num} ${title}`, palette, body });
}

export function renderProjectCard(project, meta, palette, { mobile = false } = {}) {
  const w = mobile ? 420 : 422;
  const pad = mobile ? 20 : 22;
  const title = truncate(project.title, 28);
  const subtitle = truncate(project.subtitle, 44);
  const descLines = wrapText(project.description, mobile ? 46 : 48, 3);
  const statusLabel = project.verified ? `${project.repo} ↗` : 'Needs confirmation';

  let cx = pad;
  let cy = 158;
  const chips = [];
  project.technologies.forEach((tech) => {
    const chipW = Math.round(18 + tech.length * 7.6);
    if (cx + chipW > w - pad) {
      cx = pad;
      cy += 30;
    }
    const x = cx;
    const y = cy;
    cx += chipW + 8;
    chips.push(`
      <g>
        <rect x="${x}" y="${y}" width="${chipW}" height="24" rx="4" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <text x="${x + 9}" y="${y + 16}" font-family="${MONO}" font-size="12" font-weight="600" fill="${palette.text}">${esc(tech)}</text>
      </g>
    `);
  });

  const footerY = cy + 44;
  const h = footerY + 18;
  const metaParts = [];
  if (meta?.stars != null) metaParts.push(`★ ${meta.stars}`);
  if (meta?.pushedAt) metaParts.push(`Updated ${meta.pushedAt}`);
  const metaText = metaParts.join(' · ') || 'Verified repository';

  const body = `
    <rect x="${pad}" y="22" width="10" height="10" rx="2" fill="${palette.accent}" class="px-pulse"/>
    <text x="${pad + 18}" y="32" font-family="${SANS}" font-size="17" font-weight="700" fill="${palette.heading}">${esc(title)}</text>
    <text x="${w - pad}" y="31" text-anchor="end" font-family="${MONO}" font-size="12" fill="${palette.headingAlt}">${esc(statusLabel)}</text>
    <text x="${pad}" y="54" font-family="${SANS}" font-size="13" font-weight="600" fill="${palette.muted}">${esc(subtitle)}</text>
    <line x1="${pad}" y1="66" x2="${w - pad}" y2="66" stroke="${palette.border}" stroke-width="1"/>
    ${descLines
      .map((line, i) => `<text x="${pad}" y="${90 + i * 22}" font-family="${SANS}" font-size="14" fill="${palette.text}">${esc(line)}</text>`)
      .join('')}
    ${chips.join('')}
    <text x="${pad}" y="${footerY}" font-family="${MONO}" font-size="12" fill="${palette.muted}">${esc(metaText)}</text>
  `;

  return svgShell({
    width: w,
    height: h,
    title: `${project.title} — ${project.subtitle}`,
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

export function renderPlatformButtonCard(platform, statusRecord, palette, { mobile = false } = {}) {
  const w = mobile ? 202 : 204;
  const h = 88;
  const icon = renderIconSvg(platform.name, 16, 20, 20, palette.headingAlt);
  const nameX = icon ? 44 : 16;

  let subText = `@${platform.handle || 'profile'}`;
  if (platform.id === 'duolingo' && platform.showStats && statusRecord?.value?.streak != null) {
    subText = `${statusRecord.value.streak}d streak · ${statusRecord.value.totalXp ?? ''} XP`;
  }

  const body = `
    <rect x="0" y="0" width="4" height="${h}" fill="${palette.accent}"/>
    ${icon}
    <text x="${nameX}" y="35" font-family="${SANS}" font-size="15" font-weight="700" fill="${palette.heading}">${esc(platform.name)}</text>
    <text x="${w - 14}" y="35" text-anchor="end" font-family="${MONO}" font-size="13" fill="${palette.headingAlt}">↗</text>
    <text x="16" y="64" font-family="${MONO}" font-size="12" fill="${palette.muted}">${esc(truncate(subText, 24))}</text>
  `;

  return svgShell({
    width: w,
    height: h,
    title: `${platform.name} (${platform.handle || platform.url})`,
    palette,
    body
  });
}

export function renderFooterCard(palette, { mobile = false } = {}) {
  const w = mobile ? 420 : 860;
  const h = 104;
  const pad = mobile ? 20 : 24;

  const squares = mobile
    ? ''
    : [0, 1, 2, 3, 4, 3, 2, 1]
        .map((lvl, idx) => `<rect x="${w - pad - 210 + idx * 26}" y="42" width="18" height="18" rx="3" fill="${palette.pixels[lvl]}" class="px-pulse" style="animation-delay: ${(idx * 1.4).toFixed(1)}s"/>`)
        .join('');

  const body = `
    <text x="${pad}" y="42" font-family="${MONO}" font-size="14" font-weight="600" fill="${palette.muted}">nithish@github:~$ <tspan fill="${palette.text}">echo "Thanks for visiting"</tspan></text>
    <text x="${pad}" y="72" font-family="${MONO}" font-size="15" font-weight="700" fill="${palette.headingAlt}">Thanks for visiting</text>
    <rect x="${pad + 186}" y="58" width="9" height="16" fill="${palette.accent}" class="cursor-blink"/>
    ${squares}
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'Thanks for visiting — NITHISH',
    palette,
    body
  });
}
