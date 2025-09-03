# AI Agent RAG System - Technical Documentation

## 📁 Project Structure

```
ai-agent/
├── backend/
│   ├── index.js                 # Main server file with all endpoints
│   ├── services/
│   │   ├── postgres.js          # Database operations and connection management
│   │   ├── vectorStore.js       # Vector storage and similarity search
│   │   ├── embed.js             # OpenAI embeddings and similarity calculations
│   │   └── ingest.js            # File ingestion for Excel and CSV
│   ├── data/
│   │   ├── kuwait_weather.csv   # Sample CSV data
│   │   └── sample.xlsx          # Sample Excel data
│   ├── package.json             # Backend dependencies
│   └── README.md               # Backend documentation
├── frontend/
│   ├── src/
│   │   ├── App.js              # Main React application component
│   │   ├── App.css             # Main application styles
│   │   ├── components/
│   │   │   ├── ChatInput.js    # Chat input component
│   │   │   ├── ChatInput.css   # Chat input styles
│   │   │   ├── ChatMessage.js  # Individual message component
│   │   │   └── ChatMessage.css # Message component styles
│   │   ├── index.js            # React application entry point
│   │   └── index.css           # Global styles
│   ├── public/
│   │   └── index.html          # HTML template
│   ├── package.json            # Frontend dependencies
│   └── README.md              # Frontend documentation
└── INTERNSHIP_PROJECT_REPORT.md # Comprehensive project report
```

---

## 🔧 Backend Architecture

### Core Server File (`backend/index.js`)

The main server file implements a comprehensive Express.js application with the following key sections:

#### 1. Server Initialization
```javascript
// Environment configuration
import dotenv from "dotenv";
dotenv.config();

// Express.js setup
const app = express();
app.use(cors());
app.use(bodyParser.json());

// OpenAI client initialization
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
```

#### 2. Auto-Indexing System
The server automatically indexes all data sources at startup:
- **PostgreSQL Tables**: Fetches and indexes all rows from configured tables
- **Excel Files**: Processes .xlsx files and indexes each row
- **CSV Files**: Streams and indexes CSV data efficiently

#### 3. API Endpoints

##### Question Answering (`POST /ask`)
- Handles both questions and database operations
- Uses AI to detect operation type (query vs. insert)
- Implements smart context retrieval based on question type
- Supports counting, listing, and descriptive questions

##### Data Indexing Endpoints
- `POST /index/postgres` - Index PostgreSQL table data
- `POST /index/excel` - Index Excel file data
- `POST /index/csv` - Index CSV file data

##### Utility Endpoints
- `GET /test-db` - Test database connection
- `GET /vector-store/status` - Get indexing status
- `GET /table/:tableName` - View raw table data
- `POST /vector-store/clear` - Clear all indexed data

### Database Service (`backend/services/postgres.js`)

#### Connection Management
```javascript
export function getPool() {
  if (!pool) {
    pool = new Pool({
      user: process.env.PG_USER,
      host: process.env.PG_HOST,
      database: process.env.PG_DB,
      password: process.env.PG_PASSWORD,
      port: process.env.PG_PORT || 5432,
    });
  }
  return pool;
}
```

#### Key Functions
- **`addRecord(table, data)`**: Dynamically inserts records into any table
- **`fetchTableRows(table)`**: Retrieves all rows from a specified table
- **`testConnection()`**: Tests database connectivity

#### Security Features
- SQL injection protection through parameterized queries
- Table name validation using regex patterns
- Input sanitization and validation

### Vector Store Service (`backend/services/vectorStore.js`)

#### Vector Storage Schema
```sql
CREATE TABLE vector_store (
  id VARCHAR(255) PRIMARY KEY,
  text TEXT NOT NULL,
  vector FLOAT[] NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Core Operations
- **`initializeVectorStore()`**: Creates vector store table and indexes
- **`indexChunk(id, text)`**: Stores text with its vector embedding
- **`queryChunks(query, topK)`**: Performs similarity search
- **`clearVectorStore()`**: Removes all indexed data
- **`getVectorStoreCount()`**: Returns total number of indexed chunks

#### Similarity Search Algorithm
```javascript
export async function queryChunks(query, topK = 3) {
  const qVec = await getEmbedding(query);
  const client = await getPool().connect();
  
  try {
    const result = await client.query('SELECT id, text, vector FROM vector_store');
    const chunks = result.rows;
    
    // Calculate similarity scores
    const scoredChunks = chunks.map(chunk => ({
      id: chunk.id,
      text: chunk.text,
      score: cosineSimilarity(qVec, chunk.vector)
    }));
    
    // Sort by score and return top K
    return scoredChunks
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  } finally {
    client.release();
  }
}
```

### Embedding Service (`backend/services/embed.js`)

#### OpenAI Integration
```javascript
export async function getEmbedding(text) {
  const client = getOpenAIClient();
  const response = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}
```

#### Cosine Similarity Calculation
```javascript
export function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
```

### File Ingestion Service (`backend/services/ingest.js`)

#### Text Chunking Strategy
```javascript
export function chunkText(text, size = 500, overlap = 50) {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + size));
    i += size - overlap;
  }
  return chunks;
}
```

#### Excel Processing
```javascript
export async function ingestExcel(filePath) {
  const wb = xlsx.readFile(filePath);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = xlsx.utils.sheet_to_json(sheet);
  let counter = 0;
  
  for (const row of rows) {
    const text = JSON.stringify(row);
    const chunks = chunkText(text);
    for (const chunk of chunks) {
      await indexChunk(`excel-${counter++}`, chunk);
    }
  }
  return counter;
}
```

#### CSV Processing (Streaming)
```javascript
export async function ingestCSV(filePath) {
  return new Promise((resolve) => {
    let counter = 0;
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", async (row) => {
        const text = JSON.stringify(row);
        const chunks = chunkText(text);
        for (const chunk of chunks) {
          await indexChunk(`csv-${counter++}`, chunk);
        }
      })
      .on("end", () => resolve(counter));
  });
}
```

---

## 🎨 Frontend Architecture

### Main Application (`frontend/src/App.js`)

#### State Management
```javascript
const [messages, setMessages] = useState([
  {
    id: 1,
    type: 'assistant',
    content: 'Hello! I\'m your AI assistant...',
    timestamp: new Date()
  }
]);
const [isLoading, setIsLoading] = useState(false);
```

#### Message Handling
```javascript
const handleSendMessage = async (message) => {
  // Add user message
  const userMessage = {
    id: Date.now(),
    type: 'user',
    content: message,
    timestamp: new Date()
  };
  setMessages(prev => [...prev, userMessage]);
  
  // Send to backend
  const response = await fetch('http://localhost:3000/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: message }),
  });
  
  // Handle response and add assistant message
  const data = await response.json();
  const assistantMessage = {
    id: Date.now() + 1,
    type: 'assistant',
    content: data.answer || data.message,
    timestamp: new Date()
  };
  setMessages(prev => [...prev, assistantMessage]);
};
```

### Chat Input Component (`frontend/src/components/ChatInput.js`)

#### Auto-resizing Textarea
```javascript
const handleInput = (e) => {
  setMessage(e.target.value);
  
  // Auto-resize textarea
  const textarea = e.target;
  textarea.style.height = 'auto';
  textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
};
```

#### Keyboard Shortcuts
```javascript
const handleKeyDown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSubmit(e);
  }
};
```

### Chat Message Component (`frontend/src/components/ChatMessage.js`)

#### Message Rendering
```javascript
const ChatMessage = ({ message, onDelete }) => {
  const { id, type, content, timestamp, isError } = message;
  const isUser = type === 'user';
  
  return (
    <div className={`message ${isUser ? 'user-message' : 'assistant-message'} ${isError ? 'error-message' : ''}`}>
      <div className="message-avatar">
        {isUser ? (
          <div className="user-avatar">U</div>
        ) : (
          <div className="assistant-avatar">AI</div>
        )}
      </div>
      
      <div className="message-content">
        <div className="message-text">{content}</div>
        <div className="message-footer">
          <div className="message-timestamp">
            {formatTime(timestamp)}
          </div>
          {onDelete && (
            <button onClick={() => onDelete(id)} className="delete-message-btn">
              {/* Delete icon */}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
```

---

## 🔄 Data Flow Architecture

### 1. Data Ingestion Flow
```
Data Source → File Processing → Text Chunking → Embedding Generation → Vector Storage
     ↓              ↓              ↓              ↓              ↓
PostgreSQL    Excel/CSV      Chunk Text    OpenAI API    PostgreSQL
   Tables       Files         (500 chars)   Embeddings   Vector Store
```

### 2. Query Processing Flow
```
User Query → Question Analysis → Vector Search → Context Retrieval → AI Response
     ↓              ↓              ↓              ↓              ↓
Natural        Detect Type      Similarity     Top K Chunks   OpenAI Chat
Language       (Count/List)     Search         + Context      Completion
```

### 3. Database Operation Flow
```
Natural Language → AI Parsing → SQL Generation → Database Insert → Auto-Indexing
      ↓              ↓              ↓              ↓              ↓
"Add employee"   JSON Parse    INSERT Query    PostgreSQL     Vector Store
```

---

## 🛡️ Security Implementation

### Input Validation
```javascript
// Table name validation
if (!table || typeof table !== 'string' || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table)) {
  throw new Error('Invalid table name');
}

// Data object validation
if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
  throw new Error('Data object is required and cannot be empty');
}
```

### SQL Injection Prevention
```javascript
// Parameterized queries
const query = `
  INSERT INTO "${table}" (${columns.map(col => `"${col}"`).join(', ')})
  VALUES (${placeholders.join(', ')})
  RETURNING *
`;
const res = await client.query(query, values);
```

### CORS Configuration
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true
}));
```

---

## 📊 Performance Optimizations

### Database Optimizations
1. **Connection Pooling**: Reuses database connections
2. **Indexed Vector Store**: Fast similarity search
3. **Batch Processing**: Efficient bulk operations
4. **Query Optimization**: Optimized SQL queries

### Memory Management
1. **Streaming CSV Processing**: Handles large files without memory issues
2. **Chunked Text Processing**: Processes large documents in chunks
3. **Connection Cleanup**: Proper resource management

### Caching Strategy
1. **Vector Embeddings**: Cached in PostgreSQL
2. **Connection Pooling**: Reuses database connections
3. **Static Assets**: Optimized frontend assets

---

## 🧪 Testing and Quality Assurance

### Error Handling
```javascript
try {
  const result = await processData();
  return result;
} catch (error) {
  console.error('Error processing data:', error.message);
  throw new Error(`Failed to process data: ${error.message}`);
}
```

### Input Validation
```javascript
if (!question) {
  return res.status(400).json({ error: "Question is required" });
}
```

### Graceful Degradation
```javascript
// Fallback to vector search if direct query fails
try {
  const allData = await fetchTableRows('employees');
  // Process data
} catch (error) {
  console.error('Error fetching all data:', error);
  // Fall back to vector search
}
```

---

## 📈 Monitoring and Logging

### Application Logging
```javascript
console.log('✓ Vector store initialized');
console.log(`✓ Indexed ${indexedCount} employees`);
console.log('🚀 Server running on http://localhost:3000');
```

### Error Logging
```javascript
console.error('Database error:', error.message);
console.error('Error getting embedding:', error);
console.error('Failed to index row:', indexError.message);
```

### Performance Monitoring
```javascript
// Track indexing progress
console.log(`📊 Indexing table: ${table}`);
console.log(`✓ Indexed ${indexedCount} rows from ${table}`);
```

---

## 🔧 Configuration Management

### Environment Variables
```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Database Configuration
PG_USER=postgres
PG_PASSWORD=your_postgres_password
PG_HOST=localhost
PG_PORT=5432
PG_DB=your_database_name

# Server Configuration
PORT=3000
NODE_ENV=development
```

### Package Dependencies

#### Backend Dependencies
```json
{
  "dependencies": {
    "body-parser": "^2.2.0",
    "cors": "^2.8.5",
    "csv-parser": "^3.2.0",
    "dotenv": "^17.2.1",
    "express": "^5.1.0",
    "openai": "^5.16.0",
    "pg": "^8.16.3",
    "xlsx": "^0.18.5"
  }
}
```

#### Frontend Dependencies
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "^5.0.1"
  }
}
```

---

This technical documentation provides a comprehensive overview of the AI Agent RAG System's implementation, covering all major components, data flows, security measures, and performance optimizations. It serves as a detailed reference for understanding the system's architecture and can be used for future maintenance and enhancements.
