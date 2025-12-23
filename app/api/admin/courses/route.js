/**
 * Admin Courses API Routes
 * GET /api/admin/courses - Get all courses (admin)
 * POST /api/admin/courses - Create a new course (admin)
 */

import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAuthUser, errorResponse, successResponse } from "@/lib/api-helpers";

// GET /api/admin/courses - Get all courses with stats
export async function GET(request) {
  try {
    // Check authentication
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    if (user.role !== "admin") {
      return errorResponse("Admin access required", 403);
    }

    const result = await query(`
      SELECT
        c.*,
        COALESCE(COUNT(DISTINCT ce.user_id), 0)::integer as enrolled_count,
        COALESCE(COUNT(DISTINCT m.id), 0)::integer as module_count,
        COALESCE((
          SELECT COUNT(*)
          FROM lessons l
          JOIN modules m2 ON l.module_id = m2.id
          WHERE m2.course_id = c.id
        ), 0)::integer as lesson_count
      FROM courses c
      LEFT JOIN course_enrollments ce ON c.id = ce.course_id
      LEFT JOIN modules m ON c.id = m.course_id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);

    return successResponse({
      courses: result.rows || [],
      count: result.rows?.length || 0,
    });
  } catch (error) {
    console.error("Get admin courses error:", error.message);

    // Handle specific database errors
    if (error.code === "NO_DATABASE") {
      return errorResponse(
        "Database is not configured. Please set DATABASE_URL.",
        503,
      );
    }

    if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
      return errorResponse(
        "Cannot connect to database. Please check your database connection.",
        503,
      );
    }

    if (error.code === "42P01") {
      // undefined_table
      return errorResponse(
        "Database tables not found. Please run database migrations.",
        503,
      );
    }

    return errorResponse("Failed to fetch courses", 500);
  }
}

// POST /api/admin/courses - Create a new course
export async function POST(request) {
  try {
    // Check authentication
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    if (user.role !== "admin") {
      return errorResponse("Admin access required", 403);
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

    // Insert the course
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
      // Don't fail - the course was still created
    }

    return successResponse(
      {
        course,
        message: "Course created successfully",
      },
      201,
    );
  } catch (error) {
    console.error("Create admin course error:", error.message);

    // Handle specific database errors
    if (error.code === "NO_DATABASE") {
      return errorResponse(
        "Database is not configured. Please set DATABASE_URL.",
        503,
      );
    }

    if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
      return errorResponse(
        "Cannot connect to database. Please check your database connection.",
        503,
      );
    }

    if (error.code === "42P01") {
      // undefined_table
      return errorResponse(
        "Database tables not found. Please run database migrations.",
        503,
      );
    }

    if (error.code === "23505") {
      // unique_violation
      return errorResponse("A course with this title already exists", 409);
    }

    return errorResponse("Failed to create course", 500);
  }
}
