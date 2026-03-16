import axios from "axios";
import fs from "fs-extra";
import { v4 as uuidv4 } from "uuid";
import config from "../config.js";
import { join } from "../utils/files.js";

async function downloadFile(url, outputPath) {
  const response = await axios.get(url, { responseType: "stream" });
  const writer = fs.createWriteStream(outputPath);

  await new Promise((resolve, reject) => {
    response.data.pipe(writer);
    writer.on("finish", resolve);
    writer.on("error", reject);
  });
}

export async function fetchAssetsForScenes(scenes = []) {
  const results = [];

  for (const scene of scenes) {
    const searchResp = await axios.get("https://api.pexels.com/v1/search", {
      headers: {
        Authorization: config.pexelsApiKey,
      },
      params: {
        query: scene.visualQuery,
        per_page: 1,
        orientation: "portrait",
      },
    });

    const photo = searchResp.data?.photos?.[0];

    if (!photo?.src?.large2x) {
      throw new Error(`No asset found for query: ${scene.visualQuery}`);
    }

    const fileName = `${uuidv4()}.jpg`;
    const outputPath = join(config.assetsDir, fileName);

    await downloadFile(photo.src.large2x, outputPath);

    results.push({
      sceneIndex: scene.index,
      type: "image",
      path: outputPath,
      durationSec: scene.durationSec || 4,
      query: scene.visualQuery,
    });
  }

  return results;
}
