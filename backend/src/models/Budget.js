import mongoose, { Schema } from "mongoose";

const budgetSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
    category: { type: String, trim: true },
    amount: { type: Number, required: true, min: 0 },
    limit: { type: Number, min: 0 },
    period: { type: String, enum: ["monthly", "weekly"], default: "monthly" },
    startDate: { type: Date },
    endDate: { type: Date },
    alertThreshold: { type: Number, default: 80, min: 1, max: 100 },
  },
  { timestamps: true },
);

export default mongoose.model("Budget", budgetSchema);
