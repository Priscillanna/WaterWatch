
import jwt from "jsonwebtoken";
import Report from "../models/Report.js";

// Admin login
export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (
      username !== process.env.ADMIN_USERNAME ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password."
      });
    }

    const token = jwt.sign(
      { role: "admin", username },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Admin login successful!",
      token
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Admin login failed."
    });
  }
};

// Get all complaints for admin
export const getAdminReports = async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch admin reports."
    });
  }
};

// Get dashboard statistics
export const getAdminStats = async (req, res) => {
  try {
    const total = await Report.countDocuments();
    const pending = await Report.countDocuments({ status: "Pending" });
    const inProgress = await Report.countDocuments({ status: "In Progress" });
    const resolved = await Report.countDocuments({ status: "Resolved" });

    res.status(200).json({
      success: true,
      stats: { total, pending, inProgress, resolved }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics."
    });
  }
};

// Update complaint status
export const updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Pending", "In Progress", "Resolved"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status."
      });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Complaint status updated successfully.",
      report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update complaint status."
    });
  }
};
