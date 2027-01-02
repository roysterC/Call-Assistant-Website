import { createHash, timingSafeEqual } from "node:crypto";
import { site } from "@/content/site";
import { ideas } from "@/content/stamps";
import { describeDesign, type CardDesign } from "@/lib/card-design";
import { databaseConfigured } from "@/lib/db";
import { escapeHtml } from "@/lib/email";
import { listSignups, type WaitlistRow } from "@/lib/waitlist";

/**
 * The owner's private view of the Stamps waitlist: a table, and the same rows
 * as a spreadsheet at ?format=csv. The browser asks for a password (any
 * username) and checks it against WAITLIST_ADMIN_PASSWORD. Unset, or too short
 * to resist guessing, and the page doesn't exist.
 *
 * A route handler rather than a page because only a handler can answer with
 * the 401 that makes the browser ask.
 */
const MIN_PASSWORD = 20;
const headers = { "cache-control": "no-store", "x-robots-tag": "noindex" };

function allowed(request: Request, password: string) {
  const [scheme, encoded] = (request.headers.get("authorization") ?? "").split(" ");
  if (scheme.toLowerCase() !== "basic" || !encoded) return false;
  const given = Buffer.from(encoded, "base64").toString("utf8").replace(/^[^:]*:/, "");
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(given), digest(password));
}

export async function GET(request: Request) {
  const password = process.env.WAITLIST_ADMIN_PASSWORD ?? "";
  if (password.length < MIN_PASSWORD || !databaseConfigured()) return new Response("Not found", { status: 404, headers });
  if (!allowed(request, password)) {
    return new Response("Password needed", { status: 401, headers: { ...headers, "www-authenticate": 'Basic realm="Kikai waitlist", charset="UTF-8"' } });
  }

  const rows = await listSignups();
  if (new URL(request.url).searchParams.get("format") === "csv") {
    return new Response(csv(rows), {
      headers: { ...headers, "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="kikai-stamps-waitlist.csv"' },
    });
  }
  return new Response(page(rows), { headers: { ...headers, "content-type": "text/html; charset=utf-8" } });
}

const COLUMNS = [
  "created_at",
  "name",
  "business",
  "email",
  "phone",
  "loyalty_now",
  "pilot",
  "pilot_at",
  "consent_wording",
  "card",
  "wants",
  "utm_source",
  "utm_medium",
  "utm_campaign",
] as const satisfies (keyof WaitlistRow)[];

/** A space after the fifth digit, or a spreadsheet takes 07700900123 for a number and drops its 0. */
const asWords = (phone: string | null) => phone?.replace(/^(\d{5})(?=\d+$)/, "$1 ") ?? null;

/** As a phone dials it: "+44 (0)20 7946 0958" has a 0 you leave out from abroad. */
const dialled = (phone: string) => phone.replace(/^(\+.*?)\(0\)/, "$1").replace(/[^\d+]/g, "");

const wanted = (r: WaitlistRow) => ideas.filter((i) => r.wants.includes(i.kind)).map((i) => i.title).join(", ");

/** Their design, for the end of a link. Pictures are left out: they'd make it too long. Mail apps end a link at a quote or a bracket, so those are written as codes too. */
const cardHash = (card: CardDesign) =>
  `#card=${encodeURIComponent(JSON.stringify({ ...card, logo: undefined, photo: undefined })).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`;

/** Where a new shop starts in the app, with their card if they designed one. It has them sign in first. */
const appLink = ({ card }: WaitlistRow) => `${site.stampsAppUrl}/setup${card ? cardHash(card) : ""}`;

/** An email to them, ready to read over and send from the owner's own mail app. */
function invite(r: WaitlistRow) {
  const pictures = [r.card?.logo && "logo", r.card?.photo && "photo"].filter(Boolean).join(" and ");
  const body = [
    `Hi ${r.name},`,
    `There’s a place for ${r.business} on Kikai Stamps.`,
    r.card ? "Open this link on the phone you’ll use in the shop. It has the card you designed:" : "Open this link on the phone you’ll use in the shop:",
    appLink(r),
    `It asks for your email and sends you a link to sign in. Open that on the same phone${r.card ? ", and your card will be there" : ""}.${pictures ? ` You’ll need to add your ${pictures} again.` : ""}`,
    "Any trouble, just reply to this.",
  ].join("\r\n\r\n");
  return `mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent("Your place on Kikai Stamps")}&body=${encodeURIComponent(body)}`;
}

/** Starts with a byte-order mark so Excel reads the curly quotes and accents correctly. */
function csv(rows: WaitlistRow[]) {
  const cell = (v: Date | string | boolean | null) => {
    const s = v instanceof Date ? v.toISOString() : typeof v === "boolean" ? (v ? "yes" : "no") : (v ?? "");
    // A spreadsheet would run a cell starting with one of these as a formula, and anyone can type one into the form.
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;
  };
  return "\uFEFF" + [COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => cell(c === "card" ? r.card && describeDesign(r.card) : c === "wants" ? wanted(r) : c === "phone" ? asWords(r.phone) : r[c])).join(","))].join("\r\n") + "\r\n";
}

function page(rows: WaitlistRow[]) {
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" });
  const pilots = rows.filter((r) => r.pilot).length;
  const body = rows
    .map((r) => {
      const from = [r.utm_source, r.utm_medium, r.utm_campaign].filter(Boolean).join(" / ");
      // The stored pictures passed parseDesign, so they can only be JPEG or PNG data.
      const pictures = [r.card?.logo, r.card?.photo].filter(Boolean).map((src) => `<a href="${escapeHtml(src!)}" download><img src="${escapeHtml(src!)}" alt="" height="40" style="background:${escapeHtml(r.card?.logoAt?.back ?? "#ffffff")}"></a>`);
      const cells = [
        escapeHtml(when.format(r.created_at)),
        escapeHtml(r.business),
        escapeHtml(r.name),
        `<a href="mailto:${encodeURIComponent(r.email)}">${escapeHtml(r.email)}</a>`,
        r.phone ? `<a href="tel:${dialled(r.phone)}">${escapeHtml(r.phone)}</a>` : "",
        escapeHtml(r.loyalty_now),
        r.pilot ? "Yes" : "",
        r.card ? `<a href="${escapeHtml(`/stamps${cardHash(r.card)}`)}" title="${escapeHtml(describeDesign(r.card))}">See the card</a> ${pictures.join(" ")}` : "",
        `<a class="do" href="${escapeHtml(appLink(r))}">Open in the app</a> <a class="do" href="${escapeHtml(invite(r))}">Write the invite</a>`,
        escapeHtml(wanted(r)),
        escapeHtml(from),
      ];
      return `<tr>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`;
    })
    .join("");
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stamps waitlist</title>
<style>body{margin:0;padding:32px 24px;background:#fbfaf6;color:#1f2414;font:16px/1.5 system-ui,sans-serif}h1{font-weight:400;letter-spacing:-.03em;margin:0 0 4px}p{margin:0 0 20px;color:#646a58}
a{color:#4a5a2a}.go{display:inline-block;background:#3f4a26;color:#fbfaf6;padding:10px 20px;border-radius:99px;text-decoration:none;margin-bottom:24px}
.do{display:inline-block;border:1px solid #c9c7b8;padding:6px 14px;border-radius:99px;text-decoration:none;margin-right:4px}
.wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:10px 16px 10px 0;border-bottom:1px solid #e7e4da;white-space:nowrap}td img{height:40px;border-radius:6px;vertical-align:middle;margin-left:8px}th{color:#646a58;font-weight:500}</style></head>
<body><h1>Stamps waitlist</h1><p>${rows.length} ${rows.length === 1 ? "signup" : "signups"}, ${pilots} asking to try it early</p>
<a class="go" href="?format=csv">Download as a spreadsheet</a>
<div class="wrap"><table><thead><tr><th>Joined</th><th>Business</th><th>Name</th><th>Email</th><th>Phone</th><th>Loyalty now</th><th>Try it early</th><th>Card</th><th>Invite</th><th>Also wants</th><th>Came from</th></tr></thead>
<tbody>${body || '<tr><td colspan="11">Nobody has joined yet.</td></tr>'}</tbody></table></div></body></html>`;
}
