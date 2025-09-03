// precompute.js
import fs from "fs";
import pdf from "pdf-parse";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });

// ✅ Load your PDF
const loadPDF = async () => {
  const dataBuffer = fs.readFileSync("../backend/MaksVisionKB.pdf"); // <--- use your file
  const data = await pdf(dataBuffer);
  return data.text;
};

// Split into chunks
const chunkText = (text, chunkSize = 500) => {
  const chunks = [];
  for (let i = 0; i < text.length; i += chunkSize) {
    chunks.push(text.slice(i, i + chunkSize));
  }
  return chunks;
};

const main = async () => {
  try {
    console.log("📄 Reading KnowledgeBase.pdf...");
    const text = await loadPDF();
    console.log(`✅ Extracted ${text.length} characters`);

    const chunks = chunkText(text, 500);
    console.log(`✅ Split into ${chunks.length} chunks`);

    const embeddings = [];
    for (let i = 0; i < chunks.length; i++) {
      console.log(`🔹 Embedding chunk ${i + 1}/${chunks.length}`);
      const result = await embeddingModel.embedContent(chunks[i]);
      embeddings.push({
        text: chunks[i],
        embedding: result.embedding.values,
      });
    }

    fs.writeFileSync("embeddings.json", JSON.stringify(embeddings, null, 2));
    console.log("✅ Embeddings saved to embeddings.json");
  } catch (err) {
    console.error("❌ Error:", err);
  }
};

main();
