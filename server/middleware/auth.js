import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Put this before any route that needs a logged-in user.
// It reads the token from the "Authorization: Bearer <token>" header.
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Please log in first" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: "Account not found. Please log in again" });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Your session is invalid or expired. Please log in again" });
  }
}
