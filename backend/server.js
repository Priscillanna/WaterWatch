
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
dotenv.config();


const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);


app.get("/", (req, res) => {
  res.send("Welcome to WaterWatch Backend!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "WaterWatch API is running!"
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`WaterWatch server running on port ${PORT}`);
  });
};

startServer();
