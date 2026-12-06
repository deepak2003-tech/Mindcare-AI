import { connectDB } from "../db.js";
import { getAuthToken, verifyToken } from "./utils.js";
import { ObjectId } from "mongodb";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const token = getAuthToken(req);

    if (!token) {
      return res.status(401).json({
        error: "Please log in."
      });
    }

    const payload = await verifyToken(token);

    if (!payload || !ObjectId.isValid(payload.userId)) {
      return res.status(401).json({
        error: "Invalid or expired session."
      });
    }

    const db = await connectDB();

    const user = await db.collection("users").findOne(
      { _id: new ObjectId(payload.userId) },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.status(401).json({
        error: "User account not found."
      });
    }

    return res.status(200).json({
      loggedIn: true,
      user: {
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Session check error:", error);

    return res.status(500).json({
      error: "Unable to check login status."
    });
  }
}
