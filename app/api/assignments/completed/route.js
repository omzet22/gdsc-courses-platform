/**
 * Get Completed Assignments API Route
 * GET /api/assignments/completed
 * 
 * Returns count of completed assignments for the user.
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
      'SELECT COUNT(*) as count FROM assignment_submissions WHERE user_id = $1',
      [user.id]
    );

    return successResponse({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    console.error('Get completed assignments error:', error);
    return successResponse({ count: 0 });
  }
}





