import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export const optionalAuth = async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
    req.user = await User.findById(decoded.sub || decoded.userId);
  } catch {
    req.user = null;
  }
  return next();
};

export const requireAuth = async (req, res, next) => {
  await optionalAuth(req, res, () => {});
  if (!req.user) return res.status(401).json({ error: "Authentication required" });
  return next();
};
