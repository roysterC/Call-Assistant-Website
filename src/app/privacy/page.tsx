import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail, LegalLinks, LegalPage } from "@/components/legal-page";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Kikai collects, uses and protects data, including the Kikai Stamps waitlist.",
  alternates: { canonical: "/privacy" },
};

/** Sections 1 to 8 are the CRM's own policy (its /privacy-policy page), word for word. Section 9 is this site's. */
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={
        <>
          2 January 2027. The Kikai Stamps waitlist now has an optional phone number (<a href="#stamps-waitlist" className="text-olive-text underline underline-offset-2">section 9</a>).
        </>
      }
    >
      <h2>1. Who we are</h2>
      <p>Kikai (“we”, “us”) operates an AI-powered customer messaging platform (the “Service”) that businesses use to handle inbound messages across WhatsApp, Instagram, Facebook Messenger, website chat, and voice calls. We act as a data processor on behalf of the businesses that use the Service, and as data controller in respect of our own operational logs and account records.</p>
      <p>For the purposes of UK GDPR and the EU GDPR, the Data Controller is:</p>
      <p>Kikai<br />
      United Kingdom<br />
      Contact: <ContactEmail /></p>
      <h2>2. What we collect</h2>
      <p>When you send a message to a business that uses our Service, or place a phone call to a business’s AI voice agent, we process the following categories of data:</p>
      <ul>
        <li><strong>Message content</strong> — text of messages you send or receive via WhatsApp, Instagram, Facebook Messenger, or website chat.</li>
        <li><strong>Contact identifiers</strong> — your phone number (for WhatsApp and voice), Instagram scoped user id, Messenger PSID, website session id, and where voluntarily provided: name, email, company.</li>
        <li><strong>Voice call data</strong> — the number you rang from, the time and length of the call, and what it came to (for example, an appointment booked or moved, or a message left for the business to ring you back, with that message). Calls are not recorded and no transcript is kept: what you say is turned into text and answered as the call happens, and is not stored by us.</li>
        <li><strong>Technical metadata</strong> — timestamps, delivery status, message ids issued by the underlying platform.</li>
      </ul>
      <p>We do not intentionally collect special category data (health, biometric, political opinion, etc.). If you voluntarily share special category data in a message, please be aware it is stored alongside the rest of the conversation.</p>
      <h2>3. Why we process it</h2>
      <ul>
        <li>To deliver the Service: route your message to the correct business tenant, store conversation history, and generate an AI-assisted reply where the business has enabled auto-response.</li>
        <li>To maintain a record of prior interactions so future replies are contextual and consistent.</li>
        <li>To provide analytics and operational metrics to the business you are communicating with.</li>
      </ul>
      <p><strong>Lawful basis (UK/EU GDPR):</strong> contract performance with the business (Art. 6(1)(b)) and the business’s legitimate interest in operating a messaging channel (Art. 6(1)(f)). Where legally required, consent (Art. 6(1)(a)) is obtained by the business before you contact them.</p>
      <h2>4. Third parties who process data on our behalf</h2>
      <ul>
        <li><strong>Anthropic, PBC</strong> (USA) — generates AI replies from conversation history. Data is transmitted to the Anthropic Claude API; Anthropic acts as a sub-processor.</li>
        <li><strong>Meta Platforms Ireland Ltd</strong> — delivers WhatsApp, Instagram, and Facebook Messenger messages to/from our platform.</li>
        <li><strong>Twilio Inc.</strong> (USA) — carries phone calls to the AI voice agent, and sends appointment confirmation and reminder text messages.</li>
        <li><strong>Deepgram, Inc.</strong> (USA) — turns what a caller says into text during a phone call, so the AI voice agent can answer.</li>
        <li><strong>ElevenLabs Inc.</strong> (USA) — turns the AI voice agent’s replies into speech during a phone call.</li>
        <li><strong>netcup GmbH</strong> (Germany) — hosts our application and PostgreSQL database. Data is stored at rest in the EU.</li>
        <li><strong>Google LLC</strong> (USA) — optional calendar integration, used only when a business keeps its diary in Google Calendar.</li>
        <li><strong>Cal.com, Inc.</strong> (USA) — optional calendar booking integration, used only when a business enables it.</li>
      </ul>
      <p>International transfers to the USA are covered by Standard Contractual Clauses (SCCs) with each sub-processor or, where available, the EU-US Data Privacy Framework.</p>
      <h2>5. Retention</h2>
      <p>We retain conversation data for as long as the business tenant you are communicating with remains an active customer of the Service, plus up to 30 days after their account is closed for operational backup purposes. Individual records are deleted earlier on request — see section 7.</p>
      <h2>6. How we protect it</h2>
      <ul>
        <li>Transport: all traffic is HTTPS / TLS 1.2+.</li>
        <li>At rest: data is stored in a PostgreSQL database on a private network.</li>
        <li>Access: limited to a named list of administrators; super-admin actions are tenant-gated.</li>
        <li>Authentication: credential-based with bcrypt-hashed passwords; no plaintext storage.</li>
      </ul>
      <h2>7. Your rights</h2>
      <p>Under UK and EU GDPR you have the right to:</p>
      <ul>
        <li>Request access to a copy of your personal data</li>
        <li>Request rectification of inaccurate data</li>
        <li>Request erasure of your data (“right to be forgotten”) — see <a href={site.dataDeletionUrl}>our data-deletion procedure</a></li>
        <li>Restrict or object to processing</li>
        <li>Data portability (receive your data in a portable format)</li>
        <li>Lodge a complaint with the Information Commissioner’s Office (ICO) at <a href="https://ico.org.uk">ico.org.uk</a> or your local EU supervisory authority</li>
      </ul>
      <p>To exercise any of these rights, email <ContactEmail />. We respond within 30 days as required by law.</p>
      <h2>8. Changes to this policy</h2>
      <p>We may update this policy from time to time. Material changes will be flagged at the top of this page with the new “Last updated” date. Your continued use of the Service after an update signals acceptance.</p>
      <h2 id="stamps-waitlist">9. The Kikai Stamps waitlist</h2>
      <p>This section covers the waitlist form at <Link href="/stamps">getkikai.com/stamps</Link>. We are the data controller for it. It is separate from the Service described above, and none of it is shared with the businesses that use the Service.</p>
      <ul>
        <li><strong>What we collect</strong> — your name, business name and email address, your phone number if you give one, how you run loyalty now, the card you designed (including any logo or photo you added to it), which other kinds of card you’d use, whether you’d like to try it early, when you joined and the wording you agreed to. If the link you followed carried campaign tags (utm_source, utm_medium, utm_campaign), we store those too, so we know which posts and adverts work.</li>
        <li><strong>Why, and our lawful basis</strong> — to contact you about Kikai Stamps, to have your card ready for you, and to help you set up if you asked to try it early. We rely on your consent (Art. 6(1)(a)), which you give by joining. We don’t use your details for anything else or sell them.</li>
        <li><strong>Stopping spam sign-ups</strong> — we count tries using a scrambled form of your IP address, not the address itself, and clear old counts as new tries come in. We rely on our legitimate interest in keeping the form usable (Art. 6(1)(f)).</li>
        <li><strong>Who handles it for us</strong> — Vercel Inc. (USA) hosts this website and receives the form. Neon (USA) provides the database that stores the list. Resend (USA) sends the confirmation to you and a notification to us. Transfers to the USA are covered as described in section 4.</li>
        <li><strong>How long we keep it</strong> — until you ask us to delete it, or 12 months after you joined, whichever comes first, unless you have become a Kikai customer by then.</li>
        <li><strong>Leaving the list</strong> — you can withdraw your consent at any time by emailing <ContactEmail />, and we’ll delete your details. Your other rights are in section 7.</li>
      </ul>
      <p>The card designer on that page works in your browser. What you make with it, including any logo or photo, is sent to us only if you join the list.</p>
      <h2>10. Contact</h2>
      <p>Questions about this policy or about how your data is handled: <ContactEmail /></p>
      <LegalLinks href="/terms" label="Terms of Service" />
    </LegalPage>
  );
}
