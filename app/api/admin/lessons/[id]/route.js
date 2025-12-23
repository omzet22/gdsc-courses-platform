/**
 * Admin Single Lesson API Routes
 * GET /api/admin/lessons/[id] - Get lesson details
 * PUT /api/admin/lessons/[id] - Update lesson
 * DELETE /api/admin/lessons/[id] - Delete lesson
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

// GET /api/admin/lessons/[id] - Get lesson details
export async function GET(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return errorResponse('Admin access required', 403);
    }

    const { id } = params;

    const result = await query(
      `SELECT l.*, m.title as module_title, m.course_id, c.title as course_title
       FROM lessons l
       JOIN modules m ON l.module_id = m.id
       JOIN courses c ON m.course_id = c.id
       WHERE l.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return errorResponse('Lesson not found', 404);
    }

    return successResponse({ lesson: result.rows[0] });
  } catch (error) {
    console.error('Get lesson error:', error);
    return errorResponse('Internal server error', 500);
  }
}

// PUT /api/admin/lessons/[id] - Update lesson
export async function PUT(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return errorResponse('Admin access required', 403);
    }

    const { id } = params;
    const body = await request.json();
    const { title, description, content, video_url, duration, duration_minutes, order_index, is_preview, module_id } = body;

    // Check if lesson exists
    const existingLesson = await query('SELECT id FROM lessons WHERE id = $1', [id]);
    if (existingLesson.rows.length === 0) {
      return errorResponse('Lesson not found', 404);
    }

    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (title !== undefined) {
      updateFields.push(`title = $${paramCount++}`);
      updateValues.push(title);
    }
    if (content !== undefined || description !== undefined) {
      updateFields.push(`content = $${paramCount++}`);
      updateValues.push(content || description);
    }
    if (video_url !== undefined) {
      updateFields.push(`video_url = $${paramCount++}`);
      updateValues.push(video_url);
    }
    if (duration_minutes !== undefined || duration !== undefined) {
      updateFields.push(`duration_minutes = $${paramCount++}`);
      updateValues.push(duration_minutes || duration);
    }
    if (order_index !== undefined) {
      updateFields.push(`order_index = $${paramCount++}`);
      updateValues.push(order_index);
    }
    if (is_preview !== undefined) {
      updateFields.push(`is_preview = $${paramCount++}`);
      updateValues.push(is_preview);
    }
    if (module_id !== undefined) {
      // Verify module exists
      const moduleResult = await query('SELECT id FROM modules WHERE id = $1', [module_id]);
      if (moduleResult.rows.length === 0) {
        return errorResponse('Module not found', 404);
      }
      updateFields.push(`module_id = $${paramCount++}`);
      updateValues.push(module_id);
    }

    if (updateFields.length === 0) {
      return errorResponse('No fields to update', 400);
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
    updateValues.push(id);

    const result = await query(
      `UPDATE lessons SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      updateValues
    );

    return successResponse({ lesson: result.rows[0] });
  } catch (error) {
    console.error('Update lesson error:', error);
    return errorResponse('Internal server error', 500);
  }
}

// DELETE /api/admin/lessons/[id] - Delete lesson
export async function DELETE(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return errorResponse('Admin access required', 403);
    }

    const { id } = params;

    // Check if lesson exists
    const existingLesson = await query('SELECT id FROM lessons WHERE id = $1', [id]);
    if (existingLesson.rows.length === 0) {
      return errorResponse('Lesson not found', 404);
    }

    // Delete lesson (lesson_progress will be cascade deleted)
    await query('DELETE FROM lessons WHERE id = $1', [id]);

    return successResponse({ message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    return errorResponse('Internal server error', 500);
  }
}
