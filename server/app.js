import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.js";
import reviewRoutes from "./routes/reviews.js";
import aiRoutes from "./routes/ai.js";
import githubRoutes from "./routes/github.js";
import dashboardRoutes from "./routes/dashboard.js";
import learningRoutes from "./routes/learning.js";
import demoRoutes from "./routes/demo.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

// On hosting services the app sits behind a proxy; this makes rate limiting see the real IP
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "650kb" })); // request-size limit

app.get("/api/health", (req, res) => {
  res.json({ message: "MergeMind server is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/github", githubRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/learning", learningRoutes);
app.use("/api", demoRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
