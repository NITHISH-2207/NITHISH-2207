import { makeRecord, todayIso } from './provenance.mjs';

const GITHUB_API = 'https://api.github.com';
const GITHUB_GRAPHQL = 'https://api.github.com/graphql';

function githubHeaders(token) {
  const headers = {
    'User-Agent': 'nithish-2207-profile-generator',
    'Accept': 'application/vnd.github+json'
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function fetchJson(url, headers) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

function computeStreaks(days) {
  if (!Array.isArray(days) || days.length === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDays: 0 };
  }
  let longest = 0;
  let running = 0;
  let activeDays = 0;

  for (const d of days) {
    if (d.count > 0) {
      running += 1;
      activeDays += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  // Current streak: count backwards from the latest day; if today/latest has 0, allow 1-day grace if yesterday had >0
  let current = 0;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) {
    idx -= 1;
  }
  while (idx >= 0 && days[idx].count > 0) {
    current += 1;
    idx -= 1;
  }

  return { currentStreak: current, longestStreak: longest, activeDays };
}

function allocateGrid100(items) {
  const totalBytes = items.reduce((sum, x) => sum + x.bytes, 0);
  if (totalBytes === 0) return [];
  const raw = items.map((x) => {
    const exact = (x.bytes / totalBytes) * 100;
    return {
      name: x.name,
      bytes: x.bytes,
      percent: Number(exact.toFixed(1)),
      squares: Math.floor(exact),
      remainder: exact - Math.floor(exact)
    };
  });
  let used = raw.reduce((s, x) => s + x.squares, 0);
  const byRem = [...raw].sort((a, b) => b.remainder - a.remainder);
  let i = 0;
  while (used < 100 && byRem.length > 0) {
    byRem[i % byRem.length].squares += 1;
    used += 1;
    i += 1;
  }
  return raw.map(({ remainder, ...rest }) => rest);
}

async function fetchContributionsViaGraphQL(username, token) {
  const to = new Date();
  const from = new Date(to);
  from.setFullYear(from.getFullYear() - 1);

  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
          totalPullRequestContributions
          totalIssueContributions
        }
        pullRequests(states: [OPEN, CLOSED, MERGED]) {
          totalCount
        }
        issues(states: [OPEN, CLOSED]) {
          totalCount
        }
      }
    }
  `;

  const res = await fetch(GITHUB_GRAPHQL, {
    method: 'POST',
    headers: {
      ...githubHeaders(token),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      query,
      variables: { login: username, from: from.toISOString(), to: to.toISOString() }
    })
  });
  if (!res.ok) throw new Error(`GraphQL HTTP ${res.status}`);
  const payload = await res.json();
  if (payload.errors) throw new Error(payload.errors[0]?.message || 'GraphQL error');

  const user = payload.data.user;
  const cal = user.contributionsCollection.contributionCalendar;
  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4
  };
  const days = cal.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: levelMap[d.contributionLevel] ?? 0
    }))
  );

  return {
    totalContributions: cal.totalContributions,
    days,
    rangeStart: days[0]?.date || from.toISOString().slice(0, 10),
    rangeEnd: days[days.length - 1]?.date || to.toISOString().slice(0, 10),
    prsLast12Months: user.contributionsCollection.totalPullRequestContributions,
    issuesLast12Months: user.contributionsCollection.totalIssueContributions,
    prsAllTime: user.pullRequests.totalCount,
    issuesAllTime: user.issues.totalCount,
    method: 'GitHub GraphQL API'
  };
}

async function fetchContributionsPublicHtml(username) {
  const res = await fetch(`https://github.com/users/${username}/contributions`, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  if (!res.ok) throw new Error(`Public contributions HTTP ${res.status}`);
  const html = await res.text();
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const totalContributions = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : null;

  // Extract date and level; counts per day are approximated from tooltip text if present
  const dayMatches = [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g)];
  const days = dayMatches
    .map((m) => ({
      date: m[1],
      level: Number(m[2]),
      count: Number(m[2]) > 0 ? Number(m[2]) : 0
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    totalContributions,
    days,
    rangeStart: days[0]?.date || null,
    rangeEnd: days[days.length - 1]?.date || null,
    prsLast12Months: null,
    issuesLast12Months: null,
    prsAllTime: null,
    issuesAllTime: null,
    method: 'GitHub public contributions calendar'
  };
}

export async function fetchGitHubData(config, cached) {
  const username = config.profile.githubUsername;
  const profileUrl = `https://github.com/${username}`;
  const token = process.env.GITHUB_TOKEN || '';
  const headers = githubHeaders(token);

  try {
    const user = await fetchJson(`${GITHUB_API}/users/${username}`, headers);
    const repos = await fetchJson(`${GITHUB_API}/users/${username}/repos?per_page=100&type=owner&sort=updated`, headers);

    const ownRepos = repos.filter((r) => !r.fork);
    const ownNonProfileRepos = ownRepos.filter((r) => r.full_name.toLowerCase() !== config.profile.profileRepo.toLowerCase());
    const starsReceived = ownRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

    // Fetch language bytes for all own non-profile repos
    const langTotals = {};
    await Promise.all(
      ownNonProfileRepos.map(async (repo) => {
        try {
          const langs = await fetchJson(`${GITHUB_API}/repos/${repo.full_name}/languages`, headers);
          for (const [lang, bytes] of Object.entries(langs)) {
            langTotals[lang] = (langTotals[lang] || 0) + bytes;
          }
        } catch {
          // Skip individual repo language failure without breaking others
        }
      })
    );

    const sortedLangs = Object.entries(langTotals)
      .map(([name, bytes]) => ({ name, bytes }))
      .sort((a, b) => b.bytes - a.bytes);

    const topLangs = sortedLangs.slice(0, 6);
    const otherBytes = sortedLangs.slice(6).reduce((s, x) => s + x.bytes, 0);
    if (otherBytes > 0) {
      topLangs.push({ name: 'Other', bytes: otherBytes });
    }
    const languageGrid = allocateGrid100(topLangs);

    // Contributions + PRs + Issues
    let contrib;
    if (token) {
      contrib = await fetchContributionsViaGraphQL(username, token);
    } else {
      contrib = await fetchContributionsPublicHtml(username);
      // Try GitHub Search API for PRs and issues (all time & 12 months)
      try {
        const since = new Date();
        since.setFullYear(since.getFullYear() - 1);
        const sinceStr = since.toISOString().slice(0, 10);
        const [prAll, issueAll, pr12m, issue12m] = await Promise.all([
          fetchJson(`${GITHUB_API}/search/issues?q=author:${username}+type:pr&per_page=1`, headers),
          fetchJson(`${GITHUB_API}/search/issues?q=author:${username}+type:issue&per_page=1`, headers),
          fetchJson(`${GITHUB_API}/search/issues?q=author:${username}+type:pr+created:>=${sinceStr}&per_page=1`, headers),
          fetchJson(`${GITHUB_API}/search/issues?q=author:${username}+type:issue+created:>=${sinceStr}&per_page=1`, headers)
        ]);
        contrib.prsAllTime = prAll.total_count;
        contrib.issuesAllTime = issueAll.total_count;
        contrib.prsLast12Months = pr12m.total_count;
        contrib.issuesLast12Months = issue12m.total_count;
      } catch {
        // Leave null if rate-limited
      }
    }

    const streaks = computeStreaks(contrib.days);

    // Map repo metadata for featured projects
    const repoMap = Object.fromEntries(repos.map((r) => [r.name.toLowerCase(), r]));
    const projectMeta = {};
    for (const p of config.projects) {
      const match = repoMap[p.repo.toLowerCase()];
      if (match) {
        projectMeta[p.id] = {
          stars: match.stargazers_count,
          pushedAt: match.pushed_at?.slice(0, 10) || null,
          primaryLanguage: match.language
        };
      }
    }

    return makeRecord({
      platform: 'GitHub',
      profileUrl,
      method: token ? 'GitHub REST + GraphQL API' : 'GitHub REST API + public contributions',
      date: todayIso(),
      status: 'Verified',
      freshness: 'live',
      value: {
        publicRepos: user.public_repos,
        ownReposCount: ownRepos.length,
        ownNonProfileReposCount: ownNonProfileRepos.length,
        starsReceived,
        totalContributions: contrib.totalContributions,
        rangeStart: contrib.rangeStart,
        rangeEnd: contrib.rangeEnd,
        prsLast12Months: contrib.prsLast12Months,
        issuesLast12Months: contrib.issuesLast12Months,
        prsAllTime: contrib.prsAllTime,
        issuesAllTime: contrib.issuesAllTime,
        currentStreak: streaks.currentStreak,
        longestStreak: streaks.longestStreak,
        activeDays: streaks.activeDays,
        days: contrib.days,
        languages: languageGrid,
        totalLanguageBytes: sortedLangs.reduce((s, x) => s + x.bytes, 0),
        projectMeta
      }
    });
  } catch (err) {
    if (cached?.value) {
      return { ...cached, freshness: 'cached', error: err.message };
    }
    return makeRecord({
      platform: 'GitHub',
      profileUrl,
      method: 'GitHub API',
      status: 'Unavailable',
      freshness: 'unavailable',
      error: err.message
    });
  }
}
