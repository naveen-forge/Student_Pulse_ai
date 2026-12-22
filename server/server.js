import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "healthy",
    service: "StudentPulse AI Express Server",
    geminiConfigured: Boolean(GEMINI_API_KEY),
    timestamp: new Date().toISOString()
  });
});

app.post("/api/gemini", async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      return res.status(400).json({ error: "GEMINI_API_KEY is missing in .env" });
    }
    const { prompt, systemInstruction, useSearch, generationConfig } = req.body || {};
    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ error: "prompt is required" });
    }
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

    const payload = {
      contents: [{ parts: [{ text: String(prompt || "") }] }],
      generationConfig: {
        temperature: 0.15,
        topP: 0.85,
        ...(generationConfig && typeof generationConfig === "object" ? generationConfig : {})
      }
    };
    if (systemInstruction) {
      payload.systemInstruction = { parts: [{ text: String(systemInstruction) }] };
    }
    if (useSearch) {
      payload.tools = [{ google_search: {} }];
    }

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: data?.error?.message || "Gemini upstream error", raw: data });
    }
    const text = (data?.candidates?.[0]?.content?.parts || []).map(p => p?.text || "").join("").trim();
    res.json({ text, raw: data });
  } catch (err) {
    res.status(500).json({ error: err?.message || "Internal server error" });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`StudentPulse AI running on http://localhost:${PORT}`);
});
  