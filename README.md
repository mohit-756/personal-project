# CycleFlow — Period & Wellness Tracker

An empathetic period tracking app for you and your friends. Log cycles, view insights, connect with friends, and get predictions.

## Tech Stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Motion, Lucide Icons

**Backend:** Node.js, Express, JWT (jsonwebtoken + bcryptjs), lowdb (JSON file storage)

## Run Locally

**Prerequisites:** Node.js 18+

```bash
# 1. Install dependencies
npm install

# 2. Start the backend API server (port 3001)
npm run dev:server

# 3. In a separate terminal, start the frontend (port 3000)
npm run dev

# Or run both together:
npm run dev:all
```

Open **http://localhost:3000** in your browser.

## How it works

- **Register** an account, complete the setup with your last period date
- **Log periods** with start/end dates and flow intensity (light/medium/heavy)
- **Dashboard** shows your current phase, next period prediction, and recent cycles
- **Insights** visualizes cycle length trends and flow distribution with charts
- **Friends** — add friends by username, accept requests, see their period activity in a feed
- All data is stored in `db.json` on the server
