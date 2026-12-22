import Link from "next/link";
import { HeartPulse, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export function Footer() {
  const supportPhone = process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim();
  return (
    <footer className="mt-auto border-t border-navy-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-slate-500">
            CareSync makes it simpler to find verified specialists, reserve a consultation,
            pay securely, and receive digital prescriptions in one place.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full bg-mint-50 px-3 py-1.5 text-xs font-medium text-mint-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy-first healthcare coordination
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-navy-900">Platform</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
            <li><Link href="/doctors" className="transition-colors hover:text-brand-700">Find Specialists</Link></li>
            <li><Link href="/clinics" className="transition-colors hover:text-brand-700">Clinics &amp; Departments</Link></li>
            <li><Link href="/ai-assistant" className="transition-colors hover:text-brand-700">AI Health Assistant</Link></li>
            <li><Link href="/how-it-works" className="transition-colors hover:text-brand-700">How It Works</Link></li>
            <li><Link href="/about" className="transition-colors hover:text-brand-700">About Us</Link></li>
            <li><Link href="/contact" className="transition-colors hover:text-brand-700">Contact &amp; Support</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-navy-900">For Patients &amp; Providers</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
            <li><Link href="/register" className="transition-colors hover:text-brand-700">Create a patient account</Link></li>
            <li><Link href="/register?role=operator" className="transition-colors hover:text-brand-700">Join as a doctor</Link></li>
            <li><Link href="/login" className="transition-colors hover:text-brand-700">Sign in to your dashboard</Link></li>
            <li><Link href="/profile" className="transition-colors hover:text-brand-700">Account settings</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-navy-900">Contact &amp; Safety</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 text-brand-600" />
              <Link href="/contact" className="hover:text-brand-700">Submit a support ticket</Link>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 text-brand-600" />
              {supportPhone ? <a href={`tel:${supportPhone.replace(/[^+\d]/g, "")}`}>{supportPhone}</a> : <span>Phone support unavailable</span>}
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 text-brand-600" />
              <span>Demo care network · Online consultations available</span>
            </li>
          </ul>
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
            <HeartPulse className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            CareSync is not an emergency service. Call your local emergency number for urgent
            or life-threatening symptoms.
          </p>
        </div>
      </div>

      <div className="border-t border-navy-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} CareSync. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>Demonstration metrics and testimonials are clearly labeled until backed by live data.</p>
            <a
              href="https://x.com/intent/tweet?url=https%3A%2F%2Fcaresync-client-peach.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share CareSync on X"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-navy-100 text-navy-700 transition-colors hover:bg-navy-50 hover:text-navy-900"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-current">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
