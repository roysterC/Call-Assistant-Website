import type { Metadata } from "next";
import { Anton, Caprasimo, Italiana, Unbounded } from "next/font/google";
import Link from "next/link";
import { Check, Plus, X } from "@phosphor-icons/react/ssr";
import { DesignProvider } from "@/components/stamps/design-state";
import { Designer } from "@/components/stamps/designer";
import { Ideas } from "@/components/stamps/ideas";
import { Join } from "@/components/stamps/join";
import { GettingACard } from "@/components/stamps/getting-a-card";
import { HeroWallet } from "@/components/stamps/hero-wallet";
import { button, Heading, Wide } from "@/components/stamps/parts";
import { ScanDemo } from "@/components/stamps/scan-demo";
import { StampIcons } from "@/components/stamps/stamp-icons";
import { WaitlistCard } from "@/components/stamps/waitlist-card";
import { ThemeSegmented } from "@/components/theme-toggle";
import { Logo } from "@/components/ui";
import { site } from "@/content/site";
import { comparison, promises, questions, regulars } from "@/content/stamps";
import { baseOpenGraph } from "@/lib/open-graph";
import { businessesWaiting } from "@/lib/waitlist";

/*
 * Kikai Stamps: a product of its own, for any business, so the page has its
 * own header and footer and never mentions the receptionist or the diary.
 */

// Lettering for the cards (FACES in src/content/stamp-cards.ts). Not preloaded: the page's own words are in Geist.
const tall = Anton({ weight: "400", subsets: ["latin"], variable: "--font-tall", preload: false });
const chunky = Caprasimo({ weight: "400", subsets: ["latin"], variable: "--font-chunky", preload: false });
const fine = Italiana({ weight: "400", subsets: ["latin"], variable: "--font-fine", preload: false });
const wide = Unbounded({ weight: "600", subsets: ["latin"], variable: "--font-wide", preload: false });

/** Once an hour, so the number waiting keeps up without a query for every visitor. */
export const revalidate = 3600;

const title = "Digital stamp cards for any business";
const description = "Design a loyalty card that looks like your business. Customers keep it in the wallet on their phone, and one quick scan adds each stamp. Join the waitlist.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/stamps" },
  openGraph: {
    ...baseOpenGraph,
    title: `${title} | Kikai`,
    description,
    url: "/stamps",
    images: [{ url: "/images/stamps/share.jpg", width: 1200, height: 630, alt: "Three digital stamp cards: a car wash, a café and a hair salon" }],
  },
};

const links = [
  { href: "#how", label: "How it works" },
  { href: "#design", label: "Design your card" },
  { href: "#questions", label: "Questions" },
];

const section = "pt-[clamp(72px,7vw,104px)]";
const panel = "mx-auto max-w-[1408px] rounded-[36px] px-[clamp(16px,6vw,96px)] py-[clamp(44px,5vw,74px)]";
const lead = "text-[19px] text-pretty";

export default function StampsPage() {
  return (
    <div id="top" className={`${tall.variable} ${chunky.variable} ${fine.variable} ${wide.variable} overflow-x-clip`}>
      <StampIcons />
      <Header />
      <main>
        <Hero />
        <DesignProvider>
          <section id="how" className="scroll-mt-4 px-2 pt-[clamp(20px,3vw,40px)] sm:px-4">
            <div className={`${panel} bg-forest text-on-forest`}>
              <ScanDemo>
                <Heading>
                  You scan.
                  <br />
                  They collect.
                </Heading>
                <p className={`max-w-[32em] text-on-forest-soft ${lead}`}>Open your camera once and leave it open. A customer holds up their card and the stamp lands on their phone by itself. No names to look up, nothing to press.</p>
              </ScanDemo>
            </div>
          </section>

          <section id="design" className={section}>
            <Wide className="flex flex-col items-center gap-4.5 text-center">
              <Heading>What would yours look like?</Heading>
              <p className={`max-w-[34em] text-ink-soft ${lead}`}>Pick what you do and you’ll have a card straight away. Then make it yours. No sign-up needed.</p>
            </Wide>
            <Designer />
          </section>

          <section className={section}>
            <Wide>
              <div className="flex flex-col items-center gap-4.5 text-center">
                <Heading>What else should it do?</Heading>
                <p className={`max-w-[34em] text-ink-soft ${lead}`}>Stamp cards come first. These three are ideas. Press the buttons to see them change, and tell us if you want one.</p>
              </div>
              <Ideas />
            </Wide>
          </section>

          <section className={section}>
            <Wide>
              <GettingACard />
            </Wide>
          </section>
          <Comparison />
          <Regulars />
          <Waiting />
          <Questions />

          <section id="join" className="scroll-mt-4 px-2 sm:px-4">
            <Join />
          </section>
        </DesignProvider>
      </main>
      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header>
      <Wide className="flex items-center justify-between gap-6 py-4">
        <Link href="/" aria-label="Kikai home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden gap-6.5 text-[15px] text-ink-soft md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="py-2.5 transition-colors hover:text-berry-text">
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#join" className={`${button.base} ${button.md} ${button.ink} whitespace-nowrap`}>
          Join the waitlist
        </a>
      </Wide>
    </header>
  );
}

function Hero() {
  return (
    <section className="pt-[clamp(28px,4vw,56px)]">
      <Wide className="flex flex-col items-center gap-6 text-center">
        <h1 className="max-w-[11em] text-[min(11vw,6rem,2.2rem+4.6vw)] leading-[0.96] font-bold tracking-[-0.04em]">
          Your stamp card, <span className="block text-berry-text">on their phone.</span>
        </h1>
        <p className="max-w-[34em] text-[clamp(17px,1.5vw,20px)] text-ink-soft">Design a loyalty card that looks like your business. Customers keep it in the wallet already on their phone, and one quick scan adds each stamp.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="#design" className={`${button.base} ${button.lg} ${button.berry}`}>
            Design your card
          </a>
          <a href="#join" className={`${button.base} ${button.lg} bg-surface text-ink inset-ring-[1.5px] inset-ring-line-strong hover:inset-ring-ink`}>
            Join the waitlist
          </a>
        </div>
        <ul className="flex flex-wrap justify-center gap-x-6.5 gap-y-2 text-[15px] font-medium">
          {["No app for customers", "Free to join the list", "Set it up yourself"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Check size={18} weight="bold" aria-hidden="true" className="text-berry-text" />
              {t}
            </li>
          ))}
        </ul>
      </Wide>

      <div className="mt-11 px-2 sm:px-4">
        <HeroWallet />
      </div>
    </section>
  );
}

function Comparison() {
  const row = "flex gap-3 border-t py-4 text-lg leading-[1.4]";
  return (
    <section className={section}>
      <Wide>
        <Heading className="text-center">Where paper cards let you down.</Heading>
        <div className="mt-11 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-panel p-[clamp(24px,3vw,44px)] inset-ring-[1.5px] inset-ring-line-strong">
            <h3 className="mb-5 text-[28px] leading-tight font-bold tracking-[-0.03em] text-muted">Paper card</h3>
            <ul className="text-ink-soft">
              {comparison.paper.map((t) => (
                <li key={t} className={`${row} border-line`}>
                  <X size={20} weight="bold" aria-hidden="true" className="mt-0.5 flex-none text-field" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-panel bg-pink p-[clamp(24px,3vw,44px)] text-on-tint">
            <h3 className="mb-5 text-[28px] leading-tight font-bold tracking-[-0.03em]">Kikai Stamps</h3>
            <ul className="font-medium">
              {comparison.stamps.map((t) => (
                <li key={t} className={`${row} border-pink-line`}>
                  <Check size={20} weight="bold" aria-hidden="true" className="mt-0.5 flex-none text-berry-hover" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Wide>
    </section>
  );
}

function Regulars() {
  return (
    <section className={`px-2 sm:px-4 ${section}`}>
      <div className={`${panel} grid grid-cols-1 items-center gap-x-[clamp(32px,6vw,96px)] gap-y-10 bg-lilac text-on-tint lg:grid-cols-2`}>
        <div className="flex flex-col gap-5">
          <Heading>Notice when a regular goes quiet.</Heading>
          <p className={`max-w-[30em] ${lead}`}>Every card shows when that customer was last in. Anyone overdue goes to the top of the list, so you know who to invite back while they still remember you.</p>
        </div>
        <div className="rounded-3xl bg-surface px-[clamp(18px,2.5vw,32px)] pt-6 pb-3 text-ink">
          <div className="flex items-baseline justify-between gap-3 pb-3.5">
            <h3 className="text-xl font-bold tracking-[-0.02em]">Your regulars</h3>
            <span className="text-sm text-muted">Since last visit</span>
          </div>
          <ul>
            {regulars.map((r) => (
              <li key={r.name} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] items-center gap-4 border-t border-line py-3.5 text-[17px]">
                <b className="font-semibold">{r.name}</b>
                <span className="flex flex-col gap-1.5 text-sm text-muted">
                  {r.stamps} of 8
                  <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-line">
                    <span className="block h-full rounded-full bg-ink" style={{ width: `${(r.stamps / 8) * 100}%` }} />
                  </span>
                </span>
                <span className={`rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap ${r.overdue ? "bg-berry text-on-berry" : "bg-card text-ink-soft"}`}>{r.weeks} weeks</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Proof, such as we have: how many businesses are waiting. Real shops go here once some agree to be shown. */
async function Waiting() {
  const count = await businessesWaiting();
  return (
    <section className={`px-2 sm:px-4 ${section}`}>
      <div className={`${panel} grid grid-cols-1 items-center gap-x-[clamp(32px,6vw,96px)] gap-y-11 bg-petal text-on-tint lg:grid-cols-2`}>
        <div className="flex flex-col items-start gap-5.5">
          <Heading className="text-balance">
            {count ? (
              <>
                <span className="text-berry tabular-nums">{count}</span> businesses are waiting for theirs.
              </>
            ) : (
              "Your stamp goes here."
            )}
          </Heading>
          <p className={`max-w-[30em] ${lead}`}>{count ? "Every stamp on this card is a real business on our waitlist. Join and the next one is yours." : "We’re looking for our first shops. Join the list, and we’ll keep the card you design ready for you."}</p>
          <a href="#join" className={`${button.base} ${button.lg} ${button.berry}`}>
            Join the waitlist
          </a>
        </div>
        <WaitlistCard count={count} />
      </div>
      <Wide className="mt-[clamp(32px,3.4vw,48px)]">
        <ul className="grid grid-cols-1 gap-x-8 gap-y-6.5 lg:grid-cols-3">
          {promises.map((p) => (
            <li key={p.title} className="border-t-[1.5px] border-ink pt-4">
              <h3 className="mb-1.5 text-[21px] leading-tight font-bold tracking-[-0.02em]">{p.title}</h3>
              <p className="text-[17px] leading-[1.45] text-ink-soft">{p.body}</p>
            </li>
          ))}
        </ul>
      </Wide>
    </section>
  );
}

function Questions() {
  return (
    <section id="questions" className="py-[clamp(72px,7vw,104px)]">
      <Wide className="grid grid-cols-1 gap-x-16 gap-y-7 lg:grid-cols-2">
        <Heading>Before you join.</Heading>
        <div>
          {questions.map(({ q, a }, i) => (
            <details key={q} open={i === 0} className="group border-t-[1.5px] border-ink">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold tracking-[-0.02em] [&::-webkit-details-marker]:hidden">
                {q}
                <Plus size={20} weight="bold" aria-hidden="true" className="flex-none text-berry-text transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="pr-10 pb-6 text-[17px] text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
      </Wide>
    </section>
  );
}

function Footer() {
  return (
    <footer className="pt-18 pb-9 text-[15px]">
      <Wide>
        <div className="flex flex-wrap gap-x-18 gap-y-8">
          <div className="flex flex-[2_1_280px] flex-col items-start gap-3.5">
            <Logo />
            <p className="text-ink-soft">Loyalty cards for any business people come back to.</p>
          </div>
          <nav aria-label="Kikai Stamps" className="flex flex-[1_1_130px] flex-col">
            <span className="mb-1 text-muted">Kikai Stamps</span>
            {links.map((l) => (
              <a key={l.href} href={l.href} className="py-1.5 transition-colors hover:text-berry-text">
                {l.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-11 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5.5 text-muted">
          <span>© {new Date().getFullYear()} Kikai. Built in the UK.</span>
          <span className="flex flex-wrap items-center gap-5">
            <ThemeSegmented />
            <Link href={site.privacyUrl} className="hover:text-ink">
              Privacy
            </Link>
            <Link href={site.termsUrl} className="hover:text-ink">
              Terms
            </Link>
          </span>
        </div>
      </Wide>
    </footer>
  );
}
