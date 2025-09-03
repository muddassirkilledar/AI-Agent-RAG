# AI Agent - RAG System

A powerful AI-powered Retrieval-Augmented Generation (RAG) system that indexes data from PostgreSQL, Excel, and CSV files, and provides intelligent question-answering capabilities with natural language database operations.

## ✨ Features

- **PostgreSQL Integration**: Index and query data from PostgreSQL tables
- **File Support**: Index Excel (.xlsx) and CSV files
- **Vector Search**: Uses OpenAI embeddings for semantic search
- **Persistent Storage**: Vector embeddings stored in PostgreSQL
- **Smart Querying**: Optimized for both counting and descriptive questions
- **Natural Language Operations**: Add records through natural language prompts
- **Auto-Indexing**: New records are automatically indexed for immediate searchability

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a `.env` file with:
```env
OPENAI_API_KEY=your_openai_api_key
PG_USER=postgres
PG_PASSWORD=your_password
PG_HOST=localhost
PG_PORT=5432
PG_DB=your_database_name
```

### 3. Start Server
```bash
npm start
```

## 📚 API Endpoints

### Indexing Data
- `POST /index/postgres` - Index PostgreSQL table
- `POST /index/excel` - Index Excel file
- `POST /index/csv` - Index CSV file

### Querying & Operations
- `POST /ask` - Ask questions or add records through natural language

### Utilities
- `GET /test-db` - Test database connection
- `GET /vector-store/status` - Check indexing status
- `GET /table/:tableName` - View raw table data
- `POST /vector-store/clear` - Clear indexed data

## 💡 Usage Examples

### Index PostgreSQL Table
```bash
curl -X POST http://localhost:3000/index/postgres \
  -H "Content-Type: application/json" \
  -d '{"table": "employees"}'
```

### Ask Questions
```bash
curl -X POST http://localhost:3000/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "How many employees work in IT?"}'
```

### Add Records via Natural Language
```bash
curl -X POST http://localhost:3000/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "Add employee Sarah, age 29, Marketing department"}'
```

## 🏗️ Architecture

- **Express.js** - Web server framework
- **PostgreSQL** - Data storage and vector embeddings
- **OpenAI** - Text embeddings and chat completions
- **Vector Search** - Cosine similarity for semantic matching

## 📁 Project Structure

```
backend/
├── index.js              # Main server file
├── services/
│   ├── postgres.js       # Database operations
│   ├── vectorStore.js    # Vector storage and retrieval
│   ├── embed.js          # OpenAI embeddings
│   └── ingest.js         # File ingestion
├── package.json          # Dependencies
└── README.md            # Documentation
```

## 🔧 Key Features

### Smart Query Processing
- Automatically detects counting vs. descriptive questions
- Uses more context for counting operations
- Optimized prompts for different question types

### Dynamic Database Operations
- Works with any table structure
- Natural language parsing for data insertion
- Automatic indexing of new records

### Robust Error Handling
- Comprehensive error messages
- Graceful failure handling
- Input validation and sanitization

## 📝 License

ISC