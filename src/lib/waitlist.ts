import { createHmac } from "node:crypto";
import type { IdeaKind } from "@/components/stamps/card-art";
import { site } from "@/content/site";
import { consentWording, ideas, LOYALTY_OPTIONS } from "@/content/stamps";
import { describeDesign, parseDesign, type CardDesign } from "./card-design";
import { databaseConfigured, db } from "./db";
import { sendEmail } from "./email";
import { HOME_CODE, internationalNumber } from "./phone";

export type Signup = {
  name: string;
  business: string;
  email: string;
  /** With its country code, as "+44 7700900123". Null when they didn't give one. */
  phone: string | null;
  now: (typeof LOYALTY_OPTIONS)[number];
  pilot: boolean;
  /** Null when they didn't design one. */
  card: CardDesign | null;
  wants: IdeaKind[];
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
  const business = text(b.business, 120);
  if (!name || !business || !now || email.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email)) return null;
  return {
    name,
    business,
    email,
    // One we couldn't ring is left out, like a design we can't read.
    phone: internationalNumber(text(b.phone_code, 4) || HOME_CODE, text(b.phone, 41)),
    now,
    pilot: b.pilot === true,
    // A design we can't read is left out. It must never cost us the signup.
    card: parseDesign(b.card),
    wants: ideas.map((i) => i.kind).filter((kind) => Array.isArray(b.wants) && b.wants.includes(kind)),
    utmSource: text(b.utm_source, 200) || null,
    utmMedium: text(b.utm_medium, 200) || null,
    utmCampaign: text(b.utm_campaign, 200) || null,
  };
}

/** Enough for a whole team signing up from one shop's wifi; far too few to flood the list. */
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

export type SaveResult = "joined" | "now_pilot" | "updated" | "already_joined";

/**
 * Adds a signup. Someone who comes back can add to theirs, never take away:
 * ticking the pilot box makes them a pilot, and a new design or new wants
 * replace the old ones. A phone number is added if there wasn't one. Their name,
 * business and answers stay as they were.
 */
export async function saveSignup(s: Signup): Promise<SaveResult> {
  const { rows } = await db().query<{ joined: boolean; now_pilot: boolean }>(
    `insert into stamps_waitlist as w (name, salon, email, loyalty_now, pilot, pilot_at, consent_wording, card, wants, utm_source, utm_medium, utm_campaign, phone)
     values ($1, $2, $3, $4, $5, case when $5 then now() end, $6, $7, $8, $9, $10, $11, $12)
     on conflict (email) do update
       set pilot = w.pilot or excluded.pilot,
           pilot_at = coalesce(w.pilot_at, excluded.pilot_at),
           consent_wording = case when excluded.pilot and not w.pilot then excluded.consent_wording else w.consent_wording end,
           card = coalesce(excluded.card, w.card),
           phone = coalesce(w.phone, excluded.phone),
           wants = case when excluded.wants = '{}' then w.wants else excluded.wants end
       where (excluded.pilot and not w.pilot)
          or (excluded.card is not null and excluded.card is distinct from w.card)
          or (excluded.phone is not null and w.phone is null)
          or (excluded.wants <> '{}' and excluded.wants <> w.wants)
     returning xmax = 0 as joined, coalesce(pilot_at = now(), false) as now_pilot`,
    [s.name, s.business, s.email, s.now, s.pilot, consentWording(s.pilot), s.card && JSON.stringify(s.card), s.wants, s.utmSource, s.utmMedium, s.utmCampaign, s.phone],
  );
  if (!rows.length) return "already_joined";
  if (rows[0].joined) return "joined";
  return rows[0].now_pilot ? "now_pilot" : "updated";
}

const titleOf = (kind: IdeaKind) => ideas.find((i) => i.kind === kind)!.title;

/**
 * Tells the owner, and confirms to the business. The confirmation goes once
 * per address and repeats nothing typed into the form, so the form can't be
 * used to send a stranger someone else's words.
 */
export async function sendSignupEmails(s: Signup, result: SaveResult) {
  // A changed design is on the owner's list; it isn't worth an email each time.
  if (result === "already_joined" || result === "updated") return;
  const owner = process.env.NOTIFY_EMAIL;
  if (!owner) console.error("[WAITLIST] nobody was told about a signup: NOTIFY_EMAIL is not set");

  await Promise.all([
    owner &&
      sendEmail({
        to: owner,
        replyTo: s.email,
        subject: `Stamps waitlist: ${s.business}${s.pilot ? " (wants to try it early)" : ""}`,
        lines: [
          result === "now_pilot" ? "Someone already on the list has asked to try it early." : "Someone has joined the Kikai Stamps waitlist.",
          [
            `Name: ${s.name}`,
            `Business: ${s.business}`,
            `Email: ${s.email}`,
            `Phone: ${s.phone ?? "not given"}`,
            `Loyalty now: ${s.now}`,
            `Try it early: ${s.pilot ? "Yes, they’re happy to be contacted" : "No"}`,
            `Also wants: ${s.wants.map(titleOf).join(", ") || "nothing else"}`,
            `Card: ${s.card ? describeDesign(s.card) : "didn’t design one"}`,
          ].join("\n"),
          [s.utmSource, s.utmMedium, s.utmCampaign].some(Boolean) ? `Came from: ${[s.utmSource, s.utmMedium, s.utmCampaign].map((u) => u ?? "-").join(" / ")}` : "Came from: no campaign link",
          ...(s.card ? [`See their card on your list: ${site.url}/admin/waitlist`] : []),
          "Reply to this email to write to them.",
        ],
      }),
    result === "joined" &&
      sendEmail({
        to: s.email,
        subject: "You’re on the Kikai Stamps waitlist",
        lines: [
          "Thanks for joining the Kikai Stamps waitlist.",
          "Kikai Stamps is a digital stamp card that looks like your business. Customers keep it in the wallet on their phone, and one quick scan adds each stamp. We’re starting with a few shops, and people on the list come first.",
          ...(s.card ? ["We’ve kept the card you designed, so it’s ready for you to use."] : []),
          s.pilot ? "You asked to try it early, so we’ll email you about getting set up." : "We’ll email you when there’s a place for you.",
          "Joining is free and doesn’t commit you to anything.",
          `Didn’t sign up, or want to come off the list? Email ${site.contactEmail} and we’ll delete your details. How we look after them: ${site.url}/privacy`,
        ],
      }),
  ]);
}

/** Fewer than this and the page says nothing about numbers. */
const ENOUGH_TO_SHOW = 10;

/**
 * How many businesses are waiting, for /stamps, or 0 while there are too few
 * to show. Two people from one business count once.
 */
export async function businessesWaiting(): Promise<number> {
  if (!databaseConfigured()) return 0;
  try {
    const { rows } = await db().query<{ n: number }>("select count(distinct lower(trim(salon)))::int as n from stamps_waitlist");
    return rows[0].n < ENOUGH_TO_SHOW ? 0 : rows[0].n;
  } catch (error) {
    // Never fail a build over this. Later on, failing keeps the page as it last was.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error("[WAITLIST] not counted:", error);
    return 0;
  }
}

export type WaitlistRow = {
  created_at: Date;
  name: string;
  business: string;
  email: string;
  phone: string | null;
  loyalty_now: string;
  pilot: boolean;
  pilot_at: Date | null;
  consent_wording: string;
  card: CardDesign | null;
  wants: IdeaKind[];
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
};

export async function listSignups(): Promise<WaitlistRow[]> {
  const { rows } = await db().query<WaitlistRow>(
    `select created_at, name, salon as business, email, phone, loyalty_now, pilot, pilot_at, consent_wording, card, wants, utm_source, utm_medium, utm_campaign
     from stamps_waitlist order by created_at desc, id desc`,
  );
  // The first few numbers were saved as typed, without a code.
  return rows.map((r) => ({ ...r, phone: r.phone && (internationalNumber(HOME_CODE, r.phone) ?? r.phone) }));
}
