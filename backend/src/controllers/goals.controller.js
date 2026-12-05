import FinancialGoal from "../models/FinancialGoal.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

const getFinancialGoals = asyncHandler(async (req, res) => {
  const goals = await FinancialGoal.find({
    userId: req.user.id,
  }).sort({
    createdAt: -1,
  });

  return res.status(200).json(new ApiResponse(200, { goals }));
});

const createFinancialGoal = asyncHandler(async (req, res) => {
  const goal = await FinancialGoal.create({
    ...req.body,
    userId: req.user.id,
  });

  return res.status(201).json(new ApiResponse(201, { goal }, "Goal created"));
});

const updateFinancialGoal = asyncHandler(async (req, res) => {
  const goal = await FinancialGoal.findOneAndUpdate(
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

  if (!goal) {
    throw new ApiError(404, "Goal not found");
  }

  return res.status(200).json(new ApiResponse(200, { goal }, "Goal updated"));
});

const deleteFinancialGoal = asyncHandler(async (req, res) => {
  const goal = await FinancialGoal.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!goal) {
    throw new ApiError(404, "Goal not found");
  }

  return res.status(200).json(new ApiResponse(200, null, "Goal deleted"));
});

export {
  getFinancialGoals,
  createFinancialGoal,
  updateFinancialGoal,
  deleteFinancialGoal,
};
