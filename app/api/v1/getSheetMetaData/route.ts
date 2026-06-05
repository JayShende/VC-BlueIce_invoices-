import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/1vdlW5gEUPpZFeTc8mX33NmmYucomSiuXkS4ZLzr9DTw?key=AIzaSyDGUNfRBEp3YqtZno8CJK9YO8eIWei4dGw`;
  const data = await axios({
    method: "get",
    url: url,
  });
  console.log(data.data);
  return NextResponse.json(data.data);
}
