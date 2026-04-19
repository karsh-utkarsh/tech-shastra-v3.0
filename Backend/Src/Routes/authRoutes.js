import express from "express";
import { getUserProfile, registerUser, loginUser } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js"; // ← import this

const router = express.Router();

console.log("🔥 AUTH ROUTES FILE LOADED");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getUserProfile);

export default router;