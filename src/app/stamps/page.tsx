import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StampCard, StampsDemo, StampsProvider } from "@/components/stamps-demo";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";
import { WaitlistForm } from "@/components/waitlist-form";
import { reasons } from "@/content/stamps";
import { baseOpenGraph, defaultOgImage } from "@/lib/open-graph";

const title = "Digital stamp card for salons";
const description = "A loyalty card that fills itself. Finish the appointment in your Kikai diary and the client’s card gets its stamp. Join the waitlist.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/stamps" },
  openGraph: { ...baseOpenGraph, title: `${title} | Kikai`, description, url: "/stamps", images: [defaultOgImage] },
};

export default function StampsPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <StampsProvider>
          <section id="top">
            <Container className="grid grid-cols-1 items-stretch gap-x-14 gap-y-10 pt-8 lg:grid-cols-[1.1fr_.9fr]">
              <div className="flex animate-rise flex-col items-start justify-center gap-6 lg:py-16">
                <h1 className="max-w-[11ch] text-[clamp(2.75rem,5.4vw,5rem)] leading-[0.98] font-normal tracking-[-0.045em]">The stamp card that fills itself.</h1>
                <p className="max-w-[44ch] text-[19px] text-ink-soft">
                  Finish the appointment in your Kikai diary and your client’s loyalty card gets its stamp. It lives in their phone’s wallet, so there’s nothing to lose and no app to download.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <ButtonLink href="#join">Join the waitlist</ButtonLink>
                  <ButtonLink href="#demo" variant="secondary">
                    Try the demo
                  </ButtonLink>
                </div>
                <p className="text-sm text-muted">In development. We’re looking for our first pilot salons in the UK.</p>
              </div>
              <div style={{ animationDelay: "120ms" }} className="grid animate-rise place-items-center overflow-hidden rounded-panel bg-olive-tint px-6 py-14">
                <StampCard className="w-full max-w-[330px] -rotate-5 shadow-lift" />
              </div>
            </Container>
          </section>
          <StampsDemo />
        </StampsProvider>

        <section className="reveal py-28">
          <Container className="grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[.8fr_1.2fr]">
            <SectionHeading className="max-w-[12ch]">Why put stamps in the diary?</SectionHeading>
            <dl className="border-b border-line">
              {reasons.map((r) => (
                <div key={r.title} className="grid grid-cols-1 gap-x-6 gap-y-1 border-t border-line py-5 sm:grid-cols-[.8fr_1.2fr]">
                  <dt className="font-medium">{r.title}</dt>
                  <dd className="text-ink-soft">{r.body}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>

        <section id="join" className="scroll-mt-6 px-4">
          <div className="mx-auto grid max-w-[1408px] grid-cols-1 items-start gap-12 rounded-panel bg-brand px-[clamp(16px,6vw,96px)] py-[clamp(40px,7vw,96px)] text-on-brand lg:grid-cols-2">
            <div className="flex flex-col gap-5 px-2 text-lg sm:px-0">
              <SectionHeading>Be one of the first salons</SectionHeading>
              <p className="max-w-[48ch]">We’re choosing a small group of UK salons to try Kikai Stamps before anyone else.</p>
              <p className="max-w-[48ch]">We’ll set up your card with you, make your counter sign, and ask what works and what doesn’t.</p>
              <p className="max-w-[48ch]">Joining the list is free and doesn’t commit you to anything.</p>
            </div>
            <WaitlistForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
