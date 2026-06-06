// app/api/auth/google/route.ts

import { OAuth2Client } from "google-auth-library";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import axios from "axios";
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const SHEET_ID = process.env.SHEET_ID;
const GCP_API_KEY = process.env.GCP_API_KEY;
const JWT_SECRET = process.env.JWT_SECRET as string;
import { cookies } from "next/headers";

export async function POST(req: Request) {
  const { token } = await req.json();

  const ticket = await client.verifyIdToken({
    idToken: token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  const email = payload?.email;
  console.log("PayLoad", payload);
  if (!email) {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  // Check Google Sheet
  const allowed = await isEmailAllowed(email);

  if (!allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Not authorized",
      },
      { status: 403 },
    );
  }

  // Create JWT/session here
  const jwtToken = jwt.sign(
    {
      email: payload.email,
      firstName: payload.given_name,
      lastName: payload.family_name,
      name: payload.name,
      image: payload.picture,
    },
    JWT_SECRET,
  );
  (await cookies()).set("token", jwtToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
  });

  return NextResponse.json({
    success: true,
    email,
  });
}

export async function isEmailAllowed(email: string): Promise<boolean> {
  const response = await axios({
    method: "GET",
    url: `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/auth_email?key=${GCP_API_KEY}`,
  });
  const data = response.data;

  const rows: string[][] = data?.values ?? [];
  // First row is the header ("allowed_gmail"), skip it
  const allowedEmails = rows.slice(1).map((row) => row[0]);
  console.log(allowedEmails);
  return allowedEmails.includes(email);
}
