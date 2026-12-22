import { makeRecord, todayIso } from './provenance.mjs';

export async function fetchDuolingoData(config, cached) {
  const duo = config.platforms.daily.find((p) => p.id === 'duolingo');
  if (!duo || !duo.url) return null;

  try {
    const res = await fetch(`https://www.duolingo.com/2017-06-30/users?username=${encodeURIComponent(duo.handle)}`, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const user = data?.users?.[0];
    if (!user) throw new Error('Duolingo user not found');

    const activeCourse = (user.courses || []).find((c) => c.id === user.currentCourseId) || user.courses?.[0];
    return makeRecord({
      platform: 'Duolingo',
      profileUrl: duo.url,
      method: 'Duolingo public user endpoint (unofficial)',
      date: todayIso(),
      status: 'Verified',
      freshness: 'live',
      value: {
        streak: user.streak ?? null,
        totalXp: user.totalXp ?? null,
        learningLanguage: activeCourse?.title || null
      }
    });
  } catch (err) {
    if (cached?.value) {
      return { ...cached, freshness: 'cached', error: err.message };
    }
    return makeRecord({
      platform: 'Duolingo',
      profileUrl: duo.url,
      method: 'Duolingo public user endpoint',
      status: 'Unavailable',
      freshness: 'unavailable',
      error: err.message
    });
  }
}

export async function fetchLinkOnlyPlatformStatus(platform) {
  if (!platform.url || !platform.name) return null;
  try {
    const res = await fetch(platform.url, {
      method: 'GET',
      headers: { 'User-Agent': 'Mozilla/5.0' },
      redirect: 'follow'
    });
    return makeRecord({
      platform: platform.name,
      profileUrl: platform.url,
      method: 'Public profile HTTP check (link only)',
      date: todayIso(),
      status: res.ok ? 'Verified' : 'Unavailable',
      freshness: 'live',
      value: { reachable: res.ok, httpStatus: res.status }
    });
  } catch (err) {
    return makeRecord({
      platform: platform.name,
      profileUrl: platform.url,
      method: 'Public profile HTTP check (link only)',
      date: todayIso(),
      status: 'Unavailable',
      freshness: 'unavailable',
      error: err.message
    });
  }
}
