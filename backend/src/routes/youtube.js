import express from "express";
import {
    getYouTubeAuthUrl,
    exchangeCodeForTokens,
    uploadVideoToYouTube,
} from "../services/youtubeService.js";

const router = express.Router();

router.get("/oauth/start", async (req, res) => {
    try {
        const url = getYouTubeAuthUrl();
        res.json({
            ok: true,
            authUrl: url,
        });
    } catch (error) {
        console.error("YouTube OAuth start error:", error);
        res.status(500).json({
            ok: false,
            error: error.message,
        });
    }
});

router.get("/oauth/callback", async (req, res) => {
    try {
        const { code } = req.query;

        if (!code) {
            return res.status(400).json({
                ok: false,
                error: "code is required",
            });
        }

        const tokens = await exchangeCodeForTokens(code);

        res.json({
            ok: true,
            message: "Save the refresh_token in your .env as YOUTUBE_REFRESH_TOKEN",
            tokens,
        });
    } catch (error) {
        console.error("YouTube OAuth callback error:", error);
        res.status(500).json({
            ok: false,
            error: error.message,
        });
    }
});

router.post("/upload", async (req, res) => {
    try {
        const {
            videoPath,
            title,
            description,
            tags,
            privacyStatus,
        } = req.body;

        if (!videoPath) {
            return res.status(400).json({
                ok: false,
                error: "videoPath is required",
            });
        }

        const result = await uploadVideoToYouTube({
            videoPath,
            title,
            description,
            tags,
            privacyStatus,
        });

        res.json({
            ok: true,
            videoId: result.videoId,
            url: result.url,
        });
    } catch (error) {
        console.error("YouTube upload error:", error);
        res.status(500).json({
            ok: false,
            error: error.message,
        });
    }
});

export default router;