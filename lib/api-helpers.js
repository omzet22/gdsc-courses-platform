/**
 * API Helper Functions
 * 
 * Common utilities for API routes
 */

import { verifyToken, extractToken } from './auth.js';
import { NextResponse } from 'next/server';

/**
 * Get authenticated user from request
 * @param {Request} request - Next.js request object
 * @returns {Object|null} User object or null if not authenticated
 */
export function getAuthUser(request) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = extractToken(authHeader);

    if (!token) {
      // Try cookies (for browser requests)
      const cookies = request.headers.get('cookie');
      if (cookies) {
        const tokenMatch = cookies.match(/token=([^;]+)/);
        if (tokenMatch) {
          return verifyToken(tokenMatch[1]);
        }
      }
      return null;
    }

    return verifyToken(token);
  } catch (error) {
    return null;
  }
}

/**
 * Create error response
 * @param {string} message - Error message
 * @param {number} status - HTTP status code
 * @returns {NextResponse} Error response
 */
export function errorResponse(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Create success response
 * @param {Object} data - Response data
 * @param {number} status - HTTP status code
 * @returns {NextResponse} Success response
 */
export function successResponse(data, status = 200) {
  return NextResponse.json(data, { status });
}

