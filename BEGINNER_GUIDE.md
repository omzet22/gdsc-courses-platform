# 🚀 Complete Beginner's Guide - GDSC Platform Setup

**Don't worry if you're new to web development!** This guide will walk you through everything step by step.

---

## 📋 What You Need to Install First

### Step 1: Install PostgreSQL (Database)

PostgreSQL is where all your data (users, courses, etc.) will be stored.

#### For Windows:

1. **Download PostgreSQL:**
   - Go to: https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download PostgreSQL 15 or 16 (latest version)

2. **Install PostgreSQL:**
   - Run the installer
   - **IMPORTANT:** During installation, remember the password you set for the `postgres` user
   - Keep all default settings (port 5432, etc.)
   - Click "Next" through all steps

3. **Verify Installation:**
   - Open "pgAdmin 4" (installed with PostgreSQL)
   - Or open Command Prompt and type: `psql --version`
   - If you see a version number, it's installed!

---

### Step 2: Verify Node.js is Installed

You already have Node.js (that's how you ran `npm install`). To check:
- Open PowerShell in this folder
- Type: `node --version`
- You should see something like: `v18.x.x` or `v20.x.x`

---

## 🔧 Step-by-Step Setup

### STEP 1: Open Your .env File

1. In your project folder (`E:\Study\web`), find the file named `.env`
2. Open it with Notepad or any text editor
3. You'll see something like this:

```
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/gdsc_platform
JWT_SECRET=99a5840d7e9c07491f0da90ee6398257c81f3437695e37e49762989d3498b7c9
...
```

### STEP 2: Update Database Connection

**Find this line:**
```
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/gdsc_platform
```

**Replace `your_password` with the password you set during PostgreSQL installation.**

**Example:**
If your PostgreSQL password is `mypassword123`, change it to:
```
DATABASE_URL=postgresql://postgres:mypassword123@localhost:5432/gdsc_platform
```

**Save the file!**

---

### STEP 3: Create the Database

You need to create a database called `gdsc_platform` in PostgreSQL.

#### Option A: Using pgAdmin (Easier for Beginners)

1. Open **pgAdmin 4** (search for it in Windows Start menu)
2. Enter your PostgreSQL password when prompted
3. In the left sidebar, right-click on "Databases"
4. Click "Create" → "Database..."
5. In "Database" field, type: `gdsc_platform`
6. Click "Save"
7. Done! ✅

#### Option B: Using Command Line

1. Open PowerShell
2. Type: `psql -U postgres`
3. Enter your PostgreSQL password
4. Type: `CREATE DATABASE gdsc_platform;`
5. Type: `\q` to exit
6. Done! ✅

---

### STEP 4: Initialize the Database (Create Tables)

Now we'll create all the tables (users, courses, etc.) in your database.

1. Open PowerShell in your project folder (`E:\Study\web`)
2. Type this command:
   ```
   npm run db:init
   ```
3. Wait for it to finish
4. You should see: "✅ All tables created successfully!"

**If you see an error:**
- Check that PostgreSQL is running (look for it in Windows Services)
- Double-check your password in the `.env` file
- Make sure the database `gdsc_platform` exists

---

### STEP 5: Add Test Data (Optional but Recommended)

This adds sample users, courses, and data so you can test the website.

1. In PowerShell, type:
   ```
   npm run db:seed
   ```
2. Wait for it to finish
3. You should see test account information

**Test Accounts Created:**
- Admin: `admin@gdsc.com` / `password123`
- Instructor: `instructor@gdsc.com` / `password123`
- Student: `student@gdsc.com` / `password123`

---

### STEP 6: Create Uploads Folder

This folder stores files that users upload.

1. In PowerShell, type:
   ```
   mkdir uploads
   ```
2. Done! ✅

---

### STEP 7: Start the Website!

Now you can start your website and see it in action!

1. In PowerShell, type:
   ```
   npm run dev
   ```
2. Wait a few seconds
3. You should see: "Ready on http://localhost:3000"
4. Open your web browser
5. Go to: **http://localhost:3000**

**🎉 Your website is now running!**

---

## 🧪 Testing Your Website

1. You should see a login page
2. Try logging in with:
   - Email: `student@gdsc.com`
   - Password: `password123`
3. You'll see the student dashboard!

---

## ❌ Common Problems & Solutions

### Problem: "Cannot connect to database"
**Solution:**
- Make sure PostgreSQL is running (check Windows Services)
- Check your password in `.env` file
- Make sure database `gdsc_platform` exists

### Problem: "Port 3000 is already in use"
**Solution:**
- Another program is using port 3000
- Change `PORT=3000` to `PORT=3001` in `.env` file
- Then visit: http://localhost:3001

### Problem: "Module not found"
**Solution:**
- Run: `npm install` again

### Problem: PostgreSQL password doesn't work
**Solution:**
- Reset PostgreSQL password:
  1. Open pgAdmin
  2. Right-click on server → Properties
  3. Change password
  4. Update `.env` file with new password

---

## 📞 Need Help?

If you get stuck at any step:
1. **Take a screenshot** of the error message
2. **Tell me which step** you're on
3. **I'll help you fix it!**

---

## ✅ Checklist

Before starting the server, make sure:
- [ ] PostgreSQL is installed
- [ ] Database `gdsc_platform` is created
- [ ] `.env` file has correct database password
- [ ] Ran `npm run db:init` successfully
- [ ] Ran `npm run db:seed` (optional)
- [ ] Created `uploads` folder
- [ ] Ready to run `npm run dev`

---

**You've got this! 🚀 Take it one step at a time.**

