/**
 * Search and Filter Utilities
 *
 * Provides optimized search, filtering, and sorting functionality
 * with debouncing and fuzzy matching
 */

/**
 * Debounce function to limit API calls
 */
export function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Simple fuzzy search implementation
 */
export function fuzzyMatch(text, search) {
  if (!search) return true;

  text = text.toLowerCase();
  search = search.toLowerCase();

  // Exact match
  if (text.includes(search)) return true;

  // Fuzzy match - check if all characters appear in order
  let searchIndex = 0;
  for (let i = 0; i < text.length && searchIndex < search.length; i++) {
    if (text[i] === search[searchIndex]) {
      searchIndex++;
    }
  }

  return searchIndex === search.length;
}

/**
 * Filter courses by search term
 */
export function filterCourses(courses, searchTerm) {
  if (!searchTerm || searchTerm.trim() === '') {
    return courses;
  }

  const term = searchTerm.toLowerCase();

  return courses.filter(course => {
    return (
      fuzzyMatch(course.title || '', term) ||
      fuzzyMatch(course.description || '', term) ||
      fuzzyMatch(course.category || '', term) ||
      fuzzyMatch(course.difficulty || '', term) ||
      fuzzyMatch(course.instructor_name || '', term)
    );
  });
}

/**
 * Filter courses by category
 */
export function filterByCategory(courses, category) {
  if (!category || category === 'all') {
    return courses;
  }

  return courses.filter(course =>
    course.category && course.category.toLowerCase() === category.toLowerCase()
  );
}

/**
 * Filter courses by difficulty
 */
export function filterByDifficulty(courses, difficulty) {
  if (!difficulty || difficulty === 'all') {
    return courses;
  }

  return courses.filter(course =>
    course.difficulty && course.difficulty.toLowerCase() === difficulty.toLowerCase()
  );
}

/**
 * Sort courses by various criteria
 */
export function sortCourses(courses, sortBy = 'newest') {
  const sorted = [...courses];

  switch (sortBy) {
    case 'newest':
      return sorted.sort((a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
      );

    case 'oldest':
      return sorted.sort((a, b) =>
        new Date(a.created_at) - new Date(b.created_at)
      );

    case 'title':
      return sorted.sort((a, b) =>
        (a.title || '').localeCompare(b.title || '')
      );

    case 'points-high':
      return sorted.sort((a, b) =>
        (b.points || 0) - (a.points || 0)
      );

    case 'points-low':
      return sorted.sort((a, b) =>
        (a.points || 0) - (b.points || 0)
      );

    case 'popular':
      return sorted.sort((a, b) =>
        (b.enrolled_count || 0) - (a.enrolled_count || 0)
      );

    default:
      return sorted;
  }
}

/**
 * Apply all filters and sorting
 */
export function applyFilters(courses, filters) {
  let filtered = [...courses];

  // Apply search
  if (filters.search) {
    filtered = filterCourses(filtered, filters.search);
  }

  // Apply category filter
  if (filters.category) {
    filtered = filterByCategory(filtered, filters.category);
  }

  // Apply difficulty filter
  if (filters.difficulty) {
    filtered = filterByDifficulty(filtered, filters.difficulty);
  }

  // Apply sorting
  if (filters.sortBy) {
    filtered = sortCourses(filtered, filters.sortBy);
  }

  return filtered;
}

/**
 * Get unique categories from courses
 */
export function getCategories(courses) {
  const categories = new Set();
  courses.forEach(course => {
    if (course.category) {
      categories.add(course.category);
    }
  });
  return ['all', ...Array.from(categories).sort()];
}

/**
 * Get unique difficulties from courses
 */
export function getDifficulties(courses) {
  const difficulties = new Set();
  courses.forEach(course => {
    if (course.difficulty) {
      difficulties.add(course.difficulty);
    }
  });
  return ['all', ...Array.from(difficulties).sort()];
}

/**
 * Paginate results
 */
export function paginate(items, page = 1, perPage = 12) {
  const start = (page - 1) * perPage;
  const end = start + perPage;

  return {
    items: items.slice(start, end),
    currentPage: page,
    totalPages: Math.ceil(items.length / perPage),
    totalItems: items.length,
    hasNext: end < items.length,
    hasPrev: page > 1,
  };
}

/**
 * Highlight search matches in text
 */
export function highlightMatch(text, search) {
  if (!search || !text) return text;

  const regex = new RegExp(`(${search})`, 'gi');
  return text.replace(regex, '<mark class="bg-yellow-200">$1</mark>');
}
