require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const redis = require("redis");
const { createAdapter } = require("@socket.io/redis-adapter");
const mongoose = require("mongoose");
const Message = require("./models/Message");
const DB_NAME = process.env.DB_NAME;
const MONGODB_URI = process.env.MONGODB_URI;
const cookieParser = require("cookie-parser");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const logger = require("./utils/logger");
const AsyncHandler = require("./utils/asyncHandler");
const ApiError = require("./utils/ApiError");

const PORT = process.env.PORT || 8000;
const ROOMS = ["general", "random", "tech"];

const app = express();
const authRoute = require("./routes/auth");
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoute);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});
const server = http.createServer(app);
const io = new Server(server);

const redisClient = redis.createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redisClient.on("error", (err) => {
  logger.error({ error: err }, "Redis error");
});

redisClient
  .connect()
  .then(async () => {
    logger.info("Connected to pub");
    await redisClient.del("online-user");
  })
  .catch((err) => {
    logger.error({ error: err }, "Redis connection error");
  });

const subClient = redisClient.duplicate();
subClient
  .connect()
  .then(() => {
    logger.info("Connected to sub");
  })
  .catch((err) => {
    logger.error({ error: err }, "Redis connection error:");
  });
io.adapter(createAdapter(redisClient, subClient));

mongoose
  .connect(`${MONGODB_URI}/${DB_NAME}`)
  .then(() => logger.info("Connected to MongoDB"))
  .catch((err) => {
    logger.error({ error: err }, "MongoDB connection error");
  });

app.use(express.static(path.join(__dirname, "public")));

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.statusCode ? err.message : "Server error";

  if (!err.statusCode) {
    logger.error({ error: err }, "Error:");
  }

  res.status(statusCode).json({ success: false, message });
});

io.use(async (socket, next) => {
  try {
    const cookies = socket.handshake.headers.cookie || "";
    const { token } = cookie.parse(cookies);
    if (!token) {
      return next(new Error("not authorized"));
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decodedToken.id).select("-password");
    if (!user) {
      return next(new Error("not authorized"));
    }

    socket.user = user;
    logger.info("{username:socket.user.username}", "User authenticated");
    next();
  } catch (err) {
    logger.warn({ error: err }, "Authentication error");
    return next(new Error("not authorized"));
  }
});

io.on("connection", async (socket) => {
  socket.join("general");
  socket.currentRoom = "general";

  const oldMessage = await Message.find({ room: "general" })
    .sort({ createdAt: -1 })
    .limit(20);
  socket.emit("chat-history", oldMessage.reverse());
  logger.info(
    { socketId: socket.id, username: socket.user.username },
    "A user connected",
  );

  await redisClient.sAdd("online-user", socket.id);
  const count = await redisClient.sCard("online-user");
  io.emit("online-count", count);
  logger.info({ count: count }, "Online users count:");
  socket.on("typing", () => {
    socket.to(socket.currentRoom).emit("user-typing", socket.user.username);
  });
  socket.on("load-older", async (before) => {
    try {
      const olderMessage = await Message.find({
        room: socket.currentRoom,
        createdAt: { $lt: new Date(before) },
      })
        .sort({ createdAt: -1 })
        .limit(20);
      socket.emit("older-messages", olderMessage.reverse());
    } catch (er) {
      logger.error({ error: er }, "Failed to load older messages");
    }
  });

  socket.on("chat-message", async (message) => {
    if (typeof message !== "string") {
      logger.warn({ username: socket.user.username }, "Invalid message format");
      return;
    }
    const text = message.trim();
    if (!text || text.length > 500) {
      return;
    }
    const key = `rate:${socket.user._id}`;
    const count = await redisClient.incr(key);
    if (count === 1) {
      await redisClient.expire(key, 10);
    }
    if (count > 5) {
      socket.emit(
        "error-message",
        "Rate limit exceeded. Please wait before sending more messages.",
      );
      return;
    }

    const saved = await Message.create({
      text,
      username: socket.user.username,
      room: socket.currentRoom,
    });
    io.to(socket.currentRoom).emit("chat-message", {
      _id: saved.id,
      text,
      username: socket.user.username,
      createdAt: saved.createdAt,
    });
  });

socket.on('get-last-seen', async (username, callback) => {
  if (typeof username !== 'string' || typeof callback !== 'function') return;
  const time = await redisClient.get(`last-seen:${username}`);
  callback(time ? Number(time) : null);
});

  socket.on("join-room", async (room) => {
    if (!ROOMS.includes(room)) return;
    socket.leave(socket.currentRoom);
    socket.join(room);
    socket.currentRoom = room;
    const oldMessage = await Message.find({ room })
      .sort({ createdAt: -1 })
      .limit(20);
    socket.emit("chat-history", oldMessage.reverse());
  });

  socket.on("disconnect", async () => {
    logger.info(
      { socketId: socket.id, username: socket.user.username },
      "A user disconnected",
    );
await redisClient.set(`last-seen:${socket.user.username}`,Date.now().toString()
  );
    await redisClient.sRem("online-user", socket.id);
    const count = await redisClient.sCard("online-user");
    io.emit("online-count", count);
    logger.info({ count: count }, "Online users count:");
  });
});

server.listen(PORT, () => {
  logger.info(`Server running at http://localhost:${PORT}`);
});

const shutdown = (signal) => {
  logger.info(`${signal} received, shutting down server...`);
  server.close(async () => {
    try {
      await redisClient.quit();
      await subClient.quit();
      await mongoose.connection.close();
      logger.info("Server shutdown complete");
    } catch (err) {
      logger.error({ error: err }, "Error during shutdown");
    }
    process.exit(0);
  });
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
