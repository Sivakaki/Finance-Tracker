import crypto from "crypto";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import RefreshToken from "../models/RefreshToken.js";
import Category from "../models/Category.js";
import Wallet from "../models/Wallet.js";

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

const DEFAULT_CATEGORIES = [
  { name: "Salary", type: "income", color: "#2563EB", isDefault: true },
  { name: "Freelance", type: "income", color: "#7C3AED", isDefault: true },
  { name: "Investments", type: "income", color: "#059669", isDefault: true },
  { name: "Housing", type: "expense", color: "#DC2626", isDefault: true },
  { name: "Food & Dining", type: "expense", color: "#D97706", isDefault: true },
  {
    name: "Transportation",
    type: "expense",
    color: "#2563EB",
    isDefault: true,
  },
  { name: "Healthcare", type: "expense", color: "#059669", isDefault: true },
  { name: "Entertainment", type: "expense", color: "#7C3AED", isDefault: true },
  { name: "Utilities", type: "expense", color: "#6366F1", isDefault: true },
  { name: "Other", type: "expense", color: "#9CA3AF", isDefault: true },
];

const signAccessToken = (userId) => {
  return jwt.sign(
    { sub: userId },
    process.env.JWT_ACCESS_SECRET || "dev_access_secret",
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    },
  );
};

const issueRefreshToken = async (userId, res) => {
  const token = crypto.randomBytes(40).toString("hex");

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    userId,
    token,
    expiresAt,
  });

  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
  });

  return token;
};

const getSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  currency: user.currency,
  timezone: user.timezone,
});

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, currency, timezone } = req.body;

  if (!name || !email || !password || password.length < 8) {
    throw new ApiError(
      400,
      "Valid name, email, and password (min 8 chars) are required",
    );
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existing = await User.findOne({
    email: normalizedEmail,
  });

  if (existing) {
    throw new ApiError(409, "Email already registered");
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    currency,
    timezone,
  });

  await Category.insertMany(
    DEFAULT_CATEGORIES.map((category) => ({
      ...category,
      userId: user._id,
    })),
  );

  await Wallet.create({
    userId: user._id,
    name: "Main Wallet",
    accountType: "bank",
    balance: 0,
    currency: user.currency,
  });

  const accessToken = signAccessToken(user._id);

  await issueRefreshToken(user._id, res);

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        accessToken,
        user: getSafeUser(user),
      },
      "User registered",
    ),
  );
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const accessToken = signAccessToken(user._id);

  await issueRefreshToken(user._id, res);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        accessToken,
        user: getSafeUser(user),
      },
      "Login successful",
    ),
  );
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (!token) {
    throw new ApiError(401, "Refresh token missing");
  }

  const stored = await RefreshToken.findOne({
    token,
    revoked: false,
  });

  if (!stored || stored.expiresAt < new Date()) {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  stored.revoked = true;
  await stored.save();

  const accessToken = signAccessToken(stored.userId);

  await issueRefreshToken(stored.userId, res);

  return res.status(200).json(new ApiResponse(200, { accessToken }));
});

const logoutUser = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (token) {
    await RefreshToken.updateOne({ token }, { revoked: true });
  }

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return res.status(200).json(new ApiResponse(200, null, "Logged out"));
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({
    email: email?.trim().toLowerCase(),
  });

  if (user) {
    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);

    await user.save({
      validateBeforeSave: false,
    });
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "If that email exists, a reset link has been sent.",
      ),
    );
});

const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password || password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: {
      $gt: new Date(),
    },
  });

  if (!user) {
    throw new ApiError(400, "Invalid or expired reset token");
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;

  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Password reset successful"));
});

export {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  forgotPassword,
  resetPassword,
};
