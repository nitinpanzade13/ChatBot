import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ✅ Load precomputed embeddings
let embeddings = [];
try {
  embeddings = JSON.parse(fs.readFileSync("embeddings.json", "utf-8"));
  console.log("Embeddings loaded!");
} catch (err) {
  console.error("❌ Could not load embeddings:", err.message);
}

// Cosine similarity
function cosineSimilarity(vecA, vecB) {
  let dot = 0.0, normA = 0.0, normB = 0.0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    // 1️⃣ Embed user query
    const embedModel = genAI.getGenerativeModel({ model: "text-embedding-004" });
    const queryEmbedding = (await embedModel.embedContent(message)).embedding.values;

    // 2️⃣ Find top-3 most relevant chunks
    const ranked = embeddings
      .map((e) => ({
        text: e.text,
        score: cosineSimilarity(queryEmbedding, e.embedding),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const context = ranked.map((r) => r.text).join("\n");

    // 3️⃣ Ask Gemini with context
    const chatModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `
You are a customer support chatbot for MaksVision.
Answer ONLY using the knowledge base context below.
If you don’t know, say: "I’m sorry, I don’t have that information right now."

Context:
${context}

User Question: ${message}
    `;

    const result = await chatModel.generateContent(prompt);
    res.json({ reply: result.response.text() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
