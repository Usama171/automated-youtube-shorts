import fs from "fs-extra";
import { v4 as uuidv4 } from "uuid";
import config from "../config.js";
import { join } from "../utils/files.js";

function toSrtTime(seconds) {
  const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const secs = String(Math.floor(seconds % 60)).padStart(2, "0");
  const ms = String(Math.floor((seconds % 1) * 1000)).padStart(3, "0");
  return `${hrs}:${mins}:${secs},${ms}`;
}

export async function generateSrtFromScenes(scenes = []) {
  let current = 0;
  let srt = "";

  scenes.forEach((scene, idx) => {
    const start = current;
    const end = current + (scene.durationSec || 4);

    srt += `${idx + 1}\n`;
    srt += `${toSrtTime(start)} --> ${toSrtTime(end)}\n`;
    srt += `${(scene.line || "").replace(/\n/g, " ")}\n\n`;

    current = end;
  });

  const fileName = `${uuidv4()}.srt`;
  const subtitlePath = join(config.subtitlesDir, fileName);

  await fs.writeFile(subtitlePath, srt, "utf8");

  return {
    subtitlePath,
    fileName,
  };
}
