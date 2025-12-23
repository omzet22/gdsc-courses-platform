/**
 * User Badges API Route
 * GET /api/users/[id]/badges - Get badges for a user
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

export async function GET(request, { params }) {
  try {
    const { id: userId } = params;
    const user = getAuthUser(request);

    // Users can only see their own badges, or admin can see anyone's
    if (user && (user.id === userId || user.role === 'admin')) {
      const result = await query(
        'SELECT * FROM badges WHERE user_id = $1 ORDER BY earned_at DESC',
        [userId]
      );

      return successResponse({ badges: result.rows });
    }

    return errorResponse('Access denied', 403);
  } catch (error) {
    console.error('Get badges error:', error);
    return errorResponse('Internal server error', 500);
  }
}





