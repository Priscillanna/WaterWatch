import express from "express";

import {
  createReport,
  getReports,
  getMyReports
} from "../controllers/reportController.js";

const router = express.Router();

router.post("/", createReport);
router.get("/my", getMyReports);
router.get("/", getReports);

export default router;