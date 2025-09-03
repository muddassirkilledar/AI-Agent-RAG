import dotenv from "dotenv";
dotenv.config();

import express from "express";
import bodyParser from "body-parser";
import OpenAI from "openai";
import cors from "cors";

// Import service modules
import { ingestExcel, ingestCSV } from "./services/ingest.js";
import { testConnection, fetchTableRows, addRecord } from "./services/postgres.js";
import { 
  indexChunk, 
  queryChunks, 
  initializeVectorStore, 
  clearVectorStore, 
  getVectorStoreCount 
} from "./services/vectorStore.js";

// ==================== SERVER SETUP ====================

const app = express();
app.use(cors());
app.use(bodyParser.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Initialize vector store table on server startup
 */
async function initializeApp() {
  try {
    await initializeVectorStore();
    console.log('✓ Vector store initialized');
    
    // Index all data sources once at startup
    console.log('🚀 Indexing all data sources...');
    
    // Index employees table
    console.log('📊 Indexing employees table...');
    const rows = await fetchTableRows('employees');
    let indexedCount = 0;
    for (const row of rows) {
      try {
        const rowText = Object.entries(row)
          .map(([key, value]) => `${key}: ${value}`)
          .join(', ');
        const rowId = row.id || row.ID || Object.values(row)[0] || `row_${indexedCount}`;
        await indexChunk(rowId, rowText);
        indexedCount++;
      } catch (indexError) {
        console.error(`Failed to index row:`, indexError.message);
      }
    }
    console.log(`✓ Indexed ${indexedCount} employees`);
    
    // Index Excel file
    console.log('📊 Indexing Excel file...');
    const excelPaths = ['./data/sample.xlsx', './backend/data/sample.xlsx', 'data/sample.xlsx'];
    let excelIndexed = false;
    for (const path of excelPaths) {
      try {
        const data = await readExcelFile(path);
        let excelCount = 0;
        for (const row of data) {
          try {
            const rowText = Object.entries(row)
              .map(([key, value]) => `${key}: ${value}`)
              .join(', ');
            const rowId = `excel_${excelCount}`;
            await indexChunk(rowId, rowText);
            excelCount++;
          } catch (indexError) {
            console.error(`Failed to index Excel row:`, indexError.message);
          }
        }
        console.log(`✓ Indexed ${excelCount} Excel rows`);
        excelIndexed = true;
        break;
      } catch (error) {
        continue;
      }
    }
    if (!excelIndexed) {
      console.log('⚠️ Excel file not found');
    }
    
    // Index CSV file
    console.log('📊 Indexing CSV file...');
    const csvPaths = ['./data/kuwait_weather.csv', './backend/data/kuwait_weather.csv', 'data/kuwait_weather.csv'];
    let csvIndexed = false;
    for (const path of csvPaths) {
      try {
        const data = await readCsvFile(path);
        let csvCount = 0;
        for (const row of data) {
          try {
            const rowText = Object.entries(row)
              .map(([key, value]) => `${key}: ${value}`)
              .join(', ');
            const rowId = `csv_${csvCount}`;
            await indexChunk(rowId, rowText);
            csvCount++;
          } catch (indexError) {
            console.error(`Failed to index CSV row:`, indexError.message);
          }
        }
        console.log(`✓ Indexed ${csvCount} CSV rows`);
        csvIndexed = true;
        break;
      } catch (error) {
        continue;
      }
    }
    if (!csvIndexed) {
      console.log('⚠️ CSV file not found');
    }
    
    console.log('✅ All data sources indexed successfully!');
    console.log('✓ Server initialized successfully');
  } catch (error) {
    console.error('Failed to initialize vector store:', error.message);
    process.exit(1);
  }
}

initializeApp();

// ==================== INDEXING ENDPOINTS ====================

/**
 * Index Excel file data into vector store
 * POST /index/excel
 * Body: { "filePath": "path/to/file.xlsx" }
 */
app.post("/index/excel", async (req, res) => {
  try {
    const { filePath } = req.body;
    if (!filePath) {
      return res.status(400).json({ error: "File path is required" });
    }
    
    const count = await ingestExcel(filePath);
    res.json({ status: "Excel indexed successfully", chunks: count });
  } catch (error) {
    console.error('Excel indexing error:', error.message);
    res.status(500).json({ error: "Failed to index Excel file", details: error.message });
  }
});

/**
 * Index CSV file data into vector store
 * POST /index/csv
 * Body: { "filePath": "path/to/file.csv" }
 */
app.post("/index/csv", async (req, res) => {
  try {
    const { filePath } = req.body;
    if (!filePath) {
      return res.status(400).json({ error: "File path is required" });
    }
    
    const count = await ingestCSV(filePath);
    res.json({ status: "CSV indexed successfully", chunks: count });
  } catch (error) {
    console.error('CSV indexing error:', error.message);
    res.status(500).json({ error: "Failed to index CSV file", details: error.message });
  }
});

/**
 * Index PostgreSQL table data into vector store
 * POST /index/postgres
 * Body: { "table": "table_name" }
 */
app.post("/index/postgres", async (req, res) => {
  try {
    const { table } = req.body;
    
    if (!table) {
      return res.status(400).json({ error: "Table name is required" });
    }
    
    console.log(`📊 Indexing table: ${table}`);
    const rows = await fetchTableRows(table);
    
    let indexedCount = 0;
    for (const row of rows) {
      try {
        // Convert row data to text format for indexing
        const rowText = Object.entries(row)
          .map(([key, value]) => `${key}: ${value}`)
          .join(', ');
        
        // Generate unique ID for the row
        const rowId = row.id || row.ID || Object.values(row)[0] || `row_${indexedCount}`;
        await indexChunk(rowId, rowText);
        indexedCount++;
      } catch (indexError) {
        console.error(`Failed to index row:`, indexError.message);
      }
    }
    
    console.log(`✓ Indexed ${indexedCount} rows from ${table}`);
    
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

// ==================== QUERY ENDPOINT ====================

/**
 * Main query endpoint - handles both questions and database operations
 * POST /ask
 * Body: { "question": "your question here" }
 */
app.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }
    
    // First, check if this is a database operation (add, insert, create)
    const operationResult = await handleDatabaseOperation(question);
    if (operationResult) {
      return res.json(operationResult);
    }
    
    // If not a database operation, proceed with normal question answering
    await handleQuestionAnswering(question, res);
    
  } catch (error) {
    console.error('Error in /ask endpoint:', error);
    res.status(500).json({ 
      error: "Failed to process request", 
      details: error.message 
    });
  }
});

/**
 * Handle normal question answering with vector search
 */
async function handleQuestionAnswering(question, res) {
  const lowerQuestion = question.toLowerCase();
  
  // Detect different types of questions
  const isCountingQuestion = lowerQuestion.includes('how many') || 
                            lowerQuestion.includes('count') ||
                            lowerQuestion.includes('total');
  
  const isListAllQuestion = lowerQuestion.includes('list all') || 
                           lowerQuestion.includes('show all') ||
                           lowerQuestion.includes('all employees') ||
                           lowerQuestion.includes('everyone') ||
                           lowerQuestion.includes('complete list');
  
  // For "list all" questions, get all data from the database directly
  if (isListAllQuestion) {
    try {
      let tableName = null;
      let allData = null;
      
      // Determine which table to query based on question content
      if (lowerQuestion.includes('employee') || lowerQuestion.includes('staff')) {
        tableName = 'employees';
        allData = await fetchTableRows('employees');
      }
      // Add more table detection logic here if needed
      
      if (allData && allData.length > 0) {
        const dataList = allData.map(item => {
          if (tableName === 'employees') {
            return `Name: ${item.name}, Age: ${item.age}, Department: ${item.department}`;
          }
          // Generic format for other tables
          return Object.entries(item).map(([key, value]) => `${key}: ${value}`).join(', ');
        }).join('\n');
        
        const chat = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { 
              role: "system", 
              content: `You are a helpful assistant. Present the ${tableName} information in a clear, organized format.`
            },
            { 
              role: "user", 
              content: `Here are all the ${tableName}:\n${dataList}\n\nPlease present this information in a clear, organized way.`
            },
          ],
        });

        res.json({
          answer: chat.choices[0].message.content,
          sources: allData.length
        });
        return;
      }
    } catch (error) {
      console.error('Error fetching all data:', error);
      // Fall back to vector search if direct query fails
    }
  }
  
  // Use vector search for other questions
  const topK = isCountingQuestion ? 15 : (isListAllQuestion ? 20 : 5);
  const results = await queryChunks(question, topK);
  const context = results.map(r => r.text).join("\n");

  // Use specialized prompt for different question types
  let systemPrompt = "You are a helpful assistant. Answer questions based on the provided context. Be accurate and concise.";
  
  if (isCountingQuestion) {
    systemPrompt = "You are a helpful assistant. When counting items, carefully examine ALL the provided context data. Count each unique item only once. Be precise with numbers.";
  } else if (isListAllQuestion) {
    systemPrompt = "You are a helpful assistant. When listing items, present them in a clear, organized format. Include all relevant details for each item.";
  }

  const chat = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { 
        role: "system", 
        content: systemPrompt
      },
      { 
        role: "user", 
        content: `Context:\n${context}\n\nQuestion: ${question}` 
      },
    ],
  });

  res.json({
    answer: chat.choices[0].message.content,
    sources: results.length
  });
}
 
/**
 * Detect and handle database operations (add, insert, create)
 * Returns operation result if detected, null otherwise
 */
async function handleDatabaseOperation(question) {
  const lowerQuestion = question.toLowerCase();
  
  // Check if this is an "add" operation
  if (lowerQuestion.includes('add') || lowerQuestion.includes('insert') || lowerQuestion.includes('create')) {
    try {
      // Use AI to parse the natural language into structured data
      const parsedData = await parseAddOperation(question);
      if (parsedData) {
        const newRecord = await addRecord(parsedData.table, parsedData.data);
        
        // Auto-index the new record for any table
        await autoIndexNewRecord(parsedData.table, newRecord);
        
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

/**
 * Auto-index new records after they're added to the database
 */
async function autoIndexNewRecord(tableName, newRecord) {
  try {
    const rowText = Object.entries(newRecord)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ');
    
    const rowId = newRecord.id || newRecord.ID || Object.values(newRecord)[0] || `new-${Date.now()}`;
    await indexChunk(rowId, rowText);
    console.log(`✓ Auto-indexed new record in ${tableName}: ${rowId}`);
  } catch (indexError) {
    console.error(`Failed to auto-index new record in ${tableName}:`, indexError.message);
  }
}

/**
 * Parse natural language add operations using AI
 * Converts "Add employee John, age 25, IT department" to structured data
 */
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

Determine the table name from the context (employees, products, customers, etc.) and extract all the data fields mentioned.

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

/**
 * Test database connection
 * GET /test-db
 */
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

/**
 * Get vector store status and chunk count
 * GET /vector-store/status
 */
app.get("/vector-store/status", async (req, res) => {
  try {
    const count = await getVectorStoreCount();
    res.json({ 
      status: "Vector store status", 
      totalChunks: count,
      message: count > 0 ? "Data is indexed and ready for queries" : "No data indexed yet"
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to get vector store status", details: error.message });
  }
});

/**
 * Clear all indexed data from vector store
 * POST /vector-store/clear
 */
app.post("/vector-store/clear", async (req, res) => {
  try {
    await clearVectorStore();
    res.json({ status: "Vector store cleared successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to clear vector store", details: error.message });
  }
});

/**
 * View raw data from any table (for debugging)
 * GET /table/:tableName
 */
app.get("/table/:tableName", async (req, res) => {
  try {
    const { tableName } = req.params;
    const rows = await fetchTableRows(tableName);
    
    res.json({
      table: tableName,
      totalRows: rows.length,
      data: rows
    });
  } catch (error) {
    console.error('Error fetching table data:', error.message);
    res.status(500).json({ error: "Failed to fetch table data", details: error.message });
  }
});

// ==================== SERVER START ====================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 Available endpoints:`);
  console.log(`   POST /ask - Ask questions or add records (super fast!)`);
  console.log(`   GET /vector-store/status - Check indexing status`);
  console.log(`   GET /test-db - Test database connection`);
  console.log(`💡 All data is pre-indexed at startup for maximum speed!`);
});