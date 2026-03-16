import dotenv from "dotenv";
dotenv.config();

export default {
  port: process.env.PORT || 8080,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.0-flash",
  edgeTtsVoice: process.env.EDGE_TTS_VOICE || "en-US-AriaNeural",
  edgeTtsLang: process.env.EDGE_TTS_LANG || "en-US",
  pexelsApiKey: process.env.PEXELS_API_KEY,

  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  googleRedirectUri: process.env.GOOGLE_REDIRECT_URI || "http://localhost:8080/api/youtube/oauth/callback",
  youtubeRefreshToken: process.env.YOUTUBE_REFRESH_TOKEN,

  baseStorage: process.env.BASE_STORAGE || "/app/storage",
  assetsDir: process.env.ASSETS_DIR || "/app/storage/assets",
  audioDir: process.env.AUDIO_DIR || "/app/storage/audio",
  subtitlesDir: process.env.SUBTITLES_DIR || "/app/storage/subtitles",
  rendersDir: process.env.RENDERS_DIR || "/app/storage/renders",
  tempDir: process.env.TEMP_DIR || "/app/storage/temp",
};