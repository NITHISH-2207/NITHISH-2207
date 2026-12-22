import { MONO, SANS, esc, sectionHeader, svgShell } from './utils.mjs';

function fmtVal(val, fallback = 'Data unavailable') {
  return val === null || val === undefined ? fallback : String(val);
}

export function renderGitHubStatsCard(data, palette, { isSample = false } = {}) {
  const w = 628;
  const h = 320;
  const gh = data.github;
  const v = gh?.value || {};
  const rangeLabel = v.rangeStart && v.rangeEnd ? `${v.rangeStart} to ${v.rangeEnd}` : 'Last 12 months';

  const metrics = [
    {
      label: 'Public Repositories',
      value: fmtVal(v.publicRepos),
      sub: v.ownNonProfileReposCount != null ? `${v.ownNonProfileReposCount} own non-fork repos` : 'GitHub public repos',
      px: 2
    },
    {
      label: 'Total Contributions (12m)',
      value: fmtVal(v.totalContributions),
      sub: rangeLabel,
      px: 4
    },
    {
      label: 'Stars Received (Own Repos)',
      value: fmtVal(v.starsReceived),
      sub: 'Excluding forked repositories',
      px: 3
    },
    {
      label: 'Pull Requests & Issues',
      value:
        v.prsLast12Months != null && v.issuesLast12Months != null
          ? `${v.prsLast12Months} PRs · ${v.issuesLast12Months} Issues`
          : 'Data unavailable',
      sub:
        v.prsAllTime != null && v.issuesAllTime != null
          ? `12m period (All-time: ${v.prsAllTime} PRs, ${v.issuesAllTime} Issues)`
          : 'Last 12 months',
      px: 1
    }
  ];

  const cards = metrics.map((m, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 28 + col * 292;
    const y = 72 + row * 102;
    const cw = 280;
    const ch = 88;
    const delay = (idx * 2.2).toFixed(1);

    return `
      <g>
        <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <rect x="${x + 14}" y="${y + 16}" width="10" height="10" rx="1" fill="${palette.pixels[m.px]}" class="px-pulse" style="animation-delay: ${delay}s"/>
        <text x="${x + 32}" y="${y + 25}" font-family="${SANS}" font-size="12" font-weight="600" fill="${palette.muted}">${esc(m.label)}</text>
        <text x="${x + 14}" y="${y + 56}" font-family="${MONO}" font-size="22" font-weight="800" fill="${palette.text}">${esc(m.value)}</text>
        <text x="${x + 14}" y="${y + 76}" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">${esc(m.sub)}</text>
      </g>
    `;
  });

  const footerNote = isSample
    ? 'SAMPLE DATA — Preview only'
    : `Source: ${gh?.method || 'GitHub API'} · Updated ${gh?.date || 'N/A'}`;

  const body = `
    ${sectionHeader('04', 'GITHUB STATISTICS', isSample ? 'SAMPLE' : gh?.status || 'Verified', palette, w)}
    ${cards.join('')}
    <text x="28" y="298" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">${esc(footerNote)}</text>
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'GitHub Statistics — Repositories, Contributions, Stars, PRs and Issues',
    palette,
    body
  });
}

export function renderLanguagesCard(data, palette, { isSample = false } = {}) {
  const w = 628;
  const h = 320;
  const gh = data.github;
  const v = gh?.value || {};
  const langs = v.languages || [];

  // Map up to 7 languages to pixel shades
  const shadeOrder = [4, 3, 2, 1, 0, 2, 1];
  const squares = [];
  langs.forEach((lang, idx) => {
    const shade = palette.pixels[shadeOrder[idx % shadeOrder.length]];
    for (let k = 0; k < lang.squares; k++) {
      squares.push({ color: shade, lang: lang.name });
    }
  });
  while (squares.length < 100) {
    squares.push({ color: palette.pixels[0], lang: 'None' });
  }

  // 10x10 grid on the left
  const gridX = 32;
  const gridY = 76;
  const cell = 16;
  const gap = 3;
  const gridCells = squares.slice(0, 100).map((sq, i) => {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = gridX + c * (cell + gap);
    const y = gridY + r * (cell + gap);
    return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${sq.color}" stroke="${palette.border}" stroke-width="0.6"/>`;
  });

  // Legend on the right
  const legendItems = langs.map((lang, idx) => {
    const ly = 84 + idx * 28;
    const shade = palette.pixels[shadeOrder[idx % shadeOrder.length]];
    return `
      <g>
        <rect x="252" y="${ly}" width="12" height="12" rx="2" fill="${shade}" stroke="${palette.border}" stroke-width="0.8"/>
        <text x="272" y="${ly + 10}" font-family="${SANS}" font-size="13" font-weight="600" fill="${palette.text}">${esc(lang.name)}</text>
        <text x="596" y="${ly + 10}" text-anchor="end" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${palette.muted}">${lang.percent.toFixed(1)}%</text>
      </g>
    `;
  });

  const scopeText = isSample
    ? 'SAMPLE DATA — Preview only'
    : `Covers ${v.ownNonProfileReposCount ?? '?'} public own repos (excl. forks & profile repo) · Byte counts`;

  const body = `
    ${sectionHeader('05', 'MOST USED LANGUAGES', '100-square grid', palette, w)}
    ${gridCells.join('')}
    ${legendItems.join('')}
    <text x="28" y="298" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">${esc(scopeText)}</text>
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'Most Used Languages — 100-square pixel grid from own public repositories',
    palette,
    body
  });
}

export function renderContributionsCard(data, palette, { isSample = false } = {}) {
  const w = 1280;
  const h = 288;
  const gh = data.github;
  const v = gh?.value || {};
  const days = v.days || [];

  const rangeText = v.rangeStart && v.rangeEnd ? `${v.rangeStart} to ${v.rangeEnd}` : 'Last 12 months';
  const currentStreak = v.currentStreak ?? 'N/A';
  const longestStreak = v.longestStreak ?? 'N/A';

  // Group days into columns of 7 (weeks)
  const startX = 34;
  const startY = 86;
  const cell = 17;
  const gap = 5;

  // Pad first week to align day-of-week (0=Sun..6=Sat)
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
      const fill = level === 0 ? palette.surface : palette.pixels[level];
      cells.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}" stroke="${palette.border}" stroke-width="0.6"/>`
      );

      const month = d.date.slice(0, 7);
      if (row === 0 && month !== lastMonth) {
        const label = new Date(d.date + 'T00:00:00Z').toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
        monthLabels.push(`<text x="${x}" y="${startY - 8}" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">${label}</text>`);
        lastMonth = month;
      }
    });
  }

  const body = `
    ${sectionHeader('06', 'CONTRIBUTION ACTIVITY & STREAK', isSample ? 'SAMPLE' : rangeText, palette, w)}
    <g>
      ${monthLabels.join('')}
      ${cells.join('')}
    </g>
    <g>
      <rect x="34" y="246" width="1212" height="28" rx="4" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
      <rect x="46" y="255" width="10" height="10" rx="1" fill="${palette.accent}"/>
      <text x="64" y="264" font-family="${MONO}" font-size="12" font-weight="700" fill="${palette.text}">Current Streak: ${currentStreak} days</text>
      <text x="270" y="264" font-family="${MONO}" font-size="12" font-weight="700" fill="${palette.text}">Longest Streak: ${longestStreak} days</text>
      <text x="480" y="264" font-family="${MONO}" font-size="11" fill="${palette.muted}">Period: ${esc(rangeText)} (${v.activeDays ?? 0} active days)</text>
      <text x="1118" y="264" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">Less</text>
      ${[0, 1, 2, 3, 4]
        .map((lvl, i) => {
          const lx = 1152 + i * 16;
          const fill = lvl === 0 ? palette.surface : palette.pixels[lvl];
          return `<rect x="${lx}" y="254" width="12" height="12" rx="2" fill="${fill}" stroke="${palette.border}" stroke-width="0.6"/>`;
        })
        .join('')}
      <text x="1236" y="264" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">More</text>
    </g>
  `;

  return svgShell({
    width: w,
    height: h,
    title: `Contribution Activity and Streak (${rangeText})`,
    palette,
    body
  });
}
