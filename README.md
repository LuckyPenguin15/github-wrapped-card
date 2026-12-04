# github-wrapped-card

Spotify Wrapped, but for your GitHub year. It's a GitHub Action that makes a card with your stats and puts it on your profile README. It updates every day.

<img src="examples/demo-dark.svg" alt="example card" width="600"/>

## What's on the card

- a "coder personality" (The Machine, Weekend Warrior, The Sprinter, etc.)
- total contributions, longest streak, active days, busiest day
- your top 3 languages
- a contribution heatmap for the year
- 3 themes: `dark`, `light`, `penguin`

## Setup

1. Go to your profile repo (the one named after your username, like `yourname/yourname`). If you don't have one, make a new repo with that name and check "Add a README".
2. Add a file at `.github/workflows/wrapped.yml` with this in it:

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
      - uses: LuckyPenguin15/github-wrapped-card@v2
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

3. Go to the Actions tab, click GitHub Wrapped, and hit Run workflow.
4. Put this in your README.md:

```markdown
[![My GitHub Wrapped](./wrapped.svg)](https://github.com/LuckyPenguin15/github-wrapped-card)
```

That's it. It runs once a day after that.

## Options

| Input | Default | What it does |
| --- | --- | --- |
| `username` | (required) | whose stats to show |
| `token` | (required) | `secrets.GITHUB_TOKEN` works for public activity |
| `year` | this year | use `2025` to get last year's |
| `theme` | `dark` | `dark`, `light`, or `penguin` |
| `output` | `wrapped.svg` | where the card gets saved |

If you want private contributions counted, make a personal access token with `read:user`, save it as a secret called `WRAPPED_TOKEN`, and use `token: ${{ secrets.WRAPPED_TOKEN }}` instead. You also have to turn on "Include private contributions on my profile" in your GitHub settings.

## Running it locally

```bash
# demo cards with fake data, no token needed
node examples/demo.js

# your actual card
GH_USERNAME=yourname GITHUB_TOKEN=ghp_xxx node src/index.js
```

## How it works

It pulls your contribution calendar and commits per repo from the GitHub GraphQL API, figures out the stats in `src/stats.js`, and draws the SVG in `src/render.js`. No dependencies.

## Contributing

Ideas for new personalities, themes or stats are welcome, just open an issue or PR.

## License

MIT
