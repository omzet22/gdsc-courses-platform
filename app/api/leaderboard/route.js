/**
 * Leaderboard API Route
 * GET /api/leaderboard
 * 
 * Get users ranked by points.
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, successResponse } from '@/lib/api-helpers';

export async function GET(request) {
  try {
    const user = getAuthUser(request);

    const result = await query(`
      SELECT 
        id,
        name,
        email,
        role,
        points,
        ROW_NUMBER() OVER (ORDER BY points DESC) as rank
      FROM users
      WHERE role = 'student'
      ORDER BY points DESC, name ASC
      LIMIT 100
    `);

    // Find current user's rank if authenticated
    let userRank = null;
    if (user && user.role === 'student') {
      const rankResult = await query(`
        SELECT rank
        FROM (
          SELECT 
            id,
            ROW_NUMBER() OVER (ORDER BY points DESC) as rank
          FROM users
          WHERE role = 'student'
        ) ranked
        WHERE id = $1
      `, [user.id]);

      if (rankResult.rows.length > 0) {
        userRank = parseInt(rankResult.rows[0].rank);
      }
    }

    return successResponse({ 
      leaderboard: result.rows,
      userRank 
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}





