import mongoose, { Schema } from "mongoose";

const transactionSchema = new Schema(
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
      index: true,
    },
    toWalletId: { type: Schema.Types.ObjectId, ref: "Wallet" },
    type: {
      type: String,
      enum: ["income", "expense", "transfer"],
      required: true,
    },
    amount: { type: Number, required: true, min: 0.01 },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
    category: { type: String, trim: true },
    description: { type: String, trim: true, maxlength: 250 },
    date: { type: Date, default: Date.now, index: true },
    paymentMethod: { type: String, trim: true },
    merchant: { type: String, trim: true },
    notes: { type: String, trim: true, maxlength: 500 },
    tags: [{ type: String, trim: true }],
    isRecurring: { type: Boolean, default: false },
    recurringId: {
      type: Schema.Types.ObjectId,
      ref: "RecurringTransaction",
    },
  },
  { timestamps: true },
);

transactionSchema.index({ userId: 1, date: -1 });

export default mongoose.model("Transaction", transactionSchema);
