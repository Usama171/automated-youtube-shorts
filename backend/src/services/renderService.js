import fs from "fs-extra";
import { v4 as uuidv4 } from "uuid";
import ffmpeg from "fluent-ffmpeg";
import config from "../config.js";
import { join } from "../utils/files.js";

/**
 * Escape path for ffmpeg filter (e.g. subtitles=path) - single quotes in path break the filter.
 */
function escapeSubtitlePath(p) {
  return p.replace(/\\/g, "/").replace(/'/g, "'\\''");
}

export async function renderVideo({ assets, audioPath, subtitlePath }) {
  if (!assets?.length) throw new Error("assets are required");
  if (!audioPath) throw new Error("audioPath is required");

  const concatFile = join(config.tempDir, `${uuidv4()}_concat.txt`);
  const outputPath = join(config.rendersDir, `${uuidv4()}.mp4`);

  let concatContent = "";

  for (const asset of assets) {
    const pathEscaped = asset.path.replace(/\\/g, "/").replace(/'/g, "'\\''");
    concatContent += `file '${pathEscaped}'\n`;
    concatContent += `duration ${asset.durationSec || 4}\n`;
  }
  const lastPath = assets[assets.length - 1].path.replace(/\\/g, "/").replace(/'/g, "'\\''");
  concatContent += `file '${lastPath}'\n`;

  await fs.writeFile(concatFile, concatContent, "utf8");

  const subtitleFilterPath = subtitlePath ? escapeSubtitlePath(subtitlePath) : null;
  const scaleCrop = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920";
  const vf = subtitleFilterPath
    ? `${scaleCrop},subtitles='${subtitleFilterPath}'`
    : scaleCrop;

  await new Promise((resolve, reject) => {
    ffmpeg()
      .input(concatFile)
      .inputOptions(["-f", "concat", "-safe", "0"])
      .input(audioPath)
      .outputOptions([
        "-vf",
        vf,
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-shortest",
        "-movflags",
        "+faststart",
      ])
      .save(outputPath)
      .on("end", resolve)
      .on("error", reject);
  });

  return {
    videoPath: outputPath,
  };
}
