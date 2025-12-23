"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import Button from "@/components/ui/Button";
import VideoPlayer from "@/components/VideoPlayer";

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [course, setCourse] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedModules, setExpandedModules] = useState(new Set());
  const [completingLesson, setCompletingLesson] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchCourse();
    }
  }, [params.id]);

  const fetchCourse = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`/api/courses/${params.id}`, { headers });

      if (!res.ok) {
        if (res.status === 404) {
          setError("Course not found");
        } else {
          setError("Failed to load course");
        }
        return;
      }

      const data = await res.json();

      if (!data.course) {
        setError("Course not found");
        return;
      }

      setCourse(data.course);
      setEnrolled(data.enrolled || false);

      // Initialize expanded modules and current lesson
      const modules = data.course.modules || [];
      if (modules.length > 0) {
        setExpandedModules(new Set([modules[0].id]));

        const firstLessons = modules[0].lessons || [];
        if (firstLessons.length > 0) {
          setCurrentLesson(firstLessons[0]);
        }
      }
    } catch (err) {
      console.error("Error fetching course:", err);
      setError("Failed to load course. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      const res = await fetch(`/api/courses/${params.id}/enroll`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setEnrolled(true);
        fetchCourse();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to enroll");
      }
    } catch (err) {
      console.error("Enroll error:", err);
      alert("Failed to enroll. Please try again.");
    }
  };

  const toggleModule = (moduleId) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const handleLessonSelect = (lesson) => {
    if (!enrolled && !lesson.is_preview) {
      alert("Please enroll in the course to access this lesson.");
      return;
    }
    setCurrentLesson(lesson);
  };

  const markComplete = async (lessonId) => {
    if (completingLesson) return;

    setCompletingLesson(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/lessons/${lessonId}/complete`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.courseCompleted) {
          alert(
            `🎉 ${data.message}${data.pointsAwarded ? ` You earned ${data.pointsAwarded} points!` : ""}`,
          );
        }
        fetchCourse();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to mark lesson as complete");
      }
    } catch (err) {
      console.error("Error marking complete:", err);
      alert("Failed to mark lesson as complete");
    } finally {
      setCompletingLesson(false);
    }
  };

  // Calculate progress
  const calculateProgress = () => {
    if (!course || !course.modules)
      return { completed: 0, total: 0, percentage: 0 };

    let completed = 0;
    let total = 0;

    course.modules.forEach((module) => {
      const lessons = module.lessons || [];
      lessons.forEach((lesson) => {
        total++;
        if (lesson.completed) completed++;
      });
    });

    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[80vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gdsc-blue"></div>
        </div>
      </Layout>
    );
  }

  if (error || !course) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {error || "Course not found"}
          </h2>
          <p className="text-gray-600 mb-6">
            The course you're looking for doesn't exist or couldn't be loaded.
          </p>
          <Button onClick={() => router.push("/app/courses")}>
            ← Back to Courses
          </Button>
        </div>
      </Layout>
    );
  }

  const progress = calculateProgress();
  const modules = course.modules || [];
  const hasContent =
    modules.length > 0 && modules.some((m) => (m.lessons || []).length > 0);

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] -m-4 md:-m-8">
        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
          {/* Video/Content Area */}
          <div className="aspect-video bg-gray-900 flex items-center justify-center relative">
            {currentLesson ? (
              currentLesson.video_url ? (
                <VideoPlayer
                  url={currentLesson.video_url}
                  title={currentLesson.title}
                  key={currentLesson.id}
                  className="w-full h-full"
                />
              ) : (
                <div className="text-center p-8 text-white">
                  <div className="text-6xl mb-4 opacity-50">📝</div>
                  <h3 className="text-xl font-semibold mb-2">
                    {currentLesson.title}
                  </h3>
                  <p className="text-gray-400 max-w-md mx-auto">
                    {currentLesson.content ||
                      currentLesson.description ||
                      "This lesson contains reading material."}
                  </p>
                </div>
              )
            ) : (
              <div className="text-center p-8 text-white">
                <div className="text-6xl mb-4 opacity-50">🎓</div>
                <h3 className="text-xl font-semibold mb-2">
                  Welcome to {course.title}
                </h3>
                <p className="text-gray-400">
                  {hasContent
                    ? "Select a lesson to start learning."
                    : "Course content coming soon!"}
                </p>
              </div>
            )}
          </div>

          {/* Course Info Section */}
          <div className="p-6 md:p-8 max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  {currentLesson ? currentLesson.title : course.title}
                </h1>
                {!currentLesson && (
                  <div className="flex items-center gap-4 mt-2">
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
                      <span className="text-sm text-gray-500">
                        {course.category}
                      </span>
                    )}
                    {course.points > 0 && (
                      <span className="text-sm text-gdsc-blue font-semibold">
                        +{course.points} XP
                      </span>
                    )}
                  </div>
                )}
              </div>

              {!enrolled ? (
                <Button
                  onClick={handleEnroll}
                  variant="primary"
                  size="lg"
                  className="shadow-lg"
                >
                  Enroll Now - Free
                </Button>
              ) : currentLesson ? (
                <Button
                  onClick={() => markComplete(currentLesson.id)}
                  variant={currentLesson.completed ? "success" : "primary"}
                  disabled={currentLesson.completed || completingLesson}
                  loading={completingLesson}
                >
                  {currentLesson.completed ? "✓ Completed" : "Mark as Complete"}
                </Button>
              ) : null}
            </div>

            {/* Description */}
            <div className="prose max-w-none text-gray-700">
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {currentLesson ? "Lesson Description" : "About this Course"}
              </h3>
              <p>
                {currentLesson
                  ? currentLesson.description ||
                    currentLesson.content ||
                    "No description available for this lesson."
                  : course.description || "No description available."}
              </p>
            </div>

            {/* Course Stats */}
            {!currentLesson && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg p-4 border border-gray-100">
                    <div className="text-2xl font-bold text-gdsc-blue">
                      {modules.length}
                    </div>
                    <div className="text-sm text-gray-500">Modules</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-100">
                    <div className="text-2xl font-bold text-gdsc-green">
                      {progress.total}
                    </div>
                    <div className="text-sm text-gray-500">Lessons</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-100">
                    <div className="text-2xl font-bold text-gdsc-yellow">
                      {course.points || 0}
                    </div>
                    <div className="text-sm text-gray-500">XP Points</div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-100">
                    <div className="text-2xl font-bold text-gdsc-red">
                      {course.enrolled_count || 0}
                    </div>
                    <div className="text-sm text-gray-500">Enrolled</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar - Course Content */}
        <div className="w-full lg:w-96 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-white">
            <h2 className="font-bold text-gray-900">Course Content</h2>
            {enrolled && progress.total > 0 && (
              <div className="mt-2">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span>
                    {progress.completed} / {progress.total} lessons (
                    {progress.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div
                    className="bg-gdsc-green h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {modules.length > 0 ? (
              modules.map((module, moduleIndex) => {
                const lessons = module.lessons || [];

                return (
                  <div key={module.id} className="border-b border-gray-100">
                    {/* Module Header */}
                    <button
                      onClick={() => toggleModule(module.id)}
                      className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
                    >
                      <div>
                        <h3 className="font-bold text-gray-800 text-sm">
                          {moduleIndex + 1}. {module.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {lessons.length}{" "}
                          {lessons.length === 1 ? "lesson" : "lessons"}
                        </p>
                      </div>
                      <span
                        className={`transform transition-transform duration-200 text-gray-400 ${
                          expandedModules.has(module.id) ? "rotate-180" : ""
                        }`}
                      >
                        ▼
                      </span>
                    </button>

                    {/* Lessons List */}
                    {expandedModules.has(module.id) && (
                      <div className="bg-white">
                        {lessons.length > 0 ? (
                          lessons.map((lesson, lessonIndex) => (
                            <button
                              key={lesson.id}
                              onClick={() => handleLessonSelect(lesson)}
                              className={`
                                w-full flex items-start gap-3 p-3 text-left border-l-4 transition-all
                                ${
                                  currentLesson?.id === lesson.id
                                    ? "border-gdsc-blue bg-blue-50"
                                    : "border-transparent hover:bg-gray-50"
                                }
                              `}
                            >
                              <div className="mt-0.5">
                                {enrolled || lesson.is_preview ? (
                                  lesson.completed ? (
                                    <div className="w-5 h-5 rounded-full bg-gdsc-green text-white flex items-center justify-center text-xs">
                                      ✓
                                    </div>
                                  ) : (
                                    <div
                                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs ${
                                        currentLesson?.id === lesson.id
                                          ? "border-gdsc-blue text-gdsc-blue"
                                          : "border-gray-300 text-gray-500"
                                      }`}
                                    >
                                      {lessonIndex + 1}
                                    </div>
                                  )
                                ) : (
                                  <div className="w-5 h-5 text-gray-400 flex items-center justify-center">
                                    🔒
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <p
                                  className={`text-sm ${
                                    currentLesson?.id === lesson.id
                                      ? "font-semibold text-gdsc-blue"
                                      : "text-gray-700"
                                  }`}
                                >
                                  {lesson.title}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs text-gray-500">
                                    {lesson.duration_minutes
                                      ? `${lesson.duration_minutes} min`
                                      : lesson.video_url
                                        ? "Video"
                                        : "Reading"}
                                  </span>
                                  {lesson.is_preview && !enrolled && (
                                    <span className="text-xs font-semibold text-gdsc-green bg-green-50 px-1.5 py-0.5 rounded">
                                      Preview
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          ))
                        ) : (
                          <div className="p-4 text-center text-gray-500 text-sm">
                            No lessons in this module yet.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-gray-500">
                <div className="text-4xl mb-3">📚</div>
                <p>Course content is being prepared.</p>
                <p className="text-sm mt-2">Check back soon!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
