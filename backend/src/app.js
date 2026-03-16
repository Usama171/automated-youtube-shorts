import express from "express";
import cors from "cors";
import config from "./config.js";
import { ensureDirs } from "./utils/files.js";
import youtubeRoutes from "./routes/youtube.js";

import scriptRoutes from "./routes/script.js";
import voiceRoutes from "./routes/voice.js";
import assetsRoutes from "./routes/assets.js";
import subtitlesRoutes from "./routes/subtitles.js";
import renderRoutes from "./routes/render.js";

const app = express();

await ensureDirs(
  config.baseStorage,
  config.assetsDir,
  config.audioDir,
  config.subtitlesDir,
  config.rendersDir,
  config.tempDir
);

app.use(cors());
app.use(express.json({ limit: "20mb" }));

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "faceless-backend" });
});

app.use("/api/script", scriptRoutes);
app.use("/api/voice", voiceRoutes);
app.use("/api/assets", assetsRoutes);
app.use("/api/subtitles", subtitlesRoutes);
app.use("/api/render", renderRoutes);
app.use("/api/youtube", youtubeRoutes);

app.listen(config.port, () => {
  console.log(`Backend running on port ${config.port}`);
});
