import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";
const protectedRoutes = ["/dashboard"];

const AUTH_VERIFY_URL = "http://localhost:3000/api/v1/auth/validateAuth";

export async function proxy(req: NextRequest) {
  const { nextUrl } = req;
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  let session = null;
  try {
    const authRes = await axios({
      method: "POST",
      url: AUTH_VERIFY_URL,
      data: {
        token: token,
      },
    });

    if ((authRes.status = 200)) {
      session = authRes.data.session;
    }
  } catch (error) {
    console.error("Auth Backend Unreachable:", error);
  }

  // 2. Logic Check
  const isLoggedIn = !!session;
  const isOnProtectedRoute = protectedRoutes.includes(nextUrl.pathname);
  const isOnAuthRoute = nextUrl.pathname.startsWith("/auth");

  // Redirect to login if accessing protected route while logged out
  if (isOnProtectedRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  // Redirect to profile if accessing auth route while logged in
  if (isOnAuthRoute && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  const res = NextResponse.next();
  if (session) {
    res.cookies.set("session", JSON.stringify(session), {
      httpOnly: false, // must be false so client JS can read it for localStorage sync
      path: "/",
    });
  }
  return res;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
