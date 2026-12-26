import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      index: true
    },
    phone: {
      type: String,
      default: "",
      trim: true,
      maxlength: 30
    },
    currency: {
      type: String,
      default: "USD",
      immutable: true
    },
    salt: {
      type: String,
      required: true,
      select: false
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const User =
  mongoose.models.User || mongoose.model("User", userSchema);

export default User;
