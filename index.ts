import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "./db.ts"

const app = express();
app.use(cors());
app.use(express.json());

// 1. SIGN UP ROUTE
app.post('/auth/signup', async (req: any, res: any) => {
  const { email, password } = req.body;

  try {
    // RAW SQL: Check if user exists
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // RAW SQL: Insert the new user
    // "RETURNING *" gets us back the user data we just created
    const newUser = await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *',
      [email, hashedPassword]
    );

    // Create Token
    const token = jwt.sign({ id: newUser.rows[0].id }, process.env.JWT_SECRET!);

    res.json({ token, user: newUser.rows[0] });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 2. LOGIN ROUTE
app.post('/auth/login', async (req:any, res: any) => {
  const { email, password } = req.body;

  try {
    // RAW SQL: Find the user
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const user = result.rows[0];

    // Check Password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Create Token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!);

    res.json({ token, user: { id: user.id, email: user.email } });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = parseInt(process.env.PORT || '3000', 10);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});