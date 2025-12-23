/**
 * Database Seeding Script
 *
 * This script adds dummy data for testing the platform.
 * Run with: npm run db:seed
 *
 * Make sure you've run db:init first!
 */

require("dotenv").config();
const { Client } = require("pg");
const bcrypt = require("bcryptjs");

async function seedDatabase() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error("❌ Error: DATABASE_URL not found in .env file");
    process.exit(1);
  }

  console.log("🔄 Connecting to database...");

  const client = new Client({
    connectionString: databaseUrl,
  });

  try {
    await client.connect();
    console.log("✅ Connected to database");

    // Hash password for all test users
    const hashedPassword = await bcrypt.hash("password123", 10);

    // 1. Create test users
    console.log("🔄 Creating test users...");

    const adminResult = await client.query(
      `INSERT INTO users (name, email, password, role, points)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      ["Admin User", "admin@gdsc.com", hashedPassword, "admin", 1000],
    );
    const adminId = adminResult.rows[0].id;

    const instructorResult = await client.query(
      `INSERT INTO users (name, email, password, role, points)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [
        "Instructor User",
        "instructor@gdsc.com",
        hashedPassword,
        "instructor",
        500,
      ],
    );
    const instructorId = instructorResult.rows[0].id;

    const studentResult = await client.query(
      `INSERT INTO users (name, email, password, role, points)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      ["Student User", "student@gdsc.com", hashedPassword, "student", 250],
    );
    const studentId = studentResult.rows[0].id;

    // Create additional students for leaderboard
    for (let i = 1; i <= 5; i++) {
      await client.query(
        `INSERT INTO users (name, email, password, role, points)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email) DO NOTHING`,
        [
          `Student ${i}`,
          `student${i}@gdsc.com`,
          hashedPassword,
          "student",
          200 - i * 10,
        ],
      );
    }

    console.log("✅ Test users created");

    // 2. Create courses with modules and lessons
    console.log("🔄 Creating courses, modules, and lessons...");

    const courses = [
      {
        title: "Introduction to Web Development",
        description:
          "Learn the basics of HTML, CSS, and JavaScript. Perfect for beginners!",
        category: "Web Development",
        difficulty: "beginner",
        instructor_id: instructorId,
        points: 100,
        modules: [
          {
            title: "Getting Started",
            description:
              "Introduction to the web and setting up your environment.",
            lessons: [
              {
                title: "Welcome to the Course",
                content: "Overview of what we will learn.",
                duration_minutes: 5,
                is_preview: true,
              },
              {
                title: "How the Web Works",
                content: "Client-server architecture explained.",
                duration_minutes: 10,
                is_preview: true,
              },
              {
                title: "Setting Up VS Code",
                content: "Installing VS Code and extensions.",
                duration_minutes: 15,
                is_preview: false,
              },
            ],
          },
          {
            title: "HTML Basics",
            description: "Structure your web pages.",
            lessons: [
              {
                title: "HTML Document Structure",
                content: "Doctype, head, and body tags.",
                duration_minutes: 12,
                is_preview: false,
              },
              {
                title: "Common HTML Tags",
                content: "Headings, paragraphs, lists, and links.",
                duration_minutes: 20,
                is_preview: false,
              },
              {
                title: "Forms and Inputs",
                content: "Creating interactive forms.",
                duration_minutes: 25,
                is_preview: false,
              },
            ],
          },
          {
            title: "CSS Fundamentals",
            description: "Styling your web pages.",
            lessons: [
              {
                title: "Selectors and Properties",
                content: "How to target elements.",
                duration_minutes: 15,
                is_preview: false,
              },
              {
                title: "Box Model",
                content: "Margin, border, padding, and content.",
                duration_minutes: 18,
                is_preview: false,
              },
              {
                title: "Flexbox Layout",
                content: "Modern layout techniques.",
                duration_minutes: 30,
                is_preview: false,
              },
            ],
          },
        ],
      },
      {
        title: "Advanced React Patterns",
        description:
          "Master advanced React concepts including hooks, context, and performance optimization.",
        category: "Web Development",
        difficulty: "advanced",
        instructor_id: instructorId,
        points: 200,
        modules: [
          {
            title: "Advanced Hooks",
            description: "Deep dive into useEffect, useMemo, and useCallback.",
            lessons: [
              {
                title: "The useEffect Dependency Array",
                content: "Avoiding infinite loops.",
                duration_minutes: 20,
                is_preview: true,
              },
              {
                title: "Custom Hooks",
                content: "Extracting reusable logic.",
                duration_minutes: 25,
                is_preview: false,
              },
            ],
          },
          {
            title: "State Management",
            description: "Managing complex state.",
            lessons: [
              {
                title: "Context API vs Redux",
                content: "When to use which tool.",
                duration_minutes: 30,
                is_preview: false,
              },
              {
                title: "Zustand Crash Course",
                content: "Simple state management.",
                duration_minutes: 25,
                is_preview: false,
              },
            ],
          },
        ],
      },
      {
        title: "Community Service Program",
        description:
          "50-hour community service program. Mentor 5 students over 16 weeks.",
        category: "Community",
        difficulty: "intermediate",
        instructor_id: instructorId,
        points: 500,
        modules: [
          {
            title: "Program Overview",
            description: "Understanding the requirements.",
            lessons: [
              {
                title: "Program Guidelines",
                content: "Rules and expectations.",
                duration_minutes: 15,
                is_preview: true,
              },
              {
                title: "Tracking Hours",
                content: "How to log your service hours.",
                duration_minutes: 10,
                is_preview: false,
              },
            ],
          },
          {
            title: "Mentorship Skills",
            description: "How to be an effective mentor.",
            lessons: [
              {
                title: "Active Listening",
                content: "Communication skills.",
                duration_minutes: 20,
                is_preview: false,
              },
              {
                title: "Giving Feedback",
                content: "Constructive criticism.",
                duration_minutes: 20,
                is_preview: false,
              },
            ],
          },
        ],
      },
      {
        title: "Python for Data Science",
        description:
          "Learn Python programming and data analysis with pandas and numpy.",
        category: "Data Science",
        difficulty: "intermediate",
        instructor_id: instructorId,
        points: 150,
        modules: [
          {
            title: "Python Basics",
            description: "Syntax and data types.",
            lessons: [
              {
                title: "Variables and Types",
                content: "Strings, numbers, lists.",
                duration_minutes: 15,
                is_preview: true,
              },
              {
                title: "Control Flow",
                content: "If statements and loops.",
                duration_minutes: 20,
                is_preview: false,
              },
            ],
          },
          {
            title: "Data Analysis with Pandas",
            description: "Working with DataFrames.",
            lessons: [
              {
                title: "Loading Data",
                content: "Reading CSV files.",
                duration_minutes: 15,
                is_preview: false,
              },
              {
                title: "Data Cleaning",
                content: "Handling missing values.",
                duration_minutes: 25,
                is_preview: false,
              },
            ],
          },
        ],
      },
    ];

    const courseIds = [];

    for (const course of courses) {
      // Create Course
      const courseResult = await client.query(
        `INSERT INTO courses (title, description, category, difficulty, instructor_id, points)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [
          course.title,
          course.description,
          course.category,
          course.difficulty,
          course.instructor_id,
          course.points,
        ],
      );
      const courseId = courseResult.rows[0].id;
      courseIds.push(courseId);

      // Create Modules and Lessons
      if (course.modules) {
        let moduleOrder = 1;
        for (const module of course.modules) {
          const moduleResult = await client.query(
            `INSERT INTO modules (course_id, title, description, order_index)
             VALUES ($1, $2, $3, $4)
             RETURNING id`,
            [courseId, module.title, module.description, moduleOrder++],
          );
          const moduleId = moduleResult.rows[0].id;

          if (module.lessons) {
            let lessonOrder = 1;
            for (const lesson of module.lessons) {
              await client.query(
                `INSERT INTO lessons (module_id, title, content, duration_minutes, is_preview, order_index)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [
                  moduleId,
                  lesson.title,
                  lesson.content,
                  lesson.duration_minutes,
                  lesson.is_preview,
                  lessonOrder++,
                ],
              );
            }
          }
        }
      }
    }

    console.log("✅ Courses, modules, and lessons created");

    // 3. Create assignments for first course
    console.log("🔄 Creating assignments...");

    const assignments = [
      {
        course_id: courseIds[0],
        title: "Build a Personal Portfolio",
        points: 50,
        order: 1,
      },
      {
        course_id: courseIds[0],
        title: "Create a Todo App",
        points: 50,
        order: 2,
      },
      {
        course_id: courseIds[1],
        title: "Build a Complex State Management System",
        points: 100,
        order: 1,
      },
      {
        course_id: courseIds[1],
        title: "Optimize React Performance",
        points: 100,
        order: 2,
      },
    ];

    const assignmentIds = [];
    for (const assignment of assignments) {
      const result = await client.query(
        `INSERT INTO assignments (course_id, title, points, order_index)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [
          assignment.course_id,
          assignment.title,
          assignment.points,
          assignment.order,
        ],
      );
      assignmentIds.push(result.rows[0].id);
    }

    console.log("✅ Assignments created");

    // 4. Create events
    console.log("🔄 Creating events...");

    const events = [
      {
        name: "GDSC Welcome Event",
        description: "Welcome new members to GDSC!",
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        points: 50,
      },
      {
        name: "Hackathon Workshop",
        description: "Learn how to participate in hackathons effectively.",
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        points: 100,
      },
      {
        name: "Tech Talk: AI & ML",
        description:
          "Guest speaker on Artificial Intelligence and Machine Learning.",
        date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
        points: 75,
      },
    ];

    const eventIds = [];
    for (const event of events) {
      const result = await client.query(
        `INSERT INTO events (name, description, date, points)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [event.name, event.description, event.date, event.points],
      );
      eventIds.push(result.rows[0].id);
    }

    console.log("✅ Events created");

    // 5. Enroll student in first course
    console.log("🔄 Creating enrollments...");
    await client.query(
      `INSERT INTO course_enrollments (user_id, course_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, course_id) DO NOTHING`,
      [studentId, courseIds[0]],
    );

    // 6. Create some badges
    console.log("🔄 Creating badges...");
    await client.query(
      `INSERT INTO badges (user_id, name, description, icon)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [
        studentId,
        "First Course Completed",
        "Completed your first course!",
        "🎓",
      ],
    );

    await client.query(
      `INSERT INTO badges (user_id, name, description, icon)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [studentId, "100 Points Milestone", "Earned 100 points!", "⭐"],
    );

    console.log("✅ Badges created");

    console.log("\n✅ Database seeded successfully!");
    console.log("\n📋 Test Accounts:");
    console.log("   Admin: admin@gdsc.com / password123");
    console.log("   Instructor: instructor@gdsc.com / password123");
    console.log("   Student: student@gdsc.com / password123");
  } catch (error) {
    console.error("❌ Error seeding database:", error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seedDatabase();
