<div align="center">

# 🎁 GitHub Wrapped Card

**Your year on GitHub, Spotify Wrapped-style, live on your profile README.**

<img src="examples/demo-dark.svg" alt="GitHub Wrapped card example" width="600"/>

Updates itself every day · Zero dependencies · 2-minute setup

</div>

## What you get

- 🧬 **Your coder personality.** The Machine, Weekend Warrior, The Sprinter, The Steady Builder…
- 📊 **Your year in numbers.** Contributions, longest streak, active days, busiest day
- 💻 **Top 3 languages**, based on what you actually committed
- 📅 **Month-by-month chart** that animates when the card loads
- 🎨 **3 themes**: `dark`, `light`, `penguin`

## Setup (2 minutes)

1. Open your **profile repo**, the one named after your username (`yourname/yourname`). If you don't have one, [create it](https://github.com/new) and tick "Add a README".
2. Create `.github/workflows/wrapped.yml` and paste this in:

```yaml
name: GitHub Wrapped
on:
  schedule:
    - cron: "0 6 * * *"
  workflow_dispatch:
permissions:
  contents: write
jobs:
  wrapped:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: LuckyPenguin15/github-wrapped-card@v1
        with:
          username: ${{ github.repository_owner }}
          token: ${{ secrets.GITHUB_TOKEN }}
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add wrapped.svg
          git diff --staged --quiet || git commit -m "Update GitHub Wrapped card"
          git push
```

3. Go to the **Actions** tab, click **GitHub Wrapped**, then **Run workflow**.
4. Add this to your `README.md`:

```markdown
[![My GitHub Wrapped](./wrapped.svg)](https://github.com/LuckyPenguin15/github-wrapped-card)
```

Done. The card refreshes every day.

## Options

| Input      | Default        | Description                                    |
| ---------- | -------------- | ---------------------------------------------- |
| `username` | required       | Whose year to summarize                        |
| `token`    | required       | `secrets.GITHUB_TOKEN` is enough for public activity |
| `year`     | current year   | e.g. `2025` for last year's Wrapped            |
| `theme`    | `dark`         | `dark`, `light`, or `penguin`                  |
| `output`   | `wrapped.svg`  | Where to save the card                         |

> **Want private contributions counted?** Create a [personal access token](https://github.com/settings/tokens) with `read:user`, save it as a repo secret called `WRAPPED_TOKEN`, and use `token: ${{ secrets.WRAPPED_TOKEN }}`. Also turn on "Include private contributions on my profile" in your GitHub settings.

## Run it locally

```bash
# Demo cards from fake data (no token needed)
node examples/demo.js

# Your real card
GH_USERNAME=yourname GITHUB_TOKEN=ghp_xxx node src/index.js
```

## How it works

1. Asks GitHub's GraphQL API for your contribution calendar and commits per repo
2. Works out streaks, busiest day and month, top languages, and your personality (`src/stats.js`)
3. Draws an animated SVG (`src/render.js`) and saves it to your repo

## Contributing

New personalities, themes and stats are welcome. Open an issue or a PR! ⭐ Star the repo if your profile looks better.

## License

MIT
