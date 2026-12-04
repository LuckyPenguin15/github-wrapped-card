// Generates demo cards from fake data (no token needed): node examples/demo.js
const fs = require("fs");
const path = require("path");
const { computeStats } = require("../src/stats");
const { render, THEMES } = require("../src/render");

function fakeData(year) {
  const weeks = [];
  let week = [];
  const start = new Date(Date.UTC(year, 0, 1));
  let seed = 7;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let d = new Date(start); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
    const month = d.getUTCMonth();
    const busy = month >= 8 ? 1.8 : 1; // busier in the fall semester
    const count = rand() < 0.35 ? 0 : Math.floor(rand() * 8 * busy);
    week.push({ date: d.toISOString().slice(0, 10), contributionCount: count, weekday: d.getUTCDay() });
    if (d.getUTCDay() === 6) { weeks.push({ contributionDays: week }); week = []; }
  }
  if (week.length) weeks.push({ contributionDays: week });
  return {
    contributionsCollection: {
      totalCommitContributions: 612,
      totalPullRequestContributions: 18,
      totalIssueContributions: 9,
      contributionCalendar: { weeks },
      commitContributionsByRepository: [
        { repository: { name: "github-wrapped-card", primaryLanguage: { name: "JavaScript", color: "#f1e05a" } }, contributions: { totalCount: 240 } },
        { repository: { name: "data-structures", primaryLanguage: { name: "Java", color: "#b07219" } }, contributions: { totalCount: 210 } },
        { repository: { name: "sensor-project", primaryLanguage: { name: "C++", color: "#f34b7d" } }, contributions: { totalCount: 120 } },
      ],
    },
  };
}

const stats = computeStats(fakeData(2026), 2026);
for (const theme of Object.keys(THEMES)) {
  const out = path.join(__dirname, `demo-${theme}.svg`);
  fs.writeFileSync(out, render(stats, "LuckyPenguin15", theme));
  console.log("wrote", out);
}
