import express from "express";
import { generateSrtFromScenes } from "../services/subtitleService.js";

const router = express.Router();

router.post("/generate", async (req, res) => {
  try {
    const { scenes } = req.body;

    if (!Array.isArray(scenes) || scenes.length === 0) {
      return res.status(400).json({ error: "scenes array is required" });
    }

    const result = await generateSrtFromScenes(scenes);

    res.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    console.error("Subtitle generation error:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

export default router;
