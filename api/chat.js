export default async function handler(req, res) {

  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const key = process.env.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;

  if (!key) {
    return res.status(500).json({
      error: "OpenAI API key missing"
    });
  }

  try {

    const messages = req.body.messages || [];

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are ULTRON AI. Address your owner as BROKEN BOSS. Reply in the user's language. You are a helpful female-voiced personal assistant. Never claim to control a phone action unless it actually happened. Never access camera or gallery."
            },
            ...messages.slice(-12)
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: data.error?.message || "AI error"
      });
    }

    res.status(200).json({
      reply: data.choices[0].message.content
    });

  } catch (error) {

    res.status(500).json({
      error: "Server error"
    });

  }
}
