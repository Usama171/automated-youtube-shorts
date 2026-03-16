import { EdgeTTS } from "node-edge-tts";
import { v4 as uuidv4 } from "uuid";
import config from "../config.js";
import { join } from "../utils/files.js";

/**
 * Generate voiceover MP3 using Microsoft Edge TTS (free, no API key).
 * Uses node-edge-tts which calls Edge's online TTS service.
 */
export async function generateVoiceMp3(text) {
  if (!text) {
    throw new Error("Text is required for voice generation");
  }

  const fileName = `${uuidv4()}.mp3`;
  const outputPath = join(config.audioDir, fileName);

  const tts = new EdgeTTS({
    voice: config.edgeTtsVoice,
    lang: config.edgeTtsLang,
    outputFormat: "audio-24khz-48kbitrate-mono-mp3",
  });

  await tts.ttsPromise(text, outputPath);

  return {
    audioPath: outputPath,
    fileName,
  };
}
