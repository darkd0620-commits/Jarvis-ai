

const express = require("express");
const OpenAI = require("openai");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
  res.send("Jarvis is online!");
});

app.post("/ask", async (req, res) => {
  try {
    
let body = req.body;

for (let i = 0; i < 3 && typeof body === "string"; i++) {
  try {
    body = JSON.parse(body);
  } catch {
    break;
  }
}
    

    console.log("Incoming message:", JSON.stringify(body));

    let question =
  body?.message ||
  body?.input ||
  body?.question ||
  "";

if (!question && body && typeof body === "object") {
  for (const key of Object.keys(body)) {
    try {
      const parsed = JSON.parse(key);

      question =
        parsed.message ||
        parsed.input ||
        parsed.question ||
        "";

      if (question) break;
    } catch (e) {}
  }
}

    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        error: "Message is empty",
        received: body
      });
    }

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: question.trim()
    });

    res.json({
      reply: response.output_text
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
  console.log("Jarvis is running!");
});
