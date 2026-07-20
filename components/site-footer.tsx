import Image from "next/image";
import Link from "next/link";
import { contactDetails, siteImages } from "@/lib/site-content";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-ink">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10 text-sm text-slate-300 lg:flex-row lg:items-start lg:justify-between lg:px-10">
        <div>
          <Image
            src={siteImages.logo}
            alt="SYRI Medical Research Center logo"
            width={300}
            height={96}
            className="h-12 w-auto rounded-xl object-contain"
          />
          <p className="mt-2 max-w-xl leading-7 text-slate-300">
            Clinical research services, physician expertise, and patient inquiry support for
            studies across multiple therapeutic areas.
          </p>
          <p className="mt-3 text-slate-400">{contactDetails.headquarters.join(", ")}</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link href="/experts" className="transition hover:text-accentSoft">Experts</Link>
          <Link href="/contact" className="transition hover:text-accentSoft">Contact</Link>
          <Link href="/compliance-privacy" className="transition hover:text-accentSoft">Compliance & Privacy</Link>
          <Link href="/terms-conditions" className="transition hover:text-accentSoft">Terms & Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
