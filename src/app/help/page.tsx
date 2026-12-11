import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";
import { ContactCard } from "@/components/marketing/ContactCard";
import { CONTACT_EMAIL, REFUND_WINDOW_DAYS } from "@/lib/constants";
import { CHAT_LIMITS, MAX_NOTE_CHARS } from "@/lib/access";

export const metadata: Metadata = {
  title: "Help",
  description:
    "How Beam works, step by step: notes, todos, the assistant, devices, billing, your data, and what to do when something goes wrong.",
};

/**
 * The help centre. Every statement here describes what the app does today,
 * including where it is limited. When the app changes, change this with it.
 */

type Topic = { id: string; title: string; body: ReactNode };

const topics: Topic[] = [
  {
    id: "start",
    title: "Getting started",
    body: (
      <>
        <ol>
          <li>
            <Link href="/signup">Create an account</Link> with an email
            address and a password of at least 8 characters. There is a quick
            check to answer first: type the number that has a ring drawn
            round it.
          </li>
          <li>
            Open the confirmation link we email you. Open it on the same
            device you signed up on.
          </li>
          <li>
            <Link href="/pricing">Pick a plan</Link>: how long to pay for and
            how many devices to cover. Beam is a paid app and has no free
            tier.
          </li>
          <li>
            Once the payment is confirmed, the workspace opens on
            today&apos;s page.
          </li>
        </ol>
      </>
    ),
  },
  {
    id: "notes",
    title: "Writing notes",
    body: (
      <>
        <p>
          Each day has one note. Open Beam and you are on today&apos;s; type
          anywhere on the page. There is no title, no formatting toolbar and
          nothing to file.
        </p>
        <ul>
          <li>
            <strong>Saving.</strong> The note saves by itself a little under a
            second after you stop typing. The corner of the page shows
            &quot;Saving…&quot;, then &quot;Saved&quot;. If it shows
            &quot;Couldn&apos;t save&quot;, check your connection and keep the
            tab open; your text is still on the page.
          </li>
          <li>
            <strong>Earlier days.</strong> On a laptop or desktop, the strip
            down the left shows the last 14 days. Click a day to read or edit
            its page. A small amber dot marks today when you are on another
            day.
          </li>
          <li>
            <strong>Deleting a note.</strong> Clear all the text. An empty day
            keeps nothing.
          </li>
        </ul>
        <p>
          Two limits worth knowing: the day strip isn&apos;t shown on phones,
          where Beam opens on today&apos;s page only; and pages older than 14
          days can&apos;t be opened from the strip, though they are kept and
          are included when you{" "}
          <a href="#data">download your data</a>.
        </p>
      </>
    ),
  },
  {
    id: "todos",
    title: "Todos",
    body: (
      <>
        <p>Todos sit to the right of the note and belong to that day.</p>
        <ul>
          <li>
            <strong>Add one.</strong> Type in &quot;Add a todo&quot; and press
            Enter.
          </li>
          <li>
            <strong>Finish one.</strong> Click its box, or the text. It moves
            to &quot;Done&quot;; click again to bring it back.
          </li>
          <li>
            <strong>Due date.</strong> Hover over a todo and click the
            calendar icon to set one. A date that has passed turns red.
          </li>
          <li>
            <strong>Reorder.</strong> Drag open todos up or down, on a laptop
            or desktop.
          </li>
          <li>
            <strong>Delete one.</strong> Hover over it and click the bin.
          </li>
        </ul>
        <p>
          Todos stay on the day you wrote them. They don&apos;t roll over to
          tomorrow by themselves; if something isn&apos;t done, add it to the
          next day&apos;s list.
        </p>
      </>
    ),
  },
  {
    id: "assistant",
    title: "The assistant",
    body: (
      <>
        <p>
          Click <strong>Ask Beam</strong> at the bottom right. Type a question
          and press Enter (Shift and Enter starts a new line).
        </p>
        <ul>
          <li>
            <strong>What it reads.</strong> Today&apos;s note and
            today&apos;s todos, both open and done, plus your last few
            messages with it. It reads today&apos;s page even when you are
            looking at an earlier day, and it does not see other days.
          </li>
          <li>
            <strong>What it is good for.</strong> Deciding what to start with,
            breaking a task into steps, talking a problem through.
          </li>
          <li>
            <strong>What it can&apos;t do.</strong> It can&apos;t change your
            note or todos, browse the web, or remember earlier days. It can
            be wrong, including about what is on your page.
          </li>
          <li>
            <strong>Limits.</strong> {CHAT_LIMITS.perHour} messages an hour
            and {CHAT_LIMITS.perDay} a day per account. A message can be up to
            4,000 characters, and the first{" "}
            {MAX_NOTE_CHARS.toLocaleString("en-GB")} characters of the note
            are read. Replies are kept short on purpose.
          </li>
        </ul>
        <p>
          Nothing is sent to the AI model until you send a message. More on
          that on the <Link href="/security">security page</Link>.
        </p>
      </>
    ),
  },
  {
    id: "devices",
    title: "Devices",
    body: (
      <>
        <p>
          Your plan covers a number of devices, from 1 to 4. A device is a
          browser you are signed in on: Chrome on your laptop is one, Safari
          on your phone is another.
        </p>
        <ul>
          <li>
            <strong>Adding one.</strong> Just sign in. If your plan has a free
            slot, the browser is added.
          </li>
          <li>
            <strong>When the plan is full.</strong> Beam shows the devices
            signed in and asks you to remove one before carrying on.
          </li>
          <li>
            <strong>Removing one.</strong> Open <strong>Account</strong>, find
            it under Devices and click Remove. Logging out removes the device
            you are on.
          </li>
        </ul>
        <p>
          A private or incognito window counts as a new device each time,
          because the browser forgets it was there. If you use one, remove the
          leftover entry from your account page afterwards. Clearing your
          cookies has the same effect.
        </p>
      </>
    ),
  },
  {
    id: "billing",
    title: "Plans and billing",
    body: (
      <>
        <ul>
          <li>
            <strong>Plans.</strong> 1, 3, 6 or 12 months, for 1 to 4 devices,
            in pounds for the UK and Canadian dollars for Canada. The full
            table is on the <Link href="/pricing">pricing page</Link>.
          </li>
          <li>
            <strong>Renewal.</strong> A plan renews for the same length at the
            end of each term until you cancel.
          </li>
          <li>
            <strong>Changing or cancelling.</strong> Open{" "}
            <strong>Account</strong> and click Manage billing. Cancelling
            stops the next renewal; you keep access until the end of the term
            you paid for.
          </li>
          <li>
            <strong>Refunds.</strong> If Beam isn&apos;t right for you within{" "}
            {REFUND_WINDOW_DAYS} days of your first payment, or you were
            charged in error, email us. The details are in the{" "}
            <Link href="/refunds">refund policy</Link>.
          </li>
          <li>
            <strong>One plan per account.</strong> To switch plans, change the
            existing one in Manage billing rather than buying a second.
          </li>
        </ul>
        <p>
          Payment is taken on a page run by Stripe. Beam never sees your card
          number.
        </p>
      </>
    ),
  },
  {
    id: "data",
    title: "Your data",
    body: (
      <>
        <ul>
          <li>
            <strong>Download it.</strong> Open <strong>Account</strong> and
            click Download a copy. You get one file with every note, todo and
            assistant message, in JSON, which other software can read.
          </li>
          <li>
            <strong>After a plan ends.</strong> Your pages are kept. You
            can&apos;t open the workspace without a plan, but you can still
            sign in, download everything and delete your account.
          </li>
          <li>
            <strong>Delete your account.</strong> Open{" "}
            <strong>Account</strong>, click Delete account and type DELETE to
            confirm. This cancels your plan and removes your notes, todos,
            assistant messages and device list. It can&apos;t be undone.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "look",
    title: "Night and paper",
    body: (
      <p>
        Beam is dark by default. The sun or moon button at the top right
        switches between the night and paper themes, and the choice is
        remembered in that browser.
      </p>
    ),
  },
  {
    id: "problems",
    title: "When something goes wrong",
    body: (
      <>
        <h3>The confirmation email didn&apos;t arrive</h3>
        <ul>
          <li>Give it a couple of minutes, then look in spam or junk.</li>
          <li>
            If that address already has a Beam account, no email is sent.{" "}
            <Link href="/login">Log in</Link> or{" "}
            <Link href="/forgot-password">reset your password</Link>.
          </li>
          <li>
            Use &quot;Send it again&quot; on the page you were left on. It can
            be used once a minute.
          </li>
        </ul>

        <h3>I forgot my password</h3>
        <p>
          Use <Link href="/forgot-password">reset your password</Link>. The
          link we send works once and for a short time; open it on the device
          you asked from.
        </p>

        <h3>&quot;That link has expired or was already used&quot;</h3>
        <p>
          Email links work once. If you had already used it, just log in.
          Otherwise ask for a new one.
        </p>

        <h3>I paid, but Beam still asks me to pick a plan</h3>
        <p>
          Stripe confirms a payment a few seconds after it sends you back.
          Refresh the page after a minute. If it is still asking, email us
          with the address on your account and we will sort it out.
        </p>

        <h3>&quot;This plan is in use on another device&quot;</h3>
        <p>
          Every device your plan covers is signed in. Remove one from the list
          shown, or see <a href="#devices">Devices</a> above.
        </p>

        <h3>Checkout says it is unavailable</h3>
        <p>
          Now and then our payment provider can&apos;t take payments for us.
          The pricing page says so when that is the case. Email us the plan
          you&apos;d like and the address on your account.
        </p>
      </>
    ),
  },
];

export default function HelpPage() {
  return (
    <>
      <Nav />
      <main className="container-beam pb-24 pt-32 lg:pb-32 lg:pt-40">
        <div className="max-w-xl">
          <h1 className="display text-[40px] leading-[44px] text-text sm:text-[56px] sm:leading-[60px]">
            Help
          </h1>
          <p className="mt-4 text-lg leading-7 text-text-muted">
            How each part of Beam works, including where it stops. If your
            question isn&apos;t answered here, email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="link">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-8">
          <nav
            aria-label="Help topics"
            className="lg:sticky lg:top-24 lg:col-span-3 lg:self-start"
          >
            <ul className="space-y-2 border-l border-border pl-4">
              {topics.map((topic) => (
                <li key={topic.id}>
                  <a
                    href={`#${topic.id}`}
                    className="text-sm leading-6 text-text-muted transition-colors duration-150 ease-beam hover:text-text"
                  >
                    {topic.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-9">
            {topics.map((topic) => (
              <section
                key={topic.id}
                id={topic.id}
                className="scroll-mt-24 border-t border-border py-10 first:border-t-0 first:pt-0"
              >
                <h2 className="display text-[28px] leading-9 text-text">
                  {topic.title}
                </h2>
                <div className="legal-prose help-prose mt-4 max-w-2xl">
                  {topic.body}
                </div>
              </section>
            ))}

            <section className="border-t border-border pt-10">
              <h2 className="display text-[28px] leading-9 text-text">
                Still stuck?
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-text-muted">
                Email us with the address on your account and what you were
                trying to do. We aim to reply within a couple of business
                days.
              </p>
              <ContactCard />
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
