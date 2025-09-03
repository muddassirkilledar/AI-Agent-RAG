import { getEmbedding, cosineSimilarity } from "./embed.js";

const memoryStore = [];

export async function indexChunk(id, text) {
  const vector = await getEmbedding(text);
  memoryStore.push({ id, text, vector });
}

export async function queryChunks(query, topK = 3) {
  const qVec = await getEmbedding(query);
  return memoryStore
    .map(d => ({ ...d, score: cosineSimilarity(qVec, d.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
