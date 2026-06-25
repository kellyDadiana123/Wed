import { GoogleGenAI, Type } from "@google/genai"; // SDK unificado de Google Gen AI (v2)
import express from "express"; // Framework web para Node.js
import path from "path"; // Utilidad para manejar rutas de archivos
import dotenv from "dotenv"; // Cargador de variables de entorno desde .env
import { createServer as createViteServer } from "vite"; // Servidor de desarrollo Vite para React

// Carga de variables de entorno configuradas localmente
dotenv.config();

// Configuración del servidor
const app = express();
const PORT = 3001; // Cambiado a 3001 para evitar conflictos con otros servicios en el puerto 3000

// Middleware para procesar solicitudes JSON
app.use(express.json());

// Inicialización segura del cliente de Gemini AI
let ai: any = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("✓ El cliente de Gemini se ha inicializado correctamente con la API Key proporcionada.");
  } catch (error) {
    console.error("✗ Error al inicializar el cliente de Gemini:", error);
  }
} else {
  console.log("⚠️ No se encontró una GEMINI_API_KEY válida. Se utilizarán respuestas de demostración dinámicas.");
}

// Función auxiliar para obtener la instancia de AI o retornar nulo si no está configurada
function getAIInstance() {
  if (!ai) {
    return null;
  }
  return ai;
}

// ---------------- RUTAS DE LA API (ENDPOINTS) ----------------

// 1. Estado de Salud y Configuración
app.get("/api/status", (req, res) => {
  res.json({
    ok: true,
    hasApiKey: !!ai,
    message: ai 
      ? "Servidor activo con conexión a Inteligencia Artificial." 
      : "Servidor activo en modo local (sin API Key de Gemini)."
  });
});

// 2. Endpoint del Asistente de Chatbot
app.post("/api/gemini/assistant", async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message) {
    return res.status(400).json({ error: "El mensaje es obligatorio." });
  }

  const client = getAIInstance();
  if (!client) {
    // Respuesta elegante local si no hay conexión o API Key
    const lowercaseMessage = message.toLowerCase();
    let reply = "¡Hola! Estoy en modo demostración. Configura tu GEMINI_API_KEY para hablar en tiempo real. ";
    
    if (lowercaseMessage.includes("platano") || lowercaseMessage.includes("plátano")) {
      reply += "El plátano es excelente para reponer energías y contiene un alto nivel de potasio.";
    } else if (lowercaseMessage.includes("manzana")) {
      reply += "Las manzanas son ricas en pectina y fibra saciante, perfectas para un snack saludable.";
    } else if (lowercaseMessage.includes("vitamina c")) {
      reply += "La vitamina C es un potente antioxidante que fortalece el sistema inmunológico, muy abundante en cítricos como naranjas y kiwis.";
    } else {
      reply += "¿Te gustaría saber más sobre la nutrición de frutas como el aguacate, la manzana o las bayas?";
    }
    
    return res.json({ response: reply });
  }

  try {
    const formattedHistory = history.map((chat: any) => ({
      role: chat.sender === "user" ? "user" : "model",
      parts: [{ text: chat.text }]
    }));

    // Form system prompt to instruct Gemini on its role
    const systemInstruction = 
      "Eres un consultor experto en nutrición botánica y dietista especializado de 'Mundo Frutal'. " +
      "Tu objetivo es dar respuestas claras, científicas, entusiastas y orientadas a la salud sobre frutas, " +
      "vitaminas, batidos, dietas frescas y hábitos saludables. Responde siempre en español, usa un tono " +
      "cercano, apetecible y amigable. Si te preguntan cosas fuera de salud, botánica y nutrición, " +
      "redirige amablemente la conversación hacia los beneficios de las frutas para el bienestar.";

    const contents = [...formattedHistory, { role: "user", parts: [{ text: message }] }];

    const result = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ response: result.text || "Lo siento, no pude procesar la respuesta." });
  } catch (error: any) {
    console.error("Gemini Assistant error:", error);
    res.status(500).json({ 
      error: "Ocurrió un error al procesar tu solicitud con Gemini de forma remota.",
      details: error.message 
    });
  }
});

// 3. Calculator Diet advice endpoint
app.post("/api/gemini/nutrition-advise", async (req, res) => {
  const { age, activity, goal, portionGoal } = req.body;

  const client = getAIInstance();
  if (!client) {
    // Default smart mock response matching goals
    let recommendations = "";
    if (goal === "energy") {
      recommendations = "Te recomendamos priorizar frutas ricas en carbohidratos naturales y potasio como plátanos en tu desayuno, y mangos como snack pre-entrenamiento para sostener tu rendimiento físico.";
    } else if (goal === "recovery") {
      recommendations = "Sugerimos consumir piña (rica en bromelina antiinflamatoria) y frutos rojos cargados de antioxidantes que estimulan la regeneración muscular post-esfuerzo.";
    } else {
      recommendations = "Una equilibrada combinación de naranja valenciana para asegurar tu cuota diaria de Vitamina C y aguacate hass por sus grasas cardiosaludables aportará antioxidantes y saciedad ideal.";
    }

    return res.json({
      text: `¡Felicidades por dar el paso hacia un estilo de vida más saludable! Para tus datos (${age} años, actividad ${activity} y objetivo de ${goal === "energy" ? "Aumentar Energía" : goal === "recovery" ? "Recuperación" : "Salud General"}), un consumo de ${portionGoal} porciones diarias está alineado científicamente. ${recommendations}`
    });
  }

  try {
    const systemInstruction = "Eres un dietista certificado experto de la plataforma Mundo Frutal.";
    const result = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ role: "user", parts: [{ text: 
        `Por favor, genera un informe nutricional ejecutivo y amigable de 3 o 4 oraciones bien formateadas en español ` +
        `para un usuario de ${age} años de edad, nivel de actividad física ${activity} y objetivo dietético de ${goal}. ` +
        `Su meta de porciones de fruta calculada es de ${portionGoal} porciones al día. ` +
        `Debes recomendar frutas específicas ideales para su perfil (por ejemplo: piña para recuperación por bromelina, plátano para energía por potasio, cítricos para inmunidad) ` +
        `y comentar brevemente cuándo es mejor que las consuma. Mantén un tono sumamente fresco, profesional de Mundo Frutal y motivador.`
      }] }],
      config: {
        systemInstruction,
        temperature: 0.75,
      }
    });

    res.json({ text: result.text || "No se ha generado el reporte." });
  } catch (error: any) {
    console.error("Gemini advisor error:", error);
    res.status(500).json({ 
      error: "Error interno del generador AI.",
      details: error.message
    });
  }
});

// 4. Dynamic Dictionary Extension (Returns Structured JSON card)
app.post("/api/gemini/fruit-nutrition", async (req, res) => {
  const { fruitName } = req.body;

  if (!fruitName) {
    return res.status(400).json({ error: "El nombre de la fruta es necesario." });
  }

  const client = getAIInstance();
  if (!client) {
    // Dynamic mock generator based on fruitName
    const formatted = fruitName.trim();
    return res.json({
      name: formatted,
      scientificName: `${formatted} domestica`,
      category: "Exótica / Tropical",
      description: `La fruta ${formatted} es una deliciosa opción natural que proporciona hidratación, fibra y vitaminas esenciales para complementar una alimentación balanceada y saludable.`,
      nutrients: ["Vitaminas", "Minerales"],
      nutritionalValue: 75,
      fact: "Modo Demostración: Para extraer valores científicos reales sobre cualquier fruta exótica mediante IA, activa tu GEMINI_API_KEY."
    });
  }

  try {
    const result = await client.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ role: "user", parts: [{ text: `Proporciona información nutricional y científica en formato JSON estructurado en español sobre la fruta llamada: "${fruitName}". Responde estrictamente con la estructura JSON solicitada.` }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["name", "scientificName", "category", "description", "nutrients", "nutritionalValue", "fact"],
          properties: {
            name: { type: Type.STRING },
            scientificName: { type: Type.STRING },
            category: { type: Type.STRING },
            description: { type: Type.STRING },
            nutrients: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            nutritionalValue: { type: Type.INTEGER },
            fact: { type: Type.STRING }
          }
        },
        temperature: 0.2
      }
    });

    const data = JSON.parse(result.text?.trim() || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Gemini Fruit Creator Error:", error);
    res.status(500).json({ 
      error: "No pudimos generar los datos de la fruta.", 
      details: error.message 
    });
  }
});

// ---------------- VITE MIDDLEWARE SETUP ----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("✓ Running Vite in Development Mode");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("✓ Running in Production static mode served from /dist");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 El servidor de Mundo Frutal está corriendo en http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("❌ Error al iniciar el servidor:", error);
});
