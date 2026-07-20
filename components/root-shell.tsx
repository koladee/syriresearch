"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function RootShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isCrmArea = pathname.startsWith("/crm");

  if (isCrmArea) {
    return <main>{children}</main>;
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
