import express from "express";
import { fetchAssetsForScenes } from "../services/assetService.js";

const router = express.Router();

router.post("/search", async (req, res) => {
  try {
    const { scenes } = req.body;

    if (!Array.isArray(scenes) || scenes.length === 0) {
      return res.status(400).json({ error: "scenes array is required" });
    }

    const assets = await fetchAssetsForScenes(scenes);

    res.json({
      ok: true,
      assets,
    });
  } catch (error) {
    console.error("Asset search error:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

export default router;
