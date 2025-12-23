"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import Link from "next/link";

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState({
    points: 0,
    coursesEnrolled: 0,
    assignmentsCompleted: 0,
    eventsAttended: 0,
  });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const userStr = localStorage.getItem("user");

        if (userStr) {
          const userData = JSON.parse(userStr);
          setUser(userData);
          // In a real app, we would fetch these stats from an API
          setStats({
            points: userData.points || 0,
            coursesEnrolled: 3, // Mock data
            assignmentsCompleted: 12, // Mock data
            eventsAttended: 2, // Mock data
          });
        }
      } catch (error) {
        console.error("Error loading dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gdsc-blue"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back,{" "}
          <span className="text-gdsc-blue">{user?.name || "Student"}</span>! 👋
        </h1>
        <p className="text-gray-600 mt-2">
          Here's what's happening with your learning journey today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Points Card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <span className="text-6xl">🏆</span>
          </div>
          <div className="relative z-10">
            <div className="text-sm font-medium text-gray-500 mb-1">
              Total Points
            </div>
            <div className="text-3xl font-bold text-gray-900">
              {stats.points}
            </div>
            <div className="mt-2 text-xs font-medium text-green-600 bg-green-50 inline-block px-2 py-1 rounded">
              +120 this week
            </div>
          </div>
        </div>

        {/* Courses Card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <span className="text-6xl">📚</span>
          </div>
          <div className="relative z-10">
            <div className="text-sm font-medium text-gray-500 mb-1">
              Courses Enrolled
            </div>
            <div className="text-3xl font-bold text-gray-900">
              {stats.coursesEnrolled}
            </div>
            <div className="mt-2 text-xs font-medium text-blue-600 bg-blue-50 inline-block px-2 py-1 rounded">
              2 in progress
            </div>
          </div>
        </div>

        {/* Assignments Card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <span className="text-6xl">✅</span>
          </div>
          <div className="relative z-10">
            <div className="text-sm font-medium text-gray-500 mb-1">
              Assignments
            </div>
            <div className="text-3xl font-bold text-gray-900">
              {stats.assignmentsCompleted}
            </div>
            <div className="mt-2 text-xs font-medium text-gray-500">
              Avg. score: 92%
            </div>
          </div>
        </div>

        {/* Events Card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <span className="text-6xl">📅</span>
          </div>
          <div className="relative z-10">
            <div className="text-sm font-medium text-gray-500 mb-1">
              Events Attended
            </div>
            <div className="text-3xl font-bold text-gray-900">
              {stats.eventsAttended}
            </div>
            <Link
              href="/app/events"
              className="mt-2 text-xs font-medium text-gdsc-blue hover:underline block"
            >
              View upcoming events →
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Continue Learning */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Continue Learning
            </h2>
            <Link
              href="/app/courses"
              className="text-sm font-medium text-gdsc-blue hover:text-blue-700"
            >
              View All
            </Link>
          </div>

          {/* Course Card 1 */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4 hover:border-gdsc-blue transition-colors group cursor-pointer">
            <div className="w-24 h-24 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 text-3xl">
              🐍
            </div>
            <div className="flex-1 py-1">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-gray-900 group-hover:text-gdsc-blue transition-colors">
                    Python for Data Science
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Module 3: Pandas & NumPy
                  </p>
                </div>
                <span className="text-xs font-semibold bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                  In Progress
                </span>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>65% Complete</span>
                  <span>1h 20m left</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-gdsc-blue h-full rounded-full w-[65%]"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Course Card 2 */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4 hover:border-gdsc-green transition-colors group cursor-pointer">
            <div className="w-24 h-24 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 text-3xl">
              ⚛️
            </div>
            <div className="flex-1 py-1">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-gray-900 group-hover:text-gdsc-green transition-colors">
                    React Fundamentals
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Module 1: Components & Props
                  </p>
                </div>
                <span className="text-xs font-semibold bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                  In Progress
                </span>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>20% Complete</span>
                  <span>4h 15m left</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-gdsc-green h-full rounded-full w-[20%]"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Recent Activity
            </h2>
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              {[
                {
                  action: "Completed Assignment",
                  subject: "Python Basics Quiz",
                  time: "2 hours ago",
                  icon: "📝",
                  color: "bg-blue-100 text-blue-600",
                },
                {
                  action: "Joined Course",
                  subject: "Web Development Bootcamp",
                  time: "1 day ago",
                  icon: "🎓",
                  color: "bg-green-100 text-green-600",
                },
                {
                  action: "Earned Badge",
                  subject: "Early Bird",
                  time: "2 days ago",
                  icon: "🏅",
                  color: "bg-yellow-100 text-yellow-600",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${item.color}`}
                  >
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {item.action}:{" "}
                      <span className="text-gray-600 font-normal">
                        {item.subject}
                      </span>
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Leaderboard & Upcoming */}
        <div className="space-y-6">
          {/* Leaderboard Preview */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Top Students</h3>
              <Link
                href="/app/leaderboard"
                className="text-xs font-semibold text-gdsc-blue hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="space-y-4">
              {[
                { name: "Sarah Chen", points: 2450, rank: 1, avatar: "👩🏻‍💻" },
                { name: "Alex Kumar", points: 2300, rank: 2, avatar: "👨🏽‍💻" },
                { name: "Jordan Lee", points: 2150, rank: 3, avatar: "🧑🏼‍💻" },
              ].map((student) => (
                <div
                  key={student.rank}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`
                            w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                            ${
                              student.rank === 1
                                ? "bg-yellow-100 text-yellow-700"
                                : student.rank === 2
                                  ? "bg-gray-100 text-gray-700"
                                  : "bg-orange-100 text-orange-700"
                            }
                         `}
                    >
                      {student.rank}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center text-sm">
                        {student.avatar}
                      </span>
                      <span className="text-sm font-medium text-gray-700">
                        {student.name}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-gdsc-blue">
                    {student.points} XP
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Your Rank</span>
                <span className="font-bold text-gray-900">#42</span>
              </div>
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-gradient-to-br from-gdsc-blue to-blue-600 rounded-xl p-6 text-white shadow-lg">
            <h3 className="font-bold text-lg mb-1">Upcoming Event</h3>
            <p className="text-blue-100 text-sm mb-4">Don't miss out!</p>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-4">
              <div className="text-xs font-bold text-yellow-300 mb-1">
                TOMORROW • 2:00 PM
              </div>
              <h4 className="font-bold text-lg leading-tight mb-2">
                Google Cloud Hero Study Jam
              </h4>
              <p className="text-sm text-blue-100">
                Join us for hands-on labs and earn badges.
              </p>
            </div>

            <button
              onClick={() => router.push("/app/events")}
              className="w-full bg-white text-gdsc-blue font-bold py-2 rounded-lg text-sm hover:bg-blue-50 transition-colors"
            >
              Register Now
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
