import { MONO, SANS, esc, renderIconSvg, sectionHeader, svgShell, truncate, wrapText } from './utils.mjs';

export function renderProjectCard(project, meta, palette, { isSample = false } = {}) {
  const w = 628;
  const h = 248;

  const title = truncate(project.title, 34);
  const subtitle = truncate(project.subtitle, 56);
  const descLines = wrapText(project.description, 64, 3);
  const statusLabel = project.verified ? `github.com/${project.repo}` : 'Needs confirmation';

  // Tech chips
  let cx = 28;
  let cy = 176;
  const chips = project.technologies.map((tech, idx) => {
    const chipW = Math.round(18 + tech.length * 7.2);
    if (cx + chipW > w - 28) {
      cx = 28;
      cy += 26;
    }
    const x = cx;
    const y = cy;
    cx += chipW + 8;
    const shade = palette.pixels[(idx % 3) + 1];
    return `
      <g>
        <rect x="${x}" y="${y}" width="${chipW}" height="22" rx="4" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <rect x="${x + 6}" y="${y + 7}" width="6" height="6" rx="1" fill="${shade}"/>
        <text x="${x + 16}" y="${y + 15}" font-family="${MONO}" font-size="10.5" font-weight="600" fill="${palette.text}">${esc(tech)}</text>
      </g>
    `;
  });

  const metaParts = [];
  if (meta?.stars != null) metaParts.push(`★ ${meta.stars}`);
  if (meta?.pushedAt) metaParts.push(`Updated ${meta.pushedAt}`);
  if (isSample) metaParts.push('SAMPLE');
  const metaText = metaParts.join(' · ') || 'Verified repository';

  const body = `
    <rect x="28" y="24" width="10" height="10" rx="1" fill="${palette.accent}" class="px-pulse"/>
    <text x="46" y="34" font-family="${SANS}" font-size="18" font-weight="800" fill="${palette.text}">${esc(title)}</text>
    <text x="${w - 28}" y="33" text-anchor="end" font-family="${MONO}" font-size="11" fill="${palette.accent}">${esc(statusLabel)} ↗</text>
    <text x="28" y="56" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${palette.muted}">${esc(subtitle)}</text>
    <line x1="28" y1="68" x2="${w - 28}" y2="68" stroke="${palette.border}" stroke-width="1"/>
    ${descLines
      .map((line, i) => `<text x="28" y="${94 + i * 21}" font-family="${SANS}" font-size="13.5" fill="${palette.text}">${esc(line)}</text>`)
      .join('')}
    ${chips.join('')}
    <text x="28" y="232" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">${esc(metaText)}</text>
  `;

  return svgShell({
    width: w,
    height: h,
    title: `${project.title} — ${project.subtitle}`,
    palette,
    body
  });
}

export function renderLeetCodeCard(data, palette, { isSample = false } = {}) {
  const w = 1280;
  const h = 330;
  const lc = data.leetcode;
  const v = lc?.value || {};
  const isManual = lc?.freshness === 'manual';
  const statusTag = isSample ? 'SAMPLE' : isManual ? `Manually verified (${lc.date})` : `Live · ${lc?.date || 'N/A'}`;

  // Left block: Total Solved + Easy/Med/Hard bars
  const total = v.totalSolved ?? 'N/A';
  const easy = v.easy ?? 'N/A';
  const med = v.medium ?? 'N/A';
  const hard = v.hard ?? 'N/A';

  const diffRows = [
    { label: 'Easy', val: easy, shade: palette.pixels[1] },
    { label: 'Medium', val: med, shade: palette.pixels[2] },
    { label: 'Hard', val: hard, shade: palette.pixels[4] }
  ].map((d, i) => {
    const y = 136 + i * 32;
    const pct = typeof d.val === 'number' && typeof total === 'number' && total > 0 ? Math.max(6, Math.round((d.val / total) * 180)) : 24;
    return `
      <g>
        <text x="48" y="${y + 13}" font-family="${MONO}" font-size="12" font-weight="600" fill="${palette.muted}">${d.label}</text>
        <rect x="114" y="${y + 3}" width="180" height="10" rx="2" fill="${palette.bg}" stroke="${palette.border}" stroke-width="0.8"/>
        <rect x="114" y="${y + 3}" width="${pct}" height="10" rx="2" fill="${d.shade}"/>
        <text x="306" y="${y + 13}" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${palette.text}">${d.val}</text>
      </g>
    `;
  });

  // Middle block: Rank, Contest Rating, Badges, Streak
  const midStats = [
    { k: 'Profile Rank', v: v.ranking != null ? `#${Number(v.ranking).toLocaleString('en-US')}` : 'N/A' },
    { k: 'Contest Rating', v: v.contestRating != null ? `${v.contestRating} (${v.attendedContests ?? 0} contests)` : 'N/A' },
    { k: 'Badges', v: v.badgeCount != null ? `${v.badgeCount} (${truncate(v.mostRecentBadge || '', 20)})` : 'N/A' },
    { k: 'Active Days / Streak', v: v.totalActiveDays != null ? `${v.totalActiveDays} days · ${v.streak ?? 0}d streak` : 'N/A' }
  ];

  // Right block: Top languages (explicitly per-language, never summed)
  const langs = [...(v.solvedByLanguage || [])]
    .sort((a, b) => b.problemsSolved - a.problemsSolved)
    .slice(0, 5);

  const recent = (v.recentSubmissions || []).slice(0, 3);

  const body = `
    ${sectionHeader('08', 'LEETCODE PROGRESS', `${statusTag} · NITHISH__SELVARAJ`, palette, w)}

    <rect x="28" y="72" width="330" height="186" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <text x="48" y="98" font-family="${MONO}" font-size="11.5" font-weight="600" fill="${palette.muted}">TOTAL SOLVED</text>
    <text x="48" y="124" font-family="${MONO}" font-size="28" font-weight="800" fill="${palette.text}">${total}</text>
    ${diffRows.join('')}

    <rect x="374" y="72" width="430" height="186" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <text x="394" y="98" font-family="${MONO}" font-size="11.5" font-weight="600" fill="${palette.muted}">RANKING, CONTEST &amp; BADGES</text>
    ${midStats
      .map(
        (m, i) => `
        <text x="394" y="${128 + i * 32}" font-family="${SANS}" font-size="12.5" fill="${palette.muted}">${esc(m.k)}</text>
        <text x="786" y="${128 + i * 32}" text-anchor="end" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${palette.text}">${esc(m.v)}</text>
      `
      )
      .join('')}

    <rect x="820" y="72" width="432" height="186" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <text x="840" y="98" font-family="${MONO}" font-size="11.5" font-weight="600" fill="${palette.muted}">SOLVED BY LANGUAGE (PER-LANGUAGE)</text>
    ${langs
      .map(
        (l, i) => `
        <rect x="840" y="${116 + i * 26}" width="8" height="8" rx="1" fill="${palette.pixels[(i % 3) + 2]}"/>
        <text x="858" y="${124 + i * 26}" font-family="${MONO}" font-size="12" fill="${palette.text}">${esc(l.languageName)}</text>
        <text x="1232" y="${124 + i * 26}" text-anchor="end" font-family="${MONO}" font-size="12" font-weight="700" fill="${palette.text}">${l.problemsSolved}</text>
      `
      )
      .join('')}

    <rect x="28" y="272" width="1224" height="36" rx="5" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <text x="44" y="294" font-family="${MONO}" font-size="11" font-weight="700" fill="${palette.accent}">RECENT AC:</text>
    <text x="126" y="294" font-family="${MONO}" font-size="11" fill="${palette.text}">${esc(
      recent.length ? recent.map((r) => truncate(r.title, 34)).join('  |  ') : 'No recent submissions fetched'
    )}</text>
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'LeetCode Progress — NITHISH__SELVARAJ',
    palette,
    body
  });
}

export function renderAchievementsCard(config, palette) {
  const w = 1280;
  const h = 368;
  const items = config.achievements;

  const badgeTag = {
    win: { text: 'PRIZE', shade: 4 },
    finalist: { text: 'FINAL', shade: 3 },
    participant: { text: 'PART.', shade: 1 },
    cert: { text: 'CERT', shade: 2 },
    badge: { text: 'BADGE', shade: 3 }
  };

  const rows = items.map((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 28 + col * 620;
    const y = 72 + row * 56;
    const cw = 604;
    const ch = 44;
    const tag = badgeTag[item.type] || badgeTag.participant;

    return `
      <g>
        <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="5" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <rect x="${x + 12}" y="${y + 11}" width="52" height="22" rx="3" fill="${palette.pixels[tag.shade]}"/>
        <text x="${x + 38}" y="${y + 26}" text-anchor="middle" font-family="${MONO}" font-size="10" font-weight="800" fill="#FBF3EC">${tag.text}</text>
        <text x="${x + 76}" y="${y + 26}" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${palette.text}">${esc(truncate(item.label, 66))}</text>
      </g>
    `;
  });

  const body = `
    ${sectionHeader('09', 'ACHIEVEMENTS & CERTIFICATIONS', 'confirmed milestones', palette, w)}
    ${rows.join('')}
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'Achievements and Certifications — Confirmed Hackathons, Courses and Badges',
    palette,
    body
  });
}

export function renderWorkingOnCard(config, palette) {
  const w = 1280;
  const h = 210;
  const items = config.workingOn;

  const rows = items.map((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 28 + col * 620;
    const y = 74 + row * 40;
    const delay = (idx * 1.9).toFixed(1);

    return `
      <g>
        <rect x="${x}" y="${y}" width="604" height="30" rx="4" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <rect x="${x + 12}" y="${y + 9}" width="12" height="12" rx="2" fill="${palette.pixels[(idx % 3) + 2]}" class="px-pulse" style="animation-delay: ${delay}s"/>
        <text x="${x + 34}" y="${y + 19}" font-family="${SANS}" font-size="13" font-weight="500" fill="${palette.text}">${esc(item)}</text>
      </g>
    `;
  });

  const body = `
    ${sectionHeader('10', 'CURRENTLY WORKING ON', 'active focus', palette, w)}
    ${rows.join('')}
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'Currently Working On — Active Focus Areas',
    palette,
    body
  });
}

export function renderPlatformButtonCard(platform, statusRecord, palette) {
  const w = 240;
  const h = 92;

  const icon = renderIconSvg(platform.name, 18, 22, 20, palette.accent);
  const nameX = icon ? 48 : 18;

  let subText = `@${platform.handle || 'profile'}`;
  if (platform.id === 'duolingo' && platform.showStats && statusRecord?.value?.streak != null) {
    subText = `${statusRecord.value.streak}d streak · ${statusRecord.value.totalXp ?? ''} XP`;
  }

  const body = `
    <rect x="0" y="0" width="4" height="${h}" fill="${palette.accent}"/>
    ${icon}
    <text x="${nameX}" y="37" font-family="${SANS}" font-size="15" font-weight="700" fill="${palette.text}">${esc(platform.name)}</text>
    <text x="${w - 16}" y="37" text-anchor="end" font-family="${MONO}" font-size="12" fill="${palette.accent}">↗</text>
    <text x="18" y="66" font-family="${MONO}" font-size="11" fill="${palette.muted}">${esc(truncate(subText, 28))}</text>
  `;

  return svgShell({
    width: w,
    height: h,
    title: `${platform.name} (${platform.handle || platform.url})`,
    palette,
    body
  });
}

export function renderFooterCard(palette) {
  const w = 1280;
  const h = 116;

  const squares = [0, 1, 2, 3, 4, 3, 2, 1].map((lvl, idx) => {
    const x = 960 + idx * 32;
    const delay = (idx * 1.4).toFixed(1);
    return `<rect x="${x}" y="46" width="20" height="20" rx="2" fill="${palette.pixels[lvl]}" class="px-pulse" style="animation-delay: ${delay}s"/>`;
  });

  const body = `
    <text x="36" y="46" font-family="${MONO}" font-size="14" font-weight="600" fill="${palette.muted}">nithish@github:~$ <tspan fill="${palette.text}">echo "Thanks for visiting"</tspan></text>
    <text x="36" y="76" font-family="${MONO}" font-size="16" font-weight="700" fill="${palette.accent}">Thanks for visiting</text>
    <rect x="234" y="61" width="9" height="17" fill="${palette.accent}" class="cursor-blink"/>
    ${squares.join('')}
  `;

  return svgShell({
    width: w,
    height: h,
    title: 'Thanks for visiting — NITHISH',
    palette,
    body
  });
}
