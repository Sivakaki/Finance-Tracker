import mongoose, { Schema } from "mongoose";

const recurringSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    walletId: {
      type: Schema.Types.ObjectId,
      ref: "Wallet",
      required: true,
    },
    amount: { type: Number, required: true, min: 0.01 },
    type: { type: String, enum: ["income", "expense"], required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
    frequency: {
      type: String,
      enum: ["daily", "weekly", "monthly", "yearly"],
      required: true,
    },
    startDate: { type: Date, required: true },
    nextRunDate: { type: Date, required: true, index: true },
    endDate: { type: Date },
    lastProcessedAt: { type: Date },
    isActive: { type: Boolean, default: true },
    description: { type: String, trim: true },
  },
  { timestamps: true },
);

export default mongoose.model("RecurringTransaction", recurringSchema);
