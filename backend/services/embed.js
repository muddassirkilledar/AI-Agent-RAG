import OpenAI from "openai";

// ==================== OPENAI CLIENT ====================

let openai = null;

/**
 * Get or create OpenAI client instance
 * @returns {OpenAI} OpenAI client
 */
function getOpenAIClient() {
  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
}

// ==================== EMBEDDING OPERATIONS ====================

/**
 * Get text embedding from OpenAI
 * @param {string} text - Text to embed
 * @returns {Array} Vector embedding array
 */
export async function getEmbedding(text) {
  try {
    const client = getOpenAIClient();
    const response = await client.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    if (error.code === "insufficient_quota" || error.status === 429) {
      console.error("OpenAI quota exceeded. Check your plan or reduce request frequency.");
    } else {
      console.error("Error getting embedding:", error);
    }
    throw error;
  }
}

// ==================== SIMILARITY CALCULATIONS ====================

/**
 * Calculate cosine similarity between two vectors
 * @param {Array} vecA - First vector
 * @param {Array} vecB - Second vector
 * @returns {number} Cosine similarity score (0-1)
 */
export function cosineSimilarity(vecA, vecB) {
  // Validate input vectors
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    return 0;
  }
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  // Calculate dot product and norms
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  // Avoid division by zero
  if (normA === 0 || normB === 0) return 0;
  
  // Return cosine similarity
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}