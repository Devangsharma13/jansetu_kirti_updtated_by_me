const mongoose = require("mongoose");

const ReportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true }, // For the human-readable address
    // ✨ NEW: Fields for map coordinates
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    photoUrl: { type: String },
    voiceNoteUrl: { type: String },
    status: {
      type: String,
      enum: ["Submitted", "In Progress", "Resolved"],
      default: "Submitted",
    },
  },
  {
    timestamps: true, // This automatically adds createdAt and updatedAt fields
  }
);

module.exports = mongoose.model("Report", ReportSchema);