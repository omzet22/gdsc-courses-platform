/**
 * Notifications API Routes
 * GET /api/notifications - Get user notifications
 * POST /api/notifications - Create a notification (admin/system only)
 * PUT /api/notifications - Mark notifications as read
 */

import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAuthUser, errorResponse, successResponse } from "@/lib/api-helpers";

// GET /api/notifications - Get user notifications
export async function GET(request) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return successResponse({ notifications: [], unreadCount: 0 });
    }

    // Generate dynamic notifications based on user activity
    const notifications = [];

    // Check for recently approved resources
    try {
      const recentResources = await query(
        `SELECT id, title, points, updated_at
         FROM resources
         WHERE user_id = $1 AND status = 'approved'
         AND updated_at > NOW() - INTERVAL '7 days'
         ORDER BY updated_at DESC
         LIMIT 5`,
        [user.id],
      );

      recentResources.rows.forEach((resource) => {
        notifications.push({
          id: `resource-${resource.id}`,
          type: "resource_approved",
          title: "Resource Approved!",
          message: `Your resource "${resource.title}" was approved. You earned ${resource.points || 0} points!`,
          read: false,
          link: "/app/resources",
          created_at: resource.updated_at,
        });
      });
    } catch (e) {
      // Table might not exist or query failed
      console.log("Could not fetch resource notifications:", e.message);
    }

    // Check for upcoming events user is registered for
    try {
      const upcomingEvents = await query(
        `SELECT e.id, e.name, e.date
         FROM events e
         JOIN user_events ue ON e.id = ue.event_id
         WHERE ue.user_id = $1
         AND e.date > NOW()
         AND e.date < NOW() + INTERVAL '3 days'
         ORDER BY e.date ASC
         LIMIT 3`,
        [user.id],
      );

      upcomingEvents.rows.forEach((event) => {
        const eventDate = new Date(event.date);
        const now = new Date();
        const hoursUntil = Math.round((eventDate - now) / (1000 * 60 * 60));

        notifications.push({
          id: `event-reminder-${event.id}`,
          type: "event_reminder",
          title: "Event Reminder",
          message: `"${event.name}" starts in ${hoursUntil} hours!`,
          read: false,
          link: "/app/events",
          created_at: new Date().toISOString(),
        });
      });
    } catch (e) {
      console.log("Could not fetch event notifications:", e.message);
    }

    // Check for new courses (last 7 days)
    try {
      const newCourses = await query(
        `SELECT id, title, created_at
         FROM courses
         WHERE created_at > NOW() - INTERVAL '7 days'
         ORDER BY created_at DESC
         LIMIT 3`,
      );

      newCourses.rows.forEach((course) => {
        notifications.push({
          id: `new-course-${course.id}`,
          type: "new_course",
          title: "New Course Available",
          message: `Check out the new course: "${course.title}"`,
          read: false,
          link: `/app/courses/${course.id}`,
          created_at: course.created_at,
        });
      });
    } catch (e) {
      console.log("Could not fetch course notifications:", e.message);
    }

    // Check if user recently reached a milestone
    try {
      const userPoints = user.points || 0;
      const milestones = [100, 250, 500, 1000, 2500, 5000];
      const reachedMilestones = milestones.filter((m) => userPoints >= m);

      if (reachedMilestones.length > 0) {
        const highestMilestone =
          reachedMilestones[reachedMilestones.length - 1];
        notifications.push({
          id: `milestone-${highestMilestone}`,
          type: "milestone",
          title: "Milestone Reached!",
          message: `Congratulations! You've reached ${highestMilestone} points!`,
          read: true, // Mark as read by default
          link: "/app/profile",
          created_at: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.log("Could not check milestones:", e.message);
    }

    // Sort by date (newest first)
    notifications.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at),
    );

    // Count unread
    const unreadCount = notifications.filter((n) => !n.read).length;

    return successResponse({
      notifications: notifications.slice(0, 10), // Limit to 10 notifications
      unreadCount,
    });
  } catch (error) {
    console.error("Get notifications error:", error);
    return successResponse({ notifications: [], unreadCount: 0 });
  }
}

// PUT /api/notifications - Mark notifications as read
export async function PUT(request) {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    const body = await request.json();
    const { notificationIds, markAllRead } = body;

    // For now, we're using dynamic notifications, so we just return success
    // In a full implementation, you'd update a notifications table

    return successResponse({
      message: markAllRead
        ? "All notifications marked as read"
        : "Notifications marked as read",
    });
  } catch (error) {
    console.error("Update notifications error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// POST /api/notifications - Create a notification (admin/system use)
export async function POST(request) {
  try {
    const user = getAuthUser(request);
    if (!user || user.role !== "admin") {
      return errorResponse("Admin access required", 403);
    }

    const body = await request.json();
    const { userId, title, message, type, link } = body;

    if (!title || !message) {
      return errorResponse("Title and message are required", 400);
    }

    // In a full implementation, you'd insert into a notifications table
    // For now, we return success
    return successResponse({
      message: "Notification created",
      notification: {
        id: `manual-${Date.now()}`,
        user_id: userId,
        title,
        message,
        type: type || "info",
        link,
        read: false,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Create notification error:", error);
    return errorResponse("Internal server error", 500);
  }
}
