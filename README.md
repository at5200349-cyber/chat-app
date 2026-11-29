# Real-time Chat App

Express + Socket.IO + Redis + MongoDB + JWT (backend) and React + Vite (frontend).

## 1. One-time setup

1. Copy `.env.example` to `.env` and set your own `JWT_SECRET`.
   Make a strong one with:
   `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
2. Install the backend packages (in this folder): `npm install`
3. Install the frontend packages: `cd client && npm install`

## 2. Run it (3 terminals)

1. Databases (Redis + MongoDB): `docker compose up -d`
2. Backend (port 8000): `npm run dev`
3. Frontend (port 5173): `cd client && npm run dev`

Open http://localhost:5173 (not port 8000).

## Folders

- `server.js` - Express + Socket.IO server (rooms, online users, history)
- `routes/auth.js` - register, login, logout, me
- `models/` - User and Message (Message has a room field and an index)
- `client/src/pages/` - Login, Register, Chat pages

## Notes

- Never share or commit your `.env` file.
- The backend uses Redis at 127.0.0.1:6379 and MongoDB from `MONGODB_URI`.




D
Real-Time Team Chat

A small "mini Slack" built to learn real-time systems. Users register, log in, join rooms and chat live. The backend runs in Docker together with Redis, and the React frontend runs with Vite.

Features
Live chat with Socket.IO (WebSocket), with rooms: general, random, tech
Login and registration with JWT stored in an HTTP cookie
Socket authentication: only logged-in users can connect to the chat
Message history: the last 20 messages of a room load when you join it
Online users count stored in Redis
Rate limiting with Redis: maximum 5 messages in 10 seconds per user
Message validation: text only, trimmed, maximum 500 characters
Redis adapter for Socket.IO, so more than one backend copy can share the same rooms
Structured logging with pino (pretty logs in development, JSON in production)
Health check route: GET /health
Graceful shutdown: closes the server and connections on SIGTERM / SIGINT
Docker Compose setup for the backend and Redis
Tech Stack
Part	Technology
Backend	Node.js, Express, Socket.IO
Database	MongoDB Atlas (Mongoose)
Cache / pub-sub	Redis
Auth	JWT, cookie-parser
Frontend	React, Vite
Logging	pino, pino-pretty
Containers	Docker, Docker Compose
How It Works
Browser ──► Vite (localhost:5173)
              │  /api and /socket.io are proxied
              ▼
        Backend (localhost:8000, in Docker) ──► Redis (in Docker)
              │
              ▼
        MongoDB Atlas (cloud)

The Vite dev server proxies /api and /socket.io (with WebSocket support) to the backend. Because the browser only talks to one address, the login cookie works and no CORS setup is needed.

Project Structure
chat-app/
├── server.js              # Express + Socket.IO server
├── routes/                # API routes (auth)
├── middleware/            # Authentication middleware
├── models/                # Mongoose models (User, Message)
├── utils/                 # logger, ApiError, ApiResponse, asyncHandler
├── client/                # React + Vite frontend
├── Dockerfile             # Backend image recipe
├── docker-compose.yml     # Backend + Redis
├── .dockerignore
└── .env.example           # Names of the required environment variables
Requirements
Docker Desktop
Node.js (for the frontend)
A free MongoDB Atlas cluster, with your IP address allowed under Network Access
Getting Started
1. Clone the project
bash
git clone https://github.com/at5200349-cyber/chat-app.git
cd chat-app
2. Create your .env file

Copy the example file and fill in your own values:

bash
cp .env.example .env
Variable	Meaning
PORT	Backend port (default 8000)
MONGODB_URI	Your Atlas connection string, without a database name at the end
DB_NAME	Database name, for example chatapp
JWT_SECRET	Any long random text

Never commit your real .env file. It is already listed in .gitignore.

3. Start the backend and Redis
bash
docker compose up --build

Check that it works: open http://localhost:8000/health. You should see {"status":"ok"}.

4. Start the frontend

Open a second terminal:

bash
cd client
npm install
npm run dev

Open http://localhost:5173, register an account, and start chatting. Open a second browser (or a private window) with another account to see messages arrive live.

Stop everything

Press Ctrl + C in the terminal that runs Docker Compose, or run docker compose stop from another terminal.

Running the Backend Without Docker (optional)

Start only Redis in Docker, then run the backend with Node:

bash
docker compose up redis -d
npm install
npm run dev

When REDIS_URL is not set, the backend uses redis://127.0.0.1:6379.

Useful Commands
Command	What it does
docker compose up --build	Build and start the backend and Redis
docker compose stop	Stop the containers (graceful shutdown)
docker compose logs backend --tail 20	Show the last backend logs
docker compose down	Stop and remove the containers
Troubleshooting
EADDRINUSE: port 8000: another copy of the backend is already running (for example npm run dev while Docker is running). Stop one of them.
Backend cannot connect to MongoDB: check MONGODB_URI and DB_NAME in .env, and make sure your IP is allowed in Atlas Network Access.
Login page not found on port 8000: the frontend runs separately on port 5173, not on the backend port.
What I Learned

Docker and Docker Compose, Redis (pub/sub adapter, counters, rate limiting), WebSocket authentication with JWT cookies, structured logging, health checks, and graceful shutdown.
