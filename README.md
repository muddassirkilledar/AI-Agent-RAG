# AI Agent Project

A Node.js application for AI-powered document processing, embeddings, and vector storage.

## Project Structure

```
├─ index.js          # Express server entry point
├─ services/
│   ├─ embed.js      # Embeddings + similarity service
│   ├─ vectorStore.js# Memory/vector storage service
│   ├─ ingest.js     # File & DB ingestion + chunking service
│   └─ postgres.js   # Database helper service
├─ data/
│   └─ sample.xlsx   # Sample data file
├─ package.json      # Dependencies and scripts
└─ .gitignore       # Git ignore rules
```

## Features

- **Document Processing**: Excel, CSV file ingestion and chunking
- **AI Embeddings**: Text embedding generation using OpenAI
- **Vector Storage**: Efficient storage and retrieval of vector embeddings
- **Database Integration**: PostgreSQL support for data persistence
- **Similarity Search**: Find similar documents based on embeddings

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file with your configuration:
   ```bash
   # Copy .env.example and fill in your values
   cp .env.example .env
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. For production:
   ```bash
   npm start
   ```

## Environment Variables

Create a `.env` file with the following variables:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database
DB_USER=your_username
DB_PASSWORD=your_password

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Server
PORT=3000
NODE_ENV=development
```

## Dependencies

- **express**: Web framework
- **openai**: OpenAI API client
- **pg**: PostgreSQL client
- **xlsx**: Excel file processing
- **dotenv**: Environment variable management

## Development

The project uses placeholder classes that you can implement based on your specific requirements. Each service file contains the basic structure and methods that need to be implemented.

## License

ISC
