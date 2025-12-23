/**
 * Assignments API Routes
 * POST /api/assignments - Create a new assignment (admin only)
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';
import { sendNewAssignmentEmail } from '@/lib/email';

// POST /api/assignments - Create a new assignment
export async function POST(request) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse('Authentication required', 401);
    }

    // Only admin can create assignments
    if (user.role !== 'admin') {
      return errorResponse('Insufficient permissions', 403);
    }

    const body = await request.json();
    const { course_id, title, description, points, order_index } = body;

    if (!course_id || !title) {
      return errorResponse('Course ID and title are required');
    }

    // Verify course exists
    const courseResult = await query('SELECT * FROM courses WHERE id = $1', [course_id]);
    if (courseResult.rows.length === 0) {
      return errorResponse('Course not found', 404);
    }

    // Create assignment
    const result = await query(
      `INSERT INTO assignments (course_id, title, description, points, order_index)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [course_id, title, description || null, points || 0, order_index || 0]
    );

    const assignment = result.rows[0];

    // Send email notification to enrolled students
    try {
      const enrolledStudents = await query(
        `SELECT u.email 
         FROM users u
         JOIN course_enrollments ce ON u.id = ce.user_id
         WHERE ce.course_id = $1 AND u.role = $2`,
        [course_id, 'student']
      );

      for (const student of enrolledStudents.rows) {
        await sendNewAssignmentEmail(student.email, course.title, assignment.title);
      }
    } catch (emailError) {
      console.error('Error sending assignment notification emails:', emailError);
    }

    return successResponse({ assignment }, 201);
  } catch (error) {
    console.error('Create assignment error:', error);
    return errorResponse('Internal server error', 500);
  }
}





