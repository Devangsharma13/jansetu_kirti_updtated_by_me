const express = require("express");
const multer = require("multer");
const Report = require("../models/Report"); // Make sure this path is correct

const router = express.Router();

// Multer setup remains the same
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '-' + file.originalname);
  },
});
const upload = multer({ storage: storage });

// ✨ NEW: GET route to fetch all reports
router.get("/reports", async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 }); // Get newest first
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔧 MODIFIED: POST route to save more data
router.post(
  "/report",
  upload.fields([{ name: "photo", maxCount: 1 }, { name: "voice", maxCount: 1 }]),
  async (req, res) => {
    try {
      // 🔧 MODIFIED: Get new fields from the request body
      const { title, description, location, latitude, longitude } = req.body;

      const report = new Report({
        title,
        description,
        location, // This is now the human-readable address
        latitude,
        longitude,
        photoUrl: req.files["photo"] ? req.files["photo"][0].path : null,
        voiceNoteUrl: req.files["voice"] ? req.files["voice"][0].path : null,
      });

      await report.save();
      // Send back the full report object so the frontend can display it instantly
      res.status(201).json({ message: "Report submitted successfully", report });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;    