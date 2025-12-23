// DOM Elements
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const togglePasswordBtns = document.querySelectorAll('.toggle-password');
const passwordInputs = document.querySelectorAll('input[type="password"]');
const passwordStrength = document.getElementById('password');
const strengthText = document.getElementById('strengthText');
const strengthSegments = document.querySelectorAll('.strength-segment');

// Toggle Password Visibility
if (togglePasswordBtns.length > 0) {
    togglePasswordBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.previousElementSibling;
            const icon = this.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });
}

// Password Strength Checker
if (passwordStrength) {
    passwordStrength.addEventListener('input', function() {
        const password = this.value;
        checkPasswordStrength(password);
    });
}

function checkPasswordStrength(password) {
    // Reset strength meter
    strengthSegments.forEach(segment => {
        segment.style.backgroundColor = '#e9ecef';
    });
    
    // Calculate strength (simple example)
    let strength = 0;
    let text = '';
    
    // Length check
    if (password.length >= 8) strength++;
    
    // Contains number
    if (/[0-9]/.test(password)) strength++;
    
    // Contains lowercase and uppercase
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    
    // Contains special character
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    // Update UI based on strength
    for (let i = 0; i < strength; i++) {
        if (i < strengthSegments.length) {
            strengthSegments[i].style.backgroundColor = getStrengthColor(strength);
        }
    }
    
    // Update text
    if (password.length === 0) {
        text = '';
    } else if (strength <= 1) {
        text = 'Weak';
    } else if (strength <= 3) {
        text = 'Medium';
    } else {
        text = 'Strong';
    }
    
    if (strengthText) {
        strengthText.textContent = text;
        strengthText.style.color = getStrengthColor(strength);
    }
}

function getStrengthColor(strength) {
    if (strength <= 1) return '#dc3545'; // Red for weak
    if (strength <= 3) return '#ffc107'; // Yellow for medium
    return '#28a745'; // Green for strong
}

// Form Validation
function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input[required]');
    
    inputs.forEach(input => {
        const formGroup = input.closest('.form-group');
        const errorMessage = formGroup ? formGroup.querySelector('.error-message') : null;
        
        // Reset error state
        if (formGroup) formGroup.classList.remove('error');
        if (errorMessage) errorMessage.style.display = 'none';
        
        // Check if field is empty
        if (!input.value.trim()) {
            showError(formGroup, errorMessage, 'This field is required');
            isValid = false;
            return;
        }
        
        // Email validation
        if (input.type === 'email' && !isValidEmail(input.value)) {
            showError(formGroup, errorMessage, 'Please enter a valid email address');
            isValid = false;
            return;
        }
        
        // Password confirmation
        if (input.id === 'confirmPassword') {
            const password = form.querySelector('#password');
            if (password && input.value !== password.value) {
                showError(formGroup, errorMessage, 'Passwords do not match');
                isValid = false;
                return;
            }
        }
        
        // Password strength check for registration
        if (input.id === 'password' && form.id === 'registerForm' && input.value.length < 8) {
            showError(formGroup, errorMessage, 'Password must be at least 8 characters long');
            isValid = false;
            return;
        }
    });
    
    return isValid;
}

function showError(formGroup, errorElement, message) {
    if (formGroup) formGroup.classList.add('error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Form Submission
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm(this)) {
            // Simulate form submission
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            // In a real app, you would send this to your backend
            console.log('Login form submitted:', data);
            
            // Show success message
            alert('Login successful!');
            // Redirect to dashboard or home page
            // window.location.href = 'dashboard.html';
        }
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm(this)) {
            // Check if passwords match
            const password = this.querySelector('#password');
            const confirmPassword = this.querySelector('#confirmPassword');
            
            if (password && confirmPassword && password.value !== confirmPassword.value) {
                const formGroup = confirmPassword.closest('.form-group');
                const errorMessage = formGroup ? formGroup.querySelector('.error-message') : null;
                showError(formGroup, errorMessage, 'Passwords do not match');
                return;
            }
            
            // Check if terms are accepted
            const termsCheckbox = this.querySelector('#terms');
            if (termsCheckbox && !termsCheckbox.checked) {
                alert('Please accept the terms and conditions');
                return;
            }
            
            // Simulate form submission
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            // In a real app, you would send this to your backend
            console.log('Registration form submitted:', data);
            
            // Show success message and redirect
            alert('Registration successful! You can now log in.');
            // Redirect to login page
            window.location.href = 'login.html';
        }
    });
}

// Initialize form validation on input
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input');
        
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                if (this.value.trim()) {
                    validateForm(form);
                }
            });
        });
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initFormValidation();
});
