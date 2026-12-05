import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new ApiError(404, "User not found");
  res.status(200).json(new ApiResponse(200, { user }));
});

export const changeProfile = asyncHandler(async (req, res) => {
  const { name, currency, timezone } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, currency, timezone },
    { new: true, runValidators: true },
  );
  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "Profile updated"));
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!newPassword || newPassword.length < 8) {
    throw new ApiError(400, "New Password must be at least 8 characters");
  }
  const user = await User.findById(req.user.id).select("+password");

  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, "Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();
  return res.status(200).json(new ApiResponse(200, null, "Password updated"));
});
