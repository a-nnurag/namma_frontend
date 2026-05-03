import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("nk_token");
  response.cookies.delete("nk_role");
  response.cookies.delete("nk_name");
  return response;
}
