import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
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
    tradeId: {
      type: String,
      default: null
    },
    type: {
      type: String,
      required: true,
      enum: [
        "DEMO_INITIAL_BALANCE",
        "TRADE_OPEN",
        "TRADE_WIN",
        "TRADE_LOSS",
        "TRADE_DRAW"
      ]
    },
    amount: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      required: true,
      maxlength: 250
    },
    balance: {
      type: Number,
      required: true,
      min: 0
    },
    timestamp: {
      type: Number,
      required: true
    }
  },
  {
    versionKey: false
  }
);

transactionSchema.index({ userId: 1, timestamp: -1 });
transactionSchema.index({ tradeId: 1 });

const Transaction =
  mongoose.models.Transaction ||
  mongoose.model("Transaction", transactionSchema);

export default Transaction;
