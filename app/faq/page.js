"use client";

import Link from "next/link";
import { useState } from "react";

const faqs = [
  {
    question: "What is GDSC Learning Platform?",
    answer:
      "GDSC Learning Platform is an educational platform designed for Google Developer Student Club members. It provides courses, resources, events, and a gamified learning experience to help students grow their technical skills.",
  },
  {
    question: "How do I earn points?",
    answer:
      "You can earn points by completing courses, submitting approved resources, attending events, and finishing assignments. Points contribute to your ranking on the leaderboard.",
  },
  {
    question: "How do I enroll in a course?",
    answer:
      "Simply navigate to the Courses page, find a course you're interested in, click on it, and then click the 'Enroll Now' button. Once enrolled, you can access all the lessons and track your progress.",
  },
  {
    question: "Can I submit my own resources?",
    answer:
      "Yes! Students can submit resources like PDF files or Google Drive links. Once submitted, an admin will review your resource. If approved, you'll earn points for your contribution.",
  },
  {
    question: "How does the leaderboard work?",
    answer:
      "The leaderboard ranks students based on their total points. Points are earned through various activities on the platform. The top performers are displayed on the leaderboard for recognition.",
  },
  {
    question: "How do I register for events?",
    answer:
      "Go to the Events page to see all upcoming events. Click the 'Register Now' button on any event you'd like to attend. You'll receive points for attending events.",
  },
  {
    question: "I forgot my password. How can I reset it?",
    answer:
      "Currently, you can change your password from the Settings page if you're logged in. If you've forgotten your password and can't log in, please contact an administrator for assistance.",
  },
  {
    question: "How do I become an admin?",
    answer:
      "Admin roles are assigned by existing administrators. If you need admin access for legitimate purposes, please contact your GDSC chapter lead or an existing admin.",
  },
  {
    question: "Are the courses free?",
    answer:
      "Yes! All courses on the GDSC Learning Platform are completely free for members. Our goal is to make quality education accessible to all students.",
  },
  {
    question: "How do I track my progress?",
    answer:
      "Your progress is automatically tracked as you complete lessons and courses. You can view your overall progress on the Dashboard, and detailed course progress is shown on each course page.",
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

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
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-gray-600">
            Find answers to common questions about the GDSC Learning Platform.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden"
            >
              <button
                onClick={() => toggleFaq(index)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <span className="font-semibold text-gray-900">
                  {faq.question}
                </span>
                <span
                  className={`text-gray-500 transition-transform duration-200 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </button>
              {openIndex === index && (
                <div className="px-6 pb-4 text-gray-600 border-t border-gray-100 pt-4">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Contact Section */}
        <div className="mt-16 text-center bg-white rounded-2xl p-8 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Still have questions?
          </h2>
          <p className="text-gray-600 mb-6">
            Can't find the answer you're looking for? Feel free to reach out to
            us.
          </p>
          <Link
            href="/contact"
            className="inline-block bg-gdsc-blue hover:bg-blue-600 text-white px-8 py-3 rounded-full font-semibold transition-all"
          >
            Contact Us
          </Link>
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
          <p>&copy; {new Date().getFullYear()} GDSC Student Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
