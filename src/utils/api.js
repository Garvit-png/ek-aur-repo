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
//  LeetCode API  (uses public GraphQL endpoint proxied through CORS proxies)
// ────────────────────────────────────────────────

const LC_GRAPHQL = 'https://leetcode.com/graphql';
// We'll use the leetcode public API with a CORS proxy for the browser
const CORS_PROXY = 'https://corsproxy.io/?url=';

/**
 * Fetch LeetCode user profile + submission calendar.
 * Returns { totalSolved, easySolved, mediumSolved, hardSolved, calendar }
 * calendar = { "timestamp": count, ... }
 */
export async function fetchLeetCodeProfile(username) {
  if (!username) return null;
  const query = `
    query userProfile($username: String!) {
      matchedUser(username: $username) {
        username
        profile {
          realName
          ranking
          userAvatar
        }
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
        submissionCalendar
      }
    }
  `;

  try {
    const res = await fetch(CORS_PROXY + encodeURIComponent(LC_GRAPHQL), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { username } }),
    });
    const data = await res.json();
    const user = data?.data?.matchedUser;
    if (!user) return null;

    const stats = user.submitStatsGlobal.acSubmissionNum;
    const calendar = JSON.parse(user.submissionCalendar || '{}');

    return {
      username: user.username,
      avatar: user.profile?.userAvatar || '',
      ranking: user.profile?.ranking || 0,
      totalSolved: stats.find(s => s.difficulty === 'All')?.count || 0,
      easySolved: stats.find(s => s.difficulty === 'Easy')?.count || 0,
      mediumSolved: stats.find(s => s.difficulty === 'Medium')?.count || 0,
      hardSolved: stats.find(s => s.difficulty === 'Hard')?.count || 0,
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
  const monTs = Math.floor(monday.getTime() / 1000);
  const sunTs = Math.floor(sunday.getTime() / 1000);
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
 * Fetch Codeforces user submissions and count accepted verdicts this week.
 * Returns { weekTotal, daily: [monCount, ..., sunCount], allTimeSolved }
 */
export async function fetchCFSubmissions(handle) {
  if (!handle) return { weekTotal: 0, daily: [0, 0, 0, 0, 0, 0, 0], allTimeSolved: 0 };
  try {
    const res = await fetch(`${CF_API}/user.status?handle=${handle}&from=1&count=10000`);
    const data = await res.json();
    if (data.status !== 'OK') return { weekTotal: 0, daily: [0, 0, 0, 0, 0, 0, 0], allTimeSolved: 0 };

    const { monday, sunday } = getCurrentWeekRange();
    const monTs = Math.floor(monday.getTime() / 1000);
    const sunTs = Math.floor(sunday.getTime() / 1000);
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

    return { weekTotal, daily, allTimeSolved: allProblems.size };
  } catch (e) {
    console.error('CF submissions fetch error:', e);
    return { weekTotal: 0, daily: [0, 0, 0, 0, 0, 0, 0], allTimeSolved: 0 };
  }
}
