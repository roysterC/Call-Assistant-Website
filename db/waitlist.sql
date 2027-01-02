-- The Kikai Stamps waitlist. Run once against the site's own database (not
-- the CRM's). Safe to run again: it creates only what is missing.

create table if not exists stamps_waitlist (
  id              bigint generated always as identity primary key,
  created_at      timestamptz not null default now(),
  name            text not null,
  -- The business's name. Called salon because the page was for salons at first.
  salon           text not null,
  -- Stored lower-cased, so the same address can't join twice.
  email           text not null unique,
  -- How they run loyalty today: the form's "now" answer.
  loyalty_now     text not null,
  pilot           boolean not null default false,
  -- When they asked to be a pilot. Later than created_at if they came back to say so.
  pilot_at        timestamptz,
  -- The exact words on the form when they agreed.
  consent_wording text not null,
  utm_source      text,
  utm_medium      text,
  utm_campaign    text
);

-- The card they designed on the page (CardDesign in src/lib/card-design.ts),
-- and which other kinds of card they asked for. Both optional. Added
-- separately so this file also updates a table made before they existed.
alter table stamps_waitlist add column if not exists card jsonb;
alter table stamps_waitlist add column if not exists wants text[] not null default '{}';
-- Optional. With its country code, as "+44 7700900123".
alter table stamps_waitlist add column if not exists phone text;

-- Tries per visitor per hour. `visitor` is a keyed hash, never an IP address.
create table if not exists waitlist_attempts (
  visitor      text not null,
  window_start timestamptz not null,
  hits         integer not null default 1,
  primary key (visitor, window_start)
);
