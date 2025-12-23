/**
 * Admin Lessons API Routes
 * POST /api/admin/lessons - Create a new lesson
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

// POST /api/admin/lessons - Create a new lesson
export async function POST(request) {
  try {
    const user = getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return errorResponse('Admin access required', 403);
    }

    const body = await request.json();
    const { course_id, module_id, title, description, content, video_url, duration, duration_minutes, order_index, is_preview } = body;

    if (!title) {
      return errorResponse('Lesson title is required', 400);
    }

    // If module_id is not provided, we need to create or get a default module for the course
    let targetModuleId = module_id;

    if (!targetModuleId && course_id) {
      // Check if course exists
      const courseResult = await query('SELECT id FROM courses WHERE id = $1', [course_id]);
      if (courseResult.rows.length === 0) {
        return errorResponse('Course not found', 404);
      }

      // Check for existing default module
      const existingModuleResult = await query(
        `SELECT id FROM modules WHERE course_id = $1 ORDER BY order_index ASC LIMIT 1`,
        [course_id]
      );

      if (existingModuleResult.rows.length > 0) {
        targetModuleId = existingModuleResult.rows[0].id;
      } else {
        // Create a default module
        const newModuleResult = await query(
          `INSERT INTO modules (course_id, title, description, order_index)
           VALUES ($1, 'Main Content', 'Course lessons', 0)
           RETURNING id`,
          [course_id]
        );
        targetModuleId = newModuleResult.rows[0].id;
      }
    }

    if (!targetModuleId) {
      return errorResponse('Module ID or Course ID is required', 400);
    }

    // Get the next order index if not provided
    let lessonOrder = order_index;
    if (lessonOrder === undefined || lessonOrder === null) {
      const orderResult = await query(
        `SELECT COALESCE(MAX(order_index), -1) + 1 as next_order FROM lessons WHERE module_id = $1`,
        [targetModuleId]
      );
      lessonOrder = orderResult.rows[0].next_order;
    }

    // Create the lesson
    const result = await query(
      `INSERT INTO lessons (module_id, title, content, video_url, duration_minutes, order_index, is_preview)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        targetModuleId,
        title,
        content || description || null,
        video_url || null,
        duration_minutes || duration || null,
        lessonOrder,
        is_preview || false
      ]
    );

    return successResponse({ lesson: result.rows[0] }, 201);
  } catch (error) {
    console.error('Create lesson error:', error);
    return errorResponse('Internal server error', 500);
  }
}

// GET /api/admin/lessons - Get all lessons (optional, for listing)
export async function GET(request) {
  try {
    const user = getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return errorResponse('Admin access required', 403);
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('course_id');
    const moduleId = searchParams.get('module_id');

    let queryText = `
      SELECT l.*, m.title as module_title, m.course_id, c.title as course_title
      FROM lessons l
      JOIN modules m ON l.module_id = m.id
      JOIN courses c ON m.course_id = c.id
    `;
    const queryParams = [];

    if (moduleId) {
      queryText += ' WHERE l.module_id = $1';
      queryParams.push(moduleId);
    } else if (courseId) {
      queryText += ' WHERE m.course_id = $1';
      queryParams.push(courseId);
    }

    queryText += ' ORDER BY m.order_index ASC, l.order_index ASC';

    const result = await query(queryText, queryParams);

    return successResponse({ lessons: result.rows });
  } catch (error) {
    console.error('Get lessons error:', error);
    return errorResponse('Internal server error', 500);
  }
}
