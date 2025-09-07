# 🤖 AI Agent RAG System

A **Retrieval-Augmented Generation (RAG)** system that connects your databases and files to AI models for intelligent question-answering and natural language database operations.

## 🧠 What is RAG?

RAG combines AI language models with your actual data to provide accurate, real-time answers:

1. **📚 Your data** (databases, files) → **🔍 AI embeddings** → **💾 Vector storage**
2. **❓ Your question** → **🎯 Similarity search** → **🤖 AI-generated answer**

**Benefits**: Always current data, privacy-focused, understands meaning, not just keywords.

## ✨ Features

- **🔗 Multi-Source Data**: PostgreSQL, Excel, CSV files
- **🧠 Smart AI**: Natural language queries and database operations
- **💬 Chat Interface**: Simple ChatGPT-like experience
- **⚡ Real-time**: Auto-indexing and instant responses
- **📊 Sample Data**: Includes Kuwait weather data and sample Excel file

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- PostgreSQL (v12+)
- OpenAI API key

### Setup
```bash
# 1. Clone and install
git clone <your-repo-url>
cd ai-agent/backend && npm install
cd ../frontend && npm install

# 2. Create .env file in backend/
OPENAI_API_KEY=your_openai_api_key_here
PG_USER=postgres
PG_PASSWORD=your_password
PG_HOST=localhost
PG_PORT=5432
PG_DB=your_database_name

# 3. Start servers
cd backend && npm start    # Port 3000
cd frontend && npm start   # Port 3001
```

Open `http://localhost:3001` to use the chat interface.

**Note**: The app automatically indexes sample data (Kuwait weather CSV and sample Excel) on startup for immediate testing.

## 🔧 Database & AI Integration

### Database Connection
- **PostgreSQL**: Direct connection to your existing database
- **Auto-Discovery**: Automatically indexes all tables
- **Real-time Sync**: New records are immediately searchable
- **Secure**: SQL injection protection and input validation

### Natural Language Capabilities
- **Question Answering**: "How many employees work in IT?"
- **Data Retrieval**: "Show me all employees over 30"
- **Database Operations**: "Add employee Sarah, age 28, Marketing"
- **Analysis**: "Which department has the most employees?"
- **Summarization**: "Give me a summary of our data"

### LLM Integration
- **OpenAI GPT Models**: GPT-3.5, GPT-4 compatible
- **Smart Context**: Automatically retrieves relevant data
- **Structured Responses**: Optimized for different query types

## 💡 Usage Examples

### Ask Questions
```bash
curl -X POST http://localhost:3000/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "What is the weather data in Kuwait?"}'
```

### Add Records
```bash
curl -X POST http://localhost:3000/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "Add employee Sarah, age 29, Marketing"}'
```

### Index Data
```bash
# Index PostgreSQL table
curl -X POST http://localhost:3000/index/postgres \
  -H "Content-Type: application/json" \
  -d '{"table": "employees"}'

# Index Excel file
curl -X POST http://localhost:3000/index/excel \
  -H "Content-Type: application/json" \
  -d '{"filePath": "data/sample.xlsx"}'

# Index CSV file
curl -X POST http://localhost:3000/index/csv \
  -H "Content-Type: application/json" \
  -d '{"filePath": "data/kuwait_weather.csv"}'
```

### Check Status
```bash
# Test database connection
curl http://localhost:3000/test-db

# Check vector store status
curl http://localhost:3000/vector-store/status
```

## 🏗️ Architecture

```
React Frontend ←→ Express.js API ←→ PostgreSQL
                      ↓
                  OpenAI API
```

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, PostgreSQL
- **Frontend**: React 18
- **AI**: OpenAI API (embeddings + chat completions)
- **Search**: Vector similarity with cosine distance
- **Data Processing**: XLSX, CSV-Parser
- **Database**: PostgreSQL with vector extensions

## 📁 Project Structure

```
ai-agent/
├── backend/
│   ├── data/           # Sample data files
│   │   ├── kuwait_weather.csv
│   │   └── sample.xlsx
│   ├── services/       # Core services
│   │   ├── embed.js    # OpenAI embeddings
│   │   ├── ingest.js   # File ingestion
│   │   ├── postgres.js # Database operations
│   │   └── vectorStore.js # Vector storage
│   └── index.js        # Main server
└── frontend/
    ├── src/
    │   ├── components/ # React components
    │   └── App.js      # Main app
    └── public/
```

## 🔌 API Endpoints

- `POST /ask` - Main query endpoint (questions & operations)
- `POST /index/postgres` - Index PostgreSQL table
- `POST /index/excel` - Index Excel file
- `POST /index/csv` - Index CSV file
- `GET /test-db` - Test database connection
- `GET /vector-store/status` - Check indexing status
- `POST /vector-store/clear` - Clear vector store
- `GET /table/:tableName` - Get table data

