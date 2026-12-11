import type { Metadata } from "next";
import { LegalLayout } from "@/components/marketing/LegalLayout";
import { ContactCard } from "@/components/marketing/ContactCard";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/constants";
import { CHAT_LIMITS, MAX_NOTE_CHARS } from "@/lib/access";

export const metadata: Metadata = {
  title: "Security",
  description:
    "How Beam stores and protects what you write, what is sent to the AI assistant, and what Beam does not do.",
};

/**
 * A plain account of how Beam handles data. Every statement here describes
 * something the code does; if the code changes, change this page with it.
 */
export default function SecurityPage() {
  return (
    <LegalLayout title="Security" updated={LEGAL_UPDATED}>
      <p>
        This page describes how Beam handles what you write, in specifics
        rather than reassurances. It also lists what Beam does not do, so you
        can decide what to put in it.
      </p>

      <h2>Where your notes are stored</h2>
      <p>
        Notes, todos and assistant messages are stored in a Postgres database
        hosted by Supabase. Every table has row-level security switched on:
        the database itself refuses any request for rows that do not belong
        to the signed-in account, so the rule holds even if a request skips
        our own code. Billing details on your account can only be changed by
        our server, never from a browser.
      </p>

      <h2>Signing in</h2>
      <p>
        Sign-in is handled by Supabase Auth with an email address and a
        password. Beam never stores your password in readable form. If you
        forget it, you reset it through a link sent to your email, which
        works once and for a short time.
      </p>

      <h2>What the assistant sees</h2>
      <p>
        Nothing is sent to an AI model until you send Beam a message. When
        you do, our server sends that day&apos;s note (up to{" "}
        {MAX_NOTE_CHARS.toLocaleString("en-GB")} characters), that
        day&apos;s todos, and your most recent messages with Beam to
        Anthropic&apos;s Claude, and returns the reply. Other days&apos;
        notes are not sent. The connection to Anthropic is made from our
        server, so the key that authorises it never reaches your browser.
        Content sent this way is not used to train AI models.
      </p>
      <p>
        Each account can send {CHAT_LIMITS.perHour} messages an hour and{" "}
        {CHAT_LIMITS.perDay} a day.
      </p>

      <h2>Payments</h2>
      <p>
        You pay on a checkout page hosted by Stripe, and manage or cancel
        your plan in Stripe&apos;s billing portal. Card details go straight
        to Stripe; they never pass through or get stored on Beam&apos;s
        servers. Messages from Stripe about your subscription are checked
        against a signature before we act on them.
      </p>

      <h2>Devices</h2>
      <p>
        Your account page lists every browser signed in to your account,
        with when it was added and last used. You can remove any of them
        there, and logging out removes the one you are on.
      </p>

      <h2>In your browser</h2>
      <ul>
        <li>The site is served over HTTPS only.</li>
        <li>
          A content security policy limits what the page may load and where
          it may send data, and the site cannot be embedded inside another
          site.
        </li>
        <li>
          After signing in or following an emailed link, Beam only ever sends
          you on to a page on this site.
        </li>
      </ul>

      <h2>Your copy, and the way out</h2>
      <p>
        From your account page you can download everything you have written
        as one file, and delete your account. Deleting cancels your
        subscription first and then removes your notes, todos, assistant
        messages and device records.
      </p>

      <h2>What Beam does not do</h2>
      <ul>
        <li>
          <strong>Notes are not end-to-end encrypted.</strong> They are stored
          so that the assistant can read them when you ask it to, which means
          they are readable to our systems. Don&apos;t keep passwords or
          similar secrets in a note.
        </li>
        <li>
          <strong>There is no two-step sign-in yet.</strong> Use a password
          you don&apos;t use anywhere else.
        </li>
        <li>
          <strong>The assistant can be wrong.</strong> It only knows what is
          on the day&apos;s page, and it can still make mistakes about it.
        </li>
      </ul>

      <h2>Reporting a problem</h2>
      <p>
        If you find a security problem in Beam, please email{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with what you
        found and how to reproduce it. Please give us a chance to fix it
        before making it public.
      </p>
      <ContactCard />
    </LegalLayout>
  );
}
