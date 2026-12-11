import type { Metadata } from "next";
import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";

export const metadata: Metadata = {
  title: "What's new",
  description: "Changes to Beam, newest first.",
};

/**
 * What changed and when, newest first. Add an entry when something ships;
 * the dates and items here match the project's commit history.
 */
const releases: { date: string; title: string; items: string[] }[] = [
  {
    date: "11 December 2026",
    title: "Devices, an account page, and a new look",
    items: [
      "Plans now come in four lengths (1, 3, 6 or 12 months) and cover 1 to 4 devices, priced in pounds for the UK and Canadian dollars for Canada.",
      "Your plan's device limit is applied: each browser you sign in on is a device, and you can see and remove them yourself.",
      "A new account page: your plan, your devices, a download of everything you have written, and account deletion.",
      "You can reset a forgotten password by email.",
      "Sign-up and password reset now ask a quick question first, to keep automated sign-ups out.",
      "The page that follows sign-up explains what to do if the confirmation email doesn't arrive, and can send it again.",
      "The assistant is limited to 30 messages an hour and 150 a day per account.",
      "New design, with a night theme and a paper theme you can switch between.",
      "New help, security and what's-new pages, and corrected legal pages.",
      "The pricing page says so when online checkout is unavailable.",
      "Fixed: the assistant's panel could show your oldest messages instead of your most recent ones.",
    ],
  },
  {
    date: "29 May 2026",
    title: "First version",
    items: [
      "A note for each day that saves as you type.",
      "Todos beside the note, with optional due dates and drag to reorder.",
      "The Beam assistant, which reads the day's note and todos.",
      "Subscriptions, with a billing portal to manage or cancel.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <>
      <Nav />
      <main className="container-beam pb-24 pt-32 lg:pb-32 lg:pt-40">
        <div className="max-w-xl">
          <h1 className="display text-[40px] leading-[44px] text-text sm:text-[56px] sm:leading-[60px]">
            What&apos;s new
          </h1>
          <p className="mt-4 text-lg leading-7 text-text-muted">
            Changes to Beam, newest first.
          </p>
        </div>

        <div className="mt-16">
          {releases.map((release) => (
            <section
              key={release.date}
              className="grid gap-4 border-t border-border py-10 lg:grid-cols-12 lg:gap-8"
            >
              <p className="font-mono text-xs leading-7 text-text-faint lg:col-span-3">
                {release.date}
              </p>
              <div className="lg:col-span-9">
                <h2 className="display text-[28px] leading-9 text-text">
                  {release.title}
                </h2>
                <ul className="mt-4 max-w-2xl list-disc space-y-2 pl-5 text-base leading-7 text-text-muted">
                  {release.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
