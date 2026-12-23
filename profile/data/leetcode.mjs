import { makeRecord, todayIso } from './provenance.mjs';

function parseSubmissionCalendar(rawCal) {
  if (!rawCal) return { calendarDays: null, submissions: null, rangeStart: null, rangeEnd: null };
  let obj = {};
  try {
    obj = typeof rawCal === 'string' ? JSON.parse(rawCal) : rawCal;
  } catch {
    return { calendarDays: null, submissions: null, rangeStart: null, rangeEnd: null };
  }

  const entries = Object.entries(obj)
    .map(([ts, count]) => ({
      date: new Date(Number(ts) * 1000).toISOString().slice(0, 10),
      count: Number(count) || 0
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (entries.length === 0) {
    return { calendarDays: null, submissions: 0, rangeStart: null, rangeEnd: null };
  }

  const byDate = new Map(entries.map((e) => [e.date, e.count]));
  const end = new Date(todayIso() + 'T00:00:00Z');
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 364);

  const calendarDays = [];
  let submissions = 0;
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    const count = byDate.get(iso) || 0;
    submissions += count;
    const level = count === 0 ? 0 : count >= 8 ? 4 : count >= 4 ? 3 : count >= 2 ? 2 : 1;
    calendarDays.push({ date: iso, count, level });
  }

  return {
    calendarDays,
    submissions,
    rangeStart: start.toISOString().slice(0, 10),
    rangeEnd: end.toISOString().slice(0, 10)
  };
}

export async function fetchLeetCodeData(config, cached, manualSnapshot) {
  const lcPlatform = config.platforms.coding.find((p) => p.id === 'leetcode');
  const username = lcPlatform?.handle || 'NITHISH__SELVARAJ';
  const profileUrl = lcPlatform?.url || `https://leetcode.com/u/${username}/`;

  const query = `
    query getUserProfile($username: String!) {
      allQuestionsCount {
        difficulty
        count
      }
      matchedUser(username: $username) {
        username
        profile {
          ranking
        }
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
        languageProblemCount {
          languageName
          problemsSolved
        }
        badges {
          displayName
          creationDate
        }
        userCalendar {
          streak
          totalActiveDays
          submissionCalendar
        }
      }
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        globalRanking
        topPercentage
      }
      recentAcSubmissionList(username: $username, limit: 4) {
        title
        titleSlug
        timestamp
      }
    }
  `;

  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Referer': 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0'
      },
      body: JSON.stringify({ query, variables: { username } })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (!text.trim().startsWith('{')) {
      throw new Error('Non-JSON response from LeetCode GraphQL');
    }
    const json = JSON.parse(text);
    const user = json?.data?.matchedUser;
    if (!user) throw new Error('User not found in LeetCode GraphQL response');

    const ac = Object.fromEntries(
      (user.submitStatsGlobal?.acSubmissionNum || []).map((x) => [x.difficulty, x.count])
    );
    const allQ = Object.fromEntries(
      (json?.data?.allQuestionsCount || []).map((x) => [x.difficulty, x.count])
    );

    const contest = json?.data?.userContestRanking || null;
    const badges = (user.badges || []).map((b) => ({
      name: b.displayName,
      date: b.creationDate
    }));

    const cal = parseSubmissionCalendar(user.userCalendar?.submissionCalendar);
    const periodLabel = cal.rangeStart && cal.rangeEnd ? `${cal.rangeStart} to ${cal.rangeEnd}` : 'Past 12 months';

    return makeRecord({
      platform: 'LeetCode',
      profileUrl,
      method: 'LeetCode GraphQL API (unofficial)',
      date: todayIso(),
      status: 'Verified',
      freshness: 'live',
      value: {
        totalSolved: ac.All ?? null,
        totalQuestions: allQ.All ?? null,
        easy: ac.Easy ?? null,
        easyTotal: allQ.Easy ?? null,
        medium: ac.Medium ?? null,
        mediumTotal: allQ.Medium ?? null,
        hard: ac.Hard ?? null,
        hardTotal: allQ.Hard ?? null,
        submissions: cal.submissions,
        submissionsPeriod: periodLabel,
        ranking: user.profile?.ranking ?? null,
        contestRating: contest?.rating ? Math.round(contest.rating) : null,
        contestGlobalRanking: contest?.globalRanking ?? null,
        attendedContests: contest?.attendedContestsCount ?? null,
        badgeCount: badges.length,
        badges,
        mostRecentBadge: badges[0]?.name || null,
        streak: user.userCalendar?.streak ?? null,
        streakPeriod: periodLabel,
        totalActiveDays: user.userCalendar?.totalActiveDays ?? null,
        activeDaysPeriod: periodLabel,
        calendarDays: cal.calendarDays,
        solvedByLanguage: user.languageProblemCount || [],
        recentSubmissions: (json?.data?.recentAcSubmissionList || []).slice(0, 4)
      }
    });
  } catch (err) {
    if (cached?.value) {
      return { ...cached, freshness: 'cached', error: err.message };
    }
    if (manualSnapshot?.value) {
      return { ...manualSnapshot, error: err.message };
    }
    return makeRecord({
      platform: 'LeetCode',
      profileUrl,
      method: 'LeetCode GraphQL API',
      status: 'Unavailable',
      freshness: 'unavailable',
      error: err.message
    });
  }
}
