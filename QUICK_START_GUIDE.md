# 🚀 Quick Start Guide - New Features

This guide will help you quickly understand and use the new optimizations and features added to the GDSC Platform.

---

## 📋 Table of Contents

1. [Search & Filter](#search--filter)
2. [Dark Mode](#dark-mode)
3. [Keyboard Shortcuts](#keyboard-shortcuts)
4. [Performance Improvements](#performance-improvements)
5. [Developer Guide](#developer-guide)

---

## 🔍 Search & Filter

### Using Search
Navigate to **Courses** page (`/app/courses`) and you'll see:

```
┌─────────────────────────────────────────┐
│  🔍 Search courses...                   │
└─────────────────────────────────────────┘
```

**Features:**
- Type to search (automatically filters as you type)
- Searches across: Title, Description, Category, Instructor
- Fuzzy matching (finds results even with typos)
- 300ms debounce (smooth performance)

### Using Filters

**Category Filter:**
```
All Categories ▼
├── Web Development
├── Mobile Development
├── Data Science
└── ...
```

**Difficulty Filter:**
```
All Levels ▼
├── Beginner
├── Intermediate
└── Advanced
```

**Sort Options:**
- Newest First (default)
- Oldest First
- Title (A-Z)
- Points (High to Low)
- Points (Low to High)
- Most Popular

### View Modes

Toggle between:
- **Grid View** (⊞) - Card layout
- **List View** (📋) - Detailed list

### Pagination
- 12 courses per page
- Navigate with Previous/Next
- Click page numbers to jump
- Shows total count

---

## 🌙 Dark Mode

### Activating Dark Mode

**Method 1: Click the Toggle**
Look for the moon icon (🌙) in the navbar:
```
Light Mode: ☀️ (yellow sun icon)
Dark Mode: 🌙 (moon icon)
```

**Method 2: System Preference**
Dark mode automatically detects your system preference on first load.

### Features
- ✅ Smooth transitions
- ✅ Persists across sessions
- ✅ All components optimized
- ✅ Better battery life (OLED screens)
- ✅ Reduced eye strain

### For Developers

**Using dark mode classes:**
```css
/* Automatic dark mode styling */
.bg-white dark:bg-slate-900
.text-gray-800 dark:text-gray-200
.border-gray-200 dark:border-slate-700
```

**Check current theme:**
```javascript
const theme = localStorage.getItem('theme'); // 'light' or 'dark'
const isDark = document.documentElement.classList.contains('dark');
```

---

## ⌨️ Keyboard Shortcuts

### Quick Reference

| Shortcut | Action | Context |
|----------|--------|---------|
| `Shift + ?` | Show shortcuts help | Anywhere |
| `Ctrl + K` | Toggle notifications | Anywhere |
| `H` | Go to Dashboard | Anywhere |
| `/` | Go to Courses | Anywhere |
| `ESC` | Close modals | When modal open |

### How to Use

1. **Press `Shift + ?`** to see the shortcuts modal
2. Press shortcuts directly (no need to hold)
3. Works on any page

### For Developers

**Add new shortcuts:**
```javascript
import { useKeyboardShortcut } from '@/lib/hooks';

// Simple shortcut
useKeyboardShortcut('n', () => {
  // Create new item
});

// With modifiers
useKeyboardShortcut('s', () => {
  // Save
}, { ctrl: true });

// With multiple modifiers
useKeyboardShortcut('z', () => {
  // Undo
}, { ctrl: true, shift: true });
```

---

## ⚡ Performance Improvements

### Optimized Dashboard

**Before:**
- 6 separate API calls
- ~2-3 seconds load time
- Constant polling (every 30s)

**After:**
- 1 batched API call
- ~800ms load time
- Manual refresh only

### Request Caching

All GET requests are now cached:
- **Short cache** (30s): User data
- **Medium cache** (5 min): Courses, resources
- **Long cache** (30 min): Static content

**Benefits:**
- Instant page loads on return visits
- Reduced server load
- Lower bandwidth usage

### For Developers

**Using the API client:**
```javascript
import { api } from '@/lib/api-client';

// GET request (cached by default)
const data = await api.get('/api/courses');

// POST request (clears related cache)
const result = await api.post('/api/courses', {
  title: 'New Course',
  description: 'Description'
});

// Custom cache TTL
const data = await api.get('/api/data', {
  cacheTTL: 60000 // 1 minute
});

// Skip cache
const data = await api.get('/api/data', {
  cache: false
});
```

**Clear cache manually:**
```javascript
import { clearCache } from '@/lib/api-client';

// Clear all cache
clearCache();

// Clear specific pattern
clearCache('courses'); // Clears all course-related cache
```

---

## 👨‍💻 Developer Guide

### New Utilities

#### 1. Search & Filter Utils
```javascript
import {
  filterCourses,
  sortCourses,
  paginate,
  applyFilters
} from '@/lib/search-utils';

// Filter courses
const filtered = filterCourses(courses, 'javascript');

// Sort courses
const sorted = sortCourses(courses, 'newest');

// Paginate
const page = paginate(courses, 1, 12);
// Returns: { items, currentPage, totalPages, hasNext, hasPrev }

// Apply all filters at once
const result = applyFilters(courses, {
  search: 'react',
  category: 'web',
  difficulty: 'beginner',
  sortBy: 'popular'
});
```

#### 2. Custom Hooks
```javascript
import {
  useFetch,
  useMutation,
  useDebounce,
  useKeyboardShortcut
} from '@/lib/hooks';

// Fetch data
const { data, loading, error, refetch } = useFetch('/api/courses');

// Mutation
const { mutate, loading } = useMutation('/api/courses', {
  method: 'POST',
  onSuccess: (data) => console.log('Success!', data)
});

// Debounced value
const [search, setSearch] = useState('');
const debouncedSearch = useDebounce(search, 300);

// Keyboard shortcut
useKeyboardShortcut('k', () => {
  console.log('K pressed!');
}, { ctrl: true });
```

#### 3. API Client
```javascript
import { apiRequest, batchRequests } from '@/lib/api-client';

// Single request
const data = await apiRequest('/api/courses');

// Batch multiple requests
const results = await batchRequests([
  { endpoint: '/api/courses', options: {} },
  { endpoint: '/api/events', options: {} },
  { endpoint: '/api/leaderboard', options: {} }
]);
```

### Component Patterns

#### Loading States
```javascript
import Skeleton from '@/components/ui/Skeleton';

if (loading) {
  return (
    <div className="space-y-4">
      <Skeleton variant="title" />
      <Skeleton variant="card" />
      <Skeleton variant="text" />
    </div>
  );
}
```

#### Error States
```javascript
if (error) {
  return (
    <Card className="text-center p-12">
      <div className="text-4xl mb-4">⚠️</div>
      <h2 className="text-xl font-bold mb-2">Error</h2>
      <p className="text-gray-600 mb-4">{error}</p>
      <Button onClick={refetch}>Try Again</Button>
    </Card>
  );
}
```

#### Empty States
```javascript
if (items.length === 0) {
  return (
    <Card className="text-center p-12">
      <div className="text-6xl mb-4">📭</div>
      <h2 className="text-xl font-bold mb-2">No Items Found</h2>
      <p className="text-gray-600 mb-4">Try adjusting your filters</p>
      <Button onClick={clearFilters}>Clear Filters</Button>
    </Card>
  );
}
```

### Dark Mode Support

**Add dark mode to new components:**
```javascript
<div className="bg-white dark:bg-slate-900">
  <h1 className="text-gray-800 dark:text-gray-200">Title</h1>
  <p className="text-gray-600 dark:text-gray-400">Description</p>
  <button className="bg-primary-600 dark:bg-primary-500 hover:bg-primary-700 dark:hover:bg-primary-600">
    Click Me
  </button>
</div>
```

**Common dark mode classes:**
```css
/* Backgrounds */
bg-white dark:bg-slate-900
bg-gray-50 dark:bg-slate-800
bg-gray-100 dark:bg-slate-700

/* Text */
text-gray-800 dark:text-gray-200
text-gray-600 dark:text-gray-400
text-gray-500 dark:text-gray-500

/* Borders */
border-gray-200 dark:border-slate-700
border-gray-300 dark:border-slate-600

/* Hover States */
hover:bg-gray-100 dark:hover:bg-slate-700
hover:text-gray-900 dark:hover:text-gray-100
```

---

## 🎯 Best Practices

### 1. Use Custom Hooks
```javascript
// ✅ Good
const { data, loading } = useFetch('/api/courses');

// ❌ Avoid
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
useEffect(() => {
  fetch('/api/courses')...
}, []);
```

### 2. Use API Client
```javascript
// ✅ Good
import { api } from '@/lib/api-client';
const data = await api.get('/api/courses');

// ❌ Avoid
const res = await fetch('/api/courses');
const data = await res.json();
```

### 3. Debounce Search Inputs
```javascript
// ✅ Good
const [search, setSearch] = useState('');
const debouncedSearch = useDebounce(search, 300);

// ❌ Avoid
const [search, setSearch] = useState('');
// Triggers on every keystroke
```

### 4. Use Loading States
```javascript
// ✅ Good
if (loading) return <Skeleton />;
if (error) return <ErrorState />;
return <Content />;

// ❌ Avoid
return loading ? 'Loading...' : <Content />;
```

### 5. Cache Appropriately
```javascript
// ✅ Good - Cache GET requests
api.get('/api/courses', { cacheTTL: 300000 });

// ✅ Good - Don't cache user-specific data too long
api.get('/api/user/profile', { cacheTTL: 30000 });

// ❌ Avoid - Caching POST requests
api.post('/api/courses', data, { cache: true });
```

---

## 🐛 Troubleshooting

### Search Not Working
**Issue:** Search doesn't filter results
**Solution:** 
- Clear browser cache
- Check console for errors
- Ensure data is loaded before searching

### Dark Mode Not Persisting
**Issue:** Theme resets on page reload
**Solution:**
- Check localStorage is enabled
- Clear browser data and try again
- Ensure JavaScript is enabled

### Keyboard Shortcuts Not Working
**Issue:** Shortcuts don't trigger
**Solution:**
- Ensure no input field is focused
- Check browser console for conflicts
- Press `Shift + ?` to verify shortcuts

### Cache Issues
**Issue:** Seeing old data
**Solution:**
```javascript
// Clear cache
import { clearCache } from '@/lib/api-client';
clearCache();

// Or force refresh
const data = await api.get('/api/courses', { cache: false });
```

---

## 📊 Performance Tips

### 1. Use Pagination
```javascript
// ✅ Good - Load 12 items at a time
const page = paginate(items, currentPage, 12);

// ❌ Avoid - Loading 1000s of items
return items.map(item => <Card key={item.id} {...item} />);
```

### 2. Implement Virtual Scrolling (for large lists)
```javascript
// For lists with 100+ items
import { useVirtualizer } from '@tanstack/react-virtual';
```

### 3. Lazy Load Images
```javascript
// ✅ Good
import Image from 'next/image';
<Image src={src} alt={alt} loading="lazy" />

// ❌ Avoid
<img src={src} alt={alt} />
```

### 4. Memoize Expensive Calculations
```javascript
// ✅ Good
const filteredCourses = useMemo(() => 
  applyFilters(courses, filters),
  [courses, filters]
);

// ❌ Avoid
const filteredCourses = applyFilters(courses, filters);
```

---

## 📚 Additional Resources

- [Full Optimization Summary](./OPTIMIZATION_SUMMARY.md)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind Dark Mode](https://tailwindcss.com/docs/dark-mode)
- [React Performance](https://react.dev/learn/render-and-commit)

---

## 🤝 Support

Need help? 
1. Check the code comments
2. Review `OPTIMIZATION_SUMMARY.md`
3. Check browser console (F12)
4. Review function JSDoc comments

---

## ✨ Summary Checklist

- [ ] Tried search and filters on courses page
- [ ] Toggled dark mode on/off
- [ ] Used keyboard shortcuts (Shift + ?)
- [ ] Checked dashboard performance
- [ ] Reviewed code examples
- [ ] Understood caching behavior
- [ ] Implemented dark mode in new components

---

**Happy Coding! 🚀**

*Version 2.0 - January 2025*