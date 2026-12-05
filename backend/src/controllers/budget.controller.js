import Budget from "../models/Budget.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

const getBudgets = asyncHandler(async (req, res) => {
  const budgets = await Budget.find({
    userId: req.user.id,
  }).sort({
    createdAt: -1,
  });

  return res.status(200).json(new ApiResponse(200, { budgets }));
});

const createBudget = asyncHandler(async (req, res) => {
  const amount = Number(req.body.amount ?? req.body.limit ?? 0);

  const budget = await Budget.create({
    ...req.body,
    amount,
    limit: amount,
    userId: req.user.id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { budget }, "Budget created"));
});

const updateBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndUpdate(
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

  if (!budget) {
    throw new ApiError(404, "Budget not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { budget }, "Budget updated"));
});

const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!budget) {
    throw new ApiError(404, "Budget not found");
  }

  return res.status(200).json(new ApiResponse(200, null, "Budget deleted"));
});

export { getBudgets, createBudget, updateBudget, deleteBudget };
