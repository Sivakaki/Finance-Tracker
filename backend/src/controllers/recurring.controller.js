import RecurringTransaction from "../models/RecurringTransaction.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

const getRecurringTransactions = asyncHandler(async (req, res) => {
  const recurring = await RecurringTransaction.find({
    userId: req.user.id,
  }).sort({ nextRunDate: 1 });

  return res.status(200).json(new ApiResponse(200, { recurring }));
});

const createRecurringTransaction = asyncHandler(async (req, res) => {
  const start = new Date(req.body.startDate || Date.now());

  const item = await RecurringTransaction.create({
    ...req.body,
    userId: req.user.id,
    startDate: start,
    nextRunDate: start,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { recurring: item }, "Recurring rule created"));
});

const updateRecurringTransaction = asyncHandler(async (req, res) => {
  const item = await RecurringTransaction.findOneAndUpdate(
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

  if (!item) {
    throw new ApiError(404, "Recurring rule not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { recurring: item }, "Recurring rule updated"));
});

const deleteRecurringTransaction = asyncHandler(async (req, res) => {
  const item = await RecurringTransaction.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!item) {
    throw new ApiError(404, "Recurring rule not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Recurring rule deleted"));
});

export {
  getRecurringTransactions,
  createRecurringTransaction,
  updateRecurringTransaction,
  deleteRecurringTransaction,
};
