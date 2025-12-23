# 🔍 Troubleshooting Login Issue

If clicking login does nothing, follow these steps:

## Step 1: Check Browser Console for Errors

1. **Open your browser** (Chrome/Edge/Firefox)
2. **Press F12** (or right-click → Inspect)
3. **Click the "Console" tab**
4. **Try to login again**
5. **Look for any RED error messages**

**Common errors you might see:**
- `Failed to fetch` → Server not running or API route issue
- `Cannot read property...` → JavaScript error
- `Network error` → Connection problem

**Tell me what error you see!**

---

## Step 2: Check if Database is Set Up

The login won't work if:
- Database tables don't exist
- No users in the database

**To check:**
1. Open PowerShell in your project folder
2. Run: `npm run db:init`
3. Run: `npm run db:seed`

---

## Step 3: Check if Server is Running

1. Look at your terminal/PowerShell where you ran `npm run dev`
2. You should see: `Ready on http://localhost:3000`
3. If you see errors, tell me what they say!

---

## Step 4: Check Network Tab

1. **Press F12** in browser
2. **Click "Network" tab**
3. **Try to login**
4. **Look for a request to `/api/auth/login`**
5. **Click on it** and check:
   - Status code (should be 200, not 500 or 404)
   - Response (what it says)

---

## Quick Fixes to Try

### Fix 1: Restart the Server
1. Stop the server (Ctrl+C in terminal)
2. Run: `npm run dev` again
3. Try login again

### Fix 2: Clear Browser Cache
1. Press **Ctrl+Shift+Delete**
2. Clear cache and cookies
3. Refresh the page (F5)
4. Try login again

### Fix 3: Check Database Connection
Make sure your `.env` file has correct database password!

---

## What to Tell Me

When you report the issue, tell me:
1. **What happens** when you click login? (nothing? error message?)
2. **Any errors in browser console?** (F12 → Console tab)
3. **Is the server running?** (do you see "Ready on http://localhost:3000"?)
4. **Did you run `npm run db:init` and `npm run db:seed`?**





