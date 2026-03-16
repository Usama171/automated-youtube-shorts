import { GoogleGenAI } from "@google/genai";
import config from "../config.js";

const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

export async function generateScriptFromTopic({
  topic,
  style = "dramatic",
  durationSeconds = 45,
  platform = "youtube_shorts",
}) {
  const prompt = `You are creating a ${platform} faceless video.

Return ONLY valid JSON with this exact structure (no markdown, no code fence):
{
  "title": "string",
  "hook": "string",
  "script": "string",
  "description": "string",
  "tags": ["string"],
  "scenes": [
    {
      "index": 1,
      "line": "string",
      "visualQuery": "string",
      "durationSec": 4
    }
  ]
}

Requirements:
- Topic: ${topic}
- Tone/style: ${style}
- Total duration: about ${durationSeconds} seconds
- 8 to 12 scenes
- Each scene line should be short and voiceover-friendly
- Make it original, concise, and engaging
- Include SEO-friendly title, description, and tags`;

  const response = await ai.models.generateContent({
    model: config.geminiModel,
    contents: prompt,
    config: {
      temperature: 0.7,
    },
  });

  const text = response?.text?.trim();

  if (!text) {
    throw new Error("No script response returned from Gemini");
  }

  // Strip markdown code block if present
  let jsonStr = text;
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlock) {
    jsonStr = codeBlock[1].trim();
  }

  try {
    return JSON.parse(jsonStr);
  } catch (e) {
    throw new Error(`Gemini returned invalid JSON: ${text.slice(0, 200)}...`);
  }
}
