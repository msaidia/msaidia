# FootPulse Live Dashboard

Professional football streaming-style dashboard built with **Next.js + Tailwind CSS**.

## Features
- Today's big matches dashboard with match cards
- Live matches section with auto-updating minute ticker
- TV channels section (beIN, Sky Sports, Canal+, ESPN)
- Match details page with timeline, scorers, stats, and broadcasters
- Results page for finished matches
- Filters by competition, country, live status, and channel
- Search for teams
- Favorites tracking
- Trending matches + ads banner slot
- Admin dashboard overview
- API endpoints for matches and channels

## Run
```bash
npm install
npm run dev
```

Open http://localhost:3000

## Notes
The project currently uses local mock data in `lib/data.js`. Replace API route logic with an external football API and persistent database for production.
