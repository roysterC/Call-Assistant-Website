import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail, LegalLinks, LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms for using Kikai.",
  alternates: { canonical: "/terms" },
};

/** The CRM's own terms (its /terms-of-service page), word for word. */
export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="29 September 2026">
      <h2>1. Introduction</h2>
      <p>These Terms of Service (“Terms”) govern your use of the Kikai AI-powered customer messaging platform (the “Service”). By using the Service, you agree to these Terms. If you do not agree, please do not use the Service.</p>
      <h2>2. What the Service does</h2>
      <p>The Service aggregates inbound customer messages from WhatsApp, Instagram, Facebook Messenger, website chat widgets, and voice phone calls into a single CRM. It optionally generates AI-assisted replies on behalf of a business tenant, using the Anthropic Claude large language model.</p>
      <h2>3. Who may use it</h2>
      <p>The Service is intended for business users who have been granted an account by Kikai or by an authorised super-administrator of their organisation. End customers messaging those businesses do not hold accounts; their interaction is governed by our <Link href="/privacy">Privacy Policy</Link>.</p>
      <h2>4. Acceptable use</h2>
      <p>You agree not to use the Service to:</p>
      <ul>
        <li>Send unlawful, harassing, defamatory, or infringing content</li>
        <li>Impersonate any person or entity</li>
        <li>Circumvent rate limits, signature verification, or other technical controls</li>
        <li>Send bulk unsolicited messages (“spam”) via any connected channel</li>
        <li>Violate the terms of the underlying platforms (WhatsApp Business Terms, Meta Platform Terms, etc.)</li>
        <li>Transmit malware, exploit security vulnerabilities</li>
      </ul>
      <p>We may suspend or terminate accounts that breach this section without prior notice where the breach is severe or ongoing.</p>
      <h2>5. AI-generated content</h2>
      <p>Where enabled by a business tenant, the Service generates replies using the Anthropic Claude API. AI-generated replies are produced automatically and may contain inaccuracies, omissions, or inappropriate content despite reasonable safeguards. The business tenant is responsible for the messages sent on their behalf. Kikai does not warrant the accuracy, completeness, or fitness for any particular purpose of AI-generated replies.</p>
      <h2>6. Intellectual property</h2>
      <p>Kikai owns the Service, its codebase, design, and brand. Business tenants retain ownership of the content they upload, configure, or receive. End-customer content (e.g. inbound messages) is processed on the tenant’s behalf under the Privacy Policy.</p>
      <h2>7. No warranty</h2>
      <p>The Service is provided “as is” and “as available”, without warranties of any kind whether express or implied, including merchantability, fitness for a particular purpose, and non-infringement. We do not guarantee uninterrupted access, error-free operation, or delivery of every message.</p>
      <h2>8. Limitation of liability</h2>
      <p>To the maximum extent permitted by law, Kikai shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of or related to use of the Service. Our total aggregate liability in any twelve-month period shall not exceed the fees paid by the affected tenant for that period, or £100 where no fees have been paid.</p>
      <h2>9. Third-party platforms</h2>
      <p>The Service interoperates with WhatsApp, Instagram, Facebook Messenger, Twilio, Deepgram, ElevenLabs, Google Calendar, Cal.com, and Anthropic. Those platforms have their own terms which you must also comply with. Kikai is not responsible for the availability, behaviour, or policy changes of those third parties.</p>
      <h2>10. Changes to these terms</h2>
      <p>We may update these Terms from time to time. Material changes will be notified via the account holder’s registered email at least 14 days before taking effect. Continued use of the Service after that period constitutes acceptance.</p>
      <h2>11. Governing law</h2>
      <p>These Terms are governed by the laws of England and Wales. Disputes shall be resolved in the courts of England and Wales, subject to any mandatory consumer-protection rights that you have under your local law.</p>
      <h2>12. Contact</h2>
      <p>Questions about these Terms: <ContactEmail /></p>
      <LegalLinks href="/privacy" label="Privacy Policy" />
    </LegalPage>
  );
}
