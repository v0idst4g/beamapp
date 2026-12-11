"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MenuIcon, CloseIcon } from "@/components/icons";

const links = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/login", label: "Log in" },
];

const linkClass =
  "text-sm text-text-muted transition-colors duration-150 ease-beam hover:text-text";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-150 ease-beam ${
        scrolled || open
          ? "border-border bg-page"
          : "border-transparent bg-transparent"
      }`}
    >
      <nav className="container-beam flex h-16 items-center justify-between">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          {links.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>
              {item.label}
            </Link>
          ))}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/signup" className="btn-primary h-9 px-4 text-sm">
              Get started
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <Link href="/signup" className="btn-primary mr-1 h-9 px-4 text-sm">
            Get started
          </Link>
          <ThemeToggle className="h-9 w-9" />
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="nav-menu"
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-text-muted transition-colors duration-150 ease-beam hover:bg-surface hover:text-text"
          >
            {open ? (
              <CloseIcon className="h-[18px] w-[18px]" />
            ) : (
              <MenuIcon className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>
      </nav>

      {open && (
        <div id="nav-menu" className="border-t border-border md:hidden">
          <div className="container-beam flex flex-col py-2">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`${linkClass} flex h-11 items-center`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
