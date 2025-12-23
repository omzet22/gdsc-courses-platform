// Mobile menu toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });
}

// Close mobile menu when clicking on a nav link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Sample course data (in a real app, this would come from a database)
const courses = [
    {
        id: 1,
        title: 'Web Development Fundamentals',
        category: 'Web Development',
        instructor: 'John Doe',
        duration: '8 weeks',
        image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        rating: 4.8
    },
    {
        id: 2,
        title: 'JavaScript for Beginners',
        category: 'Programming',
        instructor: 'Jane Smith',
        duration: '6 weeks',
        image: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        rating: 4.9
    },
    {
        id: 3,
        title: 'UI/UX Design Principles',
        category: 'Design',
        instructor: 'Alex Johnson',
        duration: '4 weeks',
        image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        rating: 4.7
    },
    {
        id: 4,
        title: 'Data Science Fundamentals',
        category: 'Data Science',
        instructor: 'Sarah Williams',
        duration: '10 weeks',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        rating: 4.9
    }
];

// Function to create course card HTML
function createCourseCard(course) {
    return `
        <div class="course-card">
            <div class="course-image" style="background-image: url('${course.image}')"></div>
            <div class="course-content">
                <span class="course-category">${course.category}</span>
                <h3 class="course-title">${course.title}</h3>
                <p>Instructor: ${course.instructor}</p>
                <div class="course-meta">
                    <span><i class="far fa-clock"></i> ${course.duration}</span>
                    <span><i class="fas fa-star"></i> ${course.rating}</span>
                </div>
            </div>
        </div>
    `;
}

// Load popular courses on the homepage
function loadPopularCourses() {
    const container = document.getElementById('popular-courses');
    if (container) {
        // Show only 4 popular courses on the homepage
        const popularCourses = courses.slice(0, 4);
        container.innerHTML = popularCourses.map(course => createCourseCard(course)).join('');
    }
}

// Load all courses on the courses page
function loadAllCourses() {
    const container = document.getElementById('all-courses');
    if (container) {
        container.innerHTML = courses.map(course => createCourseCard(course)).join('');
    }
}

// Initialize the page
function init() {
    loadPopularCourses();
    loadAllCourses();
    
    // Add active class to current page in navigation
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Run when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);
