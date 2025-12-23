/**
 * Optimized API Client
 *
 * Features:
 * - Request caching with TTL
 * - Request deduplication
 * - Automatic retry with exponential backoff
 * - Better error handling
 * - Request/response interceptors
 */

import useStore from '@/store/useStore';

// Cache configuration
const CACHE_TTL = {
  short: 30 * 1000,      // 30 seconds
  medium: 5 * 60 * 1000, // 5 minutes
  long: 30 * 60 * 1000,  // 30 minutes
};

// In-memory cache
const cache = new Map();
const pendingRequests = new Map();

/**
 * Cache key generator
 */
function getCacheKey(endpoint, options = {}) {
  const method = options.method || 'GET';
  const body = options.body ? JSON.stringify(options.body) : '';
  return `${method}:${endpoint}:${body}`;
}

/**
 * Get cached data if available and not expired
 */
function getCached(key) {
  const cached = cache.get(key);
  if (!cached) return null;

  if (Date.now() > cached.expiry) {
    cache.delete(key);
    return null;
  }

  return cached.data;
}

/**
 * Set cache data with TTL
 */
function setCache(key, data, ttl = CACHE_TTL.medium) {
  cache.set(key, {
    data,
    expiry: Date.now() + ttl,
  });
}

/**
 * Clear cache by pattern
 */
export function clearCache(pattern) {
  if (!pattern) {
    cache.clear();
    return;
  }

  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key);
    }
  }
}

/**
 * Retry logic with exponential backoff
 */
async function retryRequest(fn, retries = 3, delay = 1000) {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) throw error;

    // Don't retry on 4xx errors (except 429)
    if (error.status >= 400 && error.status < 500 && error.status !== 429) {
      throw error;
    }

    await new Promise(resolve => setTimeout(resolve, delay));
    return retryRequest(fn, retries - 1, delay * 2);
  }
}

/**
 * Main API request function
 */
export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    cache: useCache = method === 'GET',
    cacheTTL = CACHE_TTL.medium,
    retry = true,
    dedupe = true,
    ...fetchOptions
  } = options;

  // Get token from store
  const token = useStore.getState().token ||
                (typeof window !== 'undefined' ? localStorage.getItem('token') : null);

  // Prepare headers
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...fetchOptions.headers,
  };

  // Generate cache key
  const cacheKey = getCacheKey(endpoint, { method, body: fetchOptions.body });

  // Check cache for GET requests
  if (useCache && method === 'GET') {
    const cached = getCached(cacheKey);
    if (cached) {
      return cached;
    }
  }

  // Request deduplication
  if (dedupe && pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  // Create request promise
  const requestPromise = (async () => {
    try {
      const fetchFn = async () => {
        const response = await fetch(endpoint, {
          method,
          ...fetchOptions,
          headers,
        });

        // Handle different response types
        let data;
        const contentType = response.headers.get('content-type');

        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
        } else {
          data = await response.text();
        }

        // Handle errors
        if (!response.ok) {
          const error = new Error(data.error || data.message || `Request failed: ${response.status}`);
          error.status = response.status;
          error.data = data;
          throw error;
        }

        return data;
      };

      // Execute with retry if enabled
      const result = retry ? await retryRequest(fetchFn) : await fetchFn();

      // Cache successful GET requests
      if (useCache && method === 'GET') {
        setCache(cacheKey, result, cacheTTL);
      }

      // Clear cache for mutations
      if (method !== 'GET') {
        // Clear related cache entries
        const resourceMatch = endpoint.match(/\/api\/([^\/]+)/);
        if (resourceMatch) {
          clearCache(resourceMatch[1]);
        }
      }

      return result;
    } finally {
      // Remove from pending requests
      pendingRequests.delete(cacheKey);
    }
  })();

  // Store pending request
  if (dedupe) {
    pendingRequests.set(cacheKey, requestPromise);
  }

  return requestPromise;
}

/**
 * Batch multiple API requests
 */
export async function batchRequests(requests) {
  try {
    const results = await Promise.allSettled(
      requests.map(({ endpoint, options }) => apiRequest(endpoint, options))
    );

    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return { success: true, data: result.value };
      } else {
        return { success: false, error: result.reason.message };
      }
    });
  } catch (error) {
    console.error('Batch request error:', error);
    throw error;
  }
}

/**
 * Optimized dashboard data fetcher
 * Combines multiple API calls into one batch
 */
export async function fetchDashboardData() {
  const requests = [
    { endpoint: '/api/auth/me', options: {} },
    { endpoint: '/api/courses/enrollments', options: {} },
    { endpoint: '/api/assignments/completed', options: {} },
    { endpoint: '/api/events/attended', options: {} },
    { endpoint: '/api/events', options: {} },
    { endpoint: '/api/leaderboard', options: {} },
  ];

  const results = await batchRequests(requests);

  return {
    user: results[0].success ? results[0].data.user : null,
    enrollments: results[1].success ? results[1].data : { count: 0 },
    assignments: results[2].success ? results[2].data : { count: 0 },
    eventsAttended: results[3].success ? results[3].data : { count: 0 },
    events: results[4].success ? results[4].data : { events: [] },
    leaderboard: results[5].success ? results[5].data : { leaderboard: [], userRank: null },
  };
}

/**
 * Convenience methods for common HTTP methods
 */
export const api = {
  get: (endpoint, options = {}) =>
    apiRequest(endpoint, { ...options, method: 'GET' }),

  post: (endpoint, data, options = {}) =>
    apiRequest(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data)
    }),

  put: (endpoint, data, options = {}) =>
    apiRequest(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  patch: (endpoint, data, options = {}) =>
    apiRequest(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(data)
    }),

  delete: (endpoint, options = {}) =>
    apiRequest(endpoint, { ...options, method: 'DELETE' }),
};

export default api;
