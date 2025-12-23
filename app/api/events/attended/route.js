/**
 * Get User's Registered Events API Route
 * GET /api/events/attended
 *
 * Returns list of events the user has registered for.
 */

import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAuthUser, successResponse, errorResponse } from "@/lib/api-helpers";

export async function GET(request) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return successResponse({ events: [], count: 0 });
    }

    // Get all events the user has registered for
    const result = await query(
      `SELECT
        ue.event_id,
        ue.attended,
        ue.created_at as registered_at,
        e.id,
        e.name,
        e.description,
        e.date,
        e.points
       FROM user_events ue
       JOIN events e ON ue.event_id = e.id
       WHERE ue.user_id = $1
       ORDER BY e.date DESC`,
      [user.id],
    );

    // Get count of attended events
    const countResult = await query(
      "SELECT COUNT(*) as count FROM user_events WHERE user_id = $1 AND attended = true",
      [user.id],
    );

    return successResponse({
      events: result.rows,
      count: parseInt(countResult.rows[0].count),
      totalRegistered: result.rows.length,
    });
  } catch (error) {
    console.error("Get attended events error:", error);
    return successResponse({ events: [], count: 0 });
  }
}
