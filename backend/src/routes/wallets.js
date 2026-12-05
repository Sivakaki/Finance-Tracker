import express from "express";
import mongoose from "mongoose";
import verifyJWT from "../middleware/auth.middleware.js";
import {
  getWallet,
  deleteWallet,
  transferWallet,
  createwallet,
} from "../controllers/wallet.controller.js";

const router = express.Router();
router.use(verifyJWT);

router.get("/", getWallet);

router.post("/", createwallet);

router.delete("/:id", deleteWallet);

router.post("/transfer", transferWallet);

export default router;
