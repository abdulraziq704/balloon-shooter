# 🎈 Balloon Shooter

A full-stack browser game built with the **MERN stack** and **Phaser 3** as the game engine. Pop as many balloons as you can in 60 seconds — beat the leaderboard!

**Live demo**: _(add URL after deployment)_

---
//

ok which you need if i update ui like add sound functionalities and proper arrow or img, or and arrow picker which creent shows like a motor so the below 50 percent safe areas where no ballon shows i wannt place high end tower area img so our game looks professional 



## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18 + Vite, Phaser 3           |
| Backend  | Node.js + Express                   |
| Database | MongoDB (Mongoose ODM)              |
| Hosting  | Vercel (client) · Render (server) · MongoDB Atlas (DB) |

---

## Local Development

### Prerequisites
- Node.js 18+
- npm 9+
- A MongoDB URI (see Setup section below, or use a local instance)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd balloon-shooter

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure Environment Variables

**Server** — copy `.env.example` to `.env`:
```bash
cp server/.env.example server/.env
```
Edit `server/.env`:
```
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/balloon-shooter
PORT=5000
CORS_ORIGIN=http://localhost:3000
```

**Client** — copy `.env.example` to `.env`:
```bash
cp client/.env.example client/.env
```
Edit `client/.env`:
```
VITE_API_URL=http://localhost:5000
```
> In development the Vite proxy (`/api → localhost:5000`) handles this automatically even without `VITE_API_URL` set. Only required if you point the dev client at a remote backend.

### 3. Run

**Terminal 1 — Server:**
```bash
cd server
npm run dev    # uses nodemon for auto-restart
```

**Terminal 2 — Client:**
```bash
cd client
npm run dev    # Vite dev server at http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## Testing the API

```bash
# Health check
curl http://localhost:5000/api/ping

# Submit a score
curl -X POST http://localhost:5000/api/scores \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","score":42}'

# Get top 10 scores
curl http://localhost:5000/api/scores/top?limit=10
```

---

## Deployment

### Step 1 — MongoDB Atlas

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) and create a free M0 cluster.
2. Under **Database Access**, create a user with Read/Write privileges.
3. Under **Network Access**, add `0.0.0.0/0` (allow all IPs) for simplicity, or restrict to Render's IPs.
4. Click **Connect → Connect your application** and copy the connection string.  
   It looks like: `mongodb+srv://<user>:<password>@cluster0.abc123.mongodb.net/<dbname>?retryWrites=true&w=majority`

### Step 2 — Deploy Server to Render

1. Push your code to GitHub.
2. Go to [render.com](https://render.com) → **New Web Service**.
3. Connect your GitHub repo, set **Root Directory** to `server`.
4. **Build Command:** `npm install`  
   **Start Command:** `npm start`
5. Add **Environment Variables**:
   - `MONGO_URI` = your Atlas connection string
   - `PORT` = `5000` (Render may override this; it's fine)
   - `CORS_ORIGIN` = the Vercel frontend URL (set after Step 3, then redeploy)
6. Deploy. Note the service URL: `https://balloon-shooter-api.onrender.com`

### Step 3 — Deploy Client to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**.
2. Import your GitHub repo, set **Root Directory** to `client`.
3. **Framework Preset:** Vite
4. Add **Environment Variable**:
   - `VITE_API_URL` = your Render backend URL (e.g. `https://balloon-shooter-api.onrender.com`)
5. Deploy. Note the frontend URL (e.g. `https://balloon-shooter.vercel.app`).

### Step 4 — Update CORS on Backend

Go back to Render → Environment → set:
```
CORS_ORIGIN=https://balloon-shooter.vercel.app
```
Then trigger a redeploy.

---

## Game Controls

| Action      | Control              |
|-------------|----------------------|
| Aim         | Move mouse           |
| Shoot arrow | Left click           |
| Goal        | Pop balloons before they escape (60 second timer) |

## Scoring

- **+1 point** per balloon hit
- Difficulty increases every 15 seconds (faster spawn rate + higher balloon speed)
- Maximum score accepted by the API: **500** (anti-cheat)

---

## Project Structure

```
balloon-shooter/
├── client/                    React + Vite app
│   └── src/
│       ├── game/
│       │   ├── config.js          Phaser game config
│       │   ├── scenes/
│       │   │   ├── PreloadScene.js   Asset generation
│       │   │   ├── MainScene.js      Core gameplay
│       │   │   └── GameOverScene.js  End-of-game
│       │   └── entities/
│       │       ├── Balloon.js
│       │       └── Arrow.js
│       ├── components/
│       │   ├── GameContainer.jsx  Mounts Phaser, wires events to React
│       │   ├── HUD.jsx            Score + timer overlay
│       │   ├── Leaderboard.jsx    Top-scores table
│       │   └── GameOverScreen.jsx Score submission + results
│       └── api/
│           └── scoreApi.js        Axios calls to backend
└── server/
    ├── config/db.js
    ├── models/Score.js
    ├── routes/scoreRoutes.js
    ├── controllers/scoreController.js
    └── server.js
```

---

## License

MIT
