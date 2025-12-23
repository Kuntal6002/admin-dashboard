import bcrypt from "bcrypt";
import { v4 as uuid } from "uuid";
import pool from "../db/index.js";
import { generateRefreshToken } from "../utils/tokens.js";
import { generateAccessToken } from "../utils/tokens.js";


export const register = async (req, res) => {
  const { email, password } = req.body;

  // 1️⃣ Validate input
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  // 2️⃣ Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    // 3️⃣ Insert user
    await pool.query(
      "INSERT INTO users (id, email, password_hash) VALUES ($1, $2, $3)",
      [uuid(), email, hashedPassword]
    );

    return res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    // 4️⃣ Handle duplicate email
    if (err.code === "23505") {
      return res.status(409).json({ message: "Email already exists" });
    }

    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};


export const login = async (req, res) => {
  const { email, password } = req.body;

  // 1️⃣ Validate input
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  // 2️⃣ Find user
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const user = result.rows[0];

  // 3️⃣ Compare password
  const isMatch = await bcrypt.compare(password, user.password_hash);

  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // 4️⃣ TEMP success response
  const accessToken = generateAccessToken(user); // You can use this token for authenticated requests
  const refreshToken = generateRefreshToken(); // In real scenarios, store this token in DB or cache
  await pool.query(
  "INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')",
  [uuid(), user.id, refreshToken]
);
  res.json({ accessToken, refreshToken });
};

export const refresh = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ message: "Refresh token required" });
  }

  const result = await pool.query(
    "SELECT * FROM refresh_tokens WHERE token = $1 AND revoked = false",
    [refreshToken]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }

  const storedToken = result.rows[0];

  if (new Date(storedToken.expires_at) < new Date()) {
    return res.status(401).json({ message: "Refresh token expired" });
  }

  // rotate old refresh token
  await pool.query(
    "UPDATE refresh_tokens SET revoked = true WHERE id = $1",
    [storedToken.id]
  );

  const newRefreshToken = generateRefreshToken();

  const accessToken = generateAccessToken({
    id: storedToken.user_id,
    role: "user"
  });

  await pool.query(
    `INSERT INTO refresh_tokens (id, user_id, token, expires_at)
     VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')`,
    [uuid(), storedToken.user_id, newRefreshToken]
  );

  res.json({
    accessToken,
    refreshToken: newRefreshToken
  });
};
