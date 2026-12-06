import { connectDB } from "./db.js";
import { getAuthToken, verifyToken } from "./auth/utils.js";
import { ObjectId } from "mongodb";

export default async function handler(req, res) {
  try {
    // Verify login session
    const token = getAuthToken(req);
    const payload = token ? await verifyToken(token) : null;

    if (!payload || !ObjectId.isValid(payload.userId)) {
      return res.status(401).json({
        error: "Please log in first."
      });
    }

    const db = await connectDB();
    const journals = db.collection("journals");
    const userId = new ObjectId(payload.userId);

    // Save journal entry
    if (req.method === "POST") {
      const { title, mood, content } = req.body || {};

      if (
        typeof title !== "string" ||
        typeof mood !== "string" ||
        typeof content !== "string" ||
        !title.trim() ||
        !mood.trim() ||
        !content.trim()
      ) {
        return res.status(400).json({
          error: "Please provide a title, mood and journal entry."
        });
      }

      if (
        title.length > 150 ||
        mood.length > 50 ||
        content.length > 10000
      ) {
        return res.status(400).json({
          error: "Journal entry is too long."
        });
      }

      const result = await journals.insertOne({
        userId,
        title: title.trim(),
        mood: mood.trim(),
        content: content.trim(),
        createdAt: new Date()
      });

      return res.status(201).json({
        success: true,
        message: "Journal saved successfully!",
        id: result.insertedId
      });
    }

    // Get only this user's journal entries
    if (req.method === "GET") {
      const entries = await journals
        .find({ userId })
        .sort({ createdAt: -1 })
        .toArray();

      return res.status(200).json({
        entries
      });
    }

    // Delete only this user's journal entry
    if (req.method === "DELETE") {
      const id = req.query?.id;

      if (typeof id !== "string" || !ObjectId.isValid(id)) {
        return res.status(400).json({
          error: "Invalid journal entry ID."
        });
      }

      const result = await journals.deleteOne({
        _id: new ObjectId(id),
        userId
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({
          error: "Journal entry not found."
        });
      }

      return res.status(200).json({
        success: true,
        message: "Journal deleted successfully."
      });
    }

    return res.status(405).json({
      error: "Method not allowed"
    });

  } catch (error) {
    console.error("Journal API error:", error);

    return res.status(500).json({
      error: "Unable to process journal request."
    });
  }
}
