import mongoose, { Schema } from "mongoose";

const householdSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 20 },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    members: [
      {
        userId: { type: Schema.Types.ObjectId, ref: "User" },
        role: { type: String, enum: ["owner", "member"], default: "member" },
      },
    ],
    sharedWallets: [{ type: Schema.Types.ObjectId, ref: "Wallet" }],
  },
  { timestamps: true },
);

export default mongoose.model("Household", householdSchema);
