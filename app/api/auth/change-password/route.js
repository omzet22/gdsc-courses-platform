/**
 * Change Password API Route
 * POST /api/auth/change-password
 *
 * Allows authenticated users to change their password.
 * Body: { currentPassword, newPassword }
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';
import { comparePassword, hashPassword } from '@/lib/auth';

export async function POST(request) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse('Authentication required', 401);
    }

    const body = await request.json();
    const { currentPassword, newPassword } = body;

    // Validate input
    if (!currentPassword || !newPassword) {
      return errorResponse('Current password and new password are required', 400);
    }

    if (newPassword.length < 6) {
      return errorResponse('New password must be at least 6 characters', 400);
    }

    // Get current user's password hash
    const userResult = await query(
      'SELECT password FROM users WHERE id = $1',
      [user.id]
    );

    if (userResult.rows.length === 0) {
      return errorResponse('User not found', 404);
    }

    const currentHash = userResult.rows[0].password;

    // Verify current password
    const isValidPassword = await comparePassword(currentPassword, currentHash);
    if (!isValidPassword) {
      return errorResponse('Current password is incorrect', 401);
    }

    // Hash new password
    const newHash = await hashPassword(newPassword);

    // Update password
    await query(
      'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newHash, user.id]
    );

    return successResponse({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    return errorResponse('Internal server error', 500);
  }
}
