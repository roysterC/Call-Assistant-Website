import { createHash, timingSafeEqual } from "node:crypto";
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
  "salon",
  "email",
  "loyalty_now",
  "pilot",
  "pilot_at",
  "consent_wording",
  "utm_source",
  "utm_medium",
  "utm_campaign",
] as const satisfies (keyof WaitlistRow)[];

/** Starts with a byte-order mark so Excel reads the curly quotes and accents correctly. */
function csv(rows: WaitlistRow[]) {
  const cell = (v: WaitlistRow[keyof WaitlistRow]) => {
    const s = v instanceof Date ? v.toISOString() : typeof v === "boolean" ? (v ? "yes" : "no") : (v ?? "");
    // A spreadsheet would run a cell starting with one of these as a formula, and anyone can type one into the form.
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;
  };
  return "\uFEFF" + [COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => cell(r[c])).join(","))].join("\r\n") + "\r\n";
}

function page(rows: WaitlistRow[]) {
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" });
  const pilots = rows.filter((r) => r.pilot).length;
  const body = rows
    .map((r) => {
      const from = [r.utm_source, r.utm_medium, r.utm_campaign].filter(Boolean).join(" / ");
      const cells = [when.format(r.created_at), r.salon, r.name, null, r.loyalty_now, r.pilot ? "Yes" : "", from];
      return `<tr>${cells.map((c) => `<td>${c === null ? `<a href="mailto:${encodeURIComponent(r.email)}">${escapeHtml(r.email)}</a>` : escapeHtml(c)}</td>`).join("")}</tr>`;
    })
    .join("");
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stamps waitlist</title>
<style>body{margin:0;padding:32px 24px;background:#fbfaf6;color:#1f2414;font:16px/1.5 system-ui,sans-serif}h1{font-weight:400;letter-spacing:-.03em;margin:0 0 4px}p{margin:0 0 20px;color:#646a58}
a{color:#4a5a2a}.go{display:inline-block;background:#3f4a26;color:#fbfaf6;padding:10px 20px;border-radius:99px;text-decoration:none;margin-bottom:24px}
.wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:10px 16px 10px 0;border-bottom:1px solid #e7e4da;white-space:nowrap}th{color:#646a58;font-weight:500}</style></head>
<body><h1>Stamps waitlist</h1><p>${rows.length} ${rows.length === 1 ? "signup" : "signups"}, ${pilots} asking to be a pilot</p>
<a class="go" href="?format=csv">Download as a spreadsheet</a>
<div class="wrap"><table><thead><tr><th>Joined</th><th>Salon</th><th>Name</th><th>Email</th><th>Loyalty now</th><th>Pilot</th><th>Came from</th></tr></thead>
<tbody>${body || '<tr><td colspan="7">Nobody has joined yet.</td></tr>'}</tbody></table></div></body></html>`;
}
