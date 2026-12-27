import { Mail, ShieldCheck } from 'lucide-react';

export function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-10">
      <div className="bg-white border border-[#D5E0DD] rounded-2xl p-6 sm:p-10 space-y-8">
        <header className="border-b border-[#E8EFED] pb-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B4F4A]">
            <ShieldCheck className="w-4 h-4" />
            <span>Google Play Store Compliant Privacy Policy</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#093238]">
            Privacy Policy for AKDTU
          </h1>
          <p className="text-xs text-[#4A615E] tabular-nums">
            All Kerala Dish Trackers Trade Union (akdtu.in) · Effective December 26, 2026
          </p>
        </header>

        <div className="space-y-7 text-sm text-[#27403D] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#093238]">
              1. Introduction
            </h2>
            <p>
              All Kerala Dish Trackers Trade Union (&ldquo;AKDTU&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) operates the{' '}
              <span className="font-medium text-[#093238]">akdtu.in</span> website and
              the official AKDTU Android application. This Privacy Policy explains how we
              collect, use, store, and safeguard personal information when customers browse
              our verified technician directory, submit a service request, or when trade
              union members sign in to manage their Digital Union ID and availability.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#093238]">
              2. Information We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong className="text-[#093238]">Member Accounts (Google Sign-In):</strong>{' '}
                Name, verified email address, Google user ID, and optional profile photo
                URL stored in Firebase Authentication and our Firestore{' '}
                <span className="font-mono text-xs">users</span> collection.
              </li>
              <li>
                <strong className="text-[#093238]">Technician Directory Profiles:</strong>{' '}
                Union ID, full name, district, town, pincode, service areas, phone number,
                WhatsApp number, primary skill, service categories, years of experience,
                availability status, and verification status. Only admin-verified records
                are displayed publicly.
              </li>
              <li>
                <strong className="text-[#093238]">Customer Service Requests:</strong>{' '}
                Customer name, mobile number, district, town/landmark, requested service
                category, and issue details submitted through the &ldquo;Book a Technician&rdquo;
                form.
              </li>
              <li>
                <strong className="text-[#093238]">No Background Location or Sensitive Device Tracking:</strong>{' '}
                We do not collect background GPS location, SMS history, contacts lists,
                microphone recordings, or advertising identifiers.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#093238]">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Display verified union technicians so Kerala residents can contact them directly.</li>
              <li>Show real-time Available or Busy status updated by technicians.</li>
              <li>Generate printable Digital Union ID cards for verified AKDTU members.</li>
              <li>Coordinate customer service requests submitted to the union queue.</li>
              <li>Publish official trade union announcements, safety advisories, and training notices.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#093238]">
              4. Direct Call &amp; WhatsApp Handling
            </h2>
            <p>
              When you tap <strong className="text-[#093238]">Call</strong> (<span className="font-mono text-xs">tel:</span>) or{' '}
              <strong className="text-[#093238]">WhatsApp</strong> (<span className="font-mono text-xs">wa.me</span>) on a technician card or service request,
              your device launches its native phone dialer or WhatsApp application directly.
              AKDTU does not intercept, record, or store phone calls or WhatsApp chat messages.
              Any communication conducted inside WhatsApp is governed by WhatsApp&rsquo;s own privacy policy.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#093238]">
              5. Data Storage, Security &amp; Firebase
            </h2>
            <p>
              AKDTU stores live application data on Google Cloud Firebase (Authentication
              and Cloud Firestore) using TLS encryption in transit and encryption at rest.
              Strict Firestore security rules enforce ownership and verified administrator
              permissions: members may update only their own technician profile, customers
              may read only their own service requests, and only authorized administrators
              can verify members, manage all bookings, or publish/delete official notices.
              We never sell, rent, or trade your personal information to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#093238]">
              6. Data Retention &amp; Deletion Rights
            </h2>
            <p>
              Member profile data is retained while your union membership remains active.
              Service requests are retained only as long as needed to complete and support
              your booking. You may request access to, correction of, or permanent deletion
              of your account and associated personal data at any time by emailing{' '}
              <a
                href="mailto:privacy@akdtu.in"
                className="font-semibold text-[#0B4F4A] underline underline-offset-2"
              >
                privacy@akdtu.in
              </a>{' '}
              from your registered email address (or with your Union ID / booking phone number).
              Verified deletion requests are fulfilled within 15 business days.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#093238]">
              7. Children&rsquo;s Privacy
            </h2>
            <p>
              Our services and trade union membership portal are intended for adults and
              homeowners aged 18 and older. We do not knowingly collect personal information
              from children under 13.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#093238]">
              8. Changes to This Policy
            </h2>
            <p>
              We may update this Privacy Policy to reflect operational or legal updates.
              The revised version will be posted on this page with an updated effective date.
            </p>
          </section>

          <section className="rounded-2xl bg-[#F0F5F4] border border-[#D5E0DD] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#093238]">
                Contact AKDTU Privacy Team
              </h2>
              <p className="text-xs text-[#4A615E] mt-1">
                All Kerala Dish Trackers Trade Union · Kerala, India · akdtu.in
              </p>
            </div>
            <a
              href="mailto:privacy@akdtu.in"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4F4A] text-white text-xs sm:text-sm font-semibold hover:bg-[#093238] transition-colors shrink-0 min-h-[42px]"
            >
              <Mail className="w-4 h-4" />
              privacy@akdtu.in
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
