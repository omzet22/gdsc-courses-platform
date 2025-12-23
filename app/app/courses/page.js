"use client";

import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Layout from "@/components/Layout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import Link from "next/link";

export default function CoursesPage() {
  const searchParams = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState("grid");

  // Initialize search term from URL parameter
  useEffect(() => {
    const urlSearch = searchParams.get("search");
    if (urlSearch) {
      setSearchTerm(urlSearch);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/courses", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        throw new Error("Failed to fetch courses");
      }

      const data = await res.json();
      setCourses(data.courses || []);
    } catch (err) {
      console.error("Error fetching courses:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set();
    courses.forEach((course) => {
      if (course.category) cats.add(course.category);
    });
    return ["all", ...Array.from(cats).sort()];
  }, [courses]);

  // Get unique difficulties
  const difficulties = useMemo(() => {
    const diffs = new Set();
    courses.forEach((course) => {
      if (course.difficulty) diffs.add(course.difficulty);
    });
    return ["all", ...Array.from(diffs).sort()];
  }, [courses]);

  // Filter and sort courses
  const filteredCourses = useMemo(() => {
    let filtered = [...courses];

    // Search filter
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (course) =>
          course.title?.toLowerCase().includes(search) ||
          course.description?.toLowerCase().includes(search) ||
          course.category?.toLowerCase().includes(search),
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (course) =>
          course.category?.toLowerCase() === selectedCategory.toLowerCase(),
      );
    }

    // Difficulty filter
    if (selectedDifficulty !== "all") {
      filtered = filtered.filter(
        (course) =>
          course.difficulty?.toLowerCase() === selectedDifficulty.toLowerCase(),
      );
    }

    // Sort
    switch (sortBy) {
      case "newest":
        filtered.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        );
        break;
      case "oldest":
        filtered.sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at),
        );
        break;
      case "title":
        filtered.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        break;
      case "points-high":
        filtered.sort((a, b) => (b.points || 0) - (a.points || 0));
        break;
      case "points-low":
        filtered.sort((a, b) => (a.points || 0) - (b.points || 0));
        break;
      case "popular":
        filtered.sort(
          (a, b) => (b.enrolled_count || 0) - (a.enrolled_count || 0),
        );
        break;
      default:
        break;
    }

    return filtered;
  }, [courses, searchTerm, selectedCategory, selectedDifficulty, sortBy]);

  // Pagination
  const itemsPerPage = 12;
  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);
  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCourses.slice(start, start + itemsPerPage);
  }, [filteredCourses, currentPage]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedDifficulty, sortBy]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSelectedDifficulty("all");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchTerm ||
    selectedCategory !== "all" ||
    selectedDifficulty !== "all" ||
    sortBy !== "newest";

  if (loading) {
    return (
      <Layout>
        <div className="space-y-6">
          <Skeleton variant="title" className="h-10 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} variant="card" className="h-64" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Card className="text-center p-12">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Failed to Load Courses
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={fetchCourses}>Try Again</Button>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Courses</h1>
            <p className="text-gray-600 mt-1">
              {filteredCourses.length}{" "}
              {filteredCourses.length === 1 ? "course" : "courses"} available
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
            >
              {viewMode === "grid" ? "📋 List" : "⊞ Grid"}
            </Button>
            <Button variant="outline" size="sm" onClick={fetchCourses}>
              🔄 Refresh
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="p-4" hover={false}>
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search courses by title, description, or category..."
                className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all"
              />
              <svg
                className="absolute left-4 top-3.5 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all bg-white"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "all" ? "All Categories" : cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Difficulty Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Difficulty
                </label>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all bg-white"
                >
                  {difficulties.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff === "all"
                        ? "All Levels"
                        : diff.charAt(0).toUpperCase() + diff.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all bg-white"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="title">Title (A-Z)</option>
                  <option value="points-high">Points (High-Low)</option>
                  <option value="points-low">Points (Low-High)</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>

              {/* Clear Filters */}
              <div className="flex items-end">
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="w-full"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Results */}
        {filteredCourses.length === 0 ? (
          <Card className="text-center p-12" hover={false}>
            <div className="text-4xl mb-4">🔍</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              No Courses Found
            </h2>
            <p className="text-gray-600 mb-4">
              {courses.length === 0
                ? "No courses have been created yet."
                : "Try adjusting your search or filters."}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </Card>
        ) : (
          <>
            {/* Grid View */}
            {viewMode === "grid" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedCourses.map((course) => (
                  <Link
                    key={course.id}
                    href={`/app/courses/${course.id}`}
                    className="block"
                  >
                    <Card hover className="h-full">
                      <div className="flex items-start justify-between mb-4">
                        <h2 className="text-xl font-bold text-gray-800 line-clamp-2">
                          {course.title}
                        </h2>
                        <span className="text-2xl flex-shrink-0">📚</span>
                      </div>
                      <p className="text-gray-600 mb-4 line-clamp-3">
                        {course.description}
                      </p>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-1 rounded text-xs font-semibold ${
                                course.difficulty === "beginner"
                                  ? "bg-green-100 text-green-700"
                                  : course.difficulty === "intermediate"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-red-100 text-red-700"
                              }`}
                            >
                              {course.difficulty || "beginner"}
                            </span>
                            {course.category && (
                              <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                {course.category}
                              </span>
                            )}
                          </div>
                          <span className="text-gdsc-blue font-bold text-sm">
                            +{course.points || 0} pts
                          </span>
                        </div>
                        {course.enrolled_count > 0 && (
                          <div className="flex items-center text-sm text-gray-600">
                            <svg
                              className="w-4 h-4 mr-1"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                            </svg>
                            {course.enrolled_count} enrolled
                          </div>
                        )}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}

            {/* List View */}
            {viewMode === "list" && (
              <div className="space-y-4">
                {paginatedCourses.map((course) => (
                  <Link
                    key={course.id}
                    href={`/app/courses/${course.id}`}
                    className="block"
                  >
                    <Card hover className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="text-4xl flex-shrink-0">📚</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <h2 className="text-xl font-bold text-gray-800">
                              {course.title}
                            </h2>
                            <span className="text-gdsc-blue font-bold flex-shrink-0">
                              +{course.points || 0} pts
                            </span>
                          </div>
                          <p className="text-gray-600 mb-3 line-clamp-2">
                            {course.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-sm">
                            <span
                              className={`px-2 py-1 rounded text-xs font-semibold ${
                                course.difficulty === "beginner"
                                  ? "bg-green-100 text-green-700"
                                  : course.difficulty === "intermediate"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-red-100 text-red-700"
                              }`}
                            >
                              {course.difficulty || "beginner"}
                            </span>
                            {course.category && (
                              <span className="text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                {course.category}
                              </span>
                            )}
                            {course.enrolled_count > 0 && (
                              <span className="text-gray-600">
                                👥 {course.enrolled_count} enrolled
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      if (totalPages <= 7) return true;
                      if (page === 1 || page === totalPages) return true;
                      if (Math.abs(page - currentPage) <= 1) return true;
                      return false;
                    })
                    .map((page, index, array) => {
                      const showEllipsis =
                        index > 0 && page - array[index - 1] > 1;
                      return (
                        <span key={page} className="flex items-center">
                          {showEllipsis && (
                            <span className="px-2 text-gray-400">...</span>
                          )}
                          <button
                            onClick={() => setCurrentPage(page)}
                            className={`w-10 h-10 rounded-lg font-medium transition-all ${
                              currentPage === page
                                ? "bg-gdsc-blue text-white"
                                : "hover:bg-gray-100 text-gray-600"
                            }`}
                          >
                            {page}
                          </button>
                        </span>
                      );
                    })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next →
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
