import { getEmbedding, cosineSimilarity } from "./embed.js";
import { getPool } from "./postgres.js";

// ==================== VECTOR STORE INITIALIZATION ====================

/**
 * Initialize vector store table in PostgreSQL
 * Creates table and indexes if they don't exist
 */
export async function initializeVectorStore() {
  const client = await getPool().connect();
  try {
    // Create vector store table
    await client.query(`
      CREATE TABLE IF NOT EXISTS vector_store (
        id VARCHAR(255) PRIMARY KEY,
        text TEXT NOT NULL,
        vector FLOAT[] NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Create index for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_vector_store_created_at 
      ON vector_store(created_at)
    `);
    
    console.log('✓ Vector store initialized');
  } catch (error) {
    console.error('Error initializing vector store:', error.message);
    throw error;
  } finally {
    client.release();
  }
}

// ==================== VECTOR OPERATIONS ====================

/**
 * Index a text chunk with its vector embedding
 * @param {string} id - Unique identifier for the chunk
 * @param {string} text - Text content to index
 */
export async function indexChunk(id, text) {
  const vector = await getEmbedding(text);
  const client = await getPool().connect();
  
  try {
    // Insert or update the chunk with its vector
    await client.query(
      `INSERT INTO vector_store (id, text, vector) 
       VALUES ($1, $2, $3) 
       ON CONFLICT (id) 
       DO UPDATE SET text = $2, vector = $3, created_at = CURRENT_TIMESTAMP`,
      [id, text, vector]
    );
  } catch (error) {
    console.error('Error indexing chunk:', error.message);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Query vector store for similar chunks
 * @param {string} query - Query text
 * @param {number} topK - Number of top results to return
 * @returns {Array} Array of similar chunks with scores
 */
export async function queryChunks(query, topK = 3) {
  const qVec = await getEmbedding(query);
  const client = await getPool().connect();
  
  try {
    // Get all stored chunks
    const result = await client.query('SELECT id, text, vector FROM vector_store');
    const chunks = result.rows;
    
    // Calculate similarity scores for each chunk
    const scoredChunks = chunks.map(chunk => ({
      id: chunk.id,
      text: chunk.text,
      score: cosineSimilarity(qVec, chunk.vector)
    }));
    
    // Sort by score and return top K results
    return scoredChunks
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  } catch (error) {
    console.error('Error querying chunks:', error.message);
    throw error;
  } finally {
    client.release();
  }
}

// ==================== VECTOR STORE MANAGEMENT ====================

/**
 * Clear all indexed data from vector store
 */
export async function clearVectorStore() {
  const client = await getPool().connect();
  try {
    await client.query('DELETE FROM vector_store');
    console.log('✓ Vector store cleared');
  } catch (error) {
    console.error('Error clearing vector store:', error.message);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Get count of indexed chunks
 * @returns {number} Number of chunks in vector store
 */
export async function getVectorStoreCount() {
  const client = await getPool().connect();
  try {
    const result = await client.query('SELECT COUNT(*) as count FROM vector_store');
    return parseInt(result.rows[0].count);
  } catch (error) {
    console.error('Error getting vector store count:', error.message);
    throw error;
  } finally {
    client.release();
  }
}