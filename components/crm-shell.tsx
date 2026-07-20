"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AuthSwitchButton } from "@/components/auth-switch-button";
import { CrmLogoutButton } from "@/components/crm-logout-button";
import type { CrmFeature } from "@/lib/crm-access-config";
import { siteImages } from "@/lib/site-content";

type CrmShellProps = {
  eyebrow: string;
  title: string;
  description?: string;
  session: {
    fullName: string;
    email: string;
    role: string;
  };
  allowedFeatures: CrmFeature[];
  canManageStaff: boolean;
  canSwitchToPatient: boolean;
  headerActions?: ReactNode;
  children: ReactNode;
};

type CrmNavItem = {
  href: string;
  label: string;
  icon: "dashboard" | "contacts" | "intakes" | "patients" | "staff" | "account";
  exact?: boolean;
};

function Icon({ name, active = false }: { name: CrmNavItem["icon"]; active?: boolean }) {
  const stroke = active ? "currentColor" : "currentColor";

  switch (name) {
    case "dashboard":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke={stroke} strokeWidth="1.8">
          <path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />
        </svg>
      );
    case "contacts":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke={stroke} strokeWidth="1.8">
          <path d="M5 7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5v6A2.5 2.5 0 0 1 16.5 16H10l-4 3v-3.5A2.5 2.5 0 0 1 5 13.5z" />
        </svg>
      );
    case "intakes":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke={stroke} strokeWidth="1.8">
          <path d="M7 3h10l3 3v15H7z" />
          <path d="M17 3v4h4M10 12h7M10 16h7M10 8h3" />
        </svg>
      );
    case "patients":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke={stroke} strokeWidth="1.8">
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <path d="M16 7h5M18.5 4.5v5" />
        </svg>
      );
    case "staff":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke={stroke} strokeWidth="1.8">
          <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
          <circle cx="9.5" cy="7" r="3.5" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M14 4.13a4 4 0 0 1 0 5.74" />
        </svg>
      );
    case "account":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke={stroke} strokeWidth="1.8">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
  }
}

export function CrmShell({
  eyebrow,
  title,
  description,
  session,
  allowedFeatures,
  canManageStaff,
  canSwitchToPatient,
  headerActions,
  children,
}: CrmShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const navItems: CrmNavItem[] = [
    { href: "/crm", label: "Dashboard", icon: "dashboard", exact: true },
    { href: "/crm/contact-requests", label: "Contacts", icon: "contacts" },
    { href: "/crm/intake-submissions", label: "Intakes", icon: "intakes" },
    { href: "/crm/patients", label: "Patients", icon: "patients" },
    ...(allowedFeatures.includes("staff")
      ? [{ href: "/crm/staff", label: "Staff", icon: "staff" as const }]
      : []),
    { href: "/crm/account", label: "Account", icon: "account" },
  ] satisfies CrmNavItem[];

  const visibleNavItems = navItems.filter((item) => {
    const featureMap: Record<CrmNavItem["icon"], CrmFeature> = {
      dashboard: "dashboard",
      contacts: "contacts",
      intakes: "intakes",
      patients: "patients",
      staff: "staff",
      account: "account",
    };

    return allowedFeatures.includes(featureMap[item.icon]);
  });

  function isActive(item: CrmNavItem) {
    if (item.exact) {
      return pathname === item.href;
    }

    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f4faf7_0%,#eef7f3_100%)]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden border-r border-white/10 bg-[linear-gradient(180deg,#071714_0%,#0a1e1a_100%)] text-white transition-all duration-300 lg:flex lg:flex-col ${
          collapsed ? "lg:w-24" : "lg:w-72"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <Link href="/crm" className="min-w-0">
            <Image
              src={siteImages.logo}
              alt="SYRI CRM"
              width={240}
              height={76}
              className={`w-auto object-contain transition ${collapsed ? "h-9" : "h-11"}`}
            />
            <p
              className={`mt-2 text-[11px] uppercase tracking-[0.28em] text-[#8ccfc4] transition ${
                collapsed ? "hidden" : ""
              }`}
            >
              CRM Workspace
            </p>
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((current) => !current)}
            className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:border-accentSoft/45 hover:bg-accent/15 hover:text-white"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
              {collapsed ? <path d="m9 6 6 6-6 6" /> : <path d="m15 6-6 6 6 6" />}
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-6">
          {visibleNavItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[linear-gradient(135deg,#167f72_0%,#2ba691_55%,#4fc3ab_100%)] text-white shadow-[0_14px_28px_rgba(19,111,95,0.32)]"
                    : "text-slate-300 hover:bg-accent/12 hover:text-white"
                } ${collapsed ? "justify-center px-2" : ""}`}
              >
                <span className="shrink-0">
                  <Icon name={item.icon} active={active} />
                </span>
                <span className={collapsed ? "hidden" : ""}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-4 py-5">
          <div className={`rounded-2xl border border-white/10 bg-white/[0.06] p-4 ${collapsed ? "px-2" : ""}`}>
            <p className={`text-sm font-semibold text-white ${collapsed ? "hidden" : ""}`}>{session.fullName}</p>
            <p className={`mt-1 text-xs text-[#8ccfc4] ${collapsed ? "hidden" : ""}`}>{session.role}</p>
            <p className={`mt-1 truncate text-xs text-slate-400 ${collapsed ? "hidden" : ""}`}>{session.email}</p>
            {!collapsed ? (
              <div className="mt-4 grid gap-2">
                {canSwitchToPatient ? <AuthSwitchButton target="patient" label="Patient View" /> : null}
                <CrmLogoutButton />
              </div>
            ) : null}
          </div>
        </div>
      </aside>

      <div
        className={`transition-all duration-300 lg:min-h-screen ${
          collapsed ? "lg:pl-24" : "lg:pl-72"
        }`}
      >
        <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-10 lg:pt-10">
          <section className="rounded-[2rem] border border-[#d3e7e0] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] px-6 py-6 shadow-[0_18px_50px_rgba(12,50,41,0.08)] sm:px-8">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="max-w-3xl">
                <p className="text-sm uppercase tracking-[0.35em] text-accent">{eyebrow}</p>
                <h1 className="title-accent mt-3 font-display text-3xl sm:text-4xl">{title}</h1>
                {description ? (
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">{description}</p>
                ) : null}
              </div>
              {headerActions ? <div className="flex flex-wrap items-center gap-3">{headerActions}</div> : null}
            </div>
          </section>

          <div className="mt-8">{children}</div>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[linear-gradient(180deg,#071714_0%,#0a1d19_100%)] px-2 py-2 backdrop-blur lg:hidden">
        <div
          className={`mx-auto grid max-w-3xl gap-2 ${
            visibleNavItems.length >= 6
              ? "grid-cols-6"
              : visibleNavItems.length >= 5
                ? "grid-cols-5"
                : "grid-cols-4"
          }`}
        >
          {visibleNavItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-medium transition ${
                  active
                    ? "bg-[linear-gradient(135deg,#167f72_0%,#2ba691_55%,#4fc3ab_100%)] text-white"
                    : "text-slate-300 hover:bg-accent/15 hover:text-white"
                }`}
              >
                <Icon name={item.icon} active={active} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
