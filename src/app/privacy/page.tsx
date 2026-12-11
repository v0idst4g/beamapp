import type { Metadata } from "next";
import { LegalLayout } from "@/components/marketing/LegalLayout";
import { ContactCard } from "@/components/marketing/ContactCard";
import { COMPANY, CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Beam collects, uses, and protects your data.",
};

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy policy" updated={LEGAL_UPDATED}>
      <p>
        This privacy policy explains how {COMPANY} (&quot;Beam Labs&quot;,
        &quot;we&quot;) collects, uses, and protects your information when you
        use Beam. We&apos;ve tried to keep it plain. If anything is unclear,
        contact us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>Data we collect</h2>
      <ul>
        <li>
          <strong>Account information.</strong> Your email address and
          authentication details, handled by our auth provider.
        </li>
        <li>
          <strong>Your content.</strong> The notes, todos, and assistant
          messages you create in Beam.
        </li>
        <li>
          <strong>Billing information.</strong> Subscription status, the plan
          you chose, and a customer identifier from Stripe. We never see or
          store your full card details — Stripe handles payments.
        </li>
        <li>
          <strong>Your devices.</strong> For each browser signed in to your
          account we keep a short label (such as &quot;Chrome on Windows&quot;)
          and when it was added and last used, so we can apply your plan&apos;s
          device limit. You can see and remove these on your account page.
        </li>
        <li>
          <strong>Usage information.</strong> Basic technical data such as log
          and device information needed to operate and secure the service.
        </li>
      </ul>

      <h2>How we use your data</h2>
      <ul>
        <li>To operate, maintain, and secure the Beam service.</li>
        <li>
          To power <strong>your own</strong> AI assistant. When you message
          Beam, that day&apos;s note, that day&apos;s todos, and your most
          recent messages with Beam are sent to our AI provider to generate a
          reply for you, and for no other purpose.
        </li>
        <li>To process subscriptions and billing.</li>
        <li>To respond to your support requests.</li>
      </ul>

      <h2>What we do not do</h2>
      <p>
        <strong>
          We do not use your content to train AI models — ours or anyone
          else&apos;s.
        </strong>{" "}
        We do not sell your personal information. We do not show you third-party
        advertising. Your notes are used to provide the service to you, and
        nothing more.
      </p>

      <h2>Third-party processors</h2>
      <p>
        We rely on a small number of trusted providers to run Beam. Each
        processes data only as needed to provide its service:
      </p>
      <ul>
        <li>
          <strong>Supabase</strong> — database and authentication (stores your
          account and content).
        </li>
        <li>
          <strong>Stripe</strong> — subscription billing and payment processing.
        </li>
        <li>
          <strong>Anthropic</strong> — the AI model that powers the Beam
          assistant. Content sent to generate replies is not used to train
          models.
        </li>
        <li>
          <strong>Vercel</strong> — hosting. Serves the site and, like any
          web host, processes technical request data such as your IP address.
        </li>
      </ul>

      <h2>Why we are allowed to use your data</h2>
      <p>
        Where data protection law asks for a legal basis, ours are: to perform
        our contract with you (running your account, storing your content,
        answering your messages to Beam, and billing); our legitimate
        interests in keeping the service secure and applying your plan&apos;s
        limits; your consent, for any optional cookies; and legal obligations,
        such as keeping accounting records.
      </p>

      <h2>Cookies</h2>
      <p>
        We use strictly necessary cookies to run Beam, and optional cookies only
        with your consent. For the full breakdown and your regional choices
        (EU/UK, US, and Canada), see our <a href="/cookies">cookie policy</a>.
      </p>

      <h2>Data retention</h2>
      <p>
        We keep your content for as long as your account exists, including
        after a subscription ends, so you can come back to it, download it or
        delete it. When you clear a note or delete a todo it is removed.
        Assistant messages are kept with your account until you delete the
        account. When you delete your account, your notes, todos, assistant
        messages and device records are deleted, and your subscription is
        cancelled. Our payment provider keeps the billing records it is
        required to keep by law.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live, you may have the right to access, correct,
        export, or delete your personal data, and to object to or restrict
        certain processing. From your account page you can download everything
        you have written as one file, and delete your account. You may also
        have the right to complain to your local data protection authority.
        To make any other request, contact us at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we will
        respond within the time required by applicable law.
      </p>

      <h2>Security</h2>
      <p>
        We use industry-standard measures to protect your data, including
        encryption in transit and access controls that ensure you can only
        access your own rows of data. No system is perfectly secure, but we work
        to keep your information safe.
      </p>

      <h2>Children</h2>
      <p>
        Beam is not intended for anyone under 16, and we do not knowingly
        collect personal data from children. If you believe a child has
        created an account, contact us and we will delete it.
      </p>

      <h2>International transfers</h2>
      <p>
        Your data may be processed in countries other than your own by the
        providers listed above. Where required, appropriate safeguards are in
        place for such transfers.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. We will post the updated
        version here and revise the &quot;last updated&quot; date above.
      </p>

      <h2>Contact</h2>
      <p>For privacy questions or requests, get in touch:</p>
      <ContactCard />
    </LegalLayout>
  );
}
