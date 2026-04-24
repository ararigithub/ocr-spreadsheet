import Tesseract from "tesseract.js";

export async function recognizeTable(
  imageData: string,
  onProgress?: (progress: number) => void
): Promise<string[][]> {
  const result = await Tesseract.recognize(imageData, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text" && onProgress) {
        onProgress(Math.round(m.progress * 100));
      }
    },
  });

  return parseTableText(result.data.text);
}

function parseTableText(text: string): string[][] {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const table: string[][] = [];

  for (const line of lines) {
    // Split by multiple spaces, tabs, or pipe characters
    const cells = line
      .split(/[\s|]+/)
      .map((cell) => cell.trim())
      .filter((cell) => cell.length > 0);

    if (cells.length > 0) {
      table.push(cells);
    }
  }

  // Normalize column count to the most common width
  if (table.length === 0) return [];

  const colCounts = table.map((row) => row.length);
  const maxCols = Math.max(...colCounts);

  return table.map((row) => {
    while (row.length < maxCols) {
      row.push("0");
    }
    return row.slice(0, maxCols);
  });
}
