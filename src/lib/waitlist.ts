import { createHmac } from "node:crypto";
import { consentWording, LOYALTY_OPTIONS } from "@/content/stamps";
import { site } from "@/content/site";
import { db } from "./db";
import { sendEmail } from "./email";

export type Signup = {
  name: string;
  salon: string;
  email: string;
  now: (typeof LOYALTY_OPTIONS)[number];
  pilot: boolean;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
};

/** One line of trimmed text. Control characters would break an email subject, and Postgres refuses NUL. */
function text(v: unknown, max: number) {
  return typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "";
}

/** The form's JSON as a signup, or null if anything needed is missing or wrong. */
export function parseSignup(body: unknown): Signup | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  // One over the longest valid address, so a longer one is refused rather than cut to a different address.
  const email = text(b.email, 255).toLowerCase();
  const now = LOYALTY_OPTIONS.find((o) => o === b.now);
  const name = text(b.name, 120);
  const salon = text(b.salon, 120);
  if (!name || !salon || !now || email.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email)) return null;
  return {
    name,
    salon,
    email,
    now,
    pilot: b.pilot === true,
    utmSource: text(b.utm_source, 200) || null,
    utmMedium: text(b.utm_medium, 200) || null,
    utmCampaign: text(b.utm_campaign, 200) || null,
  };
}

/** Enough for a whole salon signing up from one shop's wifi; far too few to flood the list. */
const TRIES_PER_HOUR = 10;

/**
 * Whether this visitor may try again. Counted in the database because on
 * Vercel each server instance has its own memory. The address is stored only
 * as a hash keyed with the database's own secret, and dropped after a day.
 */
export async function allowAttempt(headers: Headers): Promise<boolean> {
  // Vercel sets x-forwarded-for itself and drops whatever the client sent.
  const ip = headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const visitor = createHmac("sha256", process.env.DATABASE_URL ?? "").update(networkOf(ip)).digest("hex");
  await db().query("delete from waitlist_attempts where window_start < now() - interval '1 day'");
  const { rows } = await db().query<{ hits: number }>(
    `insert into waitlist_attempts (visitor, window_start) values ($1, date_trunc('hour', now()))
     on conflict (visitor, window_start) do update set hits = waitlist_attempts.hits + 1
     returning hits`,
    [visitor],
  );
  return rows[0].hits <= TRIES_PER_HOUR;
}

/** IPv6 customers get a whole /64, so they are counted by network; IPv4 as it is. */
function networkOf(ip: string): string {
  if (!ip.includes(":") || ip.includes(".")) return ip.replace(/^::ffff:/i, "");
  const [head, tail] = ip.toLowerCase().split("::").map((half) => half.split(":").filter(Boolean));
  const groups = tail ? [...head, ...Array<string>(Math.max(0, 8 - head.length - tail.length)).fill("0"), ...tail] : head;
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":");
}

export type SaveResult = "joined" | "now_pilot" | "already_joined";

/**
 * Adds a signup. A repeat email changes nothing, with one exception: someone
 * who comes back and ticks the pilot box is marked as a pilot.
 */
export async function saveSignup(s: Signup): Promise<SaveResult> {
  const { rows } = await db().query<{ joined: boolean }>(
    `insert into stamps_waitlist (name, salon, email, loyalty_now, pilot, pilot_at, consent_wording, utm_source, utm_medium, utm_campaign)
     values ($1, $2, $3, $4, $5, case when $5 then now() end, $6, $7, $8, $9)
     on conflict (email) do update
       set pilot = true, pilot_at = excluded.pilot_at, consent_wording = excluded.consent_wording
       where excluded.pilot and not stamps_waitlist.pilot
     returning xmax = 0 as joined`,
    [s.name, s.salon, s.email, s.now, s.pilot, consentWording(s.pilot), s.utmSource, s.utmMedium, s.utmCampaign],
  );
  if (!rows.length) return "already_joined";
  return rows[0].joined ? "joined" : "now_pilot";
}

/**
 * Tells the owner, and confirms to the salon. The confirmation goes once per
 * address and repeats nothing typed into the form, so the form can't be used
 * to send a stranger someone else's words.
 */
export async function sendSignupEmails(s: Signup, result: SaveResult) {
  if (result === "already_joined") return;
  const owner = process.env.NOTIFY_EMAIL;
  if (!owner) console.error("[WAITLIST] nobody was told about a signup: NOTIFY_EMAIL is not set");

  await Promise.all([
    owner &&
      sendEmail({
        to: owner,
        replyTo: s.email,
        subject: `Stamps waitlist: ${s.salon}${s.pilot ? " (wants to be a pilot)" : ""}`,
        lines: [
          result === "now_pilot" ? "A salon already on the list has asked to be a pilot." : "A salon has joined the Kikai Stamps waitlist.",
          [`Name: ${s.name}`, `Salon: ${s.salon}`, `Email: ${s.email}`, `Loyalty now: ${s.now}`, `Pilot: ${s.pilot ? "Yes, arrange a call" : "No"}`].join("\n"),
          [s.utmSource, s.utmMedium, s.utmCampaign].some(Boolean) ? `Came from: ${[s.utmSource, s.utmMedium, s.utmCampaign].map((u) => u ?? "-").join(" / ")}` : "Came from: no campaign link",
          "Reply to this email to write to them.",
        ],
      }),
    result === "joined" &&
      sendEmail({
        to: s.email,
        subject: "You’re on the Kikai Stamps waitlist",
        lines: [
          "Thanks for joining the Kikai Stamps waitlist.",
          "Kikai Stamps is a digital stamp card for salons: finish the appointment in your Kikai diary and the client’s card gets its stamp. It’s still in development, and we’re choosing a small group of UK salons to try it first.",
          s.pilot ? "You asked to be a pilot salon, so we’ll email you to arrange a call." : "We’ll email you when there’s something to try.",
          "Joining is free and doesn’t commit you to anything.",
          `Didn’t sign up, or want to come off the list? Email ${site.contactEmail} and we’ll delete your details. How we look after them: ${site.url}/privacy`,
        ],
      }),
  ]);
}

export type WaitlistRow = {
  created_at: Date;
  name: string;
  salon: string;
  email: string;
  loyalty_now: string;
  pilot: boolean;
  pilot_at: Date | null;
  consent_wording: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
};

export async function listSignups(): Promise<WaitlistRow[]> {
  const { rows } = await db().query<WaitlistRow>(
    `select created_at, name, salon, email, loyalty_now, pilot, pilot_at, consent_wording, utm_source, utm_medium, utm_campaign
     from stamps_waitlist order by created_at desc, id desc`,
  );
  return rows;
}
