
import Report from "../models/Report.js";

// Create a new water problem report
export const createReport = async (req, res) => {
  try {
    const {
      citizenName,
      phone,
      area,
      issueType,
      description
    } = req.body;

    // 1. Check all required fields
    if (
      !citizenName ||
      !phone ||
      !area ||
      !issueType ||
      !description
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields."
      });
    }

    // 2. Validate citizen name
    if (citizenName.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 3 characters."
      });
    }

    // 3. Validate phone number
    if (!/^[0-9]{10}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits."
      });
    }

    // 4. Validate locality
    const validLocalities = [
      "Hubli-Gadag Road Railway Colony",
      "Bhavani Nagar",
      "Suvidha Colony",
      "Ram Nagar"
    ];

    if (!validLocalities.includes(area.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid locality."
      });
    }

    // 5. Validate issue type
    const validIssueTypes = [
      "Water Shortage",
      "Pipeline Leakage",
      "Irregular Water Supply",
      "Water Quality Concern"
    ];

    if (!validIssueTypes.includes(issueType)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid water issue type."
      });
    }

    // 6. Validate description
    if (
      description.trim().length < 10 ||
      description.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must contain 10 to 500 characters."
      });
    }

    // 7. Save report in MongoDB
    const newReport = new Report({
      citizenName: citizenName.trim(),
      phone: phone.trim(),
      area: area.trim(),
      issueType,
      description: description.trim()
    });

    const savedReport = await newReport.save();

    // 8. Send success response without exposing phone number
    res.status(201).json({
      success: true,
      message: "Your water problem report was submitted successfully!",
      report: {
        _id: savedReport._id,
        citizenName: savedReport.citizenName,
        area: savedReport.area,
        issueType: savedReport.issueType,
        description: savedReport.description,
        status: savedReport.status,
        createdAt: savedReport.createdAt
      }
    });

  } catch (error) {
    console.error("Create Report Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to submit your report. Please try again."
    });
  }
};


// Get all public community reports
export const getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .select("-phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reports
    });

  } catch (error) {
    console.error("Get Reports Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch community reports."
    });
  }
};


// Get reports submitted by a particular citizen
export const getMyReports = async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone || !/^[0-9]{10}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit phone number."
      });
    }

    const reports = await Report.find({
      phone: phone.trim()
    })
      .select("-phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reports
    });

  } catch (error) {
    console.error("Get My Reports Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch your reports."
    });
  }
};
