import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";

import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../controllers/budget.controller.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/", getBudgets);

router.post("/", createBudget);

router.put("/:id", updateBudget);

router.delete("/:id", deleteBudget);

export default router;
