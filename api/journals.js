import { connectDB } from "./db.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { title, mood, content } = req.body || {};

    if (
      typeof title !== "string" ||
      typeof mood !== "string" ||
      typeof content !== "string" ||
      !title.trim() ||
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

    const db = await connectDB();

    const result = await db.collection("journals").insertOne({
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

  } catch (error) {
    console.error("Journal API error:", error);

    return res.status(500).json({
      error: "Unable to save journal entry."
    });
  }
}