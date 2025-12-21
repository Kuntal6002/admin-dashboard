import app from './app.js';
import dotenv from 'dotenv';
import pool from './db/index.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

pool.query("SELECT 1")
.then(() => {
  console.log("Database connected successfully.");
})
.catch((err) => {
  console.error("Database connection error:", err);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
