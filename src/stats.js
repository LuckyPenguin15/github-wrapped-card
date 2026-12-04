// Turns raw GitHub GraphQL data into "Wrapped" stats. Pure functions, easy to test.

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function computeStats(raw, year) {
  const cc = raw.contributionsCollection;
  const days = cc.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .filter((d) => d.date.startsWith(String(year)));

  // Streaks
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.contributionCount > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }

  // Busiest single day
  const busiest = days.reduce(
    (best, d) => (d.contributionCount > best.contributionCount ? d : best),
    { date: null, contributionCount: 0 }
  );

  // Favorite weekday
  const byWeekday = new Array(7).fill(0);
  for (const d of days) byWeekday[d.weekday] += d.contributionCount;
  const favWeekday = byWeekday.indexOf(Math.max(...byWeekday));
  const weekendShare =
    (byWeekday[0] + byWeekday[6]) / Math.max(1, byWeekday.reduce((a, b) => a + b, 0));

  // Busiest month
  const byMonth = new Array(12).fill(0);
  for (const d of days) byMonth[Number(d.date.slice(5, 7)) - 1] += d.contributionCount;

  // Top languages, weighted by commits per repo
  const langs = new Map();
  for (const r of cc.commitContributionsByRepository) {
    const lang = r.repository.primaryLanguage;
    if (!lang) continue;
    const prev = langs.get(lang.name) || { name: lang.name, color: lang.color || "#888", count: 0 };
    prev.count += r.contributions.totalCount;
    langs.set(lang.name, prev);
  }
  const topLanguages = [...langs.values()].sort((a, b) => b.count - a.count).slice(0, 3);

  const topRepo = [...cc.commitContributionsByRepository].sort(
    (a, b) => b.contributions.totalCount - a.contributions.totalCount
  )[0];

  // Calendar grid for the heatmap: one column per week, rows are weekdays
  const grid = cc.contributionCalendar.weeks.map((w) =>
    w.contributionDays
      .filter((d) => d.date.startsWith(String(year)))
      .map((d) => ({ weekday: d.weekday, count: d.contributionCount }))
  ).filter((w) => w.length);

  const activeDays = days.filter((d) => d.contributionCount > 0).length;

  const stats = {
    year,
    total: days.reduce((a, d) => a + d.contributionCount, 0),
    commits: cc.totalCommitContributions,
    pullRequests: cc.totalPullRequestContributions,
    issues: cc.totalIssueContributions,
    activeDays,
    longestStreak: longest,
    busiestDay: busiest,
    favoriteWeekday: DAY_NAMES[favWeekday],
    weekendShare,
    byMonth,
    topLanguages,
    grid,
    topRepo: topRepo ? topRepo.repository.name : null,
  };
  stats.personality = personality(stats);
  return stats;
}

function personality(s) {
  if (s.total === 0) return { title: "The Lurker", emoji: "👀", line: "Quiet year. Saving it up for next year?" };
  if (s.longestStreak >= 30)
    return { title: "The Machine", emoji: "🤖", line: `${s.longestStreak} days in a row. Do you sleep?` };
  if (s.weekendShare >= 0.4)
    return { title: "Weekend Warrior", emoji: "⚔️", line: "Your best code happens on Saturdays." };
  if (s.busiestDay.contributionCount >= 25)
    return { title: "The Sprinter", emoji: "⚡", line: "Quiet for weeks, then everything at once." };
  if (s.activeDays >= 150)
    return { title: "The Steady Builder", emoji: "🧱", line: "Show up, ship, repeat." };
  return { title: "The Explorer", emoji: "🧭", line: "Trying a little of everything." };
}

module.exports = { computeStats, personality };
