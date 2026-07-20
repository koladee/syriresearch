import Link from "next/link";
import { SimplePageHero } from "@/components/simple-page-hero";

const modules = [
  "Profile and contact management",
  "Complaint history and status timeline",
  "Secure file visibility",
  "Notification center",
];

export default function PatientPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-20 lg:px-10">
      <SimplePageHero
        eyebrow="Patient Portal"
        title="A single place for patient updates and history."
        description="Patients can review their information, track complaint status, and stay informed after submitting an inquiry."
      />
      <div className="mt-6">
        <Link
          href="/login"
          className="rounded-full border border-accent/30 px-6 py-3 text-sm font-semibold text-accent transition hover:bg-accent/10"
        >
          Login
        </Link>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {modules.map((module) => (
          <div
            key={module}
            className="rounded-[1.5rem] border border-slate-200 bg-white px-5 py-5 shadow-panel"
          >
            <p className="text-base font-semibold text-accent">{module}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
