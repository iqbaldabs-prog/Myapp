
export default async function handler(req, res) {
  const allowedOrigin = "https://iqbaldabs-prog.github.io";

  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");

  if (req.headers.origin !== allowedOrigin) {
    return res.status(403).json({ error: "Origin tidak diizinkan" });
  }

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method tidak diizinkan" });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "API Key belum dikonfigurasi" });
  }

  try {
    const { model, payload } = req.body || {};

    const allowedModels = [
      "gemini-3-flash-preview",
      "gemini-3.1-flash-image"
    ];

    if (!allowedModels.includes(model)) {
      return res.status(400).json({ error: "Model tidak diizinkan" });
    }

    if (!payload || typeof payload !== "object") {
      return res.status(400).json({ error: "Payload tidak valid" });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify(payload)
      }
    );

    const data = await response.json();

    return res.status(response.status).json(data);

  } catch (error) {
    console.error("Gemini backend error:", error);

    return res.status(500).json({
      error: "Terjadi kesalahan pada server AI"
    });
  }
}
