export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY is not configured in Vercel Environment Variables." });
  try {
    const incoming = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const messages = incoming.slice(-20).filter(m =>
      m && ["user", "assistant"].includes(m.role) && typeof m.content === "string"
    );
    if (!messages.length || messages[messages.length - 1].role !== "user")
      return res.status(400).json({ error: "Please send a message first." });

    const contents = messages.map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content.slice(0, 4000) }]
    }));
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "You are ULTRON AI, a helpful assistant. Address the user as BROKEN BOSS when natural. Reply in the user's language. Never claim to control a phone action unless it actually happened. Do not request or access the camera or photo gallery." }] },
        contents,
        generationConfig: { maxOutputTokens: 1200, temperature: 0.7 }
      })
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data.error?.message || "Gemini API request failed.";
      const status = response.status === 429 ? 429 : (response.status >= 500 ? 502 : 400);
      return res.status(status).json({ error: message });
    }
    const reply = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "Gemini returned an empty response. Check model access and API quota." });
    return res.status(200).json({ reply });
  } catch {
    return res.status(500).json({ error: "Server error while contacting the Gemini API." });
  }
}
