"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { site } from "@/content/site";
import { consent, LOYALTY_OPTIONS } from "@/content/stamps";

const WAITLIST_URL = "/api/waitlist";

const problems: Record<number, string> = {
  400: "Please check your details and try again.",
  429: "There have been a lot of tries from here. Please wait an hour, then try again.",
  501: "The waitlist isn’t open yet, so your details weren’t saved. Please come back soon.",
};

const input = "min-h-13 w-full rounded-part border border-field bg-surface px-4 text-base font-normal";
const labelCls = "flex flex-col gap-1.5 text-sm font-medium";

export function WaitlistForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [problem, setProblem] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { pilot, ...fields } = Object.fromEntries(new FormData(e.currentTarget));
    // The campaign tags on the link that brought them here, if any.
    const query = new URLSearchParams(location.search);
    const utm = Object.fromEntries(["utm_source", "utm_medium", "utm_campaign"].map((k) => [k, query.get(k)]));

    setStatus("sending");
    setProblem("");
    const res = await fetch(WAITLIST_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...fields, pilot: pilot === "on", ...utm }),
      signal: AbortSignal.timeout(20_000),
    }).catch(() => null);
    if (res?.ok) return setStatus("done");
    setStatus("idle");
    setProblem(problems[res?.status ?? 0] ?? "That didn’t go through. Please try again.");
  }

  if (status === "done") {
    return (
      // Takes focus, because the button that had it has gone.
      <div ref={(el) => el?.focus()} tabIndex={-1} role="status" className="flex flex-col gap-3 rounded-card bg-surface p-[clamp(20px,3vw,32px)] text-ink outline-none">
        <h3 className="text-[28px] leading-tight tracking-[-0.02em]">You’re on the list.</h3>
        <p className="text-lg text-ink-soft">We’ll be in touch by email.</p>
      </div>
    );
  }

  return (
    // method="post" keeps the details out of the address bar if the form is sent before the script has loaded.
    <form method="post" onSubmit={submit} className="relative flex flex-col gap-4 rounded-card bg-surface p-[clamp(20px,3vw,32px)] text-ink">
      <label className={labelCls}>
        Your name
        <input name="name" required maxLength={120} autoComplete="name" className={input} />
      </label>
      <label className={labelCls}>
        Salon name
        <input name="salon" required maxLength={120} autoComplete="organization" className={input} />
      </label>
      <label className={labelCls}>
        Email
        <input name="email" type="email" required maxLength={254} autoComplete="email" className={input} />
      </label>
      <label className={labelCls}>
        How do you run loyalty now?
        <select name="now" required defaultValue="" className={`${input} px-3.5`}>
          <option value="" disabled>
            Choose one
          </option>
          {LOYALTY_OPTIONS.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label className="flex items-start gap-3 py-1 leading-snug">
        <input type="checkbox" name="pilot" className="size-5.5 flex-none accent-olive" />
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
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex min-h-14 items-center justify-center rounded-full bg-olive px-8 text-[17px] font-medium text-on-olive transition-[background-color,transform] hover:bg-olive-hover active:scale-[0.98] disabled:opacity-60"
      >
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
