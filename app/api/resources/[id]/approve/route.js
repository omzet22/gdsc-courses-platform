/**
 * Approve Resource API Route
 * POST /api/resources/[id]/approve
 * 
 * Approve a resource and award points (admin only).
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';
import { sendResourceApprovedEmail } from '@/lib/email';

export async function POST(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return errorResponse('Admin access required', 403);
    }

    const { id: resourceId } = params;
    const body = await request.json();
    const { points = 50 } = body; // Default 50 points

    // Get resource
    const resourceResult = await query(
      `SELECT r.*, u.email, u.name as user_name
       FROM resources r
       JOIN users u ON r.user_id = u.id
       WHERE r.id = $1`,
      [resourceId]
    );

    if (resourceResult.rows.length === 0) {
      return errorResponse('Resource not found', 404);
    }

    const resource = resourceResult.rows[0];

    if (resource.status === 'approved') {
      return errorResponse('Resource already approved', 400);
    }

    // Update resource status and points
    await query(
      'UPDATE resources SET status = $1, points = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
      ['approved', points, resourceId]
    );

    // Award points to user
    await query(
      'UPDATE users SET points = points + $1 WHERE id = $2',
      [points, resource.user_id]
    );

    // Send approval email
    try {
      await sendResourceApprovedEmail(resource.email, resource.title, points);
    } catch (emailError) {
      console.error('Error sending approval email:', emailError);
    }

    return successResponse({ message: 'Resource approved successfully' });
  } catch (error) {
    console.error('Approve resource error:', error);
    return errorResponse('Internal server error', 500);
  }
}





