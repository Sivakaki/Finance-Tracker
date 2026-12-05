import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({
    userId: req.user.id,
  }).sort({
    isDefault: -1,
    name: 1,
  });

  return res.status(200).json(new ApiResponse(200, { categories }));
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create({
    ...req.body,
    userId: req.user.id,
    isDefault: false,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { category }, "Category created"));
});

const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findOne({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!cat) {
    throw new ApiError(404, "Category not found");
  }

  if (cat.isDefault) {
    throw new ApiError(400, "Default categories cannot be deleted");
  }

  const inUse = await Transaction.exists({
    userId: req.user.id,
    categoryId: cat._id,
  });

  if (inUse) {
    throw new ApiError(400, "Category is referenced by existing transactions");
  }

  await cat.deleteOne();

  return res.status(200).json(new ApiResponse(200, null, "Category deleted"));
});

export { getCategories, createCategory, deleteCategory };
