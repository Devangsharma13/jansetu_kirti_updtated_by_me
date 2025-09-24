const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const reportRoutes = require('./routes/reportRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// static folder for uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use('/api', reportRoutes);

// DB Connect
mongoose.connect("mongodb://127.0.0.1:27017/jansetudb");

// Run server
app.listen(5000, () => console.log("Server running on http://localhost:5000"));