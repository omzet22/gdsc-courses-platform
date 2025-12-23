/**
 * Get User Enrollments API Route
 * GET /api/courses/enrollments
 * 
 * Returns count of courses the user is enrolled in.
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, successResponse } from '@/lib/api-helpers';

export async function GET(request) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return successResponse({ count: 0 });
    }

    const result = await query(
      'SELECT COUNT(*) as count FROM course_enrollments WHERE user_id = $1',
      [user.id]
    );

    return successResponse({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    console.error('Get enrollments error:', error);
    return successResponse({ count: 0 });
  }
}





