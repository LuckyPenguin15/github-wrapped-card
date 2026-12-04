// Renders stats into an animated SVG card that works inside a GitHub README.

const THEMES = {
  dark: { bg1: "#1a1033", bg2: "#0d1117", text: "#ffffff", muted: "#a5a3c2", accent: "#c084fc", bar: "#7c3aed" },
  light: { bg1: "#fdf4ff", bg2: "#ffffff", text: "#1f1235", muted: "#6b6880", accent: "#9333ea", bar: "#c084fc" },
  penguin: { bg1: "#0b2545", bg2: "#13315c", text: "#ffffff", muted: "#a9c5e8", accent: "#ffb703", bar: "#8ecae6" },
};

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00Z");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

function render(stats, username, themeName = "dark") {
  const t = THEMES[themeName] || THEMES.dark;
  const W = 600;
  const H = 340;

  // Month bars
  const maxMonth = Math.max(1, ...stats.byMonth);
  const bars = stats.byMonth
    .map((v, i) => {
      const h = Math.round((v / maxMonth) * 60);
      const x = 340 + i * 20;
      return `<rect class="bar" style="animation-delay:${0.6 + i * 0.05}s" x="${x}" y="${250 - h}" width="14" height="${Math.max(h, 2)}" rx="3" fill="${t.bar}"/>
      <text x="${x + 7}" y="266" font-size="10" text-anchor="middle" fill="${t.muted}">${MONTHS[i]}</text>`;
    })
    .join("");

  // Languages
  const langs = stats.topLanguages.length
    ? stats.topLanguages
        .map(
          (l, i) => `<g class="fade" style="animation-delay:${0.4 + i * 0.15}s">
      <circle cx="${40}" cy="${206 + i * 24}" r="6" fill="${esc(l.color)}"/>
      <text x="54" y="${211 + i * 24}" font-size="14" fill="${t.text}">${i + 1}. ${esc(l.name)}</text></g>`
        )
        .join("")
    : `<text x="34" y="211" font-size="14" fill="${t.muted}">No languages yet</text>`;

  const tiles = [
    [stats.total.toLocaleString("en-US"), "contributions"],
    [`${stats.longestStreak}d`, "longest streak"],
    [stats.activeDays, "active days"],
    [fmtDate(stats.busiestDay.date), `busiest day (${stats.busiestDay.contributionCount})`],
  ]
    .map(
      ([v, label], i) => `<g class="fade" style="animation-delay:${0.15 + i * 0.1}s">
      <text x="${34 + i * 140}" y="128" font-size="26" font-weight="700" fill="${t.text}">${esc(v)}</text>
      <text x="${34 + i * 140}" y="148" font-size="12" fill="${t.muted}">${esc(label)}</text></g>`
    )
    .join("");

  const p = stats.personality;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(username)}'s GitHub Wrapped ${stats.year}">
  <style>
    text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
    .fade { animation: fade 0.6s ease both; }
    .bar { transform-box: fill-box; transform-origin: bottom; animation: grow 0.6s ease both; }
    @keyframes fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @keyframes grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
  </style>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" rx="16" fill="url(#bg)"/>
  <text x="34" y="44" font-size="13" letter-spacing="2" fill="${t.accent}">GITHUB WRAPPED ${stats.year}</text>
  <text x="34" y="78" font-size="24" font-weight="800" fill="${t.text}">${esc(p.emoji)} ${esc(username)} is ${esc(p.title)}</text>
  <text x="34" y="98" font-size="13" fill="${t.muted}">${esc(p.line)}</text>
  ${tiles}
  <text x="34" y="186" font-size="12" letter-spacing="1" fill="${t.accent}">TOP LANGUAGES</text>
  ${langs}
  <text x="340" y="186" font-size="12" letter-spacing="1" fill="${t.accent}">YOUR YEAR BY MONTH</text>
  ${bars}
  <text x="34" y="312" font-size="12" fill="${t.muted}">${esc(stats.commits)} commits · ${esc(stats.pullRequests)} PRs · ${esc(stats.issues)} issues · favorite day: ${esc(stats.favoriteWeekday)}${stats.topRepo ? ` · top repo: ${esc(stats.topRepo)}` : ""}</text>
  <text x="${W - 20}" y="${H - 12}" font-size="10" text-anchor="end" fill="${t.muted}">made with github-wrapped-card</text>
</svg>`;
}

module.exports = { render, THEMES };
