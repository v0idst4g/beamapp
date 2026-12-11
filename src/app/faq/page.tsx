import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";
import { ContactCard } from "@/components/marketing/ContactCard";
import { ChevronDownIcon } from "@/components/icons";
import {
  formatPrice,
  priceFor,
  type RegionId,
  type Term,
} from "@/lib/pricing";

/** The one-device price for a length, straight from the price sheet. */
function price(region: RegionId, term: Term): string {
  const amount = priceFor(region, term, 1);
  return amount === null ? "" : formatPrice(amount, region);
}

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about Beam: how it works, privacy, plans and billing.",
};

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="link">
      {children}
    </Link>
  );
}

function FaqItem({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="border-t border-border">
      <summary className="flex items-center justify-between gap-4 py-4 text-base font-medium leading-7 text-text">
        <span>{q}</span>
        <ChevronDownIcon className="faq-chevron h-4 w-4 shrink-0 text-text-faint" />
      </summary>
      <div className="max-w-xl pb-6 pr-8 text-base leading-7 text-text-muted">
        {children}
      </div>
    </details>
  );
}

function FaqGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 lg:grid-cols-12 lg:gap-8">
      <h2 className="text-base font-medium leading-7 text-text lg:col-span-4 lg:pt-4">
        {title}
      </h2>
      <div className="border-b border-border lg:col-span-8">{children}</div>
    </section>
  );
}

export default function FaqPage() {
  return (
    <>
      <Nav />
      <main className="container-beam pb-24 pt-32 lg:pb-32 lg:pt-40">
        <div className="max-w-xl">
          <h1 className="display text-[40px] leading-[44px] text-text sm:text-[56px] sm:leading-[60px]">
            Questions and answers
          </h1>
          <p className="mt-4 text-lg leading-7 text-text-muted">
            What people ask most. For step-by-step instructions, see the{" "}
            <A href="/help">help pages</A>.
          </p>
        </div>

        <div className="mt-16 space-y-16">
          <FaqGroup title="About Beam">
            <FaqItem q="What is Beam?">
              Beam is a daily workspace that keeps today&apos;s note, your
              todos and an AI assistant on a single page. It is built for
              everyday planning and thinking.
            </FaqItem>
            <FaqItem q="How is it different from a notes app or a to-do app?">
              Most tools make you choose between writing and doing, in
              separate apps. Beam puts your note and todos side by side and
              adds an assistant that can see both. See the full{" "}
              <A href="/features">features</A>.
            </FaqItem>
            <FaqItem q="What can the Beam assistant actually do?">
              It reads today&apos;s note and your todos and helps you act on
              them: suggest what to focus on, break a task down, or talk
              something through. It stays with what is on your page and will
              not invent facts about you.
            </FaqItem>
            <FaqItem q="Which AI model powers Beam?">
              Beam uses Anthropic&apos;s Claude models, called only from our
              server. Your note and todos are sent solely to generate your
              replies, never to train any AI model.
            </FaqItem>
            <FaqItem q="What devices does Beam work on?">
              Beam runs in your web browser and works well on a laptop. It is
              usable on mobile too, though it is designed first for a session
              at your desk.
            </FaqItem>
          </FaqGroup>

          <FaqGroup title="Privacy and your data">
            <FaqItem q="Is my data private?">
              Yes. Your notes and todos are used only to operate Beam and to
              power your own assistant. We don&apos;t sell your data and we
              don&apos;t show ads.
            </FaqItem>
            <FaqItem q="Do you train AI on my notes?">
              No. Your content is never used to train AI models, ours or
              anyone else&apos;s.
            </FaqItem>
            <FaqItem q="Where is my data stored?">
              In a Postgres database via Supabase, with row-level security so
              you can only ever access your own data. The full list of
              processors is in our <A href="/privacy">privacy policy</A>.
            </FaqItem>
            <FaqItem q="Can I delete my data?">
              Anytime. Clear a note or delete a todo and it is removed. From
              your account page you can download everything as one file, or
              delete the whole account, which also cancels your plan. More
              detail is in the <A href="/privacy">privacy policy</A>.
            </FaqItem>
            <FaqItem q="What about cookies?">
              Beam uses only strictly necessary cookies to keep you signed in
              and process payments. Optional cookies are off unless you opt
              in. See the <A href="/cookies">cookie policy</A>.
            </FaqItem>
          </FaqGroup>

          <FaqGroup title="Plans and billing">
            <FaqItem q="How much does Beam cost?">
              It depends on how long you pay for and how many devices you
              use. For one device in the UK it is {price("GBP", 1)} for one
              month, up to {price("GBP", 12)} for twelve. In Canada it is{" "}
              {price("CAD", 1)} for one month, up to {price("CAD", 12)} for
              twelve, in Canadian dollars. Every plan has every feature. See{" "}
              <A href="/pricing">pricing</A> for the full list.
            </FaqItem>
            <FaqItem q="What counts as a device?">
              Each browser you sign in from counts as one device, and your
              plan sets how many can be signed in at once. Your account page
              lists them. Removing one there, or logging out on it, frees its
              slot for another.
            </FaqItem>
            <FaqItem q="Is there a free trial?">
              There isn&apos;t a separate free trial right now. You can set up
              your account in a minute and cancel anytime, and our{" "}
              <A href="/refunds">refund policy</A> covers the case where Beam
              isn&apos;t the right fit.
            </FaqItem>
            <FaqItem q="Can I cancel anytime?">
              Yes. Manage your subscription from the billing portal in your
              account. You keep access until the end of the period you have
              paid for. Details in the{" "}
              <A href="/refunds">refund and cancellation policy</A>.
            </FaqItem>
            <FaqItem q="How do I pay?">
              By credit or debit card, including Visa, Mastercard and American
              Express, on a checkout page run by Stripe. We never see or store
              your full card details. Beam is a digital service, so nothing is
              shipped: your plan starts as soon as the payment is confirmed.
            </FaqItem>
          </FaqGroup>

          <section className="grid gap-4 lg:grid-cols-12 lg:gap-8">
            <h2 className="text-base font-medium leading-7 text-text lg:col-span-4 lg:pt-4">
              Still have a question?
            </h2>
            <div className="lg:col-span-8">
              <p className="max-w-xl border-t border-border pt-4 text-base leading-7 text-text-muted">
                We are a small team and we read everything. Write to us and
                we will get back to you within a couple of business days.
              </p>
              <ContactCard />
              <Link href="/signup" className="btn-primary h-11 px-5 text-sm">
                Get started
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
