import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { FooterToday } from "./FooterToday";
import {
  ADDRESS_INLINE,
  COMPANY,
  COMPANY_REGISTRATION,
  CONTACT_EMAIL,
} from "@/lib/constants";

const linkGroups = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "Pricing", href: "/pricing" },
      { label: "What's new", href: "/changelog" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Help centre", href: "/help" },
      { label: "FAQ", href: "/faq" },
      { label: "Security", href: "/security" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create an account", href: "/signup" },
      { label: "Reset password", href: "/forgot-password" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
      { label: "Cookies", href: "/cookies" },
      { label: "Refunds", href: "/refunds" },
    ],
  },
];

const quietLink =
  "text-sm leading-5 text-text-muted transition-colors duration-150 ease-beam hover:text-text";

/**
 * The wordmark, very large, with the lamp standing on it. The part of the
 * word under the lamp's beam is lit; the rest stays in shadow. One drawing,
 * so the word, the lamp and the beam always line up at any width.
 */
function LitWordmark() {
  const beam = "M753 35 803 68 777 320H520Z";
  const wordProps = {
    x: 0,
    y: 292,
    fontSize: 400,
    letterSpacing: -10,
    style: { fontFamily: "var(--font-newsreader), Georgia, serif" },
  };
  return (
    <svg
      viewBox="0 0 1120 300"
      className="block h-auto w-full"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="footer-beam">
          <path d={beam} />
        </clipPath>
        <linearGradient
          id="footer-beam-light"
          x1="778"
          y1="50"
          x2="650"
          y2="300"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.4" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      {/* the word in shadow */}
      <text {...wordProps} fill="var(--text)" fillOpacity="0.07">
        Beam
      </text>
      {/* the beam, then the part of the word it falls on */}
      <path d={beam} fill="url(#footer-beam-light)" />
      <text
        {...wordProps}
        fill="var(--text)"
        fillOpacity="0.85"
        clipPath="url(#footer-beam)"
      >
        Beam
      </text>

      {/* the lamp: bulb, arm, base and shade */}
      <g transform="translate(580 -12) scale(0.75)">
        <circle cx="262" cy="87" r="12" fill="var(--accent)" />
        <g
          stroke="var(--text)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <path d="M342 165h64" strokeWidth="9" />
          <path d="M374 160 388 88 300 40" />
          <path
            d="M286 29.4 306 42.6 297.5 106.4 230.7 62.4Z"
            fill="var(--text)"
          />
        </g>
        <circle
          cx="388"
          cy="88"
          r="6"
          fill="var(--page)"
          stroke="var(--text)"
          strokeWidth="4"
        />
      </g>
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="overflow-hidden border-t border-border">
      <div className="container-beam pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* What Beam is, and today's page */}
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-6 text-text-muted">
              One page per day for your note and your todos, with an assistant
              that reads both.
            </p>
            <div className="mt-8">
              <FooterToday />
            </div>
          </div>

          {/* Everything on the site, in four groups */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:col-span-8"
          >
            {linkGroups.map((group) => (
              <div key={group.title}>
                <h4 className="text-sm font-medium leading-5 text-text">
                  {group.title}
                </h4>
                <ul className="mt-4 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={quietLink}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Who is behind the site, and the page's own settings */}
        <div className="mt-16 grid gap-8 border-t border-border pt-8 sm:grid-cols-2">
          <address className="text-sm not-italic leading-6 text-text-faint">
            <span className="text-text-muted">Beam is made by {COMPANY}</span>
            <br />
            {ADDRESS_INLINE}
            {COMPANY_REGISTRATION && (
              <>
                <br />
                {COMPANY_REGISTRATION}
              </>
            )}
            <br />
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="transition-colors duration-150 ease-beam hover:text-text-muted"
            >
              {CONTACT_EMAIL}
            </a>
          </address>

          <div className="flex flex-col gap-3 text-sm leading-6 text-text-faint sm:items-end">
            <div className="flex items-center gap-2">
              <span>Night or paper</span>
              <ThemeToggle />
            </div>
            <CookieSettingsButton className="text-left transition-colors duration-150 ease-beam hover:text-text-muted">
              Cookie settings
            </CookieSettingsButton>
            <p>
              © {new Date().getFullYear()} {COMPANY}. Prices in GBP and CAD.
            </p>
          </div>
        </div>

        {/* The last thing on the page */}
        <div className="relative mt-12">
          <p className="hand pointer-events-none absolute left-[38%] top-[2%] hidden -rotate-3 text-[26px] sm:block">
            see you tomorrow
          </p>
          <LitWordmark />
        </div>
      </div>
    </footer>
  );
}
