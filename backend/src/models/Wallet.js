import mongoose, { Schema } from "mongoose";

const walletSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 20 },
    accountType: {
      type: String,
      enum: ["cash", "bank", "credit card", "savings"],
      default: "bank",
    },
    balance: { type: Number, default: 0 },
    currency: { type: String, default: "INR", uppercase: true },
    description: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: true },
);

export default mongoose.model("Wallet", walletSchema);
