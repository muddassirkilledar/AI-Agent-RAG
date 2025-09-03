# AI Agent RAG System - High-Level Architecture

## Simple System Flow

```mermaid
graph LR
    User[👤 User] --> Frontend[💬 React Chat UI]
    Frontend --> Backend[⚙️ Express Server]
    Backend --> AI[🤖 OpenAI API]
    Backend --> Database[(🗄️ PostgreSQL)]
    
    Database --> VectorStore[(📊 Vector Store)]
    AI --> VectorStore
    
    style User fill:#e1f5fe
    style Frontend fill:#f3e5f5
    style Backend fill:#e8f5e8
    style AI fill:#fff3e0
    style Database fill:#fce4ec
    style VectorStore fill:#f1f8e9
```

## How It Works

```mermaid
sequenceDiagram
    participant U as 👤 User
    participant F as 💬 Frontend
    participant B as ⚙️ Backend
    participant AI as 🤖 OpenAI
    participant DB as 🗄️ Database

    Note over U,DB: 1. Data Setup (Startup)
    B->>DB: Load data from tables/files
    B->>AI: Create embeddings
    AI-->>B: Return vectors
    B->>DB: Store in vector table

    Note over U,DB: 2. User Asks Question
    U->>F: "How many employees?"
    F->>B: Send question
    B->>AI: Create query embedding
    AI-->>B: Return query vector
    B->>DB: Find similar data
    DB-->>B: Return relevant chunks
    B->>AI: Generate answer with context
    AI-->>B: Return answer
    B-->>F: Send response
    F-->>U: Show answer
```

## Key Components

- **👤 User**: Asks questions in natural language
- **💬 Frontend**: React chat interface (Port 3001)
- **⚙️ Backend**: Express server with AI logic (Port 3000)
- **🤖 OpenAI**: Provides AI embeddings and chat completions
- **🗄️ Database**: PostgreSQL with your data + vector store
- **📊 Vector Store**: Stores text embeddings for fast search
