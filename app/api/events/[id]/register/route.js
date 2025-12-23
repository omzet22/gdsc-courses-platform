/**
 * Register for Event API Route
 * POST /api/events/[id]/register
 * 
 * Register the current user for an event.
 */

import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, errorResponse, successResponse } from '@/lib/api-helpers';

export async function POST(request, { params }) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse('Authentication required', 401);
    }

    const { id: eventId } = params;

    // Check if event exists
    const eventResult = await query('SELECT * FROM events WHERE id = $1', [eventId]);
    if (eventResult.rows.length === 0) {
      return errorResponse('Event not found', 404);
    }

    // Check if already registered
    const existingRegistration = await query(
      'SELECT id FROM user_events WHERE event_id = $1 AND user_id = $2',
      [eventId, user.id]
    );

    if (existingRegistration.rows.length > 0) {
      return errorResponse('Already registered for this event', 400);
    }

    // Register for event
    await query(
      'INSERT INTO user_events (user_id, event_id) VALUES ($1, $2)',
      [user.id, eventId]
    );

    return successResponse({ message: 'Successfully registered for event' });
  } catch (error) {
    console.error('Register for event error:', error);
    return errorResponse('Internal server error', 500);
  }
}





