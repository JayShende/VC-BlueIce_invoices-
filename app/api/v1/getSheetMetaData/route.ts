import axios from "axios";
import { NextRequest, NextResponse } from "next/server";
const SHEET_ID = process.env.SHEET_ID;
const GCP_API_KEY = process.env.GCP_API_KEY;

export async function GET(req: NextRequest) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}?key=${GCP_API_KEY}`;
  const data = await axios({
    method: "get",
    url: url,
  });
  console.log(data.data);
  return NextResponse.json(data.data);
}
