import dotenv from "dotenv";
dotenv.config();

import express from "express";
import bodyParser from "body-parser";
import OpenAI from "openai";
import cors from "cors";

import { ingestExcel, ingestCSV } from "./services/ingest.js";
import { testConnection, addRecord, fetchTableRows } from "./services/postgres.js";
import { indexChunk, queryChunks } from "./services/vectorStore.js";

const app = express();
app.use(cors());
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
    
    // Fetch all rows from the specified table
    const rows = await fetchTableRows(table);
    
    // Index each row as a chunk
    let indexedCount = 0;
    for (const row of rows) {
      try {
        // Convert row to text format for indexing
        const rowText = Object.entries(row)
          .map(([key, value]) => `${key}: ${value}`)
          .join(', ');
        
        const rowId = row.id || row.ID || Object.values(row)[0] || `row_${indexedCount}`;
        await indexChunk(rowId, rowText);
        indexedCount++;
      } catch (indexError) {
        console.error(`Failed to index row:`, indexError.message);
        // Continue with other rows even if one fails
      }
    }
    
    res.json({ 
      status: "Postgres table indexed successfully", 
      table: table,
      rowsIndexed: indexedCount,
      totalRows: rows.length
    });
  } catch (error) {
    console.error('Postgres indexing error:', error.message);
    res.status(500).json({ 
      error: "Failed to index postgres table", 
      details: error.message 
    });
  }
});

// --- Ask questions and handle database operations ---
app.post("/ask", async (req, res) => {
  const { question } = req.body;
  
  try {
    // First, try to detect if this is a database operation
    const operationResult = await handleDatabaseOperation(question);
    if (operationResult) {
      return res.json(operationResult);
    }
    
    // If not a database operation, proceed with normal question answering
    const results = await queryChunks(question, 3);
    const context = results.map(r => r.text).join("\n");

    const chat = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful assistant using the provided context." },
        { role: "user", content: `Context:\n${context}\n\nQuestion: ${question}` },
      ],
    });

    res.json({
      answer: chat.choices[0].message.content
    });
  } catch (error) {
    console.error('Error in /ask endpoint:', error);
    res.status(500).json({ 
      error: "Failed to process request", 
      details: error.message 
    });
  }
});

// Function to detect and handle database operations
async function handleDatabaseOperation(question) {
  const lowerQuestion = question.toLowerCase();
  
  // Check if it's an "add" operation
  if (lowerQuestion.includes('add') || lowerQuestion.includes('insert') || lowerQuestion.includes('create')) {
    try {
      // Use AI to parse the natural language into structured data
      const parsedData = await parseAddOperation(question);
      if (parsedData) {
        const newRecord = await addRecord(parsedData.table, parsedData.data);
        return {
          operation: "add_record",
          success: true,
          message: `Successfully added new record to ${parsedData.table}`,
          newRecord: newRecord,
          table: parsedData.table
        };
      }
    } catch (error) {
      return {
        operation: "add_record",
        success: false,
        error: error.message,
        message: "Failed to add record. Please check your request format."
      };
    }
  }
  
  // Not a database operation
  return null;
}

// Function to parse natural language add operations using AI
async function parseAddOperation(question) {
  try {
    const chat = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a database operation parser. Parse the user's request to add a record into JSON format.

Return ONLY a JSON object with this exact structure:
{
  "table": "table_name",
  "data": {
    "column1": "value1",
    "column2": "value2"
  }
}

If you can't determine the table or data, return null.`
        },
        {
          role: "user",
          content: question
        }
      ],
      temperature: 0.1
    });
    
    const response = chat.choices[0].message.content.trim();
    
    // Try to parse the JSON response
    if (response.startsWith('{') && response.endsWith('}')) {
      const parsed = JSON.parse(response);
      if (parsed.table && parsed.data && typeof parsed.data === 'object') {
        return parsed;
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error parsing add operation:', error);
    return null;
  }
}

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
