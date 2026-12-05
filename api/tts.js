export default async function handler(req, res) {

  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const key = process.env.sk_665a35dbc35484bb341e71c309ee28d1d11d7d94cf8bdec8;

  if (!key) {
    return res.status(500).json({
      error: "ElevenLabs key missing"
    });
  }

  const voice =
    process.env.ELEVENLABS_VOICE_ID ||
    "FZkK3TvQ0pjyDmT8fzIW";

  try {

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voice}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": key,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg"
        },
        body: JSON.stringify({
          text: String(req.body.text || "").slice(0, 2500),
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75
          }
        })
      }
    );

    if (!response.ok) {
      return res.status(500).json({
        error: "Voice service failed"
      });
    }

    const audio = Buffer.from(
      await response.arrayBuffer()
    );

    res.setHeader("Content-Type", "audio/mpeg");
    res.status(200).send(audio);

  } catch (error) {

    res.status(500).json({
      error: "Voice error"
    });

  }
}
