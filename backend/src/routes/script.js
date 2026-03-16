import express from "express";
import { generateScriptFromTopic } from "../services/geminiService.js";

const router = express.Router();

router.post("/generate", async (req, res) => {
  try {
    const {
      topic,
      style = "dramatic",
      durationSeconds = 45,
      platform = "youtube_shorts",
    } = req.body;

    if (!topic) {
      return res.status(400).json({ error: "topic is required" });
    }

    const result = await generateScriptFromTopic({
      topic,
      style,
      durationSeconds,
      platform,
    });

    res.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    console.error("Script generation error:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

export default router;
