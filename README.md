# Kikai website

The marketing site for Kikai, the AI receptionist for UK salons. The product
itself (the CRM, receptionist and chat bots) lives in
[`roysterC/call-assistant`](https://github.com/roysterC/call-assistant).
The design direction, sitemap and roadmap are in [PLAN.md](PLAN.md).

## Run it

Node 22+.

```bash
cp .env.example .env.local   # all optional; see below
npm install
npm run dev                  # http://localhost:3000
```

Before pushing: `npm run typecheck && npm run lint && npm run build`.

## Stack

Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4 and the Geist
font. These are the same versions and fonts as the CRM. The site is static
except for three route handlers: `/api/lead`, `/api/waitlist` and
`/admin/waitlist`.

```
src/app/            pages: / (home), /start (sign-up), /stamps (waitlist), /privacy, /terms,
                    /api/lead, /api/waitlist, /admin/waitlist, sitemap, robots, icon
src/components/     one file per section of the home page, plus ui.tsx (buttons, icons)
src/content/site.ts every claim, figure and FAQ on the site
src/content/stamps.ts  the Stamps page's wording, including the consent people agree to
src/content/stamp-cards.ts  the card designer's choices: trades, colours, lettering, stamps
src/components/stamps/ everything on /stamps, including the cards and the designer
src/lib/card-design.ts what a card can be, and the check every saved one goes through
db/waitlist.sql     the waitlist's tables
public/images/      hero photography, plus real screenshots of the CRM
```

The product images (`diary-desktop.jpg`, `assistant-phone.jpg` and
`screens/`) are screenshots of the CRM running locally with an invented demo
salon, "Fern Studio": made-up clients and Ofcom's drama-reserved 07700 900xxx
numbers, never a real salon's data. Retake them when the CRM's screens change.

Colours come only from the `@theme` block in `src/app/globals.css`, which is
the "Olive" palette, matching the app. Light is the default for every
visitor; dark mode is opt-in from the theme toggle (header icon on wide
screens, a switch in the phone menu, and Light/Dark in the footer). The
choice is saved in the browser and applied before first paint. Dark mode
redefines the same tokens under `<html data-theme="dark">`. Icons come from
`@phosphor-icons/react`.

## Settings

| Variable | What it does |
|---|---|
| `KIKAI_LEADS_WEBHOOK_URL` | Where `/start` sign-ups are POSTed as JSON (the CRM, Zapier or Make). **Unset means sign-up is off.** The form then tells visitors to book a call instead, so no lead is silently lost. |
| `NEXT_PUBLIC_BOOKING_URL` | "Book a 30-min call" links (e.g. Cal.com). Unset means they go to `/start`. |
| `NEXT_PUBLIC_KIKAI_CRM_ORIGIN` + `NEXT_PUBLIC_KIKAI_WIDGET_SITE_ID` | Loads Kikai's own chat widget from the CRM, so the site's chat is a live demo. Both are needed. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap and robots. |

The waitlist's settings (`DATABASE_URL`, `RESEND_API_KEY`, `EMAIL_FROM`,
`EMAIL_REPLY_TO`, `NOTIFY_EMAIL`, `WAITLIST_ADMIN_PASSWORD`) are below.

## Stamps waitlist

`/stamps` is the page for our digital stamp card (the app is its own repository,
`kikai-loyalty-card`), and takes names for the waitlist. Signups go
into the site's **own** Postgres, never the CRM's: that one holds salons' live
diaries. The page is for any business, and stands apart from the receptionist:
it has its own header, footer and look.

Someone who joins twice can only add to their signup: ticking the box to try it
early, giving a phone number if they hadn't, or sending a new card design or
new wants. Everything else stays.

The card itself is shared with the app: `card-design.ts`, `shrink-image.ts`,
`stamp-cards.ts`, `card-art.ts`, `fonts.ts` and `edit.tsx` have twins there.
Change both, and put the app live first: an older app turns away a card it
doesn't know how to draw.

To switch it on:

1. Create a Postgres database, on Neon in the London region (Vercel → Storage
   does this and sets `DATABASE_URL`). The privacy policy names Neon, so change
   section 9 if you use someone else.
2. Run `db/waitlist.sql` in its SQL editor. It's safe to run again, and run it
   again whenever it changes: signups fail if a column is missing.
3. In Vercel set `RESEND_API_KEY` and `EMAIL_FROM` (as in the CRM; the domain
   must be verified in Resend), `NOTIFY_EMAIL` (who hears about each signup)
   and `WAITLIST_ADMIN_PASSWORD` (`openssl rand -hex 24`; under 20 characters
   is ignored). `EMAIL_REPLY_TO` is optional.
4. In Vercel → Settings → Functions, set the region to London, near the database.

Until `DATABASE_URL` is set the form says the waitlist isn't open. If email
isn't set up, or fails, signups are still saved and the log says so.

**See and export signups:** `/admin/waitlist`, with any username and
`WAITLIST_ADMIN_PASSWORD`. "See the card" opens someone's design in the page's
designer, without their logo or photo, which are beside the link.

**Invite someone:** "Write the invite" opens an email to them, ready to check
and send from your own mail app. Its link opens their card in the app once
they've signed in. "Open in the app" is the same link, to copy. Opened while
you're signed in to a shop of your own, it goes to that shop.

**The number on the page:** once 10 businesses are waiting, `/stamps` says how
many. It updates itself about once an hour, and counts a business once however
many people joined from it. Delete your own test signups so they aren't counted.

**Take someone off:** `delete from stamps_waitlist where email = 'their@email';`
(lower case). The privacy policy also promises to delete anyone after 12 months
unless they've become a customer:
`delete from stamps_waitlist where created_at < now() - interval '12 months';`

**Campaign links:** add `?utm_source=…&utm_medium=…&utm_campaign=…` to
`/stamps`; they're stored with the signup.

The privacy policy and terms are copies of the CRM's (`/privacy-policy` and
`/terms-of-service` there, which Meta's review points at), plus section 9 on the
waitlist. Change both together.

## Before launch

Everything below is a `null` or empty value in `src/content/site.ts`. Until it's
filled in, the matching section shows a neutral fallback or hides itself, never
an invented number.

- **Prices:** `pricing.monthly`, `pricing.setup`, `pricing.phoneRate` and
  `pricing.contractTerm`. The price card reads "Priced per salon" until then,
  and the "How do I cancel?" FAQ is hidden.
- **Receptionist comparison:** `pricing.receptionistYear` and
  `pricing.kikaiYear`. Without them the headline is "Everything a receptionist
  does. For a fraction of the cost."
- **Salon count** for the line under the hero: `salonCount`.
- **Reviews:** real quotes with permission. The reviews section isn't built
  yet; add it once there are quotes.
- **Call recordings:** add `audio` (a file in `public/`) and `length` to each
  entry in `calls`. A play button appears on each card that has one.
- **Photography at 2048px or more.** The current images are 1024px, so they're
  soft on large screens. A portrait crop of the hero would also help phones.
- **Lead webhook, booking link and widget site id** (see Settings above).
- **Domain.** Set `NEXT_PUBLIC_SITE_URL`.

The website chatbot's prompt in the CRM (`prompts/main-site.md`) still says
"no setup fee" and "live within 48 hours". It should match this site: there
is a setup fee, and go-live takes about a week.

## Deploying

The plan is Vercel, kept separate from the netcup box that runs the live
receptionist. Import the repo, set the variables above, and every push gets
a preview URL.
