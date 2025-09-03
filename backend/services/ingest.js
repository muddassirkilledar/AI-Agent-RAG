import xlsx from "xlsx";
import csv from "csv-parser";
import fs from "fs";
import { indexChunk } from "./vectorStore.js";

export function chunkText(text, size = 500, overlap = 50) {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + size));
    i += size - overlap;
  }
  return chunks;
}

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
