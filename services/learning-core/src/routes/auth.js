import express from "express";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/User.js";
import { CognitiveProfile } from "../models/CognitiveProfile.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = express.Router();

authRouter.post("/register", asyncHandler(async (req, res) => {
  const { name, email, password, profile } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "name, email and password are required" });
  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ name, email, passwordHash, profile });
  await CognitiveProfile.create({ userId: user._id });
  const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
  return res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, profile: user.profile } });
}));

authRouter.post("/login", asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await user.comparePassword(password))) return res.status(401).json({ error: "Invalid credentials" });
  user.lastLoginAt = new Date();
  await user.save();
  const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
  return res.json({ token, user: { id: user._id, name: user.name, email: user.email, profile: user.profile } });
}));

authRouter.get("/me", requireAuth, asyncHandler(async (req, res) => {
  return res.json({ user: req.user });
}));
