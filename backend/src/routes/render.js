import express from "express";
import { renderVideo } from "../services/renderService.js";

const router = express.Router();

router.post("/video", async (req, res) => {
  try {
    const { assets, audioPath, subtitlePath } = req.body;

    if (!Array.isArray(assets) || assets.length === 0) {
      return res.status(400).json({ error: "assets are required" });
    }
    if (!audioPath) {
      return res.status(400).json({ error: "audioPath is required" });
    }
    if (!subtitlePath) {
      return res.status(400).json({ error: "subtitlePath is required" });
    }

    const result = await renderVideo({
      assets,
      audioPath,
      subtitlePath,
    });

    res.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    console.error("Render error:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

export default router;
