import Household from "../models/Household.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";

const getHouseholds = asyncHandler(async (req, res) => {
  const households = await Household.find({
    $or: [{ ownerId: req.user.id }, { "members.userId": req.user.id }],
  });

  return res.status(200).json(new ApiResponse(200, { households }));
});

const createHousehold = asyncHandler(async (req, res) => {
  const household = await Household.create({
    name: req.body.name,
    ownerId: req.user.id,
    members: [
      {
        userId: req.user.id,
        role: "owner",
      },
    ],
    sharedWallets: req.body.sharedWallets || [],
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { household }, "Household created"));
});

export { getHouseholds, createHousehold };
