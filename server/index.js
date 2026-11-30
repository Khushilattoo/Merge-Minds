import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import dns from "node:dns";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add it to server/.env");
  process.exit(1);
}
dns.setServers(["8.8.8.8", "1.1.1.1"]);
await connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  if (!process.env.AI_API_KEY) console.log("AI_API_KEY not set: running in DEMO MODE (no real AI)");
});
