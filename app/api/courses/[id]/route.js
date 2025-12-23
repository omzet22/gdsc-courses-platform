/**
 * Single Course API Routes
 * GET /api/courses/[id] - Get course details
 * PUT /api/courses/[id] - Update course (admin only)
 * DELETE /api/courses/[id] - Delete course (admin only)
 */

import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAuthUser, errorResponse, successResponse } from "@/lib/api-helpers";

// Helper function to check if a string is a valid UUID
function isValidUUID(str) {
  if (!str || typeof str !== "string") return false;
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

// Mock course data for when database is unavailable
const MOCK_COURSES = {
  "00000000-0000-0000-0000-000000000001": {
    id: "00000000-0000-0000-0000-000000000001",
    title: "Introduction to Web Development",
    description:
      "Learn the basics of HTML, CSS, and JavaScript. Perfect for beginners who want to start their web development journey.",
    category: "Web Development",
    difficulty: "beginner",
    points: 100,
    enrolled_count: 45,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
    modules: [
      {
        id: "mod-1-1",
        title: "Getting Started",
        description: "Introduction to web development.",
        order_index: 0,
        lessons: [
          {
            id: "les-1-1-1",
            title: "Welcome to the Course",
            content: "Overview of what we will learn in this course.",
            duration_minutes: 5,
            is_preview: true,
            completed: false,
          },
          {
            id: "les-1-1-2",
            title: "How the Web Works",
            content: "Understanding client-server architecture and HTTP.",
            duration_minutes: 10,
            is_preview: true,
            completed: false,
          },
        ],
      },
      {
        id: "mod-1-2",
        title: "HTML Fundamentals",
        description: "Learn the building blocks of web pages.",
        order_index: 1,
        lessons: [
          {
            id: "les-1-2-1",
            title: "Introduction to HTML",
            content: "Understanding HTML structure and elements.",
            duration_minutes: 12,
            is_preview: false,
            completed: false,
          },
        ],
      },
    ],
    assignments: [],
  },
  "00000000-0000-0000-0000-000000000002": {
    id: "00000000-0000-0000-0000-000000000002",
    title: "Advanced React Patterns",
    description:
      "Master advanced React concepts including hooks, context, and performance optimization.",
    category: "Web Development",
    difficulty: "advanced",
    points: 200,
    enrolled_count: 28,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
    modules: [
      {
        id: "mod-2-1",
        title: "Advanced Hooks",
        description: "Deep dive into React hooks.",
        order_index: 0,
        lessons: [
          {
            id: "les-2-1-1",
            title: "useReducer Deep Dive",
            content: "Managing complex state with useReducer.",
            duration_minutes: 20,
            is_preview: true,
            completed: false,
          },
        ],
      },
    ],
    assignments: [],
  },
  "00000000-0000-0000-0000-000000000003": {
    id: "00000000-0000-0000-0000-000000000003",
    title: "Python for Data Science",
    description:
      "Learn Python programming and data analysis with pandas, numpy, and visualization libraries.",
    category: "Data Science",
    difficulty: "intermediate",
    points: 150,
    enrolled_count: 62,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
    modules: [
      {
        id: "mod-3-1",
        title: "Python Basics",
        description: "Python fundamentals for data science.",
        order_index: 0,
        lessons: [
          {
            id: "les-3-1-1",
            title: "Python Setup",
            content: "Setting up Jupyter and Anaconda.",
            duration_minutes: 15,
            is_preview: true,
            completed: false,
          },
        ],
      },
    ],
    assignments: [],
  },
  "00000000-0000-0000-0000-000000000004": {
    id: "00000000-0000-0000-0000-000000000004",
    title: "Cloud Computing with Google Cloud",
    description: "Get hands-on experience with Google Cloud Platform services.",
    category: "Cloud",
    difficulty: "intermediate",
    points: 175,
    enrolled_count: 34,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
    modules: [],
    assignments: [],
  },
  "00000000-0000-0000-0000-000000000005": {
    id: "00000000-0000-0000-0000-000000000005",
    title: "Mobile App Development with Flutter",
    description:
      "Build beautiful, natively compiled applications for mobile from a single codebase.",
    category: "Mobile Development",
    difficulty: "intermediate",
    points: 180,
    enrolled_count: 41,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
    modules: [],
    assignments: [],
  },
  "00000000-0000-0000-0000-000000000006": {
    id: "00000000-0000-0000-0000-000000000006",
    title: "Machine Learning Fundamentals",
    description:
      "Introduction to machine learning concepts, algorithms, and practical applications.",
    category: "Data Science",
    difficulty: "advanced",
    points: 250,
    enrolled_count: 56,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
    modules: [],
    assignments: [],
  },
};

// GET /api/courses/[id] - Get course details with modules, lessons, and assignments
export async function GET(request, { params }) {
  try {
    const { id } = params;

    // Check if this is a mock course ID first
    const mockCourse = MOCK_COURSES[id];

    // Validate that id is provided
    if (!id) {
      return errorResponse("Course ID is required", 400);
    }

    // Validate UUID format - if not valid, check mock data
    if (!isValidUUID(id)) {
      if (mockCourse) {
        return successResponse({
          course: mockCourse,
          enrolled: false,
          source: "mock",
        });
      }
      return errorResponse("Invalid course ID format", 400);
    }

    // Try to get user for enrollment status
    const user = getAuthUser(request);

    // Query database for course
    const courseResult = await query(
      `SELECT c.*,
        COALESCE((SELECT COUNT(*) FROM course_enrollments WHERE course_id = c.id), 0)::integer as enrolled_count
       FROM courses c
       WHERE c.id = $1`,
      [id],
    );

    // If course not found in database
    if (!courseResult.rows || courseResult.rows.length === 0) {
      // Check if it's a mock course
      if (mockCourse) {
        return successResponse({
          course: mockCourse,
          enrolled: false,
          source: "mock",
        });
      }
      return errorResponse("Course not found", 404);
    }

    const course = courseResult.rows[0];

    // Get modules for this course
    const modulesResult = await query(
      `SELECT * FROM modules
       WHERE course_id = $1
       ORDER BY order_index ASC`,
      [id],
    );
    const modules = modulesResult.rows || [];

    // Get lessons for these modules
    if (modules.length > 0) {
      const moduleIds = modules.map((m) => m.id);

      let lessonsQuery;
      let lessonsParams;

      if (user) {
        // Include completion status for authenticated users
        lessonsQuery = `
          SELECT l.*,
            COALESCE(lp.completed, false) as completed
          FROM lessons l
          LEFT JOIN lesson_progress lp ON l.id = lp.lesson_id AND lp.user_id = $2
          WHERE l.module_id = ANY($1::uuid[])
          ORDER BY l.order_index ASC`;
        lessonsParams = [moduleIds, user.id];
      } else {
        lessonsQuery = `
          SELECT l.*, false as completed
          FROM lessons l
          WHERE l.module_id = ANY($1::uuid[])
          ORDER BY l.order_index ASC`;
        lessonsParams = [moduleIds];
      }

      const lessonsResult = await query(lessonsQuery, lessonsParams);
      const lessons = lessonsResult.rows || [];

      // Group lessons by module
      modules.forEach((module) => {
        module.lessons = lessons.filter((l) => l.module_id === module.id);
      });
    }

    course.modules = modules;

    // Get assignments for this course
    let assignmentsQuery;
    let assignmentsParams;

    if (user) {
      assignmentsQuery = `
        SELECT a.*,
          CASE WHEN asub.id IS NOT NULL THEN true ELSE false END as completed
        FROM assignments a
        LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.user_id = $2
        WHERE a.course_id = $1
        ORDER BY a.order_index ASC, a.created_at ASC`;
      assignmentsParams = [id, user.id];
    } else {
      assignmentsQuery = `
        SELECT a.*, false as completed
        FROM assignments a
        WHERE a.course_id = $1
        ORDER BY a.order_index ASC, a.created_at ASC`;
      assignmentsParams = [id];
    }

    const assignmentsResult = await query(assignmentsQuery, assignmentsParams);
    course.assignments = assignmentsResult.rows || [];

    // Check enrollment status for authenticated users
    let enrolled = false;
    if (user) {
      const enrollmentResult = await query(
        "SELECT id FROM course_enrollments WHERE user_id = $1 AND course_id = $2",
        [user.id, id],
      );
      enrolled = enrollmentResult.rows && enrollmentResult.rows.length > 0;
    }

    return successResponse({
      course,
      enrolled,
      source: "database",
    });
  } catch (error) {
    console.error("Get course error:", error.message);

    const { id } = params;
    const mockCourse = MOCK_COURSES[id];

    // Handle database errors by returning mock data if available
    if (
      error.code === "NO_DATABASE" ||
      error.code === "ECONNREFUSED" ||
      error.code === "ENOTFOUND" ||
      error.code === "42P01" || // undefined_table
      error.message.includes("does not exist") ||
      error.message.includes("relation") ||
      error.message.includes("connect")
    ) {
      if (mockCourse) {
        return successResponse({
          course: mockCourse,
          enrolled: false,
          source: "mock",
          warning: "Database unavailable. Showing sample course.",
        });
      }
    }

    // Course not found and no mock available
    return errorResponse("Unable to load course. Please try again later.", 500);
  }
}

// PUT /api/courses/[id] - Update course (admin only)
export async function PUT(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    if (user.role !== "admin") {
      return errorResponse("Admin access required", 403);
    }

    const { id } = params;

    if (!id) {
      return errorResponse("Course ID is required", 400);
    }

    if (!isValidUUID(id)) {
      return errorResponse("Invalid course ID format", 400);
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return errorResponse("Invalid request body", 400);
    }

    // Check if course exists
    const courseResult = await query("SELECT * FROM courses WHERE id = $1", [
      id,
    ]);

    if (!courseResult.rows || courseResult.rows.length === 0) {
      return errorResponse("Course not found", 404);
    }

    // Build update query dynamically
    const { title, description, category, difficulty, points } = body;
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (title !== undefined && title !== null) {
      updateFields.push(`title = $${paramCount}`);
      updateValues.push(title.toString().trim());
      paramCount++;
    }

    if (description !== undefined && description !== null) {
      updateFields.push(`description = $${paramCount}`);
      updateValues.push(description.toString().trim());
      paramCount++;
    }

    if (category !== undefined) {
      updateFields.push(`category = $${paramCount}`);
      updateValues.push(category ? category.toString().trim() : null);
      paramCount++;
    }

    if (difficulty !== undefined && difficulty !== null) {
      const validDifficulties = ["beginner", "intermediate", "advanced"];
      if (!validDifficulties.includes(difficulty)) {
        return errorResponse(
          "Difficulty must be beginner, intermediate, or advanced",
          400,
        );
      }
      updateFields.push(`difficulty = $${paramCount}`);
      updateValues.push(difficulty);
      paramCount++;
    }

    if (points !== undefined && points !== null) {
      const pointsNum = parseInt(points);
      if (isNaN(pointsNum) || pointsNum < 0) {
        return errorResponse("Points must be a non-negative number", 400);
      }
      updateFields.push(`points = $${paramCount}`);
      updateValues.push(pointsNum);
      paramCount++;
    }

    if (updateFields.length === 0) {
      return errorResponse("No fields to update", 400);
    }

    // Add updated_at and id
    updateFields.push("updated_at = CURRENT_TIMESTAMP");
    updateValues.push(id);

    const result = await query(
      `UPDATE courses
       SET ${updateFields.join(", ")}
       WHERE id = $${paramCount}
       RETURNING *`,
      updateValues,
    );

    if (!result.rows || result.rows.length === 0) {
      return errorResponse("Failed to update course", 500);
    }

    return successResponse({
      course: result.rows[0],
      message: "Course updated successfully",
    });
  } catch (error) {
    console.error("Update course error:", error.message);

    if (error.code === "NO_DATABASE" || error.code === "ECONNREFUSED") {
      return errorResponse("Database is not available", 503);
    }

    if (error.code === "42P01") {
      return errorResponse("Database tables not set up", 503);
    }

    return errorResponse("Failed to update course", 500);
  }
}

// DELETE /api/courses/[id] - Delete course (admin only)
export async function DELETE(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    if (user.role !== "admin") {
      return errorResponse("Admin access required", 403);
    }

    const { id } = params;

    if (!id) {
      return errorResponse("Course ID is required", 400);
    }

    if (!isValidUUID(id)) {
      return errorResponse("Invalid course ID format", 400);
    }

    // Check if course exists
    const courseResult = await query(
      "SELECT id, title FROM courses WHERE id = $1",
      [id],
    );

    if (!courseResult.rows || courseResult.rows.length === 0) {
      return errorResponse("Course not found", 404);
    }

    const courseTitle = courseResult.rows[0].title;

    // Delete course (cascade will handle related records)
    await query("DELETE FROM courses WHERE id = $1", [id]);

    return successResponse({
      message: `Course "${courseTitle}" deleted successfully`,
    });
  } catch (error) {
    console.error("Delete course error:", error.message);

    if (error.code === "NO_DATABASE" || error.code === "ECONNREFUSED") {
      return errorResponse("Database is not available", 503);
    }

    if (error.code === "42P01") {
      return errorResponse("Database tables not set up", 503);
    }

    return errorResponse("Failed to delete course", 500);
  }
}
