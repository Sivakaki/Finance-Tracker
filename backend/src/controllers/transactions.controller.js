import { Readable } from "stream";
import csv from "csv-parser";
import Transaction from "../models/Transaction.js";
import Wallet from "../models/Wallet.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { adjustWalletBalance } from "../utils/adjustWalletBalance.js";

export const getTransactions = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({
    userId: req.user.id,
  }).sort({
    date: -1,
    createdAt: -1,
  });

  return res.status(200).json(new ApiResponse(200, { transactions }));
});

export const createTransaction = asyncHandler(async (req, res) => {
  let { walletId, type, amount } = req.body;

  if (!walletId) {
    const defaultWallet = await Wallet.findOne({
      userId: req.user.id,
    });

    if (!defaultWallet) {
      throw new ApiError(400, "Please create a wallet first");
    }

    walletId = defaultWallet._id;
  }

  const amt = Number(amount);

  const transaction = await Transaction.create({
    ...req.body,
    walletId,
    amount: amt,
    userId: req.user.id,
  });

  if (type === "income") {
    await adjustWalletBalance(walletId, req.user.id, amt);
  }

  if (type === "expense") {
    await adjustWalletBalance(walletId, req.user.id, -amt);
  }

  return res
    .status(201)
    .json(new ApiResponse(201, { transaction }, "Transaction created"));
});

export const updateTransaction = asyncHandler(async (req, res) => {
  const existing = await Transaction.findOne({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!existing) {
    throw new ApiError(404, "Transaction not found");
  }

  if (existing.type === "income") {
    await adjustWalletBalance(existing.walletId, req.user.id, -existing.amount);
  }

  if (existing.type === "expense") {
    await adjustWalletBalance(existing.walletId, req.user.id, existing.amount);
  }

  const updated = await Transaction.findOneAndUpdate(
    {
      _id: req.params.id,
      userId: req.user.id,
    },
    req.body,
    {
      new: true,
      runValidators: true,
    },
  );

  if (updated.type === "income") {
    await adjustWalletBalance(updated.walletId, req.user.id, updated.amount);
  }

  if (updated.type === "expense") {
    await adjustWalletBalance(updated.walletId, req.user.id, -updated.amount);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, { transaction: updated }, "Transaction updated"),
    );
});

export const deleteTransaction = asyncHandler(async (req, res) => {
  const existing = await Transaction.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!existing) {
    throw new ApiError(404, "Transaction not found");
  }

  if (existing.type === "income") {
    await adjustWalletBalance(existing.walletId, req.user.id, -existing.amount);
  }

  if (existing.type === "expense") {
    await adjustWalletBalance(existing.walletId, req.user.id, existing.amount);
  }

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Transaction deleted"));
});

export const importTransactions = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "CSV file is required");
  }

  const defaultWallet = await Wallet.findOne({
    userId: req.user.id,
  });

  if (!defaultWallet) {
    throw new ApiError(400, "Create a wallet before importing");
  }

  const rows = [];

  await new Promise((resolve, reject) => {
    Readable.from(req.file.buffer)
      .pipe(csv())
      .on("data", (row) => rows.push(row))
      .on("end", resolve)
      .on("error", reject);
  });

  const docs = rows
    .filter((r) => r.amount && !isNaN(Number(r.amount)))
    .map((r) => ({
      userId: req.user.id,
      walletId: defaultWallet._id,
      type: ["income", "expense"].includes((r.type || "").toLowerCase())
        ? r.type.toLowerCase()
        : "expense",
      amount: Math.abs(Number(r.amount)),
      category: r.category || "Other",
      description: r.description || "CSV Import",
      date: r.date ? new Date(r.date) : new Date(),
    }));

  const inserted = await Transaction.insertMany(docs);

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        importedCount: inserted.length,
        transactions: inserted,
      },
      "CSV imported",
    ),
  );
});
