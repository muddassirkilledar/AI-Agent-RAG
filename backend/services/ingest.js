import xlsx from "xlsx";
import csv from "csv-parser";
import fs from "fs";
import { indexChunk } from "./vectorStore.js";

// ==================== TEXT CHUNKING ====================

/**
 * Split text into overlapping chunks for better indexing
 * @param {string} text - Text to chunk
 * @param {number} size - Chunk size in characters
 * @param {number} overlap - Overlap between chunks
 * @returns {Array} Array of text chunks
 */
export function chunkText(text, size = 500, overlap = 50) {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + size));
    i += size - overlap;
  }
  return chunks;
}

// ==================== FILE INGESTION ====================

/**
 * Ingest and index Excel file data
 * @param {string} filePath - Path to Excel file
 * @returns {number} Number of chunks indexed
 */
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

/**
 * Ingest and index CSV file data
 * @param {string} filePath - Path to CSV file
 * @returns {Promise<number>} Number of chunks indexed
 */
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