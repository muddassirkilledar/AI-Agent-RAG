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
export function chunkText(text, size = 1000, overlap = 100) {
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
 * Ingest and index Excel file data from all sheets
 * @param {string} filePath - Path to Excel file
 * @returns {number} Number of chunks indexed
 */
export async function ingestExcel(filePath) {
  const wb = xlsx.readFile(filePath);
  let counter = 0;
  let totalRows = 0;
  
  console.log(`📊 Starting Excel processing: ${wb.SheetNames.length} sheets`);
  
  // First, create a dedicated chunk with all sheet names for easy discovery
  const sheetNamesInfo = {
    total_sheets: wb.SheetNames.length,
    sheet_names: wb.SheetNames,
    file_path: filePath,
    type: "excel_sheet_summary"
  };
  
  try {
    await indexChunk(`excel-sheet-summary`, JSON.stringify(sheetNamesInfo));
    counter++;
    console.log(`✓ Created sheet summary chunk`);
  } catch (error) {
    console.error(`❌ Failed to create sheet summary:`, error.message);
  }
  
  // Process all sheets in the Excel file
  for (const sheetName of wb.SheetNames) {
    try {
      const sheet = wb.Sheets[sheetName];
      const rows = xlsx.utils.sheet_to_json(sheet);
      totalRows += rows.length;
      
      console.log(`📋 Processing sheet "${sheetName}" with ${rows.length} rows`);
      
      // Create a sheet header chunk for better sheet identification
      const sheetHeader = {
        sheet_name: sheetName,
        sheet_index: wb.SheetNames.indexOf(sheetName) + 1,
        total_rows: rows.length,
        type: "excel_sheet_header"
      };
      
      try {
        await indexChunk(`excel-sheet-${sheetName}-header`, JSON.stringify(sheetHeader));
        counter++;
      } catch (error) {
        console.error(`❌ Failed to index sheet header for "${sheetName}":`, error.message);
      }
      
      // Process rows in batches to avoid overwhelming the system
      const batchSize = 25; // Process 25 rows at a time (reduced for better stability)
      for (let i = 0; i < rows.length; i += batchSize) {
        const batch = rows.slice(i, i + batchSize);
        
        for (const row of batch) {
          try {
            // Add sheet name to the row data for better context
            const rowWithSheet = {
              ...row,
              _sheet_name: sheetName,
              _sheet_index: wb.SheetNames.indexOf(sheetName) + 1
            };
            
            const text = JSON.stringify(rowWithSheet);
            const chunks = chunkText(text);
            
            for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
              try {
                const chunkId = `excel-${sheetName}-row${i}-chunk${chunkIndex}`;
                await indexChunk(chunkId, chunks[chunkIndex]);
                counter++;
                // Small delay to prevent API rate limiting
                await new Promise(resolve => setTimeout(resolve, 10));
              } catch (chunkError) {
                console.error(`❌ Failed to index chunk for row ${i} in "${sheetName}":`, chunkError.message);
              }
            }
          } catch (rowError) {
            console.error(`❌ Failed to process row ${i} in "${sheetName}":`, rowError.message);
          }
        }
        
        // Log progress for large sheets
        if (rows.length > 50) {
          console.log(`  📈 Progress: ${Math.min(i + batchSize, rows.length)}/${rows.length} rows processed`);
        }
        
        // Add a small delay between batches to prevent overwhelming the system
        if (i + batchSize < rows.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      console.log(`✅ Completed sheet "${sheetName}"`);
      
    } catch (sheetError) {
      console.error(`❌ Failed to process sheet "${sheetName}":`, sheetError.message);
    }
  }
  
  console.log(`🎉 Excel processing complete: ${wb.SheetNames.length} sheets, ${totalRows} total rows, ${counter} chunks indexed`);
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