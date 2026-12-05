export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({
      error: "API key is not configured"
    });
  }

  try {
    const { message } = req.body || {};

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      return res.status(400).json({
        error: "Please enter a message under 2000 characters."
      });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          messages: [
            {
              role: "system",
              content:
                "You are MindCare AI, a kind and supportive mental wellness companion. Listen without judgment, offer general emotional support and simple wellbeing suggestions. You are not a therapist and must not diagnose or replace professional care. If someone may be in immediate danger or considering self-harm, encourage them to contact emergency services and a trusted person immediately. Keep responses clear and compassionate."
            },
            {
              role: "user",
              content: message.trim()
            }
          ],
          temperature: 0.7,
          max_completion_tokens: 500
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API error:", data);
      return res.status(502).json({
        error: "AI service is temporarily unavailable."
      });
    }

    return res.status(200).json({
      reply: data.choices?.[0]?.message?.content ||
        "I'm here to listen. Could you tell me more?"
    });

  } catch (error) {
    console.error("Chat API error:", error);

    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
}
