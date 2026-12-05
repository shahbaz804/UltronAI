export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return res.status(503).json({ error: "ElevenLabs is not configured; browser voice fallback may be used." });
  const voice = process.env.ELEVENLABS_VOICE_ID || "FZkK3TvQ0pjyDmT8fzIW";
  try {
    const text = typeof req.body?.text === "string" ? req.body.text.slice(0, 2500) : "";
    if (!text.trim()) return res.status(400).json({ error: "Text is required." });
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({
        text, model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.5, similarity_boost: 0.75 }
      })
    });
    if (!response.ok) return res.status(502).json({ error: "ElevenLabs voice request failed. Check the API key, voice ID, and account quota." });
    const audio = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(audio);
  } catch {
    return res.status(500).json({ error: "Voice service error." });
  }
}