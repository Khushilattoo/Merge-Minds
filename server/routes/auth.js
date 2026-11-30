import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";
import { validateRegister, validateLogin } from "../utils/validate.js";
import { httpError } from "../utils/httpError.js";

const router = Router();

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt };
}

function makeToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// POST /api/auth/register
router.post("/register", authLimiter, async (req, res) => {
  const { error, value } = validateRegister(req.body);
  if (error) throw httpError(400, error);

  const exists = await User.findOne({ email: value.email });
  if (exists) throw httpError(409, "An account with this email already exists");

  const passwordHash = await bcrypt.hash(value.password, 10);
  const user = await User.create({ name: value.name, email: value.email, passwordHash });
  res.status(201).json({ token: makeToken(user), user: publicUser(user) });
});

// POST /api/auth/login
router.post("/login", authLimiter, async (req, res) => {
  const { error, value } = validateLogin(req.body);
  if (error) throw httpError(400, error);

  const user = await User.findOne({ email: value.email }).select("+passwordHash");
  const ok = user && (await bcrypt.compare(value.password, user.passwordHash));
  // Same message for both cases, so attackers cannot learn which emails exist
  if (!ok) throw httpError(401, "Invalid email or password");

  res.json({ token: makeToken(user), user: publicUser(user) });
});

// POST /api/auth/logout  (the browser deletes the token; there is nothing to clear on the server)
router.post("/logout", (req, res) => {
  res.json({ message: "Logged out" });
});

// GET /api/auth/me
router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

// PUT /api/auth/me  (change your name)
router.put("/me", requireAuth, async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (name.length < 2 || name.length > 60) throw httpError(400, "Name must be 2 to 60 characters");
  req.user.name = name;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

export default router;
