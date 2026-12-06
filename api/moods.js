
import { connectDB } from "./db.js";
import { getAuthToken, verifyToken } from "./auth/utils.js";
import { ObjectId } from "mongodb";

const allowedMoods = [
  "Happy",
  "Calm",
  "Okay",
  "Sad",
  "Stressed"
];

export default async function handler(req, res) {
  try {
    // Verify login
    const token = getAuthToken(req);
    const payload = token ? await verifyToken(token) : null;

    if (!payload || !ObjectId.isValid(payload.userId)) {
      return res.status(401).json({
        error: "Please log in first."
      });
    }

    const db = await connectDB();
    const moods = db.collection("moods");
    const userId = new ObjectId(payload.userId);

    // Save or update today's mood
    if (req.method === "POST") {
      const { mood, date } = req.body || {};

      if (
        !allowedMoods.includes(mood) ||
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
      ) {
        return res.status(400).json({
          error: "Please provide a valid mood and date."
        });
      }

      const result = await moods.updateOne(
        { userId, date },
        {
          $set: {
            mood,
            updatedAt: new Date()
          },
          $setOnInsert: {
            userId,
            date,
            createdAt: new Date()
          }
        },
        { upsert: true }
      );

      return res.status(200).json({
        success: true,
        message: "Mood saved successfully!"
      });
    }

    // Get mood history for logged-in user
    if (req.method === "GET") {
      const history = await moods
        .find({ userId })
        .sort({ date: -1 })
        .limit(30)
        .toArray();

      return res.status(200).json({
        history
      });
    }

    return res.status(405).json({
      error: "Method not allowed"
    });

  } catch (error) {
    console.error("Mood API error:", error);

    return res.status(500).json({
      error: "Unable to process mood request."
    });
  }
        }
        
