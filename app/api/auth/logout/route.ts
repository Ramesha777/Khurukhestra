import { NextRequest, NextResponse } from "next/server";
import { appBaseUrl, clearAdminSessionCookie } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", appBaseUrl(request.url)), { status: 303 });
  clearAdminSessionCookie(response);
  return response;
}
