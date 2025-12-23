/**
 * Courses API Routes
 * GET /api/courses - Get all courses (public)
 * POST /api/courses - Create a new course (admin only)
 */

import { NextResponse } from "next/server";
import { query, isDatabaseAvailable, testConnection } from "@/lib/db";
import { getAuthUser, errorResponse, successResponse } from "@/lib/api-helpers";

// Mock data for when database is unavailable - using UUIDs for consistency
const MOCK_COURSES = [
  {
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
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    title: "Advanced React Patterns",
    description:
      "Master advanced React concepts including hooks, context, performance optimization, and modern state management.",
    category: "Web Development",
    difficulty: "advanced",
    points: 200,
    enrolled_count: 28,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
  },
  {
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
  },
  {
    id: "00000000-0000-0000-0000-000000000004",
    title: "Cloud Computing with Google Cloud",
    description:
      "Get hands-on experience with Google Cloud Platform services including Compute Engine, Cloud Storage, and BigQuery.",
    category: "Cloud",
    difficulty: "intermediate",
    points: 175,
    enrolled_count: 34,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
  },
  {
    id: "00000000-0000-0000-0000-000000000005",
    title: "Mobile App Development with Flutter",
    description:
      "Build beautiful, natively compiled applications for mobile from a single codebase using Flutter and Dart.",
    category: "Mobile Development",
    difficulty: "intermediate",
    points: 180,
    enrolled_count: 41,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
  },
  {
    id: "00000000-0000-0000-0000-000000000006",
    title: "Machine Learning Fundamentals",
    description:
      "Introduction to machine learning concepts, algorithms, and practical applications using Python and scikit-learn.",
    category: "Data Science",
    difficulty: "advanced",
    points: 250,
    enrolled_count: 56,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_mock: true,
  },
];

// GET /api/courses - Get all courses (public - no auth required)
export async function GET(request) {
  try {
    // Try to query the database
    const result = await query(`
      SELECT
        c.id,
        c.title,
        c.description,
        c.category,
        c.difficulty,
        c.points,
        c.created_at,
        c.updated_at,
        COALESCE(COUNT(DISTINCT ce.user_id), 0)::integer as enrolled_count
      FROM courses c
      LEFT JOIN course_enrollments ce ON c.id = ce.course_id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);

    return successResponse({
      courses: result.rows || [],
      source: "database",
    });
  } catch (error) {
    console.error("Get courses error:", error.message);

    // Check if this is a "no database" error or connection error
    if (
      error.code === "NO_DATABASE" ||
      error.code === "ECONNREFUSED" ||
      error.code === "ENOTFOUND" ||
      error.message.includes("does not exist") ||
      error.message.includes("relation") ||
      error.message.includes("connect")
    ) {
      console.log("Database unavailable - returning mock course data");
      return successResponse({
        courses: MOCK_COURSES,
        source: "mock",
        warning: "Database is not available. Showing sample courses.",
      });
    }

    // For other errors, still return mock data but log the error
    console.error("Unexpected database error:", error);
    return successResponse({
      courses: MOCK_COURSES,
      source: "mock",
      warning: "Could not fetch courses from database.",
    });
  }
}

// POST /api/courses - Create a new course (admin only)
export async function POST(request) {
  try {
    // Check authentication
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required. Please log in.", 401);
    }

    // Only admin can create courses
    if (user.role !== "admin") {
      return errorResponse("Only administrators can create courses.", 403);
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return errorResponse("Invalid request body", 400);
    }

    const { title, description, category, difficulty, points } = body;

    // Validate required fields
    if (!title || typeof title !== "string" || title.trim() === "") {
      return errorResponse("Course title is required", 400);
    }

    if (
      !description ||
      typeof description !== "string" ||
      description.trim() === ""
    ) {
      return errorResponse("Course description is required", 400);
    }

    // Validate difficulty if provided
    const validDifficulties = ["beginner", "intermediate", "advanced"];
    const courseDifficulty = difficulty || "beginner";
    if (!validDifficulties.includes(courseDifficulty)) {
      return errorResponse(
        "Difficulty must be beginner, intermediate, or advanced",
        400,
      );
    }

    // Validate points if provided
    const coursePoints = parseInt(points) || 0;
    if (coursePoints < 0) {
      return errorResponse("Points cannot be negative", 400);
    }

    // Insert the course into database
    const result = await query(
      `INSERT INTO courses (title, description, category, difficulty, points)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        title.trim(),
        description.trim(),
        category ? category.trim() : null,
        courseDifficulty,
        coursePoints,
      ],
    );

    if (!result.rows || result.rows.length === 0) {
      return errorResponse("Failed to create course", 500);
    }

    const course = result.rows[0];

    // Create a default module for the course
    try {
      await query(
        `INSERT INTO modules (course_id, title, description, order_index)
         VALUES ($1, 'Main Content', 'Course lessons and materials', 0)`,
        [course.id],
      );
    } catch (moduleError) {
      console.error("Error creating default module:", moduleError.message);
      // Don't fail the request if module creation fails
      // The course was still created successfully
    }

    return successResponse(
      {
        course,
        message: "Course created successfully",
      },
      201,
    );
  } catch (error) {
    console.error("Create course error:", error);

    // Handle specific database errors
    if (error.code === "NO_DATABASE") {
      return errorResponse(
        "Database is not configured. Please contact the administrator.",
        503,
      );
    }

    if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
      return errorResponse(
        "Cannot connect to database. Please try again later.",
        503,
      );
    }

    if (error.code === "23505") {
      // Unique violation
      return errorResponse("A course with this title already exists", 409);
    }

    if (error.code === "42P01") {
      // Undefined table
      return errorResponse(
        "Database tables are not set up. Please run migrations.",
        503,
      );
    }

    return errorResponse(
      "Failed to create course. Please try again later.",
      500,
    );
  }
}
