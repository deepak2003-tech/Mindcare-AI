
import { connectDB } from "./db.js";
import { getAuthToken, verifyToken } from "./auth/utils.js";
import { ObjectId } from "mongodb";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({
        error: "Method not allowed"
      });
    }

    // Verify login
    const token = getAuthToken(req);
    const payload = token ? await verifyToken(token) : null;

    if (!payload || !ObjectId.isValid(payload.userId)) {
      return res.status(401).json({
        error: "Please log in first."
      });
    }

    // Check Groq API key
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "AI service is not configured."
      });
    }

    // Get the user's recent mood records
    const db = await connectDB();

    const history = await db.collection("moods")
      .find({
        userId: new ObjectId(payload.userId)
      })
      .sort({ date: -1 })
      .limit(7)
      .toArray();

    if (history.length === 0) {
      return res.status(400).json({
        error: "Please record your mood before requesting analysis."
      });
    }

    const moodSummary = history
      .map(item => `${item.date}: ${item.mood}`)
      .join("\n");

    // Ask Groq AI to analyze mood patterns
    const aiResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          messages: [
            {
              role: "system",
              content: `You are MindCare AI, a supportive wellness companion.

Analyze the user's mood records and provide a gentle reflection.

Return these sections:
1. Mood Pattern
2. Positive Observations
3. Wellness Suggestions

Keep the response friendly, encouraging, and concise.
Do not diagnose mental health conditions.
Do not claim to know the cause of emotions.
Do not make medical recommendations.
If the user has frequent sadness or stress, gently suggest talking to someone they trust or a qualified professional.
Only discuss patterns supported by the records.`
            },
            {
              role: "user",
              content: `Please reflect on these recent mood records:\n${moodSummary}`
            }
          ],
          temperature: 0.5,
          max_tokens: 500
        })
      }
    );

    const result = await aiResponse.json();

    if (!aiResponse.ok) {
      console.error("Groq error:", result);

      return res.status(502).json({
        error: "AI analysis is temporarily unavailable."
      });
    }

    const analysis = result.choices?.[0]?.message?.content;

    if (!analysis) {
      return res.status(502).json({
        error: "AI returned an empty response."
      });
    }

    return res.status(200).json({
      success: true,
      analysis
    });

  } catch (error) {
    console.error("Mood analysis error:", error);

    return res.status(500).json({
      error: "Unable to analyze moods right now."
    });
  }
      }
          
