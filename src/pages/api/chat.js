// src/pages/api/chat.js
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  try {
    const { message, model } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "message is required" });
    }

    // Lista blanca de modelos para Groq
    const ALLOWED_MODELS = [
      "llama-3.1-8b-instant",
      "llama-3.3-70b-versatile",
      "openai/gpt-oss-120b",
      "openai/gpt-oss-20b"
    ];

    const chosenModel = (typeof model === "string" && ALLOWED_MODELS.includes(model))
      ? model
      : "llama-3.1-8b-instant";

    // Log mínimo para debug
    console.log("Chat API [Groq] - model:", chosenModel, "key-prefix:", (process.env.GROQ_API_KEY||"").slice(0,4));

    const headers = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
    };

    

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: chosenModel,
        messages: [
          { role: "system", content: "Experto asesor en servicio al cliente. Responde en el idioma que te escriben de forma clara y directa" },
          { role: "user", content: message },
        ],
        
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Groq API error:", response.status, errText);
      return res.status(500).json({ error: "Groq API failed", details: errText });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content || "Sin respuesta de IA";
    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "Error interno" });
  }
}
