/**
 * Enroll in Course API Route
 * POST /api/courses/[id]/enroll
 *
 * Enrolls the current user in a course.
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

export async function POST(request, { params }) {
  try {
    // Check authentication
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required. Please log in.", 401);
    }

    const { id: courseId } = params;

    // Validate course ID
    if (!courseId) {
      return errorResponse("Course ID is required", 400);
    }

    if (!isValidUUID(courseId)) {
      return errorResponse("Invalid course ID format", 400);
    }

    // Check if course exists
    const courseResult = await query(
      "SELECT id, title, points FROM courses WHERE id = $1",
      [courseId],
    );

    if (!courseResult.rows || courseResult.rows.length === 0) {
      return errorResponse("Course not found", 404);
    }

    const course = courseResult.rows[0];

    // Check if already enrolled
    const existingEnrollment = await query(
      "SELECT id FROM course_enrollments WHERE user_id = $1 AND course_id = $2",
      [user.id, courseId],
    );

    if (existingEnrollment.rows && existingEnrollment.rows.length > 0) {
      return errorResponse("You are already enrolled in this course", 400);
    }

    // Create enrollment
    const enrollmentResult = await query(
      `INSERT INTO course_enrollments (user_id, course_id)
       VALUES ($1, $2)
       RETURNING id, enrolled_at`,
      [user.id, courseId],
    );

    if (!enrollmentResult.rows || enrollmentResult.rows.length === 0) {
      return errorResponse("Failed to enroll in course", 500);
    }

    return successResponse({
      message: `Successfully enrolled in "${course.title}"`,
      enrollment: {
        id: enrollmentResult.rows[0].id,
        course_id: courseId,
        course_title: course.title,
        enrolled_at: enrollmentResult.rows[0].enrolled_at,
      },
    });
  } catch (error) {
    console.error("Enroll in course error:", error.message);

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

    if (error.code === "42P01") {
      // undefined_table
      return errorResponse(
        "Database tables not found. Please run database migrations.",
        503,
      );
    }

    if (error.code === "23505") {
      // unique_violation - already enrolled
      return errorResponse("You are already enrolled in this course", 400);
    }

    if (error.code === "23503") {
      // foreign_key_violation - user or course doesn't exist
      return errorResponse("Course or user not found", 404);
    }

    return errorResponse("Failed to enroll in course. Please try again.", 500);
  }
}

// DELETE /api/courses/[id]/enroll - Unenroll from course
export async function DELETE(request, { params }) {
  try {
    // Check authentication
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    const { id: courseId } = params;

    // Validate course ID
    if (!courseId) {
      return errorResponse("Course ID is required", 400);
    }

    if (!isValidUUID(courseId)) {
      return errorResponse("Invalid course ID format", 400);
    }

    // Check if enrolled
    const enrollmentResult = await query(
      "SELECT id FROM course_enrollments WHERE user_id = $1 AND course_id = $2",
      [user.id, courseId],
    );

    if (!enrollmentResult.rows || enrollmentResult.rows.length === 0) {
      return errorResponse("You are not enrolled in this course", 400);
    }

    // Delete enrollment
    await query(
      "DELETE FROM course_enrollments WHERE user_id = $1 AND course_id = $2",
      [user.id, courseId],
    );

    return successResponse({
      message: "Successfully unenrolled from course",
    });
  } catch (error) {
    console.error("Unenroll from course error:", error.message);

    if (error.code === "NO_DATABASE" || error.code === "ECONNREFUSED") {
      return errorResponse("Database is not available", 503);
    }

    return errorResponse("Failed to unenroll from course", 500);
  }
}

// GET /api/courses/[id]/enroll - Check enrollment status
export async function GET(request, { params }) {
  try {
    // Check authentication
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    const { id: courseId } = params;

    // Validate course ID
    if (!courseId) {
      return errorResponse("Course ID is required", 400);
    }

    if (!isValidUUID(courseId)) {
      return errorResponse("Invalid course ID format", 400);
    }

    // Check enrollment status
    const enrollmentResult = await query(
      `SELECT ce.id, ce.enrolled_at, ce.completed_at, c.title as course_title
       FROM course_enrollments ce
       JOIN courses c ON ce.course_id = c.id
       WHERE ce.user_id = $1 AND ce.course_id = $2`,
      [user.id, courseId],
    );

    const isEnrolled =
      enrollmentResult.rows && enrollmentResult.rows.length > 0;

    return successResponse({
      enrolled: isEnrolled,
      enrollment: isEnrolled ? enrollmentResult.rows[0] : null,
    });
  } catch (error) {
    console.error("Check enrollment error:", error.message);

    if (error.code === "NO_DATABASE" || error.code === "ECONNREFUSED") {
      return errorResponse("Database is not available", 503);
    }

    return errorResponse("Failed to check enrollment status", 500);
  }
}
