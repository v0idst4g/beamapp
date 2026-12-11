import Link from "next/link";
import { Logo } from "@/components/Logo";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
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
      { label: "FAQ", href: "/faq" },
      { label: "Help", href: "/help" },
      { label: "What's new", href: "/changelog" },
      { label: "Log in", href: "/login" },
      { label: "Get started", href: "/signup" },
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
  {
    title: "Company",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Security", href: "/security" },
    ],
  },
];

const quietLink =
  "text-sm leading-5 text-text-muted transition-colors duration-150 ease-beam hover:text-text";

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="container-beam py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-6 text-text-muted">
              One page per day for your note and your todos, with an assistant
              that reads both.
            </p>
          </div>
          {linkGroups.map((group) => (
            <div key={group.title} className="lg:col-span-2">
              <h4 className="text-sm leading-5 text-text-faint">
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
        </div>

        {/* Who is behind the site: the legal entity, where it is, how to reach it. */}
        <div className="mt-16 flex flex-col gap-6 border-t border-border pt-8 sm:flex-row sm:items-end sm:justify-between">
          <address className="text-sm not-italic leading-6 text-text-faint">
            <span className="text-text-muted">
              Beam is made by {COMPANY}
            </span>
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
          <div className="flex flex-col gap-2 sm:items-end">
            <CookieSettingsButton className="text-left text-sm leading-5 text-text-faint transition-colors duration-150 ease-beam hover:text-text-muted">
              Cookie settings
            </CookieSettingsButton>
            <p className="text-sm leading-5 text-text-faint">
              © {new Date().getFullYear()} {COMPANY}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
