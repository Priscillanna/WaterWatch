
import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    citizenName: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    area: {
      type: String,
      required: true,
      trim: true
    },

    issueType: {
      type: String,
      required: true,
      enum: [
        "Water Shortage",
        "Pipeline Leakage",
        "Irregular Water Supply",
        "Water Quality Concern"
      ]
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved"],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

const Report = mongoose.model("Report", reportSchema);

export default Report;
