import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { Server } from "socket.io";

import apiRoutes from "./routes/apiRoutes.js";
import { processMarketTick } from "./engines/marketDataProcessingEngine.js";
import { updateCandle } from "./engines/candleGenerationEngine.js";
import { settleExpiredTrades, demoAccount, trades } from "./services/demoTradingService.js";
import { calculatePlatformExposure } from "./engines/platformExposureEngine.js";

const app = express();
const httpServer = createServer(app);

const PORT = Number(process.env.PORT || 4000);
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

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

io.on("connection", (socket) => {
  console.log(`Demo client connected: ${socket.id}`);

  socket.emit("account:balance", {
    balance: demoAccount.balance,
    currency: demoAccount.currency
  });

  socket.emit("exposure:update", {
    exposure: calculatePlatformExposure(trades),
    timestamp: Date.now()
  });

  socket.on("disconnect", () => {
    console.log(`Demo client disconnected: ${socket.id}`);
  });
});

// Simulated prices are generated independently of trade positions.
const marketInterval = setInterval(() => {
  const updates = processMarketTick();

  const candleTimeframes = ["5s", "15s", "30s", "1m", "5m", "15m", "30m", "1h", "4h", "1d"];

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

  const settledTrades = settleExpiredTrades();

  for (const trade of settledTrades) {
    io.emit("trade:settled", { trade });
    io.emit("account:balance", {
      balance: demoAccount.balance,
      currency: demoAccount.currency
    });
    io.emit("trade:update", { trade });
  }

  if (settledTrades.length > 0) {
    io.emit("exposure:update", {
      exposure: calculatePlatformExposure(trades),
      timestamp: Date.now()
    });
  }
}, 1000);

httpServer.listen(PORT, () => {
  console.log("---------------------------------------");
  console.log(" Binary Trading Platform - Demo Backend");
  console.log("---------------------------------------");
  console.log(`HTTP API: http://localhost:${PORT}/api`);
  console.log(`Health:   http://localhost:${PORT}/health`);
  console.log(`Socket.IO: http://localhost:${PORT}`);
  console.log("Market: SIMULATED DEMO DATA");
  console.log("Trading: VIRTUAL BALANCE ONLY");
  console.log("---------------------------------------");
});

function shutdown() {
  clearInterval(marketInterval);
  io.close();
  httpServer.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

