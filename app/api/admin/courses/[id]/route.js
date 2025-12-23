/**
 * Admin Single Course API Routes
 * GET /api/admin/courses/[id] - Get course details with lessons
 * PUT /api/admin/courses/[id] - Update course
 * DELETE /api/admin/courses/[id] - Delete course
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

// GET /api/admin/courses/[id] - Get course with modules and lessons
export async function GET(request, { params }) {
  try {
    // Check authentication
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    if (user.role !== "admin") {
      return errorResponse("Admin access required", 403);
    }

    const { id } = params;

    // Validate ID
    if (!id) {
      return errorResponse("Course ID is required", 400);
    }

    if (!isValidUUID(id)) {
      return errorResponse("Invalid course ID format", 400);
    }

    // Get course details
    const courseResult = await query(
      `SELECT c.*,
        COALESCE((SELECT COUNT(*) FROM course_enrollments WHERE course_id = c.id), 0)::integer as enrolled_count
       FROM courses c
       WHERE c.id = $1`,
      [id],
    );

    if (!courseResult.rows || courseResult.rows.length === 0) {
      return errorResponse("Course not found", 404);
    }

    const course = courseResult.rows[0];

    // Get modules for this course
    const modulesResult = await query(
      `SELECT * FROM modules WHERE course_id = $1 ORDER BY order_index ASC`,
      [id],
    );

    const modules = modulesResult.rows || [];

    // Get lessons for all modules
    let lessons = [];
    if (modules.length > 0) {
      const moduleIds = modules.map((m) => m.id);
      const lessonsResult = await query(
        `SELECT * FROM lessons WHERE module_id = ANY($1::uuid[]) ORDER BY order_index ASC`,
        [moduleIds],
      );
      lessons = lessonsResult.rows || [];

      // Group lessons by module
      modules.forEach((module) => {
        module.lessons = lessons.filter((l) => l.module_id === module.id);
      });
    }

    // Get assignments for this course
    const assignmentsResult = await query(
      `SELECT * FROM assignments WHERE course_id = $1 ORDER BY order_index ASC, created_at ASC`,
      [id],
    );

    course.modules = modules;
    course.assignments = assignmentsResult.rows || [];

    return successResponse({
      course,
      modules,
      lessons,
    });
  } catch (error) {
    console.error("Get admin course error:", error.message);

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
      return errorResponse(
        "Database tables not found. Please run database migrations.",
        503,
      );
    }

    return errorResponse("Failed to fetch course details", 500);
  }
}

// PUT /api/admin/courses/[id] - Update course
export async function PUT(request, { params }) {
  try {
    // Check authentication
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    if (user.role !== "admin") {
      return errorResponse("Admin access required", 403);
    }

    const { id } = params;

    // Validate ID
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

    const { title, description, category, difficulty, points } = body;

    // Check if course exists
    const existingCourse = await query("SELECT id FROM courses WHERE id = $1", [
      id,
    ]);

    if (!existingCourse.rows || existingCourse.rows.length === 0) {
      return errorResponse("Course not found", 404);
    }

    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (title !== undefined && title !== null) {
      if (typeof title !== "string" || title.trim() === "") {
        return errorResponse("Title cannot be empty", 400);
      }
      updateFields.push(`title = $${paramCount}`);
      updateValues.push(title.trim());
      paramCount++;
    }

    if (description !== undefined && description !== null) {
      if (typeof description !== "string" || description.trim() === "") {
        return errorResponse("Description cannot be empty", 400);
      }
      updateFields.push(`description = $${paramCount}`);
      updateValues.push(description.trim());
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

    // Add updated_at
    updateFields.push("updated_at = CURRENT_TIMESTAMP");
    updateValues.push(id);

    // Update course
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
    console.error("Update admin course error:", error.message);

    if (error.code === "NO_DATABASE") {
      return errorResponse("Database is not configured", 503);
    }

    if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
      return errorResponse("Cannot connect to database", 503);
    }

    if (error.code === "42P01") {
      return errorResponse("Database tables not found", 503);
    }

    return errorResponse("Failed to update course", 500);
  }
}

// DELETE /api/admin/courses/[id] - Delete course
export async function DELETE(request, { params }) {
  try {
    // Check authentication
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    if (user.role !== "admin") {
      return errorResponse("Admin access required", 403);
    }

    const { id } = params;

    // Validate ID
    if (!id) {
      return errorResponse("Course ID is required", 400);
    }

    if (!isValidUUID(id)) {
      return errorResponse("Invalid course ID format", 400);
    }

    // Check if course exists
    const existingCourse = await query(
      "SELECT id, title FROM courses WHERE id = $1",
      [id],
    );

    if (!existingCourse.rows || existingCourse.rows.length === 0) {
      return errorResponse("Course not found", 404);
    }

    const courseTitle = existingCourse.rows[0].title;

    // Delete course (cascade will handle related records like modules, lessons, enrollments)
    await query("DELETE FROM courses WHERE id = $1", [id]);

    return successResponse({
      message: `Course "${courseTitle}" deleted successfully`,
    });
  } catch (error) {
    console.error("Delete admin course error:", error.message);

    if (error.code === "NO_DATABASE") {
      return errorResponse("Database is not configured", 503);
    }

    if (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND") {
      return errorResponse("Cannot connect to database", 503);
    }

    if (error.code === "42P01") {
      return errorResponse("Database tables not found", 503);
    }

    return errorResponse("Failed to delete course", 500);
  }
}
