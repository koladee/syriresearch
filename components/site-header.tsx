"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { siteImages } from "@/lib/site-content";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/experts", label: "Experts" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  function linkClass(href: string) {
    const isActive = href === "/" ? pathname === href : pathname.startsWith(href);
    return isActive ? "public-nav-link public-nav-link-active" : "public-nav-link";
  }

  return (
    <header className="header-shell sticky top-0 z-50 border-b border-white/10 backdrop-blur">
      <div className="mx-auto max-w-7xl px-6 py-4 lg:px-10">
        <div className="flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center" onClick={() => setIsOpen(false)}>
            <Image
              src={siteImages.logo}
              alt="SYRI Clinical Research Center logo"
              width={620}
              height={160}
              priority
              className="h-11 w-auto max-w-[13.5rem] object-contain sm:h-12 sm:max-w-[16rem] lg:h-[3.5rem] lg:max-w-[22rem]"
            />
          </Link>

          <nav className="hidden flex-wrap items-center gap-5 text-sm lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={linkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/login"
              className={`${linkClass("/login")} border border-white/10`}
            >
              Login
            </Link>
            <Link
              href="/intake"
              className={`brand-button-primary px-4 py-2 text-sm font-semibold ${
                pathname.startsWith("/intake")
                  ? "ring-2 ring-[#bffff0]/25 ring-offset-0"
                  : ""
              }`}
            >
              Get Started
            </Link>
          </nav>

          <button
            type="button"
            aria-expanded={isOpen}
            aria-label="Toggle navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/14 bg-white/6 text-white transition hover:border-accentSoft/60 hover:bg-accent/15 lg:hidden"
            onClick={() => setIsOpen((current) => !current)}
          >
            <span className="text-xl leading-none">{isOpen ? "X" : "="}</span>
          </button>
        </div>

        {isOpen ? (
          <nav className="mt-4 grid gap-2 rounded-[1.6rem] border border-white/10 bg-black/10 p-3 text-sm text-slate-200 backdrop-blur lg:hidden">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`public-nav-link justify-start rounded-2xl px-4 py-3 ${
                  (link.href === "/" ? pathname === link.href : pathname.startsWith(link.href))
                    ? "public-nav-link-active"
                    : ""
                }`}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/login"
              className={`public-nav-link justify-start rounded-2xl border border-white/10 px-4 py-3 ${
                pathname.startsWith("/login") ? "public-nav-link-active" : ""
              }`}
              onClick={() => setIsOpen(false)}
            >
              Login
            </Link>
            <Link
              href="/intake"
              className={`brand-button-primary mt-2 px-4 py-3 text-center text-sm font-semibold ${
                pathname.startsWith("/intake")
                  ? "ring-2 ring-[#bffff0]/25 ring-offset-0"
                  : ""
              }`}
              onClick={() => setIsOpen(false)}
            >
              Get Started
            </Link>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
