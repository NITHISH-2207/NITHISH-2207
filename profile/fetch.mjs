import path from 'node:path';
import { fetchGitHubData } from './data/github.mjs';
import { fetchLeetCodeData } from './data/leetcode.mjs';
import { fetchDuolingoData, fetchLinkOnlyPlatformStatus } from './data/platforms.mjs';
import { readLeetCodeComment } from './data/leetcode-comment.mjs';
import {
  CACHE_PATH,
  LATEST_PATH,
  readJsonSafe,
  writeJson
} from './data/provenance.mjs';

const CONFIG_PATH = path.resolve('profile/config.json');

async function main() {
  const config = await readJsonSafe(CONFIG_PATH);
  const cache = await readJsonSafe(CACHE_PATH, {});
  const commentRes = await readLeetCodeComment();
  const forceFailLeetCode = process.argv.includes('--simulate-lc-fail');

  const [ghRes, lcRes, duoRes, gfgRes, codolioRes, rngdleRes] = await Promise.allSettled([
    fetchGitHubData(config, cache.github),
    fetchLeetCodeData(config, cache.leetcode, commentRes, { forceFail: forceFailLeetCode }),
    fetchDuolingoData(config, cache.duolingo),
    fetchLinkOnlyPlatformStatus(config.platforms.coding.find((p) => p.id === 'geeksforgeeks')),
    fetchLinkOnlyPlatformStatus(config.platforms.coding.find((p) => p.id === 'codolio')),
    fetchLinkOnlyPlatformStatus(config.platforms.daily.find((p) => p.id === 'rngdle'))
  ]);

  const unwrap = (r, name) =>
    r.status === 'fulfilled'
      ? r.value
      : { platform: name, status: 'Unavailable', freshness: 'unavailable', error: r.reason?.message };

  const latest = {
    generatedAt: new Date().toISOString(),
    github: unwrap(ghRes, 'GitHub'),
    leetcode: unwrap(lcRes, 'LeetCode'),
    platforms: {
      duolingo: unwrap(duoRes, 'Duolingo'),
      geeksforgeeks: unwrap(gfgRes, 'GeeksforGeeks'),
      codolio: unwrap(codolioRes, 'Codolio'),
      rngdle: unwrap(rngdleRes, 'RNGdle')
    }
  };

  // Update cache only for live verified entries
  const nextCache = { ...cache };
  if (latest.github?.freshness === 'live') nextCache.github = latest.github;
  if (latest.leetcode?.freshness === 'live') nextCache.leetcode = latest.leetcode;
  if (latest.platforms.duolingo?.freshness === 'live') nextCache.duolingo = latest.platforms.duolingo;

  await writeJson(CACHE_PATH, nextCache);
  await writeJson(LATEST_PATH, latest);

  console.log('Fetch summary:');
  console.log(`- GitHub: ${latest.github.status} (${latest.github.freshness})`);
  console.log(`- LeetCode: ${latest.leetcode.status} (${latest.leetcode.freshness})`);
  console.log(`- Duolingo: ${latest.platforms.duolingo?.status} (${latest.platforms.duolingo?.freshness})`);
  console.log(`- GeeksforGeeks: ${latest.platforms.geeksforgeeks?.status}`);
  console.log(`- Codolio: ${latest.platforms.codolio?.status}`);
  console.log(`- RNGdle: ${latest.platforms.rngdle?.status}`);
}

main().catch((err) => {
  console.error('Fatal fetch error:', err);
  process.exit(1);
});
