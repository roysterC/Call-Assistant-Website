import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** The layout /privacy and /terms share. Their content is plain h2, p, ul and a. */
export function LegalPage({ title, updated, children }: { title: string; updated: ReactNode; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[760px] px-6 pt-10">
        <h1 className="text-[clamp(2.75rem,5.4vw,5rem)] leading-[0.98] font-normal tracking-[-0.045em]">{title}</h1>
        <p className="mt-5 text-muted">Last updated: {updated}</p>
        <article className="mt-10 border-t border-line text-[17px] text-ink-soft [&_a]:text-olive-text [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:scroll-mt-6 [&_h2]:text-2xl [&_h2]:tracking-[-0.02em] [&_h2]:text-ink [&_li]:mt-1.5 [&_p]:mt-3 [&_strong]:font-medium [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

export function ContactEmail() {
  return <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>;
}

/** Links between the legal pages, at the end of each. */
export function LegalLinks({ href, label }: { href: string; label: string }) {
  return (
    <p>
      <Link href={href}>{label}</Link> · <a href={site.dataDeletionUrl}>Data deletion</a>
    </p>
  );
}
