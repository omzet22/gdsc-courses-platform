/**
 * User Profile API Routes
 * GET /api/users/[id] - Get user profile
 * PUT /api/users/[id] - Update user profile
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

// GET /api/users/[id] - Get user profile
export async function GET(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse('Authentication required', 401);
    }

    const { id } = params;

    // Users can only view their own profile, admins can view any
    if (user.id !== id && user.role !== 'admin') {
      return errorResponse('Access denied', 403);
    }

    const result = await query(
      `SELECT id, name, email, role, points, membership_start, membership_end, created_at
       FROM users WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return errorResponse('User not found', 404);
    }

    return successResponse({ user: result.rows[0] });
  } catch (error) {
    console.error('Get user error:', error);
    return errorResponse('Internal server error', 500);
  }
}

// PUT /api/users/[id] - Update user profile
export async function PUT(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse('Authentication required', 401);
    }

    const { id } = params;

    // Users can only update their own profile, admins can update any
    if (user.id !== id && user.role !== 'admin') {
      return errorResponse('Access denied', 403);
    }

    const body = await request.json();
    const { name, email } = body;

    // Validate input
    if (!name && !email) {
      return errorResponse('No fields to update', 400);
    }

    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (name) {
      updateFields.push(`name = $${paramCount++}`);
      updateValues.push(name);
    }

    if (email) {
      // Check if email is already taken by another user
      const existingUser = await query(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email, id]
      );

      if (existingUser.rows.length > 0) {
        return errorResponse('Email already in use', 400);
      }

      updateFields.push(`email = $${paramCount++}`);
      updateValues.push(email);
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
    updateValues.push(id);

    const result = await query(
      `UPDATE users SET ${updateFields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING id, name, email, role, points, membership_start, membership_end`,
      updateValues
    );

    if (result.rows.length === 0) {
      return errorResponse('User not found', 404);
    }

    return successResponse({ user: result.rows[0] });
  } catch (error) {
    console.error('Update user error:', error);
    return errorResponse('Internal server error', 500);
  }
}

// DELETE /api/users/[id] - Delete user (admin only or self-delete)
export async function DELETE(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse('Authentication required', 401);
    }

    const { id } = params;

    // Only admins can delete other users, or users can delete themselves
    if (user.id !== id && user.role !== 'admin') {
      return errorResponse('Access denied', 403);
    }

    // Prevent deleting admin accounts by non-admin
    if (user.role !== 'admin') {
      const targetUser = await query('SELECT role FROM users WHERE id = $1', [id]);
      if (targetUser.rows.length > 0 && targetUser.rows[0].role === 'admin') {
        return errorResponse('Cannot delete admin account', 403);
      }
    }

    await query('DELETE FROM users WHERE id = $1', [id]);

    return successResponse({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    return errorResponse('Internal server error', 500);
  }
}
