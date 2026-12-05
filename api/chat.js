export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(500).json({ error: "OPENAI_API_KEY is not configured in deployment environment variables." });
  try {
    const incoming = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const messages = incoming.slice(-20).filter(m =>
      m && ["user", "assistant"].includes(m.role) && typeof m.content === "string"
    ).map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
    if (!messages.length || messages[messages.length - 1].role !== "user")
      return res.status(400).json({ error: "Please send a message first." });
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [{ role: "system", content: "You are ULTRON AI, a helpful assistant. Address the user as BROKEN BOSS when natural. Reply in the user's language. Never claim to control a phone action unless it actually happened. Do not request or access the camera or photo gallery." }, ...messages],
        max_tokens: 1200
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status >= 500 ? 502 : 400).json({ error: data.error?.message || "AI provider request failed." });
    return res.status(200).json({ reply: data.choices?.[0]?.message?.content || "I couldn't generate a response." });
  } catch {
    return res.status(500).json({ error: "Server error while contacting the AI provider." });
  }
}