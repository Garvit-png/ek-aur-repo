/* ===== API Utilities for LeetCode & Codeforces ===== */

/**
 * Get the Monday 00:00 and Sunday 23:59:59 of the current week (local time).
 */
export function getCurrentWeekRange() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 1=Mon, ...
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMon);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { monday, sunday };
}

/**
 * Format a date range for display.
 */
export function formatWeekLabel(monday, sunday) {
  const opts = { month: 'short', day: 'numeric' };
  return `${monday.toLocaleDateString('en-US', opts)} — ${sunday.toLocaleDateString('en-US', opts)}, ${sunday.getFullYear()}`;
}

/**
 * Get daily labels Mon-Sun with actual dates for the current week.
 */
export function getDailyLabels() {
  const { monday } = getCurrentWeekRange();
  const labels = [];
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    // e.g. "Mon, Jun 22"
    labels.push(`${dayNames[i]}, ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
  }
  return labels;
}

/**
 * Get today's index (0=Mon, …, 6=Sun), or -1 if not in current week.
 */
export function getTodayIndex() {
  const d = new Date().getDay();
  return d === 0 ? 6 : d - 1;
}

// ────────────────────────────────────────────────
//  LeetCode API (via alfa-leetcode-api)
// ────────────────────────────────────────────────

/**
 * Fetch LeetCode user profile + submission calendar.
 */
export async function fetchLeetCodeProfile(username) {
  if (!username) return null;
  
  try {
    const statsRes = await fetch(`https://alfa-leetcode-api.onrender.com/${username}`);
    const statsData = await statsRes.json();
    
    if (statsData.errors) return null;

    const solvedRes = await fetch(`https://alfa-leetcode-api.onrender.com/${username}/solved`);
    const solvedData = await solvedRes.json();

    const calRes = await fetch(`https://alfa-leetcode-api.onrender.com/${username}/calendar`);
    const calData = await calRes.json();
    const calendar = JSON.parse(calData.submissionCalendar || '{}');

    return {
      username: username,
      avatar: statsData.avatar || '',
      ranking: statsData.ranking || 0,
      totalSolved: solvedData.solvedProblem || 0,
      easySolved: solvedData.easySolved || 0,
      mediumSolved: solvedData.mediumSolved || 0,
      hardSolved: solvedData.hardSolved || 0,
      calendar,
    };
  } catch (e) {
    console.error('LeetCode fetch error:', e);
    return null;
  }
}

/**
 * Count LeetCode submissions in the current week from the calendar.
 * The calendar keys are UNIX timestamps (seconds) for the start of each day.
 * Returns { weekTotal, daily: [monCount, tueCount, ..., sunCount] }
 */
export function countLCWeekly(calendar) {
  if (!calendar) return { weekTotal: 0, daily: [0, 0, 0, 0, 0, 0, 0] };
  const { monday, sunday } = getCurrentWeekRange();
  const monTs = Math.floor(monday.getTime() / 1000) - 86400; // expanded window for timezone variations
  const sunTs = Math.floor(sunday.getTime() / 1000) + 86400;
  const daily = [0, 0, 0, 0, 0, 0, 0];
  let weekTotal = 0;

  for (const [tsStr, count] of Object.entries(calendar)) {
    const ts = parseInt(tsStr, 10);
    if (ts >= monTs && ts <= sunTs) {
      const d = new Date(ts * 1000);
      const dow = d.getDay();
      const idx = dow === 0 ? 6 : dow - 1;
      daily[idx] += count;
      weekTotal += count;
    }
  }

  return { weekTotal, daily };
}

// ────────────────────────────────────────────────
//  Codeforces API
// ────────────────────────────────────────────────

const CF_API = 'https://codeforces.com/api';

/**
 * Fetch Codeforces user info.
 */
export async function fetchCFProfile(handle) {
  if (!handle) return null;
  try {
    const res = await fetch(`${CF_API}/user.info?handles=${handle}`);
    const data = await res.json();
    if (data.status !== 'OK') return null;
    const u = data.result[0];
    return {
      handle: u.handle,
      avatar: u.titlePhoto || u.avatar || '',
      rating: u.rating || 0,
      maxRating: u.maxRating || 0,
      rank: u.rank || 'unrated',
    };
  } catch (e) {
    console.error('CF profile fetch error:', e);
    return null;
  }
}

/**
 * Try to get the exact solved count from the local Puppeteer scraper proxy.
 * Returns null if the proxy is not running or fails.
 */
async function fetchFromScraper(handle) {
  try {
    const res = await fetch(`http://localhost:3001/api/cf/${handle}`, {
      signal: AbortSignal.timeout(35000), // 35s timeout (scraping can be slow)
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.solved === 'number' ? data.solved : null;
  } catch {
    // Proxy not running or network error — that's fine, we'll fall back
    return null;
  }
}

/**
 * Fetch Codeforces user submissions and count accepted verdicts this week.
 * Returns { weekTotal, daily: [monCount, ..., sunCount], allTimeSolved }
 *
 * For allTimeSolved: tries local Puppeteer proxy first (exact profile count),
 * falls back to the official CF API (which misses gym/group problems).
 */
export async function fetchCFSubmissions(handle) {
  if (!handle) return { weekTotal: 0, daily: [0, 0, 0, 0, 0, 0, 0], allTimeSolved: 0 };

  // Start both requests in parallel — proxy for total, API for weekly stats
  const scraperPromise = fetchFromScraper(handle);

  try {
    const res = await fetch(`${CF_API}/user.status?handle=${handle}&from=1&count=10000`);
    const data = await res.json();
    if (data.status !== 'OK') return { weekTotal: 0, daily: [0, 0, 0, 0, 0, 0, 0], allTimeSolved: 0 };

    const { monday, sunday } = getCurrentWeekRange();
    const monTs = Math.floor(monday.getTime() / 1000) - 86400;
    const sunTs = Math.floor(sunday.getTime() / 1000) + 86400;
    const daily = [0, 0, 0, 0, 0, 0, 0];
    let weekTotal = 0;
    const weekProblems = new Set();
    const allProblems = new Set();

    for (const sub of data.result) {
      if (sub.verdict === 'OK') {
        const key = `${sub.problem.contestId}-${sub.problem.index}`;
        allProblems.add(key);
        if (sub.creationTimeSeconds >= monTs && sub.creationTimeSeconds <= sunTs) {
          if (!weekProblems.has(key)) {
            weekProblems.add(key);
            const d = new Date(sub.creationTimeSeconds * 1000);
            const dow = d.getDay();
            const idx = dow === 0 ? 6 : dow - 1;
            daily[idx]++;
            weekTotal++;
          }
        }
      }
    }

    // Try to use the scraped count (exact). Fall back to API count.
    const scrapedTotal = await scraperPromise;
    const allTimeSolved = scrapedTotal !== null ? scrapedTotal : allProblems.size;

    if (scrapedTotal !== null) {
      console.log(`[CF] Using scraped total for ${handle}: ${scrapedTotal}`);
    } else {
      console.log(`[CF] Scraper unavailable for ${handle}, using API count: ${allProblems.size}`);
    }

    return { weekTotal, daily, allTimeSolved };
  } catch (e) {
    console.error('CF submissions fetch error:', e);
    return { weekTotal: 0, daily: [0, 0, 0, 0, 0, 0, 0], allTimeSolved: 0 };
  }
}
