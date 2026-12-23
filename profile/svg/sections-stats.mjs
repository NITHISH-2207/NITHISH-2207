import { MONO, SANS, esc, sectionHeader, svgShell } from './utils.mjs';

function fmtVal(val, fallback = 'Data unavailable') {
  return val === null || val === undefined ? fallback : String(val);
}

export function renderGitHubAndLanguagesCard(data, palette, { mobile = false } = {}) {
  const gh = data.github;
  const v = gh?.value || {};
  const langs = v.languages || [];
  const rangeLabel = v.rangeStart && v.rangeEnd ? `${v.rangeStart} to ${v.rangeEnd}` : 'Last 12 months';

  const metrics = [
    {
      label: 'Public Repositories',
      value: fmtVal(v.publicRepos),
      sub: v.ownNonProfileReposCount != null ? `${v.ownNonProfileReposCount} own non-fork` : 'Public repos',
      px: 2
    },
    {
      label: 'Contributions (12m)',
      value: fmtVal(v.totalContributions),
      sub: rangeLabel,
      px: 4
    },
    {
      label: 'Stars Received',
      value: fmtVal(v.starsReceived),
      sub: 'Own repos (excl. forks)',
      px: 3
    },
    {
      label: 'PRs & Issues (12m)',
      value:
        v.prsLast12Months != null && v.issuesLast12Months != null
          ? `${v.prsLast12Months} / ${v.issuesLast12Months}`
          : 'N/A',
      sub:
        v.prsAllTime != null && v.issuesAllTime != null
          ? `All-time: ${v.prsAllTime} PRs, ${v.issuesAllTime} Issues`
          : '12-month period',
      px: 1
    }
  ];

  // Build 100-square grid data
  const shadeOrder = [4, 3, 2, 1, 0, 2, 1];
  const squares = [];
  langs.forEach((lang, idx) => {
    const shade = palette.pixels[shadeOrder[idx % shadeOrder.length]];
    for (let k = 0; k < lang.squares; k++) {
      squares.push(shade);
    }
  });
  while (squares.length < 100) {
    squares.push(palette.pixels[0]);
  }

  if (!mobile) {
    const w = 860;
    const h = 342;
    const pad = 24;

    // Left panel: 4 stat boxes (2x2)
    const statCards = metrics.map((m, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = pad + col * 198;
      const y = 74 + row * 110;
      const cw = 186;
      const ch = 96;
      return `
        <g>
          <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
          <text x="${x + 14}" y="${y + 24}" font-family="${SANS}" font-size="13" font-weight="600" fill="${palette.muted}">${esc(m.label)}</text>
          <text x="${x + 14}" y="${y + 58}" font-family="${MONO}" font-size="25" font-weight="800" fill="${palette.text}">${esc(m.value)}</text>
          <text x="${x + 14}" y="${y + 80}" font-family="${MONO}" font-size="12" fill="${palette.muted}">${esc(m.sub.length > 22 ? m.sub.slice(0, 21) + '…' : m.sub)}</text>
        </g>
      `;
    });

    // Right panel: 100-square grid + language list
    const rx = 434;
    const rw = 402;
    const cell = 13;
    const gap = 3;
    const gridCells = squares.slice(0, 100).map((color, i) => {
      const r = Math.floor(i / 10);
      const c = i % 10;
      const x = rx + 16 + c * (cell + gap);
      const y = 110 + r * (cell + gap);
      return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${color}" stroke="${palette.border}" stroke-width="0.5"/>`;
    });

    const legendItems = langs.map((lang, idx) => {
      const ly = 112 + idx * 24;
      const shade = palette.pixels[shadeOrder[idx % shadeOrder.length]];
      return `
        <g>
          <rect x="${rx + 188}" y="${ly}" width="11" height="11" rx="2" fill="${shade}" stroke="${palette.border}" stroke-width="0.6"/>
          <text x="${rx + 206}" y="${ly + 10}" font-family="${SANS}" font-size="13" font-weight="600" fill="${palette.text}">${esc(lang.name)}</text>
          <text x="${rx + rw - 16}" y="${ly + 10}" text-anchor="end" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${palette.muted}">${lang.percent.toFixed(1)}%</text>
        </g>
      `;
    });

    const body = `
      ${sectionHeader('03', 'GITHUB STATS & LANGUAGES', gh?.status || 'Verified', palette, w, pad)}
      ${statCards.join('')}
      <rect x="${rx}" y="74" width="${rw}" height="206" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
      <text x="${rx + 16}" y="96" font-family="${SANS}" font-size="14" font-weight="700" fill="${palette.heading}">Most Used Languages (100-Square Grid)</text>
      ${gridCells.join('')}
      ${legendItems.join('')}
      <text x="${pad}" y="316" font-family="${MONO}" font-size="12" fill="${palette.muted}">Source: ${esc(gh?.method || 'GitHub API')} · ${v.ownNonProfileReposCount ?? '?'} own public repos (excl. forks &amp; profile repo)</text>
    `;

    return svgShell({
      width: w,
      height: h,
      title: '03 GitHub Statistics and Most Used Languages',
      palette,
      body
    });
  }

  // Mobile 420px stacked layout
  const w = 420;
  const pad = 20;
  const boxW = (w - pad * 2 - 12) / 2;
  const statCards = metrics.map((m, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = pad + col * (boxW + 12);
    const y = 72 + row * 102;
    return `
      <g>
        <rect x="${x}" y="${y}" width="${boxW}" height="90" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <text x="${x + 12}" y="${y + 22}" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${palette.muted}">${esc(m.label)}</text>
        <text x="${x + 12}" y="${y + 54}" font-family="${MONO}" font-size="24" font-weight="800" fill="${palette.text}">${esc(m.value)}</text>
        <text x="${x + 12}" y="${y + 76}" font-family="${MONO}" font-size="12" fill="${palette.muted}">${esc(m.sub.length > 18 ? m.sub.slice(0, 17) + '…' : m.sub)}</text>
      </g>
    `;
  });

  const langBoxY = 286;
  const cell = 12;
  const gap = 3;
  const gridCells = squares.slice(0, 100).map((color, i) => {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = pad + 14 + c * (cell + gap);
    const y = langBoxY + 40 + r * (cell + gap);
    return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${color}" stroke="${palette.border}" stroke-width="0.5"/>`;
  });

  const legendItems = langs.map((lang, idx) => {
    const ly = langBoxY + 42 + idx * 22;
    const shade = palette.pixels[shadeOrder[idx % shadeOrder.length]];
    return `
      <g>
        <rect x="${pad + 178}" y="${ly}" width="10" height="10" rx="2" fill="${shade}"/>
        <text x="${pad + 194}" y="${ly + 9}" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${palette.text}">${esc(lang.name)}</text>
        <text x="${w - pad - 14}" y="${ly + 9}" text-anchor="end" font-family="${MONO}" font-size="12" font-weight="700" fill="${palette.muted}">${lang.percent.toFixed(1)}%</text>
      </g>
    `;
  });

  const h = langBoxY + 216 + 34;
  const body = `
    ${sectionHeader('03', 'GITHUB STATS & LANGUAGES', '', palette, w, pad)}
    ${statCards.join('')}
    <rect x="${pad}" y="${langBoxY}" width="${w - pad * 2}" height="206" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <text x="${pad + 14}" y="${langBoxY + 24}" font-family="${SANS}" font-size="14" font-weight="700" fill="${palette.heading}">Most Used Languages (100-Square Grid)</text>
    ${gridCells.join('')}
    ${legendItems.join('')}
    <text x="${pad}" y="${h - 14}" font-family="${MONO}" font-size="12" fill="${palette.muted}">Covers ${v.ownNonProfileReposCount ?? '?'} own public repos (excl. forks)</text>
  `;

  return svgShell({
    width: w,
    height: h,
    title: '03 GitHub Statistics and Most Used Languages',
    palette,
    body
  });
}

export function renderContributionsCard(data, palette, { mobile = false } = {}) {
  const gh = data.github;
  const v = gh?.value || {};
  const days = v.days || [];

  const rangeText = v.rangeStart && v.rangeEnd ? `${v.rangeStart} to ${v.rangeEnd}` : 'Last 12 months';
  const currentStreak = v.currentStreak ?? 'N/A';
  const longestStreak = v.longestStreak ?? 'N/A';

  if (!mobile) {
    const w = 860;
    const h = 258;
    const pad = 24;
    const startX = pad + 6;
    const startY = 92;
    const cell = 12;
    const gap = 3;

    const cells = [];
    const monthLabels = [];
    let lastMonth = '';

    if (days.length > 0) {
      const firstDate = new Date(days[0].date + 'T00:00:00Z');
      const startOffset = firstDate.getUTCDay();
      const maxCols = 53;

      days.forEach((d, idx) => {
        const pos = idx + startOffset;
        const col = Math.floor(pos / 7);
        const row = pos % 7;
        if (col >= maxCols) return;

        const x = startX + col * (cell + gap);
        const y = startY + row * (cell + gap);
        const level = Math.max(0, Math.min(4, d.level ?? 0));
        const fill = level === 0 ? palette.pixels[0] : palette.pixels[level];
        cells.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${fill}" stroke="${palette.border}" stroke-width="0.4"/>`);

        const month = d.date.slice(0, 7);
        if (row === 0 && month !== lastMonth) {
          const label = new Date(d.date + 'T00:00:00Z').toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
          monthLabels.push(`<text x="${x}" y="${startY - 10}" font-family="${MONO}" font-size="12" fill="${palette.muted}">${label}</text>`);
          lastMonth = month;
        }
      });
    }

    const body = `
      ${sectionHeader('04', 'CONTRIBUTION ACTIVITY & STREAK', rangeText, palette, w, pad)}
      <g>
        ${monthLabels.join('')}
        ${cells.join('')}
      </g>
      <rect x="${pad}" y="206" width="${w - pad * 2}" height="32" rx="5" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
      <text x="${pad + 14}" y="226" font-family="${MONO}" font-size="13" font-weight="700" fill="${palette.text}">Current Streak: <tspan fill="${palette.headingAlt}">${currentStreak} days</tspan></text>
      <text x="${pad + 228}" y="226" font-family="${MONO}" font-size="13" font-weight="700" fill="${palette.text}">Longest Streak: <tspan fill="${palette.headingAlt}">${longestStreak} days</tspan></text>
      <text x="${pad + 448}" y="226" font-family="${MONO}" font-size="12" fill="${palette.muted}">${v.activeDays ?? 0} active days</text>
      <text x="${w - pad - 118}" y="226" font-family="${MONO}" font-size="12" fill="${palette.muted}">Less</text>
      ${[0, 1, 2, 3, 4]
        .map((lvl, i) => `<rect x="${w - pad - 84 + i * 13}" y="216" width="10" height="10" rx="2" fill="${palette.pixels[lvl]}" stroke="${palette.border}" stroke-width="0.4"/>`)
        .join('')}
      <text x="${w - pad - 14}" y="226" text-anchor="end" font-family="${MONO}" font-size="12" fill="${palette.muted}">More</text>
    `;

    return svgShell({
      width: w,
      height: h,
      title: `04 Contribution Activity and Streak (${rangeText})`,
      palette,
      body
    });
  }

  // Mobile 420px: show last 26 weeks cleanly + streak summary
  const w = 420;
  const h = 250;
  const pad = 20;
  const recentDays = days.slice(-182);
  const startX = pad + 4;
  const startY = 90;
  const cell = 11;
  const gap = 3;
  const cells = [];

  if (recentDays.length > 0) {
    const firstDate = new Date(recentDays[0].date + 'T00:00:00Z');
    const startOffset = firstDate.getUTCDay();
    recentDays.forEach((d, idx) => {
      const pos = idx + startOffset;
      const col = Math.floor(pos / 7);
      const row = pos % 7;
      if (col >= 26) return;
      const x = startX + col * (cell + gap);
      const y = startY + row * (cell + gap);
      const level = Math.max(0, Math.min(4, d.level ?? 0));
      cells.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${palette.pixels[level]}" stroke="${palette.border}" stroke-width="0.4"/>`);
    });
  }

  const body = `
    ${sectionHeader('04', 'CONTRIBUTION & STREAK', 'Last 26w', palette, w, pad)}
    <g>${cells.join('')}</g>
    <rect x="${pad}" y="196" width="${w - pad * 2}" height="36" rx="5" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <text x="${pad + 12}" y="219" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${palette.text}">Current: <tspan fill="${palette.headingAlt}">${currentStreak}d</tspan> · Longest: <tspan fill="${palette.headingAlt}">${longestStreak}d</tspan> (${v.activeDays ?? 0}d active)</text>
  `;

  return svgShell({
    width: w,
    height: h,
    title: `04 Contribution Activity and Streak (${rangeText})`,
    palette,
    body
  });
}
