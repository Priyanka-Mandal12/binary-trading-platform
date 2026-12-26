import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { Server } from "socket.io";

import { connectDatabase } from "./config/database.js";
import { isDemoMarketEnabled } from "./config/demoMode.js";
import apiRoutes from "./routes/apiRoutes.js";
import { getUserFromAuthorizationHeader } from "./services/authService.js";
import {
  getAccountBalance,
  getPlatformExposureTrades,
  settleExpiredTrades
} from "./services/demoTradingService.js";
import { processMarketTick } from "./engines/marketDataProcessingEngine.js";
import { updateCandle } from "./engines/candleGenerationEngine.js";
import { calculatePlatformExposure } from "./engines/platformExposureEngine.js";

const app = express();
const httpServer = createServer(app);

const PORT = Number(process.env.PORT || 4000);
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

const simulatedMarketEnabled = isDemoMarketEnabled();

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by demo server"));
  },
  credentials: true
}));

app.use(express.json({ limit: "100kb" }));

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true
  }
});

app.set("io", io);

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "binary-trading-platform-demo-backend",
    mode: "DEMO",
    timestamp: Date.now()
  });
});

app.use("/api", apiRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

app.use((error, req, res, next) => {
  console.error("Request error:", error.message);
  res.status(500).json({ message: "Internal server error" });
});

// Authenticate every Socket.IO connection.
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (typeof token !== "string" || !token) {
      return next(new Error("Authentication required."));
    }

    const user = await getUserFromAuthorizationHeader(
      `Bearer ${token}`
    );

    if (!user) {
      return next(new Error("Invalid or expired session."));
    }

    socket.data.user = user;
    return next();
  } catch (error) {
    console.error("Socket authentication error:", error.message);
    return next(new Error("Socket authentication failed."));
  }
});

io.on("connection", async (socket) => {
  const user = socket.data.user;
  const userRoom = `user:${user.id}`;

  try {
    await socket.join(userRoom);

    console.log(`Authenticated client connected: ${socket.id}`);

    const account = await getAccountBalance(user.id);

    socket.emit("account:balance", account);

    const openTrades = await getPlatformExposureTrades();

    socket.emit("exposure:update", {
      exposure: calculatePlatformExposure(openTrades),
      timestamp: Date.now()
    });
  } catch (error) {
    console.error("Socket initialization failed:", error.message);
    socket.disconnect(true);
    return;
  }

  socket.on("disconnect", () => {
    console.log(`Authenticated client disconnected: ${socket.id}`);
  });
});

// Public market updates use simulated prices only when explicitly enabled
// in a development environment. No simulated production fallback is allowed.
let marketInterval = null;
let marketTickRunning = false;

if (simulatedMarketEnabled) {
  const candleTimeframes = [
    "5s", "15s", "30s", "1m", "5m",
    "15m", "30m", "1h", "4h", "1d"
  ];

  marketInterval = setInterval(async () => {
    if (marketTickRunning) return;

    marketTickRunning = true;

    try {
      const openTrades = await getPlatformExposureTrades();
      const exposureSnapshot = calculatePlatformExposure(openTrades);
      const updates = processMarketTick(exposureSnapshot);

      for (const priceUpdate of updates) {
        io.emit("market:price", priceUpdate);

        for (const timeframe of candleTimeframes) {
          const candle = updateCandle(priceUpdate, timeframe);

          io.emit("market:candle", {
            asset: priceUpdate.asset,
            timeframe,
            candle
          });
        }
      }

      const settledTrades = await settleExpiredTrades();

      for (const trade of settledTrades) {
        const ownerRoom = `user:${trade.userId}`;

        io.to(ownerRoom).emit("trade:settled", { trade });
        io.to(ownerRoom).emit("trade:update", { trade });

        const account = await getAccountBalance(trade.userId);

        io.to(ownerRoom).emit("account:balance", account);
      }

      if (settledTrades.length > 0) {
        const updatedOpenTrades = await getPlatformExposureTrades();

        io.emit("exposure:update", {
          exposure: calculatePlatformExposure(updatedOpenTrades),
          timestamp: Date.now()
        });
      }
    } catch (error) {
      console.error("Market processing error:", error.message);
    } finally {
      marketTickRunning = false;
    }
  }, 1000);
}

async function startServer() {
  await connectDatabase();

  httpServer.listen(PORT, () => {
    console.log("---------------------------------------");
    console.log(" Binary Trading Platform - Demo Backend");
    console.log("---------------------------------------");
    console.log(`HTTP API: http://localhost:${PORT}/api`);
    console.log(`Health:   http://localhost:${PORT}/health`);
    console.log(`Socket.IO: http://localhost:${PORT}`);
    console.log(
      `Market: ${simulatedMarketEnabled ? "DEVELOPMENT SIMULATION" : "PROVIDER NOT CONFIGURED"}`
    );
    console.log("Trading: VIRTUAL BALANCE ONLY");
    console.log("---------------------------------------");
  });
}

function shutdown() {
  if (marketInterval) {
    clearInterval(marketInterval);
  }

  io.close();
  httpServer.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer().catch((error) => {
  console.error("Backend startup failed:", error);
  process.exit(1);
});
