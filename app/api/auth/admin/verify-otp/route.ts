import { NextResponse } from "next/server";

const COOKIE_MAX_AGE = 8 * 60 * 60;
const IS_PROD = process.env.NODE_ENV === "production";

export async function POST(request: Request) {
  const body = await request.json();

  const res = await fetch(
    `${process.env.API_BASE_URL}/admin/auth/verify-otp`,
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
    role: data.role,
    name: data.name,
  });

  response.cookies.set("nk_token", data.token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });

  response.cookies.set("nk_role", data.role, {
    httpOnly: false,
    secure: IS_PROD,
    sameSite: "strict",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });

  // Name is display-only, not sensitive
  if (data.name) {
    response.cookies.set("nk_name", data.name, {
      httpOnly: false,
      secure: IS_PROD,
      sameSite: "strict",
      maxAge: COOKIE_MAX_AGE,
      path: "/",
    });
  }

  return response;
}
