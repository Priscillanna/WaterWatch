
import express from "express";

import {
  adminLogin,
  getAdminReports,
  getAdminStats,
  updateReportStatus
} from "../controllers/adminController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Public login
router.post("/login", adminLogin);

// Protected admin routes
router.get("/reports", authMiddleware, getAdminReports);
router.get("/stats", authMiddleware, getAdminStats);
router.patch("/reports/:id/status", authMiddleware, updateReportStatus);

export default router;
