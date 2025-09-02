import dotenv from "dotenv";
dotenv.config();

import express from "express";
import bodyParser from "body-parser";
import OpenAI from "openai";

import { ingestExcel, ingestCSV } from "./services/ingest.js";
import { fetchTableRows, testConnection } from "./services/postgres.js";
import { indexChunk, queryChunks } from "./services/vectorStore.js";

const app = express();
app.use(bodyParser.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// --- Index Excel ---
app.post("/index/excel", async (req, res) => {
  const { filePath } = req.body;
  const count = await ingestExcel(filePath);
  res.send({ status: "Excel indexed", chunks: count });
});

// --- Index CSV ---
app.post("/index/csv", async (req, res) => {
  const { filePath } = req.body;
  const count = await ingestCSV(filePath);
  res.send({ status: "CSV indexed", chunks: count });
});

// --- Index Postgres ---
app.post("/index/postgres", async (req, res) => {
  try {
    const { table } = req.body;
    
    if (!table) {
      return res.status(400).json({ error: "Table name is required" });
    }
    
    const rows = await fetchTableRows(table);
    let counter = 0;
    
    for (const row of rows) {
      const text = JSON.stringify(row);
      const chunks = text.match(/.{1,500}/g) || [text]; // simple chunking
      for (const chunk of chunks) {
        await indexChunk(`pg-${counter++}`, chunk);
      }
    }
    
    res.json({ status: "Postgres indexed", chunks: counter, table });
  } catch (error) {
    console.error('Postgres indexing error:', error.message);
    res.status(500).json({ 
      error: "Failed to index postgres table", 
      details: error.message 
    });
  }
});

// --- Ask questions ---
app.post("/ask", async (req, res) => {
  const { question } = req.body;
  const results = await queryChunks(question, 3);
  const context = results.map(r => r.text).join("\n");

  const chat = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a helpful assistant using the provided context." },
      { role: "user", content: `Context:\n${context}\n\nQuestion: ${question}` },
    ],
  });

  res.send({
    answer: chat.choices[0].message.content,
    sources: results.map(r => ({ id: r.id, score: r.score })),
  });
});

// Test database connection endpoint
app.get("/test-db", async (req, res) => {
  try {
    const isConnected = await testConnection();
    if (isConnected) {
      res.json({ status: "Database connected successfully" });
    } else {
      res.status(500).json({ error: "Database connection failed" });
    }
  } catch (error) {
    res.status(500).json({ error: "Database test failed", details: error.message });
  }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
