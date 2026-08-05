# 📚 Book Club Picker

A web app for work book clubs. Browse a curated catalog of 35 books, pick one you'd love to read, and generate a ready-to-paste Slack nomination message — complete with cover image, description, and your personal note.

## Features

- 35 hand-curated books from Boswell Books, Reese's Book Club, and mixed group picks
- Filter by genre, length, and vibe (light vs dark reads)
- Book cover images from Open Library
- Search for any book not in the catalog via Open Library API
- One-click Slack message generator — paste your nomination directly into your channel
- Fully static — no backend, no login, no database

## Running locally

```bash
bun install
bun dev
```

Then open http://localhost:5173

## Deploy to GitHub Pages

1. Push this repo to GitHub
2. In `vite.config.js`, update `base` to match your repo name:
   ```js
   base: '/your-repo-name/',
   ```
3. Run:
   ```bash
   bun run deploy
   ```
4. In GitHub → Settings → Pages → set source to `gh-pages` branch
5. Your URL will be `https://yourusername.github.io/your-repo-name/`

## How your team uses it

1. Organizer shares the URL in the book club Slack channel
2. Each member opens the site and browses the catalog
3. They find a book they'd love to read and click **Nominate this book**
4. They add an optional note explaining why
5. They copy the generated Slack message and paste it into the channel
6. The team votes with emoji reactions (✅ = I'd read this too)
7. Organizer picks the winner based on reactions

## Tech stack

- React + Vite
- Tailwind CSS v4
- Open Library API (free, no key required)
- Deployed via gh-pages
