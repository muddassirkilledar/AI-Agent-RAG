# 🤖 AI Agent RAG System

A powerful **Retrieval-Augmented Generation (RAG)** system that connects your databases and files to Large Language Models (LLMs) for intelligent question-answering and natural language database operations.

## 🧠 What is RAG?

**Retrieval-Augmented Generation (RAG)** is an AI technique that combines the power of Large Language Models with external knowledge sources. Here's how it works:

### The RAG Process:
1. **📚 Knowledge Ingestion**: Your data (databases, files) is processed and converted into searchable chunks
2. **🔍 Vector Embeddings**: Each chunk is converted into mathematical vectors using AI embeddings
3. **💾 Vector Storage**: These vectors are stored in a database for fast similarity search
4. **❓ Query Processing**: When you ask a question, it's converted to a vector
5. **🎯 Similarity Search**: The system finds the most relevant data chunks using vector similarity
6. **🤖 LLM Generation**: The retrieved context is fed to an LLM to generate accurate, contextual answers

### Why RAG Matters:
- **🎯 Accuracy**: Provides specific, factual answers based on your actual data
- **📊 Real-time**: Always uses current data, not outdated training information
- **🔒 Privacy**: Your data stays in your system, only queries go to the LLM
- **💡 Context-Aware**: Understands the meaning behind questions, not just keywords

## ✨ Key Features

### 🔗 Multi-Source Data Integration
- **PostgreSQL Databases**: Direct connection to your existing database tables
- **Excel Files (.xlsx)**: Process spreadsheets with multiple sheets
- **CSV Files**: Handle large datasets with streaming processing
- **Auto-Indexing**: New data is automatically indexed for immediate searchability

### 🧠 Advanced AI Capabilities
- **Semantic Search**: Find information by meaning, not just exact keywords
- **Natural Language Queries**: Ask questions in plain English
- **Database Operations**: Add records using natural language ("Add employee John, age 30, IT department")
- **Smart Context Retrieval**: Automatically determines how much context is needed for each query

### 💬 Modern Chat Interface
- **ChatGPT-like Experience**: Clean, intuitive chat interface
- **Real-time Responses**: Instant answers with typing indicators
- **Message Management**: Delete messages or clear conversation history
- **Mobile Responsive**: Works perfectly on all devices

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- OpenAI API key

### 1. Clone and Setup
```bash
git clone <your-repo-url>
cd ai-agent
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file:
```env
OPENAI_API_KEY=your_openai_api_key_here
PG_USER=postgres
PG_PASSWORD=your_postgres_password
PG_HOST=localhost
PG_PORT=5432
PG_DB=your_database_name
```

### 3. Database Setup
```sql
-- Create your database
CREATE DATABASE ai_agent;

-- Create sample table (optional)
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INTEGER,
    department VARCHAR(50)
);

-- Insert sample data
INSERT INTO employees (name, age, department) VALUES
('John Doe', 30, 'IT'),
('Jane Smith', 25, 'HR'),
('Mike Johnson', 35, 'IT'),
('Sarah Wilson', 28, 'Marketing');
```

### 4. Start Backend
```bash
npm start
```

### 5. Frontend Setup
```bash
cd ../frontend
npm install
npm start
```

### 6. Access Application
Open your browser to `http://localhost:3001`

## 🔧 Database Connection & NLP Forms

This RAG system is designed to work seamlessly with your existing databases and supports various NLP (Natural Language Processing) forms when connected to LLM models:

### Database Integration
- **Direct PostgreSQL Connection**: Connect to any PostgreSQL database
- **Table Auto-Discovery**: Automatically detects and indexes all tables
- **Real-time Sync**: New records are immediately searchable
- **Secure Operations**: SQL injection protection and input validation

### Supported NLP Forms for LLM Integration

#### 1. **Question Answering**
```
User: "How many employees work in the IT department?"
System: "There are 5 employees working in the IT department."
```

#### 2. **Data Retrieval & Analysis**
```
User: "Show me all employees over 30 years old"
System: [Retrieves and displays relevant records]
```

#### 3. **Natural Language Database Operations**
```
User: "Add a new employee named Sarah Johnson, age 28, in Marketing"
System: [Inserts record and confirms success]
```

#### 4. **Descriptive Queries**
```
User: "What departments do we have?"
System: "Your organization has the following departments: IT, HR, Marketing, Sales"
```

#### 5. **Comparative Analysis**
```
User: "Which department has the most employees?"
System: "The IT department has the most employees with 5 members."
```

#### 6. **Data Summarization**
```
User: "Give me a summary of our employee data"
System: [Provides comprehensive summary based on indexed data]
```

### LLM Model Integration
- **OpenAI GPT Models**: Compatible with GPT-3.5, GPT-4, and newer models
- **Custom Prompts**: Optimized prompts for different query types
- **Context Management**: Intelligent context window management
- **Response Formatting**: Structured responses for different use cases

## 📊 API Endpoints

### Core Functionality
- `POST /ask` - Ask questions or perform database operations
- `GET /vector-store/status` - Check system status and indexed data count

### Data Indexing
- `POST /index/postgres` - Index PostgreSQL table data
- `POST /index/excel` - Index Excel file data
- `POST /index/csv` - Index CSV file data

### Utilities
- `GET /test-db` - Test database connection
- `GET /table/:tableName` - View raw table data
- `POST /vector-store/clear` - Clear all indexed data

## 💡 Usage Examples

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

### Index New Data
```bash
curl -X POST http://localhost:3000/index/postgres \
  -H "Content-Type: application/json" \
  -d '{"table": "employees"}'
```

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │  Express.js API │    │   PostgreSQL    │
│                 │    │                 │    │                 │
│  - Chat Interface│◄──►│  - REST Endpoints│◄──►│  - Data Storage │
│  - Real-time UI │    │  - AI Processing│    │  - Vector Store │
│  - Message Mgmt │    │  - File Ingestion│    │  - Embeddings   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   OpenAI API    │
                       │                 │
                       │  - Text Embeddings│
                       │  - Chat Completions│
                       └─────────────────┘
```

## 🔒 Security Features

- **SQL Injection Protection**: Parameterized queries and input validation
- **Input Sanitization**: Comprehensive validation for all user inputs
- **CORS Configuration**: Secure cross-origin request handling
- **Environment Variables**: Secure API key and database credential management

## 📈 Performance Features

- **Vector Search**: Sub-200ms similarity search using cosine similarity
- **Connection Pooling**: Efficient database connection management
- **Streaming Processing**: Handle large files without memory issues
- **Auto-Indexing**: New data is immediately searchable
- **Caching**: Optimized vector storage and retrieval

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database and vector storage
- **OpenAI API** - Embeddings and chat completions
- **pg** - PostgreSQL client

### Frontend
- **React 18** - UI framework
- **CSS3** - Modern styling
- **Fetch API** - HTTP requests

### AI/ML
- **OpenAI Embeddings** - Vector generation
- **Cosine Similarity** - Semantic search
- **Vector Search** - PostgreSQL-based storage

## 🎯 What You Can Do With This System

### For Businesses
- **Customer Support**: Answer questions about products, orders, policies
- **Data Analysis**: Query business data using natural language
- **Document Search**: Find information across multiple documents
- **Knowledge Management**: Create searchable knowledge bases

### For Developers
- **API Documentation**: Query code documentation and examples
- **Database Exploration**: Understand database structure and content
- **Code Search**: Find relevant code snippets and functions
- **Technical Support**: Get help with technical questions

### For Data Teams
- **Data Exploration**: Query datasets using natural language
- **Report Generation**: Generate reports from database queries
- **Data Validation**: Check data quality and consistency
- **Analytics**: Perform ad-hoc analysis on your data

## 🔮 Future Enhancements

- **Multi-language Support**: Support for multiple languages
- **Voice Interface**: Speech-to-text and text-to-speech
- **Advanced Analytics**: Usage patterns and insights
- **Authentication**: User management and access control
- **API Rate Limiting**: Production-ready rate limiting
- **Multi-database Support**: Support for other database types

## 📚 Documentation

- **Technical Documentation**: See `TECHNICAL_DOCUMENTATION.md` for detailed implementation
- **Project Report**: See `INTERNSHIP_PROJECT_REPORT.md` for comprehensive project details
- **API Examples**: All endpoints include detailed examples above

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

ISC License - see LICENSE file for details

---

**Built with ❤️ using modern AI technologies**

*This RAG system demonstrates the power of combining traditional databases with cutting-edge AI to create intelligent, context-aware applications that understand and work with your data naturally.*
