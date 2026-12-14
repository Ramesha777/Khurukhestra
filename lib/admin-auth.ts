import { createHmac, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextResponse } from "next/server";
import { siteOrigin } from "@/lib/site";
import { createSupabase } from "@/lib/supabase/server";

export type AdminRole = "admin" | "super_admin" | "helper";

export function isDeskRole(role: string): role is AdminRole {
  return role === "admin" || role === "super_admin" || role === "helper";
}

export type AdminIdentity = {
  id: string;
  googleSub: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  role: AdminRole;
};

export type GoogleIdentity = { sub: string; email: string; name: string; picture: string };

const sessionCookie = "khurukshetra_admin_session";
const sessionSeconds = 60 * 60 * 24 * 7;

type SessionPayload = { sub: string; exp: number };

function sessionSecret() {
  const value = process.env.ADMIN_AUTH_SECRET?.trim();
  if (!value || value.length < 32) throw new Error("ADMIN_AUTH_SECRET must be set to at least 32 characters.");
  return value;
}

export function isGoogleLoginConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && (process.env.ADMIN_AUTH_SECRET?.trim().length ?? 0) >= 32);
}

export function hasBootstrapAdmin() {
  return Boolean(process.env.SUPER_ADMIN_EMAILS?.split(",").some((email) => email.trim()));
}

export function appBaseUrl(requestUrl?: string) {
  if (process.env.VERCEL) return siteOrigin();
  const configured = process.env.APP_BASE_URL?.trim().replace(/\/$/, "");
  if (configured) return configured;
  if (requestUrl) return new URL(requestUrl).origin;
  return siteOrigin();
}

export function bootstrapAdminEmails() {
  return new Set((process.env.SUPER_ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
}

export function createAdminSessionToken(sub: string) {
  const payload: SessionPayload = { sub, exp: Math.floor(Date.now() / 1000) + sessionSeconds };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", sessionSecret()).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}

function verifyAdminSessionToken(value: string | undefined): SessionPayload | null {
  if (!value) return null;
  try {
    const [encoded, signature, extra] = value.split(".");
    if (!encoded || !signature || extra) return null;
    const expected = createHmac("sha256", sessionSecret()).update(encoded).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.sub !== "string" || !payload.sub || !Number.isInteger(payload.exp) || payload.exp <= Date.now() / 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

export function setAdminSessionCookie(response: NextResponse, sub: string) {
  response.cookies.set(sessionCookie, createAdminSessionToken(sub), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionSeconds,
  });
}

export function clearAdminSessionCookie(response: NextResponse) {
  response.cookies.set(sessionCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export async function registerGoogleAdmin(identity: GoogleIdentity): Promise<AdminIdentity | null> {
  const email = identity.email.trim().toLowerCase();
  const supabase = createSupabase();
  const existing = await supabase.from("admin_users").select("id, google_sub, email, display_name, avatar_url, role, active").eq("email", email).maybeSingle();
  if (existing.error) throw new Error(existing.error.message);

  const isBootstrap = bootstrapAdminEmails().has(email);
  const row = existing.data;
  if (!isBootstrap && (!row || !row.active)) return null;
  if (row?.google_sub && row.google_sub !== identity.sub) return null;
  if (row && !isBootstrap && row.google_sub !== null && row.google_sub !== identity.sub) return null;

  let saved = row;
  if (isBootstrap) {
    const result = await supabase.from("admin_users").upsert({
      email,
      google_sub: identity.sub,
      display_name: identity.name,
      avatar_url: identity.picture,
      role: "super_admin",
      active: true,
      updated_at: new Date().toISOString(),
    }, { onConflict: "email" }).select("id, google_sub, email, display_name, avatar_url, role, active").single();
    if (result.error) throw new Error(result.error.message);
    saved = result.data;
  } else if (row && !row.google_sub) {
    const result = await supabase.from("admin_users").update({
      google_sub: identity.sub,
      display_name: identity.name,
      avatar_url: identity.picture,
      updated_at: new Date().toISOString(),
    }).eq("id", row.id).is("google_sub", null).select("id, google_sub, email, display_name, avatar_url, role, active").maybeSingle();
    if (result.error) throw new Error(result.error.message);
    saved = result.data;
    if (!saved) {
      const current = await supabase.from("admin_users").select("id, google_sub, email, display_name, avatar_url, role, active").eq("email", email).maybeSingle();
      if (current.error) throw new Error(current.error.message);
      saved = current.data;
    }
  } else if (row?.google_sub === identity.sub) {
    const result = await supabase.from("admin_users").update({
      display_name: identity.name,
      avatar_url: identity.picture,
      updated_at: new Date().toISOString(),
    }).eq("id", row.id).eq("google_sub", identity.sub).eq("active", true)
      .select("id, google_sub, email, display_name, avatar_url, role, active").single();
    if (result.error) throw new Error(result.error.message);
    saved = result.data;
  }

  if (!saved || !saved.active || saved.google_sub !== identity.sub || !isDeskRole(saved.role)) return null;
  return {
    id: String(saved.id),
    googleSub: String(saved.google_sub),
    email: String(saved.email),
    displayName: String(saved.display_name ?? identity.name ?? email),
    avatarUrl: String(saved.avatar_url ?? identity.picture ?? ""),
    role: saved.role,
  };
}

export const getCurrentAdmin = cache(async function getCurrentAdmin(): Promise<AdminIdentity | null> {
  const token = (await cookies()).get(sessionCookie)?.value;
  const payload = verifyAdminSessionToken(token);
  if (!payload) return null;
  const { data, error } = await createSupabase()
    .from("admin_users")
    .select("id, google_sub, email, display_name, avatar_url, role, active")
    .eq("google_sub", payload.sub)
    .eq("active", true)
    .maybeSingle();
  if (error?.code === "PGRST205" || /could not find the table|schema cache/i.test(error?.message ?? "")) return null;
  if (error) throw new Error(error.message);
  if (!data || !isDeskRole(data.role)) return null;
  return {
    id: String(data.id),
    googleSub: String(data.google_sub),
    email: String(data.email),
    displayName: String(data.display_name ?? data.email),
    avatarUrl: String(data.avatar_url ?? ""),
    role: data.role,
  };
});

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/login");
  return admin;
}

export async function requireSuperAdmin() {
  const admin = await requireAdmin();
  if (admin.role !== "super_admin") redirect("/admin");
  return admin;
}
