import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";

import {
  getFinancialGoals,
  createFinancialGoal,
  updateFinancialGoal,
  deleteFinancialGoal,
} from "../controllers/goals.controller.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/", getFinancialGoals);

router.post("/", createFinancialGoal);

router.put("/:id", updateFinancialGoal);

router.delete("/:id", deleteFinancialGoal);

export default router;
