"use client";

import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex text-2xl font-bold tracking-tighter">
                <span className="text-gdsc-blue">G</span>
                <span className="text-gdsc-red">D</span>
                <span className="text-gdsc-yellow">S</span>
                <span className="text-gdsc-green">C</span>
              </div>
              <span className="text-xl font-semibold text-gray-800">
                Learning Platform
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-gray-600 hover:text-gdsc-blue font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="bg-gdsc-blue hover:bg-blue-600 text-white px-5 py-2 rounded-full font-medium transition-all"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Privacy Policy
          </h1>
          <p className="text-gray-600">Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>

        <div className="bg-white rounded-2xl p-8 md:p-12 border border-gray-200 shadow-sm">
          <div className="prose prose-lg max-w-none text-gray-600">
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                1. Introduction
              </h2>
              <p>
                Welcome to GDSC Learning Platform. We are committed to protecting
                your personal information and your right to privacy. This Privacy
                Policy explains how we collect, use, disclose, and safeguard your
                information when you use our platform.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                2. Information We Collect
              </h2>
              <p className="mb-4">
                We collect information that you provide directly to us, including:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Account Information:</strong> Name, email address, and
                  password when you create an account.
                </li>
                <li>
                  <strong>Profile Information:</strong> Any additional information
                  you choose to add to your profile.
                </li>
                <li>
                  <strong>Course Progress:</strong> Data about courses you enroll
                  in, lessons completed, and assignments submitted.
                </li>
                <li>
                  <strong>Resources:</strong> Files and links you submit to the
                  platform.
                </li>
                <li>
                  <strong>Event Registrations:</strong> Information about events
                  you register for and attend.
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                3. How We Use Your Information
              </h2>
              <p className="mb-4">We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Provide, maintain, and improve our platform</li>
                <li>Process your account registration and manage your profile</li>
                <li>Track your learning progress and award points</li>
                <li>Display your achievements on the leaderboard</li>
                <li>Send you notifications about courses, events, and updates</li>
                <li>Respond to your comments, questions, and requests</li>
                <li>Monitor and analyze trends, usage, and activities</li>
                <li>Detect, prevent, and address technical issues</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                4. Information Sharing
              </h2>
              <p className="mb-4">
                We may share your information in the following situations:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Public Profile:</strong> Your name, points, and rank may
                  be visible on the public leaderboard.
                </li>
                <li>
                  <strong>With Administrators:</strong> Platform administrators can
                  access user information for management purposes.
                </li>
                <li>
                  <strong>Legal Requirements:</strong> We may disclose information
                  if required by law or to protect our rights.
                </li>
              </ul>
              <p className="mt-4">
                We do not sell your personal information to third parties.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                5. Data Security
              </h2>
              <p>
                We implement appropriate technical and organizational security
                measures to protect your personal information. This includes
                encryption of passwords, secure connections (HTTPS), and regular
                security assessments. However, no method of transmission over the
                Internet is 100% secure, and we cannot guarantee absolute security.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                6. Data Retention
              </h2>
              <p>
                We retain your personal information for as long as your account is
                active or as needed to provide you services. You may request
                deletion of your account and associated data at any time by
                contacting us or through your account settings.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                7. Your Rights
              </h2>
              <p className="mb-4">You have the right to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Access the personal information we hold about you</li>
                <li>Request correction of inaccurate information</li>
                <li>Request deletion of your account and data</li>
                <li>Object to processing of your personal information</li>
                <li>Request a copy of your data in a portable format</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                8. Cookies and Tracking
              </h2>
              <p>
                We use cookies and similar tracking technologies to store
                authentication tokens and preferences. These are essential for the
                platform to function properly. We do not use cookies for
                advertising or tracking across other websites.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                9. Children's Privacy
              </h2>
              <p>
                Our platform is intended for students aged 13 and older. We do not
                knowingly collect personal information from children under 13. If
                you are a parent or guardian and believe your child has provided us
                with personal information, please contact us.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                10. Changes to This Policy
              </h2>
              <p>
                We may update this Privacy Policy from time to time. We will notify
                you of any changes by posting the new Privacy Policy on this page
                and updating the "Last updated" date. You are advised to review
                this Privacy Policy periodically for any changes.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                11. Contact Us
              </h2>
              <p>
                If you have any questions about this Privacy Policy, please contact
                us at:
              </p>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="font-medium text-gray-900">
                  GDSC Learning Platform
                </p>
                <p>Email: privacy@gdsc-platform.com</p>
                <p>
                  <Link href="/contact" className="text-gdsc-blue hover:underline">
                    Contact Form
                  </Link>
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <div className="flex justify-center gap-6 mb-4">
            <Link href="/faq" className="hover:text-gdsc-blue">
              FAQ
            </Link>
            <Link href="/contact" className="hover:text-gdsc-blue">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-gdsc-blue">
              Privacy Policy
            </Link>
          </div>
          <p>
            &copy; {new Date().getFullYear()} GDSC Student Platform. All rights
            reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
