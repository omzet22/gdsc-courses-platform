/**
 * Events API Routes
 * GET /api/events - Get all events
 * POST /api/events - Create a new event (admin only)
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

// GET /api/events - Get all events
export async function GET(request) {
  try {
    const result = await query(`
      SELECT 
        e.*,
        COUNT(DISTINCT ue.user_id) as registered_count
      FROM events e
      LEFT JOIN user_events ue ON e.id = ue.event_id
      GROUP BY e.id
      ORDER BY e.date ASC
    `);

    return successResponse({ events: result.rows });
  } catch (error) {
    console.error('Get events error:', error);
    return errorResponse('Internal server error', 500);
  }
}

// POST /api/events - Create a new event
export async function POST(request) {
  try {
    const user = getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return errorResponse('Admin access required', 403);
    }

    const body = await request.json();
    const { name, description, date, points } = body;

    if (!name || !date) {
      return errorResponse('Name and date are required');
    }

    const result = await query(
      `INSERT INTO events (name, description, date, points)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, description || null, new Date(date), points || 0]
    );

    return successResponse({ event: result.rows[0] }, 201);
  } catch (error) {
    console.error('Create event error:', error);
    return errorResponse('Internal server error', 500);
  }
}





