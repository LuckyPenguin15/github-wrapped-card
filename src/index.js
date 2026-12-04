// Entry point for the GitHub Action (and for running locally).
// No dependencies: uses Node's built-in fetch.

const fs = require("fs");
const path = require("path");
const { computeStats } = require("./stats");
const { render } = require("./render");

function input(name, fallback = "") {
  // GitHub Actions passes inputs as INPUT_<NAME> env vars
  const v = process.env[`INPUT_${name.toUpperCase()}`];
  return v && v.trim() !== "" ? v.trim() : fallback;
}

const QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        weeks { contributionDays { date contributionCount weekday } }
      }
      commitContributionsByRepository(maxRepositories: 50) {
        repository { name primaryLanguage { name color } }
        contributions { totalCount }
      }
    }
  }
}`;

async function fetchData(username, token, year) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      query: QUERY,
      variables: { login: username, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
    }),
  });
  if (!res.ok) throw new Error(`GitHub API returned ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  if (!json.data.user) throw new Error(`User "${username}" not found`);
  return json.data.user;
}

async function main() {
  const username = input("username", process.env.GH_USERNAME);
  const token = input("token", process.env.GITHUB_TOKEN);
  const year = Number(input("year", String(new Date().getUTCFullYear())));
  const theme = input("theme", "dark");
  const output = input("output", "wrapped.svg");

  if (!username || !token) throw new Error("username and token are required");

  const raw = await fetchData(username, token, year);
  const stats = computeStats(raw, year);
  const svg = render(stats, username, theme);

  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  fs.writeFileSync(output, svg);
  console.log(`✅ Wrote ${output}: ${stats.total} contributions, personality "${stats.personality.title}"`);
}

main().catch((err) => {
  console.error(`::error::${err.message}`);
  process.exit(1);
});
