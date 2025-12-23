/**
 * Mark Lesson Complete API Route
 * POST /api/lessons/[id]/complete
 *
 * Marks a lesson as completed for the authenticated user.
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

    const { id: lessonId } = params;

    // Check if lesson exists
    const lessonResult = await query(
      `SELECT l.*, m.course_id
       FROM lessons l
       JOIN modules m ON l.module_id = m.id
       WHERE l.id = $1`,
      [lessonId]
    );

    if (lessonResult.rows.length === 0) {
      return errorResponse('Lesson not found', 404);
    }

    const lesson = lessonResult.rows[0];

    // Check if user is enrolled in the course
    const enrollmentResult = await query(
      'SELECT id FROM course_enrollments WHERE user_id = $1 AND course_id = $2',
      [user.id, lesson.course_id]
    );

    if (enrollmentResult.rows.length === 0) {
      return errorResponse('You must be enrolled in the course to complete lessons', 403);
    }

    // Check if already completed
    const existingProgress = await query(
      'SELECT id, completed FROM lesson_progress WHERE user_id = $1 AND lesson_id = $2',
      [user.id, lessonId]
    );

    if (existingProgress.rows.length > 0) {
      if (existingProgress.rows[0].completed) {
        return successResponse({ message: 'Lesson already completed' });
      }

      // Update existing progress
      await query(
        `UPDATE lesson_progress
         SET completed = true, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1 AND lesson_id = $2`,
        [user.id, lessonId]
      );
    } else {
      // Create new progress record
      await query(
        `INSERT INTO lesson_progress (user_id, lesson_id, completed)
         VALUES ($1, $2, true)`,
        [user.id, lessonId]
      );
    }

    // Check if all lessons in the course are completed
    const allLessonsResult = await query(
      `SELECT l.id
       FROM lessons l
       JOIN modules m ON l.module_id = m.id
       WHERE m.course_id = $1`,
      [lesson.course_id]
    );

    const completedLessonsResult = await query(
      `SELECT lp.lesson_id
       FROM lesson_progress lp
       JOIN lessons l ON lp.lesson_id = l.id
       JOIN modules m ON l.module_id = m.id
       WHERE lp.user_id = $1 AND m.course_id = $2 AND lp.completed = true`,
      [user.id, lesson.course_id]
    );

    const allLessonsCount = allLessonsResult.rows.length;
    const completedCount = completedLessonsResult.rows.length;

    // If all lessons completed, mark course as completed and award points
    if (allLessonsCount > 0 && completedCount === allLessonsCount) {
      // Update course enrollment completion
      await query(
        `UPDATE course_enrollments
         SET completed_at = CURRENT_TIMESTAMP
         WHERE user_id = $1 AND course_id = $2 AND completed_at IS NULL`,
        [user.id, lesson.course_id]
      );

      // Get course points
      const courseResult = await query(
        'SELECT points FROM courses WHERE id = $1',
        [lesson.course_id]
      );

      if (courseResult.rows.length > 0) {
        const coursePoints = courseResult.rows[0].points || 0;

        if (coursePoints > 0) {
          // Award points to user
          await query(
            'UPDATE users SET points = points + $1 WHERE id = $2',
            [coursePoints, user.id]
          );

          return successResponse({
            message: 'Course completed! Points awarded.',
            courseCompleted: true,
            pointsAwarded: coursePoints,
          });
        }
      }

      return successResponse({
        message: 'Course completed!',
        courseCompleted: true,
      });
    }

    return successResponse({
      message: 'Lesson marked as complete',
      progress: {
        completed: completedCount,
        total: allLessonsCount,
        percentage: Math.round((completedCount / allLessonsCount) * 100),
      },
    });
  } catch (error) {
    console.error('Mark lesson complete error:', error);
    return errorResponse('Internal server error', 500);
  }
}
