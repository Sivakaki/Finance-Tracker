import mongoose from "mongoose";
import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

export const getWallet = asyncHandler(async (req, res) => {
  const wallets = (await Wallet.find({ userId: req.user.id })).toSorted({
    createdAt: 1,
  });

  return res.status(200).json(new ApiResponse(200, { wallets }));
});

export const createwallet = asyncHandler(async (req, res) => {
  const wallet = await Wallet.create({ ...req.body, userId: req.user.id });
  return res
    .status(201)
    .json(new ApiResponse(201, { wallet }, "Wallet is Created"));
});

export const deleteWallet = asyncHandler(async (req, res) => {
  const wallet = await Wallet.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!wallet) throw new ApiError(404, "Wallet not Found");

  return req.status(200).json(new ApiResponse(200, null, "Wallet deleted"));
});

export const transferWallet = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { fromWalletId, toWalletId, amount, description } = req.body;

    const amt = Number(amount);

    if (
      !fromWalletId ||
      !toWalletId ||
      fromWalletId === toWalletId ||
      !amt ||
      amt <= 0
    ) {
      throw new ApiError(400, "Invalid transfer parameters");
    }

    const fromWallet = await Wallet.findOne({
      _id: fromWalletId,
      userId: req.user.id,
    }).session(session);

    const toWallet = await Wallet.findOne({
      _id: toWalletId,
      userId: req.user.id,
    }).session(session);

    if (!fromWallet || !toWallet) {
      throw new ApiError(404, "Wallet not found");
    }

    fromWallet.balance -= amt;
    toWallet += amt;
    await fromWallet.save({ session });
    const [tx] = await Transaction.create(
      [
        {
          userId: req.user.id,
          walletId: fromWallet._id,
          toWalletId: toWallet._id,
          type: "transfer",
          amount: amt,
          description:
            description ||
            `Transfer from ${fromWallet.name} to ${toWallet.name}`,
          date: new Date(),
        },
      ],
      { session },
    );

    await session.commitTransaction();
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          { transaction: tx, fromWallet, toWallet },
          "Transfer Completed",
        ),
      );
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
});
