import jwt, { JwtPayload } from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
const JWT_SECRET = process.env.JWT_SECRET as string;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const token = body.token;
  try {
    const result: JwtPayload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return NextResponse.json(
      {
        status: "true",
        session: {
          email: result.email,
          firstName: result.firstName,
          lastName: result.lastName,
          name: result.name,
          image: result.image,
        },
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json({ status: "false" }, { status: 401 });
  }
}
