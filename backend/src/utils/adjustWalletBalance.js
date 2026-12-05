import Wallet from "../models/Wallet.js";

/**
 * Adjusts a wallet's balance by `delta` if `walletId` is provided.
 */
export const adjustWalletBalance = async (walletId, userId, delta) => {
  if (!walletId || !delta) return null;
  return Wallet.findOneAndUpdate(
    { _id: walletId, userId },
    { $inc: { balance: delta } },
    { new: true }
  );
};
