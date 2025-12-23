/**
 * Admin Stats API Route
 * GET /api/admin/stats/users
 * 
 * Get user statistics (admin only).
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

export async function GET(request) {
  try {
    const user = getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return errorResponse('Admin access required', 403);
    }

    // Get total users count
    const usersResult = await query('SELECT COUNT(*) as count FROM users');
    const totalUsers = parseInt(usersResult.rows[0].count);

    // Get total points across all users
    const pointsResult = await query('SELECT SUM(points) as total FROM users');
    const totalPoints = parseInt(pointsResult.rows[0].total || 0);

    return successResponse({
      count: totalUsers,
      totalPoints,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return errorResponse('Internal server error', 500);
  }
}





