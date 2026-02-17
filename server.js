const express = require("express");
const OpenAI = require("openai");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

/**
 * CORS:
 * - Para que funcione desde cualquier red/origen mientras estás integrando.
 * - En producción puedes restringir "origin" a tu dominio.
 */
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json());

/**
 * OpenAI client usando la variable de entorno (Render/Railway la ponen en Environment Variables)
 */
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/generar-corrido", async (req, res) => {
  try {
    const { historia } = req.body;

    if (!historia || typeof historia !== "string" || !historia.trim()) {
      return res.status(400).json({ error: "Debes enviar una historia válida" });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Eres un compositor profesional de corridos mexicanos modernos. Escribe en español mexicano, tono emotivo y realista. Evita violencia explícita. Estructura: 2 estrofas + coro + 2 estrofas + coro final.",
        },
        {
          role: "user",
          content: `Crea un corrido basado en esta historia:\n${historia.trim()}` 
        },
      ],
      temperature: 0.9,
    });

    const corrido = completion.choices?.[0]?.message?.content || "";

    if (!corrido) {
      return res.status(500).json({ error: "No se recibió letra del modelo" });
    }

    res.json({ corrido });
  } catch (error) {
    console.error("Error OpenAI:", error);
    res.status(500).json({ error: "Error generando corrido" });
  }
});

/**
 * ✅ IMPORTANTE para Render/Railway:
 * - Ellos asignan el puerto en process.env.PORT
 * - Debe escuchar en 0.0.0.0
 */
const PORT = process.env.PORT || 3001;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});