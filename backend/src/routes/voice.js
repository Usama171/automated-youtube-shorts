import express from "express";
import { generateVoiceMp3 } from "../services/ttsService.js";

const router = express.Router();

router.post("/generate", async (req, res) => {
  try {
    const { script } = req.body;

    if (!script) {
      return res.status(400).json({ error: "script is required" });
    }

    const result = await generateVoiceMp3(script);

    res.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    console.error("Voice generation error:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

export default router;
