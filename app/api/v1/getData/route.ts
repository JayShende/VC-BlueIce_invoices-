import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

const SHEET_ID = process.env.SHEET_ID;
const GCP_API_KEY = process.env.GCP_API_KEY;

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const sheetKey = searchParams.get("sheetKey");
  const response = await axios({
    method: "GET",
    url: `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${sheetKey}?key=${GCP_API_KEY}`,
  });

  return NextResponse.json(response.data);
}
