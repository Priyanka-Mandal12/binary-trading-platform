import mongoose from "mongoose";

const tradingAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    balance: {
      type: Number,
      required: true,
      default: 10000,
      min: 0
    },
    initialBalance: {
      type: Number,
      required: true,
      default: 10000,
      immutable: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      default: "USD",
      immutable: true
    },
    accountType: {
      type: String,
      required: true,
      default: "DEMO",
      enum: ["DEMO"],
      immutable: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const TradingAccount =
  mongoose.models.TradingAccount ||
  mongoose.model("TradingAccount", tradingAccountSchema);

export default TradingAccount;
