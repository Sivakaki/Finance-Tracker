import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";
import {
  getProfile,
  changeProfile,
  changePassword,
} from "../controllers/user.controller.js";
import { get } from "mongoose";

const router = express.Router();
router.use(verifyJWT);

router.get("/profile", getProfile);

router.put("/profile", changeProfile);

router.put("/change-password", changePassword);

export default router;
