import express from "express";
import pool from "../db/index.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { register,login,refresh} from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", authenticate, async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token required" });
    }

    await pool.query(
      "UPDATE refresh_tokens SET revoked = true WHERE token = $1",
      [refreshToken]
    );

    res.json({ message: "Logged out" });
  } catch (err) {
    console.error("LOGOUT ERROR:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


export default router;
