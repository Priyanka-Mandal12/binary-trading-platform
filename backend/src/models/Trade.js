import mongoose from "mongoose";

const tradeSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    asset: {
      type: String,
      required: true
    },
    direction: {
      type: String,
      required: true,
      enum: ["BUY", "SELL"]
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
      max: 10000
    },
    entryPrice: {
      type: Number,
      required: true
    },
    exitPrice: {
      type: Number,
      default: null
    },
    payoutRate: {
      type: Number,
      required: true
    },
    potentialPayout: {
      type: Number,
      required: true
    },
    payout: {
      type: Number,
      default: null
    },
    profit: {
      type: Number,
      default: null
    },
    status: {
      type: String,
      required: true,
      enum: ["OPEN", "SETTLED"],
      default: "OPEN"
    },
    result: {
      type: String,
      enum: ["WIN", "LOSS", "DRAW", null],
      default: null
    },
    openedAt: {
      type: Number,
      required: true
    },
    expiryTime: {
      type: Number,
      required: true
    },
    settledAt: {
      type: Number,
      default: null
    },
    duration: {
      type: Number,
      required: true
    },
    demo: {
      type: Boolean,
      default: true,
      immutable: true
    }
  },
  {
    versionKey: false
  }
);

tradeSchema.index({ userId: 1, status: 1, openedAt: -1 });
tradeSchema.index({ status: 1, expiryTime: 1 });

const Trade =
  mongoose.models.Trade || mongoose.model("Trade", tradeSchema);

export default Trade;
