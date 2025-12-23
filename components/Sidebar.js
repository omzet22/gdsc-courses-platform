/**
 * Modern Collapsible Sidebar Component
 *
 * Sidebar with collapse/expand functionality, modern design, and dark mode support
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import useStore from "@/store/useStore";

export default function Sidebar() {
  const pathname = usePathname();
  const { user, sidebarOpen, setSidebarOpen } = useStore();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isActive = (path) => pathname === path;

  // User panel navigation items
  const userNavItems = [
    { href: "/app/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/app/profile", label: "Profile", icon: "👤" },
    { href: "/app/courses", label: "Courses", icon: "📚" },
    { href: "/app/resources", label: "Resources", icon: "📁" },
    { href: "/app/leaderboard", label: "Leaderboard", icon: "🏆" },
  ];

  // Admin panel navigation items
  const adminNavItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/admin/users", label: "Users", icon: "👥" },
    { href: "/admin/courses", label: "Courses", icon: "📚" },
    { href: "/admin/resources", label: "Resources", icon: "📁" },
    { href: "/admin/events", label: "Events", icon: "📅" },
  ];

  const navItems = user?.role === "admin" ? adminNavItems : userNavItems;

  // Load sidebar state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("sidebarOpen");
    if (saved !== null) {
      setSidebarOpen(saved === "true");
    }
  }, [setSidebarOpen]);

  // Save sidebar state to localStorage
  useEffect(() => {
    localStorage.setItem("sidebarOpen", sidebarOpen.toString());
  }, [sidebarOpen]);

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-primary-600 dark:bg-primary-500 text-white rounded-lg shadow-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors"
        aria-label="Toggle sidebar"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-gradient-to-b from-white to-gray-50 dark:from-slate-900 dark:to-slate-800 shadow-xl z-40 transform transition-all duration-300 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 ${sidebarOpen ? "w-64" : "w-20"}`}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <div>
                <h2 className="text-xl font-bold text-primary-700 dark:text-primary-400">
                  GDSC
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Platform
                </p>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:block p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={sidebarOpen ? "M6 18L18 6M6 6l12 12" : "M9 5l7 7-7 7"}
                />
              </svg>
            </button>
          </div>
          {sidebarOpen && (
            <div className="mt-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-600 dark:bg-primary-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {user?.name || "User"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                    {user?.role}
                  </p>
                </div>
              </div>
              <div className="mt-3 p-2 bg-primary-50 dark:bg-primary-900/30 rounded-lg">
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Points
                </p>
                <p className="text-lg font-bold text-primary-700 dark:text-primary-400">
                  {user?.points || 0}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileOpen(false)}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive(item.href)
                  ? "bg-primary-600 dark:bg-primary-500 text-white shadow-lg shadow-primary-200 dark:shadow-primary-900/50"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:shadow-md"
              }`}
              title={!sidebarOpen ? item.label : ""}
              aria-label={item.label}
            >
              <span className="text-xl flex-shrink-0">{item.icon}</span>
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        {sidebarOpen && (
          <div className="p-4 border-t border-gray-200 dark:border-slate-700">
            <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
              © 2024 GDSC Platform
            </div>
          </div>
        )}
      </aside>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 z-30 animate-fade-in"
          onClick={() => setIsMobileOpen(false)}
          aria-label="Close sidebar"
        />
      )}
    </>
  );
}
