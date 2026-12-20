import Link from "next/link";
import { HeartPulse, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export function Footer() {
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
              <span>support@caresync.example</span>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 text-brand-600" />
              <span>+1 (555) 014-2200</span>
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
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} CareSync. All rights reserved.</p>
          <p>Demonstration metrics and testimonials are clearly labeled until backed by live data.</p>
        </div>
      </div>
    </footer>
  );
}
