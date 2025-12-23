"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import Link from "next/link";

export default function AdminCourseEditPage() {
  const params = useParams();
  const router = useRouter();
  const [course, setCourse] = useState({
    title: "",
    description: "",
    category: "",
    difficulty: "beginner",
    points: 0,
  });
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (params.id !== "new") {
      fetchCourse();
    } else {
      setLoading(false);
    }
  }, [params.id]);

  const fetchCourse = async () => {
    try {
      const token = localStorage.getItem("token");
      let res = await fetch(`/api/admin/courses/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        res = await fetch(`/api/courses/${params.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (!res.ok) {
        throw new Error("Failed to fetch course");
      }

      const data = await res.json();
      setCourse(data.course || data);
      setLessons(data.lessons || []);
    } catch (error) {
      console.error("Error:", error);
      setMessage({ type: "error", text: "Failed to load course data" });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCourse = async () => {
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const token = localStorage.getItem("token");
      const isNew = params.id === "new";
      const url = isNew ? "/api/courses" : `/api/courses/${params.id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(course),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: "success", text: "Course saved successfully!" });
        if (isNew && data.course) {
          router.push(`/admin/courses/${data.course.id}/edit`);
        }
      } else {
        setMessage({
          type: "error",
          text: data.error || "Failed to save course",
        });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Error saving course" });
    } finally {
      setSaving(false);
    }
  };

  const handleAddLesson = () => {
    setEditingLesson({
      title: "",
      description: "",
      video_url: "",
      duration_minutes: 0,
      order_index: lessons.length,
      is_preview: false,
    });
    setShowLessonModal(true);
  };

  const handleEditLesson = (lesson) => {
    setEditingLesson({ ...lesson });
    setShowLessonModal(true);
  };

  const handleSaveLesson = async () => {
    try {
      const token = localStorage.getItem("token");
      const url = editingLesson.id
        ? `/api/admin/lessons/${editingLesson.id}`
        : "/api/admin/lessons";
      const method = editingLesson.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...editingLesson, course_id: params.id }),
      });

      if (res.ok) {
        setMessage({ type: "success", text: "Lesson saved successfully!" });
        setShowLessonModal(false);
        fetchCourse();
      } else {
        const data = await res.json();
        setMessage({
          type: "error",
          text: data.error || "Failed to save lesson",
        });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Error saving lesson" });
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!confirm("Delete this lesson?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/admin/lessons/${lessonId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setMessage({ type: "success", text: "Lesson deleted" });
        fetchCourse();
      } else {
        setMessage({ type: "error", text: "Failed to delete lesson" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Error deleting lesson" });
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gdsc-blue"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Link
                href="/admin/courses"
                className="hover:text-gdsc-blue transition-colors"
              >
                Courses
              </Link>
              <span>/</span>
              <span className="text-gray-700">
                {params.id === "new" ? "New Course" : "Edit"}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">
              {params.id === "new" ? "Create New Course" : "Edit Course"}
            </h1>
          </div>
          <Link
            href="/admin/courses"
            className="px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ← Back to Courses
          </Link>
        </div>

        {message.text && (
          <div
            className={`p-4 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Course Details */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold mb-6 text-gray-900">
            Course Details
          </h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                value={course.title || ""}
                onChange={(e) =>
                  setCourse({ ...course, title: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all"
                placeholder="Enter course title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={course.description || ""}
                onChange={(e) =>
                  setCourse({ ...course, description: e.target.value })
                }
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all resize-none"
                placeholder="Describe what students will learn"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <input
                  type="text"
                  value={course.category || ""}
                  onChange={(e) =>
                    setCourse({ ...course, category: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all"
                  placeholder="e.g., Web Development"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Difficulty
                </label>
                <select
                  value={course.difficulty || "beginner"}
                  onChange={(e) =>
                    setCourse({ ...course, difficulty: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all bg-white"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Points (XP)
                </label>
                <input
                  type="number"
                  value={course.points || 0}
                  onChange={(e) =>
                    setCourse({
                      ...course,
                      points: parseInt(e.target.value) || 0,
                    })
                  }
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <button
                onClick={handleSaveCourse}
                disabled={saving}
                className="px-6 py-2 bg-gdsc-blue text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
              >
                {saving ? "Saving..." : "Save Course"}
              </button>
            </div>
          </div>
        </div>

        {/* Lessons */}
        {params.id !== "new" && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Course Lessons
              </h2>
              <button
                onClick={handleAddLesson}
                className="px-4 py-2 bg-gdsc-green text-white rounded-lg hover:bg-green-600 transition-all shadow-md"
              >
                + Add Lesson
              </button>
            </div>

            {lessons.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <div className="text-4xl mb-3">📝</div>
                <p className="text-gray-500 mb-4">
                  No lessons yet. Add your first lesson!
                </p>
                <button
                  onClick={handleAddLesson}
                  className="text-gdsc-blue hover:text-blue-700 font-medium"
                >
                  + Add Lesson
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {lessons.map((lesson, index) => (
                  <div
                    key={lesson.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 hover:border-gray-300 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-gdsc-blue text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                          {index + 1}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {lesson.title}
                          </h3>
                          {(lesson.description || lesson.content) && (
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {lesson.description || lesson.content}
                            </p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                            {(lesson.duration_minutes || lesson.duration) && (
                              <span className="flex items-center gap-1">
                                🕐 {lesson.duration_minutes || lesson.duration}{" "}
                                min
                              </span>
                            )}
                            {lesson.video_url && (
                              <span className="flex items-center gap-1">
                                📹 Has Video
                              </span>
                            )}
                            {lesson.is_preview && (
                              <span className="text-gdsc-green font-medium">
                                Preview
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleEditLesson(lesson)}
                          className="text-gdsc-blue hover:text-blue-700 font-medium text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteLesson(lesson.id)}
                          className="text-red-600 hover:text-red-700 font-medium text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lesson Modal */}
      {showLessonModal && editingLesson && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowLessonModal(false)}
          />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-6 text-gray-900">
                {editingLesson.id ? "Edit Lesson" : "Add New Lesson"}
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lesson Title *
                  </label>
                  <input
                    type="text"
                    value={editingLesson.title || ""}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        title: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all"
                    placeholder="e.g., Introduction to React"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={
                      editingLesson.description || editingLesson.content || ""
                    }
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        description: e.target.value,
                      })
                    }
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all resize-none"
                    placeholder="Describe what this lesson covers"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video URL
                  </label>
                  <input
                    type="url"
                    value={editingLesson.video_url || ""}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        video_url: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all"
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Supported: YouTube, Vimeo, Google Drive, or direct video
                    URLs (.mp4, .webm)
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration (minutes)
                    </label>
                    <input
                      type="number"
                      value={
                        editingLesson.duration_minutes ||
                        editingLesson.duration ||
                        0
                      }
                      onChange={(e) =>
                        setEditingLesson({
                          ...editingLesson,
                          duration_minutes: parseInt(e.target.value) || 0,
                        })
                      }
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gdsc-blue focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  <div className="flex items-center pt-8">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingLesson.is_preview || false}
                        onChange={(e) =>
                          setEditingLesson({
                            ...editingLesson,
                            is_preview: e.target.checked,
                          })
                        }
                        className="w-4 h-4 text-gdsc-blue border-gray-300 rounded focus:ring-gdsc-blue"
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        Free Preview
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
                <button
                  onClick={handleSaveLesson}
                  className="flex-1 px-4 py-2 bg-gdsc-blue text-white rounded-lg hover:bg-blue-600 transition-all font-medium"
                >
                  Save Lesson
                </button>
                <button
                  onClick={() => setShowLessonModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
