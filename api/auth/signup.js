import { connectDB } from "../db.js";
import bcrypt from "bcryptjs";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        error: "Enter your name, valid email and a password of 8–72 characters."
      });
    }

    const db = await connectDB();
    const users = db.collection("users");

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await users.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        error: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await users.insertOne({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      createdAt: new Date()
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully!"
    });

  } catch (error) {
    console.error("Signup error:", error);

    return res.status(500).json({
      error: "Unable to create account. Please try again."
    });
  }
}
