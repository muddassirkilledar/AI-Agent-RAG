# AI Agent RAG System - High-Level Architecture

## System Overview

This document provides a clear visual representation of the AI Agent RAG (Retrieval-Augmented Generation) system architecture.

## Architecture Diagram

```mermaid
graph TB
    %% User Interface Layer
    subgraph "Frontend Layer"
        UI[React Frontend<br/>Port 3001]
        ChatUI[Chat Interface<br/>ChatInput + ChatMessage]
        UI --> ChatUI
    end

    %% API Gateway Layer
    subgraph "Backend API Layer"
        API[Express.js Server<br/>Port 3000]
        Endpoints[API Endpoints<br/>/ask, /index/*, /test-db]
        API --> Endpoints
    end

    %% Core Services Layer
    subgraph "Core Services"
        QAService[Question Answering<br/>Service]
        IndexService[Data Indexing<br/>Service]
        DBOperation[Database Operations<br/>Service]
        
        QAService --> |Vector Search| VectorStore[Vector Store<br/>Service]
        IndexService --> |File Processing| IngestService[File Ingestion<br/>Service]
        DBOperation --> |CRUD Operations| PostgresService[PostgreSQL<br/>Service]
    end

    %% AI/ML Layer
    subgraph "AI/ML Services"
        OpenAI[OpenAI API<br/>GPT-4o-mini]
        Embedding[Text Embeddings<br/>text-embedding-3-small]
        OpenAI --> Embedding
    end

    %% Data Storage Layer
    subgraph "Data Storage"
        PostgreSQL[(PostgreSQL Database<br/>Port 5432)]
        VectorDB[(Vector Store Table<br/>vector_store)]
        DataFiles[Data Files<br/>CSV, Excel]
        
        PostgreSQL --> VectorDB
    end

    %% Data Sources
    subgraph "Data Sources"
        CSVFiles[CSV Files<br/>kuwait_weather.csv]
        ExcelFiles[Excel Files<br/>sample.xlsx]
        DBTables[Database Tables<br/>employees, etc.]
    end

    %% Connections
    UI -->|HTTP Requests| API
    API --> QAService
    API --> IndexService
    API --> DBOperation
    
    QAService -->|Query Processing| OpenAI
    IndexService -->|Data Processing| IngestService
    DBOperation -->|SQL Operations| PostgresService
    
    VectorStore -->|Store Embeddings| VectorDB
    PostgresService -->|Database Operations| PostgreSQL
    IngestService -->|Process Files| CSVFiles
    IngestService -->|Process Files| ExcelFiles
    PostgresService -->|Fetch Data| DBTables
    
    Embedding -->|Generate Vectors| VectorStore
    VectorStore -->|Similarity Search| QAService

    %% Styling
    classDef frontend fill:#e1f5fe
    classDef backend fill:#f3e5f5
    classDef services fill:#e8f5e8
    classDef ai fill:#fff3e0
    classDef storage fill:#fce4ec
    classDef data fill:#f1f8e9

    class UI,ChatUI frontend
    class API,Endpoints backend
    class QAService,IndexService,DBOperation,VectorStore,IngestService,PostgresService services
    class OpenAI,Embedding ai
    class PostgreSQL,VectorDB,DataFiles storage
    class CSVFiles,ExcelFiles,DBTables data
```

## Data Flow Architecture

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant VectorStore
    participant OpenAI
    participant PostgreSQL

    %% Data Ingestion Flow
    Note over User,PostgreSQL: Data Ingestion Phase
    Backend->>PostgreSQL: Fetch table data
    Backend->>OpenAI: Generate embeddings
    OpenAI-->>Backend: Return vectors
    Backend->>VectorStore: Store text + vectors
    VectorStore->>PostgreSQL: Save to vector_store table

    %% Query Processing Flow
    Note over User,PostgreSQL: Query Processing Phase
    User->>Frontend: Ask question
    Frontend->>Backend: POST /ask
    Backend->>OpenAI: Generate query embedding
    OpenAI-->>Backend: Return query vector
    Backend->>VectorStore: Similarity search
    VectorStore->>PostgreSQL: Query vector_store
    PostgreSQL-->>VectorStore: Return similar chunks
    VectorStore-->>Backend: Return top K results
    Backend->>OpenAI: Generate answer with context
    OpenAI-->>Backend: Return AI response
    Backend-->>Frontend: Return answer
    Frontend-->>User: Display response
```

## Component Architecture

```mermaid
graph LR
    subgraph "Frontend Components"
        App[App.js<br/>Main Application]
        ChatInput[ChatInput.js<br/>Message Input]
        ChatMessage[ChatMessage.js<br/>Message Display]
        App --> ChatInput
        App --> ChatMessage
    end

    subgraph "Backend Services"
        MainServer[index.js<br/>Express Server]
        PostgresSvc[postgres.js<br/>Database Operations]
        VectorSvc[vectorStore.js<br/>Vector Operations]
        EmbedSvc[embed.js<br/>OpenAI Integration]
        IngestSvc[ingest.js<br/>File Processing]
        
        MainServer --> PostgresSvc
        MainServer --> VectorSvc
        MainServer --> EmbedSvc
        MainServer --> IngestSvc
    end

    subgraph "Data Layer"
        PG[(PostgreSQL)]
        Vectors[(Vector Store)]
        Files[CSV/Excel Files]
        
        PostgresSvc --> PG
        VectorSvc --> Vectors
        IngestSvc --> Files
    end

    App -->|HTTP| MainServer
```

## Technology Stack

```mermaid
graph TB
    subgraph "Frontend Stack"
        React[React 18.2.0]
        CSS[CSS3 Styling]
        HTML[HTML5]
    end

    subgraph "Backend Stack"
        NodeJS[Node.js]
        Express[Express.js 5.1.0]
        CORS[CORS Middleware]
        BodyParser[Body Parser]
    end

    subgraph "Database Stack"
        PostgreSQL[PostgreSQL]
        PG[pg 8.16.3]
        VectorOps[Vector Operations]
    end

    subgraph "AI/ML Stack"
        OpenAI[OpenAI API]
        GPT4[GPT-4o-mini]
        Embeddings[text-embedding-3-small]
    end

    subgraph "File Processing"
        XLSX[xlsx 0.18.5]
        CSV[csv-parser 3.2.0]
        FS[Node.js fs]
    end

    React --> Express
    Express --> PostgreSQL
    Express --> OpenAI
    Express --> XLSX
    Express --> CSV
```

## Key Features

1. **Real-time Chat Interface**: React-based chat UI with message history
2. **Intelligent Question Answering**: AI-powered responses using RAG
3. **Multi-source Data Integration**: PostgreSQL, CSV, and Excel support
4. **Vector Similarity Search**: Fast semantic search using embeddings
5. **Natural Language Database Operations**: Add records using natural language
6. **Auto-indexing**: Automatic data indexing at startup
7. **Security**: SQL injection protection and input validation

## Performance Optimizations

- **Connection Pooling**: Efficient database connection management
- **Vector Indexing**: Fast similarity search with PostgreSQL arrays
- **Streaming Processing**: Memory-efficient CSV processing
- **Chunked Text Processing**: Handles large documents efficiently
- **Pre-indexing**: All data indexed at startup for maximum speed

## Security Measures

- **Input Validation**: Comprehensive validation for all inputs
- **SQL Injection Protection**: Parameterized queries
- **CORS Configuration**: Secure cross-origin requests
- **Table Name Validation**: Regex-based table name validation
- **Error Handling**: Graceful error handling and logging
