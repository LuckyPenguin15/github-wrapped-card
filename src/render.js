// Draws the card as an SVG. Styled after GitHub's own UI so it fits in on a profile.

const THEMES = {
  dark: {
    bg: "#0d1117", border: "#30363d", text: "#e6edf3", muted: "#7d8590",
    cells: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
  },
  light: {
    bg: "#ffffff", border: "#d0d7de", text: "#1f2328", muted: "#656d76",
    cells: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
  },
  penguin: {
    bg: "#0b1622", border: "#1f3347", text: "#e8f1f8", muted: "#7f97ad",
    cells: ["#13212f", "#1d3b57", "#2b6a99", "#4c9ed9", "#f5b942"],
  },
};

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmtDate(iso) {
  if (!iso) return "-";
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

// GitHub-style shade: 0 for no contributions, then 4 buckets relative to your busiest day
function level(count, max) {
  if (count === 0) return 0;
  return Math.min(4, Math.ceil((count / Math.max(max, 1)) * 4));
}

function heatmap(grid, t, x0, y0) {
  const size = 9;
  const step = 10.7;
  const max = Math.max(0, ...grid.flat().map((d) => d.count));
  let out = "";
  grid.forEach((week, col) => {
    for (const d of week) {
      out += `<rect x="${x0 + col * step}" y="${y0 + d.weekday * step}" width="${size}" height="${size}" rx="2" fill="${t.cells[level(d.count, max)]}"/>`;
    }
  });
  return out;
}

function render(stats, username, themeName = "dark") {
  const t = THEMES[themeName] || THEMES.dark;
  const W = 640;
  const H = 320;
  const pad = 32;

  const numbers = [
    [stats.total.toLocaleString("en-US"), "contributions"],
    [`${stats.longestStreak} days`, "longest streak"],
    [stats.activeDays, "days active"],
    [fmtDate(stats.busiestDay.date), "busiest day"],
  ]
    .map(
      ([v, label], i) => `
  <text x="${pad + i * 148}" y="232" font-family="${MONO}" font-size="20" fill="${t.text}">${esc(v)}</text>
  <text x="${pad + i * 148}" y="250" font-family="${SANS}" font-size="12" fill="${t.muted}">${esc(label)}</text>`
    )
    .join("");

  const langTotal = stats.topLanguages.reduce((a, l) => a + l.count, 0) || 1;
  let lx = pad;
  const langs = stats.topLanguages
    .map((l) => {
      const label = `${l.name} ${Math.round((l.count / langTotal) * 100)}%`;
      const piece = `<rect x="${lx}" y="276" width="10" height="10" rx="2" fill="${esc(l.color)}"/>
  <text x="${lx + 16}" y="285" font-family="${SANS}" font-size="12" fill="${t.text}">${esc(label)}</text>`;
      lx += 16 + label.length * 7 + 18;
      return piece;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(username)}'s ${stats.year} on GitHub">
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="6" fill="${t.bg}" stroke="${t.border}"/>
  <text x="${pad}" y="40" font-family="${MONO}" font-size="13" fill="${t.muted}">${esc(username)} / ${stats.year}</text>
  <text x="${W - pad}" y="40" font-family="${MONO}" font-size="13" fill="${t.muted}" text-anchor="end">${esc(stats.commits)} commits · ${esc(stats.pullRequests)} PRs</text>
  <text x="${pad}" y="76" font-family="${SANS}" font-size="24" font-weight="600" fill="${t.text}">${esc(stats.personality.title)}</text>
  <text x="${pad}" y="98" font-family="${SANS}" font-size="13" fill="${t.muted}">${esc(stats.personality.line)}</text>
  ${heatmap(stats.grid, t, pad, 118)}
  <line x1="${pad}" y1="204" x2="${W - pad}" y2="204" stroke="${t.border}"/>
  ${numbers}
  ${langs || `<text x="${pad}" y="285" font-family="${SANS}" font-size="12" fill="${t.muted}">no languages yet</text>`}
  <text x="${W - pad}" y="285" font-family="${MONO}" font-size="10" fill="${t.muted}" text-anchor="end">github-wrapped-card</text>
</svg>`;
}

module.exports = { render, THEMES };
