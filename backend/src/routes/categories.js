import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";

import {
  getCategories,
  createCategory,
  deleteCategory,
} from "../controllers/categories.controller.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/", getCategories);

router.post("/", createCategory);

router.delete("/:id", deleteCategory);

export default router;
