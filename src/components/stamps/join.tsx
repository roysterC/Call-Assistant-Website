"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { CaretDown } from "@phosphor-icons/react/ssr";
import { DIAL_CODES } from "@/content/dial-codes";
import { TRADES } from "@/content/stamp-cards";
import { site } from "@/content/site";
import { consent, ideas, LOYALTY_OPTIONS } from "@/content/stamps";
import { HOME_CODE, internationalNumber } from "@/lib/phone";
import { useDesign } from "./design-state";
import { button, Choice, Heading } from "./parts";
import { StampCard } from "./stamp-card";

const WAITLIST_URL = "/api/waitlist";

const problems: Record<number, string> = {
  400: "Please check your details and try again.",
  429: "There have been a lot of tries from here. Please wait an hour, then try again.",
  501: "The waitlist isn’t open yet, so your details weren’t saved. Please come back soon.",
};

const input = "min-h-13.5 w-full rounded-[14px] border-[1.5px] border-field bg-surface px-4 text-[17px] font-normal";
const labelCls = "flex flex-col gap-2 text-[15px] font-semibold";

/** The closing panel: their card, and the form that keeps it. */
export function Join() {
  const { design, touched } = useDesign();
  return (
    <div className="mx-auto grid max-w-[1408px] grid-cols-1 items-center gap-x-[clamp(32px,6vw,96px)] gap-y-11 rounded-[36px] bg-berry px-[clamp(16px,6vw,96px)] py-[clamp(44px,5vw,74px)] text-on-berry lg:grid-cols-2">
      <div className="flex flex-col gap-5.5">
        <Heading>Be one of the first.</Heading>
        <p className="max-w-[28em] text-[19px]">
          {touched ? (
            "We’re looking for our first shops. Join the list and we’ll keep the card you’ve designed, ready for you to use."
          ) : (
            <>
              We’re looking for our first shops.{" "}
              <a href="#design" className="underline underline-offset-3">
                Design your card
              </a>{" "}
              before you join and we’ll keep it ready for you.
            </>
          )}
        </p>
        <div className="mt-4 ml-2.5 w-[min(350px,90%)] -rotate-4 rounded-[21px] bg-white p-[5px]">
          <StampCard design={design} filled={Math.min(TRADES[design.trade].filled, design.goal - 2)} />
        </div>
      </div>
      <WaitlistForm />
    </div>
  );
}

/** The number, beside the country code it starts with. */
function Phone() {
  const [code, setCode] = useState(HOME_CODE);
  const box = useRef<HTMLInputElement>(null);
  // The browser keeps refusing to send the form until this is cleared.
  const clear = () => box.current?.setCustomValidity("");
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="phone" className="text-[15px] font-semibold">
        Phone number
      </label>
      <div className="flex gap-2">
        {/* The list names each country, but the closed box has room for the code alone, so that's drawn over it. */}
        <div className="relative w-24 flex-none">
          <select
            name="phone_code"
            aria-label="Country code"
            autoComplete="tel-country-code"
            defaultValue={HOME_CODE}
            onChange={(e) => {
              setCode(e.target.value);
              clear();
            }}
            className={`${input} cursor-pointer appearance-none text-transparent`}
          >
            {DIAL_CODES.map(([country, dial]) => (
              <option key={country} value={dial} className="bg-surface text-ink">
                {country} (+{dial})
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-between px-4 text-[17px]">
            +{code}
            <CaretDown size={14} weight="bold" />
          </span>
        </div>
        <input ref={box} id="phone" name="phone" type="tel" maxLength={40} autoComplete="tel-national" onInput={clear} className={`${input} min-w-0 flex-1`} />
      </div>
    </div>
  );
}

/** A label with an asterisk. Hidden from screen readers, which already say the box is required. */
function Required({ children }: { children: string }) {
  return (
    <span>
      {children}
      <span aria-hidden="true" className="text-berry-text"> *</span>
    </span>
  );
}

function WaitlistForm() {
  const { design, touched, ownName, wants, toggleWant } = useDesign();
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [problem, setProblem] = useState("");
  // Starts as the name on their card, until they type something else here.
  const [business, setBusiness] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { pilot, ...fields } = Object.fromEntries(new FormData(e.currentTarget));
    if (fields.phone && !internationalNumber(String(fields.phone_code), String(fields.phone))) {
      const box = e.currentTarget.elements.namedItem("phone") as HTMLInputElement;
      box.setCustomValidity("Please check this number and its country code.");
      box.reportValidity();
      return;
    }
    // The campaign tags on the link that brought them here, if any.
    const query = new URLSearchParams(location.search);
    const utm = Object.fromEntries(["utm_source", "utm_medium", "utm_campaign"].map((k) => [k, query.get(k)]));

    setStatus("sending");
    setProblem("");
    const res = await fetch(WAITLIST_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...fields, pilot: pilot === "on", card: touched ? design : null, wants, ...utm }),
      signal: AbortSignal.timeout(20_000),
    }).catch(() => null);
    if (res?.ok) return setStatus("done");
    setStatus("idle");
    setProblem(problems[res?.status ?? 0] ?? "That didn’t go through. Please try again.");
  }

  if (status === "done") {
    return (
      // Takes focus, because the button that had it has gone.
      <div ref={(el) => el?.focus()} tabIndex={-1} role="status" className="flex flex-col gap-3 rounded-panel bg-surface p-[clamp(22px,3vw,40px)] text-ink outline-none">
        <h3 className="text-[32px] leading-tight font-bold tracking-[-0.03em]">You’re on the list.</h3>
        <p className="text-lg text-ink-soft">{touched ? "We’ve kept your card, and we’ll be in touch by email." : "We’ll be in touch by email."}</p>
      </div>
    );
  }

  return (
    // method="post" keeps the details out of the address bar if the form is sent before the script has loaded.
    <form method="post" onSubmit={submit} className="relative flex flex-col gap-4.5 rounded-panel bg-surface p-[clamp(22px,3vw,40px)] text-ink">
      <label className={labelCls}>
        <Required>Your name</Required>
        <input name="name" required maxLength={120} autoComplete="name" className={input} />
      </label>
      <label className={labelCls}>
        <Required>Business name</Required>
        <input name="business" required maxLength={120} autoComplete="organization" value={business ?? ownName} onChange={(e) => setBusiness(e.target.value)} className={input} />
      </label>
      <label className={labelCls}>
        <Required>Email</Required>
        <input name="email" type="email" required maxLength={254} autoComplete="email" className={input} />
      </label>
      <Phone />
      <label className={labelCls}>
        <Required>How do you run loyalty now?</Required>
        <select name="now" required defaultValue="" className={`${input} px-3`}>
          <option value="" disabled>
            Choose one
          </option>
          {LOYALTY_OPTIONS.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <div role="group" aria-labelledby="wants" className="flex flex-col gap-2.5">
        <span id="wants" className="text-[15px] font-semibold">
          Anything else you’d use?
        </span>
        <div className="flex flex-wrap gap-2">
          {ideas.map((i) => (
            <Choice key={i.kind} on={wants.includes(i.kind)} onClick={() => toggleWant(i.kind)}>
              {i.title}
            </Choice>
          ))}
        </div>
      </div>
      <label className="flex items-start gap-3 leading-snug">
        <input type="checkbox" name="pilot" className="size-6 flex-none accent-berry" />
        {consent.pilot}
      </label>
      {/* For bots: nobody sees or reaches this, so anything in it means a bot filled the form in. */}
      <label aria-hidden="true" className="absolute size-px overflow-hidden opacity-0">
        Leave this empty
        <input name="referral_note" tabIndex={-1} autoComplete="off" />
      </label>

      {problem && (
        <p role="alert" className="rounded-part border-[1.5px] border-alert p-4">
          {problem}
        </p>
      )}
      <button type="submit" disabled={status === "sending"} className={`${button.base} ${button.lg} ${button.ink}`}>
        {status === "sending" ? "Sending…" : "Join the waitlist"}
      </button>
      <p className="text-sm text-muted">
        {consent.notice} Read our{" "}
        <Link href={site.privacyUrl} className="underline underline-offset-2 hover:text-ink">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}
