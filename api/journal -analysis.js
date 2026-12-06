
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

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "AI service is not configured."
      });
    }

    const { journalId } = req.body || {};

    if (!journalId || !ObjectId.isValid(journalId)) {
      return res.status(400).json({
        error: "Please select a valid journal entry."
      });
    }

    // Find only this user's journal entry
    const db = await connectDB();

    const entry = await db.collection("journals").findOne({
      _id: new ObjectId(journalId),
      userId: new ObjectId(payload.userId)
    });

    if (!entry) {
      return res.status(404).json({
        error: "Journal entry not found."
      });
    }

    if (
      typeof entry.title !== "string" ||
      typeof entry.content !== "string" ||
      !entry.content.trim()
    ) {
      return res.status(400).json({
        error: "This journal entry has no content to analyze."
      });
    }

    // Analyze journal using Groq AI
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
              content: `You are MindCare AI, a supportive journaling companion.

Reflect on the emotional tone of the journal entry.

Provide these sections:
1. Emotional Tone: Describe the tone as positive, neutral, difficult, or mixed, with a brief explanation.
2. Key Themes: Mention themes clearly present in the writing.
3. Supportive Reflection: Offer a kind, non-judgmental reflection.
4. Gentle Suggestions: Offer 2 or 3 practical, low-pressure wellness suggestions.

Important:
- Do not diagnose mental health conditions.
- Do not assume feelings or causes that are not expressed.
- Do not judge the writer.
- Do not make medical recommendations.
- Never describe this as a clinical sentiment assessment.
- If distress is expressed, respond compassionately and encourage reaching out to a trusted person or qualified professional when appropriate.
- Keep the response concise and supportive.`
            },
            {
              role: "user",
              content: `Journal title: ${entry.title}\nJournal content:\n${entry.content.slice(0, 10000)}`
            }
          ],
          temperature: 0.5,
          max_tokens: 600
        })
      }
    );

    const result = await aiResponse.json();

    if (!aiResponse.ok) {
      console.error("Groq journal analysis error:", result);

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
    console.error("Journal analysis error:", error);

    return res.status(500).json({
      error: "Unable to analyze journal right now."
    });
  }
                                  }


      
