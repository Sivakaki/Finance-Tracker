import express from "express";
import verifyJWT from "../middleware/auth.middleware.js";

import { getAnalyticsSummary } from "../controllers/analytics.controller.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/summary", getAnalyticsSummary);

export default router;
