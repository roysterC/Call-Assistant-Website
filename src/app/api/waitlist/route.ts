import { after, NextResponse } from "next/server";
import { databaseConfigured } from "@/lib/db";
import { allowAttempt, parseSignup, saveSignup, sendSignupEmails } from "@/lib/waitlist";

/**
 * The Kikai Stamps waitlist (/stamps). Signups are stored in the site's own
 * database; the emails go out after the reply, and never decide it.
 *
 * With no database configured this answers 501 rather than pretending to
 * succeed, as /api/lead does, so a signup is never silently dropped.
 */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);

  // The honeypot: a field people can't see. A bot that fills it in is told it worked.
  if (body && typeof body === "object" && "referral_note" in body && body.referral_note) return NextResponse.json({ ok: true });

  const signup = parseSignup(body);
  if (!signup) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!databaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 501 });

  try {
    if (!(await allowAttempt(request.headers))) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    const result = await saveSignup(signup);
    after(() => sendSignupEmails(signup, result));
  } catch (error) {
    console.error("[WAITLIST] signup not saved:", error);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  // The same answer whether or not the address was already on the list, so the form can't be used to look people up.
  return NextResponse.json({ ok: true });
}
