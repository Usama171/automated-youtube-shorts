# Faceless Video Pipeline

Self-hosted pipeline to create AI-generated faceless shorts: **topic → script → voice → visuals → render → (optional) YouTube upload**.

- **n8n** – orchestration (triggers, retries, scheduling)
- **Backend (Node.js)** – script (Gemini), voice (Edge TTS, free), assets (Pexels), subtitles, ffmpeg render
- **Docker Compose** – one command to run everything

## Quick start

*(For **Linux cloud server** with a domain and HTTPS, see [Deploy on a Linux cloud server](#deploy-on-a-linux-cloud-server) below.)*

### 1. Prerequisites

- Docker and Docker Compose
- API keys: [Gemini](https://aistudio.google.com/app/apikey), [Pexels](https://www.pexels.com/api/). Voice uses **Edge TTS** (free, no key).

### 2. Configure backend

```bash
cd backend
cp .env.example .env
# Edit .env and set:
#   GEMINI_API_KEY=...
#   PEXELS_API_KEY=...
#   (Optional: EDGE_TTS_VOICE, EDGE_TTS_LANG for voice)
```

### 3. Run the stack

From the project root (e.g. `c:\Users\muaus\Documents\my-faceless-channel`):

```bash
docker compose up -d --build
```

- **n8n**: http://localhost:5678  
- **Backend**: http://localhost:8080  

### 4. Test the backend

```bash
# Health
curl http://localhost:8080/health

# Script
curl -X POST http://localhost:8080/api/script/generate -H "Content-Type: application/json" -d "{\"topic\":\"Top 5 abandoned cities\",\"style\":\"dramatic\",\"durationSeconds\":45,\"platform\":\"youtube_shorts\"}"

# Then test voice, assets, subtitles, render (see below).
```

### 5. Import the n8n workflow

1. Open n8n: http://localhost:5678  
2. **Workflows** → **Import from File** (or paste JSON)  
3. Select `n8n-workflows/faceless-video-pipeline.json`  
4. Ensure the **Merge** node has **3 inputs** (Voice → input 1, Assets → input 2, Subtitles → input 3). Add an input in the Merge node settings if needed.  
5. Edit **Set Topic** to change the topic, then run with **Execute Workflow**.

Rendered videos are written to `data/renders/` (and visible inside the backend container at `/app/storage/renders`).

---

## After deployment (Nginx + SSL done)

Once the stack is running and **https://n8n.yourdomain.com** works:

1. **Open n8n** – Go to `https://n8n.supersaasai.com` (or your n8n URL). Create the owner account (first user).
2. **Import the workflow** – In n8n: **Workflows** → **Add workflow** → **Import from File** → choose `n8n-workflows/faceless-video-pipeline.json` from your project (or paste its JSON).
3. **Check the Merge node** – Open the **Merge** node; it must have **3 inputs**. Connect **Generate Voice** to input 1, **Search Assets** to input 2, **Generate Subtitles** to input 3. Save.
4. **Run a test** – In **Set Topic**, set a topic (e.g. "Top 5 abandoned cities in the world"). Click **Execute Workflow**. The run should go: Script → Voice, Assets, Subtitles (in parallel) → Merge → Render Video.
5. **Get the video** – Rendered MP4s are in `data/renders/` on the server. To download: `scp user@server:/opt/faceless/my-faceless-channel/data/renders/*.mp4 .` or use your host’s file manager.

If a step fails, open the failed node in n8n to see the error (e.g. missing API key, backend not reachable). Backend is called at `http://backend:8080` from inside Docker; no change needed if both containers are on the same Compose network.

---

## Project structure

```
my-faceless-channel/
├── docker-compose.yml    # n8n + backend
├── .env                  # n8n host/protocol/encryption key
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── .env.example
│   ├── .env              # your API keys (create from .env.example)
│   └── src/
│       ├── app.js
│       ├── config.js
│       ├── routes/       # script, voice, assets, subtitles, render
│       ├── services/     # Gemini, TTS, Pexels, subtitles, ffmpeg
│       └── utils/
├── data/                 # persisted storage (mounted into backend)
│   ├── assets/
│   ├── audio/
│   ├── renders/          # final MP4s
│   ├── subtitles/
│   └── temp/
└── n8n-workflows/
    └── faceless-video-pipeline.json
```

---

## API endpoints (backend)

| Method | Path | Body | Description |
|--------|------|------|-------------|
| GET | `/health` | - | Health check |
| POST | `/api/script/generate` | `topic`, `style`, `durationSeconds`, `platform` | Script + scenes (Gemini) |
| POST | `/api/voice/generate` | `script` | MP3 via Edge TTS (free) |
| POST | `/api/assets/search` | `scenes` (array with `visualQuery`, `durationSec`) | Pexels images per scene |
| POST | `/api/subtitles/generate` | `scenes` (array with `line`, `durationSec`) | SRT file |
| POST | `/api/render/video` | `assets`, `audioPath`, `subtitlePath` | ffmpeg render → MP4 |

---

## Manual test sequence (curl)

After `docker compose up`:

```bash
# 1. Script (save output and use script + scenes in next steps)
curl -X POST http://localhost:8080/api/script/generate -H "Content-Type: application/json" -d "{\"topic\":\"Top 5 abandoned cities\",\"style\":\"dramatic\",\"durationSeconds\":45,\"platform\":\"youtube_shorts\"}"

# 2. Voice (use "script" from step 1)
curl -X POST http://localhost:8080/api/voice/generate -H "Content-Type: application/json" -d "{\"script\":\"Your full script text here...\"}"

# 3. Assets (use "scenes" from step 1)
curl -X POST http://localhost:8080/api/assets/search -H "Content-Type: application/json" -d "{\"scenes\":[{\"index\":1,\"line\":\"...\",\"visualQuery\":\"abandoned city\",\"durationSec\":4}]}"

# 4. Subtitles (same scenes)
curl -X POST http://localhost:8080/api/subtitles/generate -H "Content-Type: application/json" -d "{\"scenes\":[{\"index\":1,\"line\":\"...\",\"durationSec\":4}]}"

# 5. Render (use paths from steps 2, 3, 4 - paths as returned by backend, e.g. /app/storage/...)
curl -X POST http://localhost:8080/api/render/video -H "Content-Type: application/json" -d "{\"assets\":[{\"path\":\"/app/storage/assets/xxx.jpg\",\"durationSec\":4}],\"audioPath\":\"/app/storage/audio/xxx.mp3\",\"subtitlePath\":\"/app/storage/subtitles/xxx.srt\"}"
```

---

## Deploy on a Linux cloud server

Use this when running on a VPS (e.g. Ubuntu/Debian) with a domain.

### 1. Server prep

```bash
# Docker + Compose (Ubuntu/Debian)
sudo apt-get update && sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a644 /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update && sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker $USER
# Log out and back in (or new shell) so docker runs without sudo
```

### 2. Project on the server

```bash
# Clone or upload the project, then:
cd /opt/faceless   # or your path, e.g. ~/my-faceless-channel
```

### 3. Configure env

- **Root `.env`**: set `N8N_HOST`, `N8N_PROTOCOL`, `WEBHOOK_URL` to your domain (e.g. `n8n.yourdomain.com`, `https`, `https://n8n.yourdomain.com/`). Set `N8N_ENCRYPTION_KEY` to a long random string (`openssl rand -hex 32`).
- **`backend/.env`**: copy from `backend/.env.example` and set Gemini, Pexels keys. Voice is free (Edge TTS).

### 4. Nginx + SSL (recommended)

```bash
sudo apt-get install -y nginx certbot python3-certbot-nginx
# Copy and edit the example config (replace n8n.yourdomain.com)
sudo cp nginx/n8n.conf /etc/nginx/sites-available/n8n
sudo sed -i 's/n8n.yourdomain.com/YOUR_REAL_SUBDOMAIN/g' /etc/nginx/sites-available/n8n
sudo ln -s /etc/nginx/sites-available/n8n /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
# Get certificate (Certbot will prompt for domain; or use --domain n8n.yourdomain.com)
sudo certbot --nginx -d n8n.yourdomain.com
```

Then uncomment the HTTPS server block in `/etc/nginx/sites-available/n8n` (and set the correct `ssl_certificate` paths if different), or let Certbot manage the 443 block.

### 5. Start the stack

```bash
cd /opt/faceless
docker compose up -d --build
```

- n8n: https://n8n.yourdomain.com (via Nginx)
- Backend is only used by n8n at `http://backend:8080` inside Docker; no need to expose 8080 publicly unless you want to call APIs from outside.
- n8n is bound to `127.0.0.1:5678` so it is only reachable via Nginx (or locally for debugging).

### 6. Optional: firewall

```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### 7. Persistence and restarts

- Data lives in `./data/` (assets, audio, renders, subtitles, temp). Back it up if needed.
- Containers use `restart: unless-stopped` so they come back after reboot.

---

## Deploying on a VPS with a domain (short)

1. Point a subdomain (e.g. `n8n.yourdomain.com`) to your server.  
2. Put a reverse proxy (Nginx or Traefik) in front of n8n with HTTPS.  
3. In root `.env` set:
   - `N8N_HOST=n8n.yourdomain.com`
   - `N8N_PROTOCOL=https`
   - `WEBHOOK_URL=https://n8n.yourdomain.com/`
4. In the n8n workflow, keep backend URL as `http://backend:8080` (same Docker network).

---

## Next steps (after MVP works)

- **YouTube upload**: add `POST /api/youtube/upload` and a step in n8n (start with `privacyStatus: "private"`).  
- **Topic discovery**: add `POST /api/topic/discover` using YouTube Data API `search.list` for ideas only (do not reuse others’ video/audio).  
- **Postgres + jobs table**: track job status, retries, and history.  
- **Improvements**: background render worker, better subtitle styling (.ass), thumbnail generation.

---

## Cost (approx.)

- Gemini: free tier available; paid usage ~$5/month for moderate use
- Voice (Edge TTS): **free**, no API key
- Pexels: free
- Your server: as per VPS  
Total often **~$10–20/month** vs $29–99/month for tools like FacelessReels.
