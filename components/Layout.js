"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

export default function Layout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Load user data
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");

    if (!token) {
      router.push("/login");
      return;
    }

    if (userStr) {
      try {
        setUser(JSON.parse(userStr));
      } catch (e) {
        console.error("Error parsing user data", e);
      }
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to courses page with search query
      router.push(
        `/app/courses?search=${encodeURIComponent(searchQuery.trim())}`,
      );
      setSearchQuery("");
    }
  };

  const adminNavItems = [
    { label: "Dashboard", href: "/admin/dashboard", icon: "📊" },
    { label: "Users", href: "/admin/users", icon: "👥" },
    { label: "Courses", href: "/admin/courses", icon: "📚" },
    { label: "Resources", href: "/admin/resources", icon: "📁" },
    { label: "Events", href: "/admin/events", icon: "📅" },
  ];

  const studentNavItems = [
    { label: "Dashboard", href: "/app/dashboard", icon: "📊" },
    { label: "Courses", href: "/app/courses", icon: "📚" },
    { label: "Events", href: "/app/events", icon: "📅" },
    { label: "Leaderboard", href: "/app/leaderboard", icon: "🏆" },
    { label: "Resources", href: "/app/resources", icon: "📂" },
    { label: "Profile", href: "/app/profile", icon: "👤" },
    { label: "Settings", href: "/app/settings", icon: "⚙️" },
  ];

  const navItems = user?.role === "admin" ? adminNavItems : studentNavItems;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      {/* Navbar */}
      <nav className="fixed top-0 z-50 w-full bg-white border-b border-gray-200 h-16 shadow-sm">
        <div className="px-4 h-full flex items-center justify-between">
          {/* Left: Hamburger & Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-md hover:bg-gray-100 text-gray-600 lg:hidden focus:outline-none focus:ring-2 focus:ring-gdsc-blue"
              aria-label="Toggle Sidebar"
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
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                ></path>
              </svg>
            </button>

            <Link
              href={
                user?.role === "admin" ? "/admin/dashboard" : "/app/dashboard"
              }
              className="flex items-center gap-2 group"
            >
              <div className="flex text-2xl font-bold tracking-tighter transition-transform group-hover:scale-105">
                <span className="text-gdsc-blue">G</span>
                <span className="text-gdsc-red">D</span>
                <span className="text-gdsc-yellow">S</span>
                <span className="text-gdsc-green">C</span>
              </div>
              <span className="hidden md:block font-semibold text-gray-700">
                {user?.role === "admin" ? "Admin Panel" : "Student Platform"}
              </span>
            </Link>
          </div>

          {/* Center: Search */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} className="w-full relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  className="h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  ></path>
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search courses, resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-transparent rounded-lg focus:bg-white focus:border-gdsc-blue focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder-gray-500 text-sm"
              />
            </form>
          </div>

          {/* Right: User Menu */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-3 p-1 rounded-full hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gdsc-blue"
            >
              <div className="text-right hidden sm:block">
                <div className="text-sm font-semibold text-gray-700 leading-tight">
                  {user?.name || "Student"}
                </div>
                <div className="text-xs text-gdsc-blue font-medium">
                  {user?.role === "admin"
                    ? "Administrator"
                    : `${user?.points || 0} XP`}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gdsc-blue to-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-md">
                {user?.name ? user.name.charAt(0).toUpperCase() : "S"}
              </div>
            </button>

            {/* Dropdown */}
            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20 animate-fade-in origin-top-right">
                  <div className="px-4 py-3 border-b border-gray-50">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {user?.name || "User"}
                    </p>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {user?.email || "email@example.com"}
                    </p>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/app/profile"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gdsc-blue transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <span className="mr-3">👤</span> Profile
                    </Link>
                    <Link
                      href="/app/settings"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gdsc-blue transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <span className="mr-3">⚙️</span> Settings
                    </Link>
                  </div>
                  <div className="py-1 border-t border-gray-50">
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <span className="mr-3">🚪</span> Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="flex pt-16 h-screen overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out shadow-lg lg:shadow-none
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            lg:h-[calc(100vh-4rem)] overflow-y-auto flex flex-col
          `}
        >
          <div className="p-4 space-y-1 flex-1">
            <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 mt-4">
              Main Menu
            </p>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group
                    ${
                      isActive
                        ? "bg-blue-50 text-gdsc-blue shadow-sm"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:translate-x-1"
                    }
                  `}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span
                    className={`text-lg transition-transform ${isActive ? "scale-110" : "group-hover:scale-110"}`}
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Sidebar Footer / Monthly Goal (Only for students) */}
          {user?.role !== "admin" && (
            <div className="p-4 border-t border-gray-100 bg-gray-50/50">
              <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center justify-between">
                  Monthly Goal
                  <span className="text-gdsc-green text-xs bg-green-50 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                </h4>
                <div className="flex justify-between text-xs text-gray-500 mb-1.5 font-medium">
                  <span>Progress</span>
                  <span>750 / 1000 XP</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-gdsc-blue to-gdsc-green h-2 rounded-full transition-all duration-500"
                    style={{ width: "75%" }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-3 leading-relaxed">
                  Complete 2 more lessons to reach your goal for this month!
                </p>
              </div>

              <div className="mt-4 text-center">
                <p className="text-xs text-gray-300">© 2024 GDSC Platform</p>
              </div>
            </div>
          )}
          {user?.role === "admin" && (
            <div className="p-4 border-t border-gray-100 bg-gray-50/50">
              <div className="text-center">
                <p className="text-xs text-gray-400">Admin Mode Active</p>
                <p className="text-xs text-gray-300 mt-1">
                  © 2024 GDSC Platform
                </p>
              </div>
            </div>
          )}
        </aside>

        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-30 lg:hidden transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-8 relative scroll-smooth">
          <div className="max-w-6xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
