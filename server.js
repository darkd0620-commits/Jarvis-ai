

const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

app.get("/", (req, res) => {
  res.send("Jarvis is online!");
});

function getQuestion(body) {
  for (let i = 0; i < 5; i++) {
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
        continue;
      } catch {
        return body.trim();
      }
    }

    if (body && typeof body === "object") {
      const direct =
        body.message ||
        body.input ||
        body.question ||
        body.content;

      if (typeof direct === "string" && direct.trim()) {
        return direct.trim();
      }

      let found = false;

      for (const [key, value] of Object.entries(body)) {
        try {
          const parsedKey = JSON.parse(key);
          if (parsedKey && typeof parsedKey === "object") {
            body = parsedKey;
            found = true;
            break;
          }
        } catch {}

        if (typeof value === "string" && value.trim()) {
          try {
            body = JSON.parse(value);
            found = true;
            break;
          } catch {
            return value.trim();
          }
        }
      }

      if (found) continue;
    }

    return "";
  }

  return "";
}

app.post("/ask", async (req, res) => {
  try {
    const question = getQuestion(req.body);

    console.log("Question:", question);

    if (!question) {
      return res.status(400).json({
        error: "Message is empty"
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: question
    });

    res.json({
      reply: response.text || "Jarvis could not generate a reply."
    });

  } catch (error) {
    console.error("Jarvis Error:", error.message);

    res.status(500).json({
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

