/**
 * API Helper Functions
 * 
 * Centralized API calls with error handling and token management
 */

import useStore from '@/store/useStore';

/**
 * Make an authenticated API request
 */
export async function apiRequest(endpoint, options = {}) {
  const { token } = useStore.getState();

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(endpoint, {
      ...defaultOptions,
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Request failed: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}

/**
 * Submit assignment with AJAX
 */
export async function submitAssignment(assignmentId) {
  return apiRequest(`/api/assignments/${assignmentId}/submit`, {
    method: 'POST',
  });
}

/**
 * Enroll in course
 */
export async function enrollInCourse(courseId) {
  return apiRequest(`/api/courses/${courseId}/enroll`, {
    method: 'POST',
  });
}

/**
 * Register for event
 */
export async function registerForEvent(eventId) {
  return apiRequest(`/api/events/${eventId}/register`, {
    method: 'POST',
  });
}

/**
 * Submit resource
 */
export async function submitResource(resourceData) {
  return apiRequest('/api/resources', {
    method: 'POST',
    body: JSON.stringify(resourceData),
  });
}

/**
 * Approve resource (admin only)
 */
export async function approveResource(resourceId, points = 50) {
  return apiRequest(`/api/resources/${resourceId}/approve`, {
    method: 'POST',
    body: JSON.stringify({ points }),
  });
}





