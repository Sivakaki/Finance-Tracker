import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";

import {
  getRecurringTransactions,
  createRecurringTransaction,
  updateRecurringTransaction,
  deleteRecurringTransaction,
} from "../controllers/recurring.controller.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/", getRecurringTransactions);

router.post("/", createRecurringTransaction);

router.patch("/:id", updateRecurringTransaction);

router.delete("/:id", deleteRecurringTransaction);

export default router;
