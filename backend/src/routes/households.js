import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";

import {
  getHouseholds,
  createHousehold,
} from "../controllers/households.controller.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/", getHouseholds);

router.post("/", createHousehold);

export default router;
