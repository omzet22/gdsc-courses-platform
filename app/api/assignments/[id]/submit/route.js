/**
 * Submit Assignment API Route
 * POST /api/assignments/[id]/submit
 * 
 * Marks an assignment as completed for the current user.
 * Awards points when assignment is completed.
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

export async function POST(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse('Authentication required', 401);
    }

    // Only students can submit assignments
    if (user.role !== 'student') {
      return errorResponse('Only students can submit assignments', 403);
    }

    const { id: assignmentId } = params;

    // Check if assignment exists
    const assignmentResult = await query(
      `SELECT a.*, c.points as course_points
       FROM assignments a
       JOIN courses c ON a.course_id = c.id
       WHERE a.id = $1`,
      [assignmentId]
    );

    if (assignmentResult.rows.length === 0) {
      return errorResponse('Assignment not found', 404);
    }

    const assignment = assignmentResult.rows[0];

    // Check if already submitted
    const existingSubmission = await query(
      'SELECT id FROM assignment_submissions WHERE assignment_id = $1 AND user_id = $2',
      [assignmentId, user.id]
    );

    if (existingSubmission.rows.length > 0) {
      return errorResponse('Assignment already submitted', 400);
    }

    // Create submission
    await query(
      'INSERT INTO assignment_submissions (assignment_id, user_id) VALUES ($1, $2)',
      [assignmentId, user.id]
    );

    // Award points
    const pointsToAward = assignment.points || 0;
    if (pointsToAward > 0) {
      await query(
        'UPDATE users SET points = points + $1 WHERE id = $2',
        [pointsToAward, user.id]
      );
    }

    // Check if all assignments in course are completed
    const allAssignments = await query(
      'SELECT id FROM assignments WHERE course_id = $1',
      [assignment.course_id]
    );

    const completedAssignments = await query(
      `SELECT DISTINCT assignment_id 
       FROM assignment_submissions 
       WHERE user_id = $1 AND assignment_id IN (
         SELECT id FROM assignments WHERE course_id = $2
       )`,
      [user.id, assignment.course_id]
    );

    // If all assignments completed, mark course as completed and award course points
    if (allAssignments.rows.length === completedAssignments.rows.length) {
      await query(
        `UPDATE course_enrollments 
         SET completed_at = CURRENT_TIMESTAMP 
         WHERE user_id = $1 AND course_id = $2 AND completed_at IS NULL`,
        [user.id, assignment.course_id]
      );

      // Award course completion points
      if (assignment.course_points > 0) {
        await query(
          'UPDATE users SET points = points + $1 WHERE id = $2',
          [assignment.course_points, user.id]
        );
      }
    }

    return successResponse({ 
      message: 'Assignment submitted successfully',
      points_awarded: pointsToAward 
    });
  } catch (error) {
    console.error('Submit assignment error:', error);
    return errorResponse('Internal server error', 500);
  }
}





