import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { google } from "googleapis";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "未認証" }, { status: 401 });
  }

  const { headers, data } = (await request.json()) as {
    headers: string[];
    data: number[][];
  };

  if (!headers || !data) {
    return NextResponse.json(
      { error: "データが不正です" },
      { status: 400 }
    );
  }

  const oauthClient = new google.auth.OAuth2();
  oauthClient.setCredentials({ access_token: session.accessToken });

  const sheets = google.sheets({ version: "v4", auth: oauthClient });

  const now = new Date();
  const title = `OCR データ_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;

  const numCols = headers.length;
  const numDataRows = data.length;

  // Build cell data for the sheet
  // Row 1: Headers (no sum)
  // Row 2..N+1: Data rows with SUM formula in the rightmost column
  // Row N+2: Column sums row

  const sheetData: (string | number)[][] = [];

  // Header row: headers + "横計" label
  sheetData.push([...headers, "横計"]);

  // Data rows with row sum formulas
  for (let i = 0; i < numDataRows; i++) {
    const rowNum = i + 2; // 1-indexed, row 1 is header
    const startCol = colLetter(0);
    const endCol = colLetter(numCols - 1);
    const row: (string | number)[] = [
      ...data[i],
      `=SUM(${startCol}${rowNum}:${endCol}${rowNum})`,
    ];
    sheetData.push(row);
  }

  // Column sums row
  const sumRow: (string | number)[] = [];
  for (let c = 0; c < numCols; c++) {
    const col = colLetter(c);
    sumRow.push(`=SUM(${col}2:${col}${numDataRows + 1})`);
  }
  sumRow.push(""); // empty cell at bottom-right (no grand total)
  sheetData.push(sumRow);

  try {
    // Create spreadsheet
    const spreadsheet = await sheets.spreadsheets.create({
      requestBody: {
        properties: { title },
        sheets: [{ properties: { title: "Sheet1" } }],
      },
    });

    const spreadsheetId = spreadsheet.data.spreadsheetId!;

    // Write data
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: "Sheet1!A1",
      valueInputOption: "USER_ENTERED",
      requestBody: { values: sheetData },
    });

    const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;
    return NextResponse.json({ url });
  } catch (error) {
    console.error("Sheets API error:", error);
    return NextResponse.json(
      { error: "スプレッドシートの作成に失敗しました" },
      { status: 500 }
    );
  }
}

function colLetter(index: number): string {
  let result = "";
  let i = index;
  while (i >= 0) {
    result = String.fromCharCode((i % 26) + 65) + result;
    i = Math.floor(i / 26) - 1;
  }
  return result;
}
