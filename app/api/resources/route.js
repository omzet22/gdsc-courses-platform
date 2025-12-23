/**
 * Resources API Routes
 * GET /api/resources - Get all resources (filtered by status for students)
 * POST /api/resources - Submit a new resource (students only)
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

// GET /api/resources - Get all resources
export async function GET(request) {
  try {
    const user = getAuthUser(request);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let queryText = `
      SELECT r.*, u.name as user_name
      FROM resources r
      JOIN users u ON r.user_id = u.id
    `;
    const queryParams = [];

    // Students can only see approved resources
    if (user && user.role === 'student') {
      queryText += ' WHERE r.status = $1';
      queryParams.push('approved');
    } else if (status) {
      // Admin can filter by status
      queryText += ' WHERE r.status = $1';
      queryParams.push(status);
    }

    queryText += ' ORDER BY r.created_at DESC';

    const result = await query(queryText, queryParams);

    return successResponse({ resources: result.rows });
  } catch (error) {
    console.error('Get resources error:', error);
    return errorResponse('Internal server error', 500);
  }
}

// POST /api/resources - Submit a new resource
export async function POST(request) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse('Authentication required', 401);
    }

    // Only students can submit resources
    if (user.role !== 'student') {
      return errorResponse('Only students can submit resources', 403);
    }

    const body = await request.json();
    const { title, description, type, url } = body;

    if (!title || !type || !url) {
      return errorResponse('Title, type, and URL are required');
    }

    if (type !== 'pdf' && type !== 'drive') {
      return errorResponse('Type must be "pdf" or "drive"');
    }

    const result = await query(
      `INSERT INTO resources (user_id, title, description, type, url, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [user.id, title, description || null, type, url]
    );

    return successResponse({ resource: result.rows[0] }, 201);
  } catch (error) {
    console.error('Submit resource error:', error);
    return errorResponse('Internal server error', 500);
  }
}





