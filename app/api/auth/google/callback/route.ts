import { NextRequest, NextResponse } from "next/server";
import { appBaseUrl, isGoogleLoginConfigured, registerGoogleAdmin, setAdminSessionCookie } from "@/lib/admin-auth";

const stateCookie = "khurukshetra_google_state";
const verifierCookie = "khurukshetra_google_verifier";

type GoogleTokenResponse = { access_token?: string; id_token?: string; error?: string };
type GoogleProfile = { sub?: string; email?: string; email_verified?: boolean | string; name?: string; picture?: string; aud?: string; iss?: string; exp?: number };

function profileFromIdToken(idToken: string) {
  const payload = idToken.split(".")[1];
  if (!payload) return null;
  try {
    const profile = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as GoogleProfile;
    if (profile.aud !== process.env.GOOGLE_CLIENT_ID) return null;
    if (profile.iss !== "https://accounts.google.com" && profile.iss !== "accounts.google.com") return null;
    if (!profile.exp || profile.exp * 1000 <= Date.now()) return null;
    return profile;
  } catch {
    return null;
  }
}

function verifiedProfile(profile: GoogleProfile | null) {
  if (!profile?.sub || !profile.email) return null;
  if (profile.email_verified !== true && profile.email_verified !== "true") return null;
  return profile;
}

function redirectWithError(request: NextRequest, error: string) {
  const response = NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(error)}`, appBaseUrl(request.url)));
  clearOAuthCookies(response);
  return response;
}

function clearOAuthCookies(response: NextResponse) {
  const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/api/auth/google/callback", maxAge: 0 };
  response.cookies.set(stateCookie, "", options);
  response.cookies.set(verifierCookie, "", options);
}

export async function GET(request: NextRequest) {
  if (!isGoogleLoginConfigured()) return redirectWithError(request, "setup");
  const state = request.nextUrl.searchParams.get("state");
  const code = request.nextUrl.searchParams.get("code");
  const expectedState = request.cookies.get(stateCookie)?.value;
  const verifier = request.cookies.get(verifierCookie)?.value;
  if (!code || !state || !expectedState || state !== expectedState || !verifier) return redirectWithError(request, "oauth");
  if (request.nextUrl.searchParams.has("error")) return redirectWithError(request, "oauth");

  try {
    const redirectUri = `${appBaseUrl(request.url)}/api/auth/google/callback`;
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      cache: "no-store",
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
    });
    const token = await tokenResponse.json() as GoogleTokenResponse;
    if (!tokenResponse.ok || !token.access_token) return redirectWithError(request, "oauth");

    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${token.access_token}` },
      cache: "no-store",
    });
    const profile = await profileResponse.json() as GoogleProfile;
    if (!profileResponse.ok || !profile.sub || !profile.email || profile.email_verified !== true) {
      return redirectWithError(request, "oauth");
    }

    const admin = await registerGoogleAdmin({
      sub: profile.sub,
      email: profile.email,
      name: profile.name ?? profile.email,
      picture: profile.picture ?? "",
    });
    if (!admin) return redirectWithError(request, "not-authorized");

    const response = NextResponse.redirect(new URL("/admin", appBaseUrl(request.url)));
    setAdminSessionCookie(response, admin.googleSub);
    clearOAuthCookies(response);
    return response;
  } catch (error) {
    console.error("Google administrator sign-in failed.", error);
    return redirectWithError(request, "setup");
  }
}
