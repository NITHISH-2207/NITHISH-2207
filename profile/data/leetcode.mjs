import { makeRecord, todayIso } from './provenance.mjs';

export async function fetchLeetCodeData(config, cached, manualSnapshot) {
  const lcPlatform = config.platforms.coding.find((p) => p.id === 'leetcode');
  const username = lcPlatform?.handle || 'NITHISH__SELVARAJ';
  const profileUrl = lcPlatform?.url || `https://leetcode.com/u/${username}/`;

  const query = `
    query getUserProfile($username: String!) {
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
      recentAcSubmissionList(username: $username, limit: 5) {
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
    const json = await res.json();
    const user = json?.data?.matchedUser;
    if (!user) throw new Error('User not found in LeetCode GraphQL response');

    const ac = Object.fromEntries(
      (user.submitStatsGlobal?.acSubmissionNum || []).map((x) => [x.difficulty, x.count])
    );

    const contest = json?.data?.userContestRanking || null;
    const badges = (user.badges || []).map((b) => ({
      name: b.displayName,
      date: b.creationDate
    }));

    return makeRecord({
      platform: 'LeetCode',
      profileUrl,
      method: 'LeetCode GraphQL API (unofficial)',
      date: todayIso(),
      status: 'Verified',
      freshness: 'live',
      value: {
        totalSolved: ac.All ?? null,
        easy: ac.Easy ?? null,
        medium: ac.Medium ?? null,
        hard: ac.Hard ?? null,
        ranking: user.profile?.ranking ?? null,
        contestRating: contest?.rating ? Math.round(contest.rating) : null,
        contestGlobalRanking: contest?.globalRanking ?? null,
        attendedContests: contest?.attendedContestsCount ?? null,
        badgeCount: badges.length,
        badges,
        mostRecentBadge: badges[0]?.name || null,
        streak: user.userCalendar?.streak ?? null,
        totalActiveDays: user.userCalendar?.totalActiveDays ?? null,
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
