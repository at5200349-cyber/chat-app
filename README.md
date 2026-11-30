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




