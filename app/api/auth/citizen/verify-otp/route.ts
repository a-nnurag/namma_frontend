import { NextResponse } from "next/server";

const COOKIE_MAX_AGE = 8 * 60 * 60; // 8 hours — matches backend JWT_EXPIRY_HOURS
const IS_PROD = process.env.NODE_ENV === "production";

export async function POST(request: Request) {
  const body = await request.json();

  const res = await fetch(
    `${process.env.API_BASE_URL}/auth/verify-otp`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(data, { status: res.status });
  }

  const response = NextResponse.json({
    is_new_user: data.is_new_user,
    is_registered: data.is_registered,
    face_registered: data.face_registered,
  });

  // Token — httpOnly so JS cannot read it
  response.cookies.set("nk_token", data.token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });

  // Role — not httpOnly so middleware and client UI can both read it
  response.cookies.set("nk_role", "user", {
    httpOnly: false,
    secure: IS_PROD,
    sameSite: "strict",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });

  return response;
}
