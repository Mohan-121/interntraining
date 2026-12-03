import express from "express";
import { getGeminiClient } from "../config/gemini.js";

const router = express.Router();
const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_MESSAGES = 20;

router.post("/chat", async (req, res) => {
  const { message, history = [] } = req.body ?? {};

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ message: "Enter a message before sending." });
  }
  if (message.trim().length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      message: `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
    });
  }
  if (!Array.isArray(history) || history.length > MAX_HISTORY_MESSAGES) {
    return res.status(400).json({ message: "The conversation history is invalid." });
  }

  const contents = [];
  for (const entry of history) {
    if (
      !entry ||
      !["user", "model"].includes(entry.role) ||
      typeof entry.content !== "string" ||
      !entry.content.trim() ||
      entry.content.length > MAX_MESSAGE_LENGTH
    ) {
      return res.status(400).json({ message: "The conversation history is invalid." });
    }

    contents.push({
      role: entry.role,
      parts: [{ text: entry.content }],
    });
  }
  contents.push({
    role: "user",
    parts: [{ text: message.trim() }],
  });

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      message: "AI is not configured. Add GEMINI_API_KEY to the backend .env file.",
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      contents,
    });
    const reply = response.text?.trim();

    if (!reply) {
      return res.status(502).json({ message: "Gemini returned an empty response. Please try again." });
    }

    return res.json({ reply });
  } catch (error) {
    console.error("Gemini chat request failed:", error);
    return res.status(error?.status === 429 ? 503 : 502).json({
      message:
        error?.status === 429
          ? "Gemini is busy right now. Please try again shortly."
          : "Gemini could not complete your request. Please try again.",
    });
  }
});

export default router;
