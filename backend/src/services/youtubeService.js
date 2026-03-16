import fs from "fs";
import { google } from "googleapis";
import config from "../config.js";

const YOUTUBE_SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
];

function getOAuthClient() {
    return new google.auth.OAuth2(
        config.googleClientId,
        config.googleClientSecret,
        config.googleRedirectUri
    );
}

export function getYouTubeAuthUrl() {
    const oauth2Client = getOAuthClient();

    return oauth2Client.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: YOUTUBE_SCOPES,
    });
}

export async function exchangeCodeForTokens(code) {
    const oauth2Client = getOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
}

function getAuthorizedClientFromRefreshToken() {
    if (!config.youtubeRefreshToken) {
        throw new Error("YOUTUBE_REFRESH_TOKEN is missing");
    }

    const oauth2Client = getOAuthClient();
    oauth2Client.setCredentials({
        refresh_token: config.youtubeRefreshToken,
    });

    return oauth2Client;
}

export async function uploadVideoToYouTube({
                                               videoPath,
                                               title,
                                               description,
                                               tags = [],
                                               privacyStatus = "private",
                                           }) {
    if (!videoPath) {
        throw new Error("videoPath is required");
    }

    if (!fs.existsSync(videoPath)) {
        throw new Error(`Video file not found: ${videoPath}`);
    }

    const auth = getAuthorizedClientFromRefreshToken();

    const youtube = google.youtube({
        version: "v3",
        auth,
    });

    const response = await youtube.videos.insert({
        part: ["snippet", "status"],
        requestBody: {
            snippet: {
                title: title || "Untitled Video",
                description: description || "",
                tags: Array.isArray(tags) ? tags : [],
            },
            status: {
                privacyStatus: privacyStatus || "private",
            },
        },
        media: {
            body: fs.createReadStream(videoPath),
        },
    });

    return {
        videoId: response.data.id,
        url: `https://www.youtube.com/watch?v=${response.data.id}`,
        raw: response.data,
    };
}