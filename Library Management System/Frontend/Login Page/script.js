// API Configuration
const API_BASE_URL = 'http://localhost:5000/api'; // Your backend URL
const AUTH_API = `${API_BASE_URL}/auth`;

// DOM Elements
const loginForm = document.getElementById('loginForm');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitSpinner = document.getElementById('submitSpinner');
const apiError = document.getElementById('apiError');
const togglePassword = document.getElementById('togglePassword');

// Form fields
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberCheckbox = document.getElementById('remember');

// Error elements
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');

// Toggle password visibility
togglePassword.addEventListener('click', function() {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    // Toggle eye icon
    const icon = this.querySelector('i');
    if (type === 'text') {
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
});

// Email validation on blur
emailInput.addEventListener('blur', function() {
    const email = this.value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email && !emailRegex.test(email)) {
        this.classList.add('error');
        emailError.textContent = 'Please enter a valid email address';
    } else {
        this.classList.remove('error');
        emailError.textContent = '';
    }
});

// Clear error on input
function clearError(field, errorElement) {
    field.addEventListener('input', () => {
        field.classList.remove('error');
        if (errorElement) {
            errorElement.textContent = '';
        }
    });
}

// Initialize error clearing
clearError(emailInput, emailError);
clearError(passwordInput, passwordError);

// Form validation
function validateForm() {
    let isValid = true;

    // Clear previous errors
    [emailError, passwordError].forEach(el => el.textContent = '');
    
    [emailInput, passwordInput].forEach(field => {
        field.classList.remove('error');
    });

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput.value.trim()) {
        emailInput.classList.add('error');
        emailError.textContent = 'Email is required';
        isValid = false;
    } else if (!emailRegex.test(emailInput.value)) {
        emailInput.classList.add('error');
        emailError.textContent = 'Please enter a valid email address';
        isValid = false;
    }

    // Validate password
    if (!passwordInput.value) {
        passwordInput.classList.add('error');
        passwordError.textContent = 'Password is required';
        isValid = false;
    }

    return isValid;
}

// Show loading state
function setLoading(isLoading) {
    if (isLoading) {
        submitBtn.disabled = true;
        submitText.style.display = 'none';
        submitSpinner.style.display = 'inline-block';
    } else {
        submitBtn.disabled = false;
        submitText.style.display = 'inline';
        submitSpinner.style.display = 'none';
    }
}

// Show API error
function showApiError(message) {
    apiError.textContent = message;
    apiError.style.display = 'block';
    apiError.style.color = '#e74c3c';
    apiError.style.backgroundColor = '#f8d7da';
    apiError.style.border = '1px solid #f5c6cb';
    apiError.style.borderRadius = '5px';
    apiError.style.padding = '15px';
    apiError.style.marginTop = '20px';
}

// Hide API error
function hideApiError() {
    apiError.style.display = 'none';
    apiError.textContent = '';
}

// Handle successful login
function handleSuccessfulLogin(data) {
    // Save token and user data to localStorage
    if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.data));
        
        // Save remember me preference
        if (rememberCheckbox.checked) {
            localStorage.setItem('rememberMe', 'true');
            localStorage.setItem('userEmail', emailInput.value.trim());
        } else {
            localStorage.removeItem('rememberMe');
            localStorage.removeItem('userEmail');
        }
    }
    
    // Show success message
    alert('Login successful! Welcome to LibraryPro.');
    
    // Redirect to home page
    window.location.href = '../Home Page/index.html';
}

// Handle form submission
loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Hide previous API error
    hideApiError();
    
    // Validate form
    if (!validateForm()) {
        return;
    }

    // IMPORTANT: Your backend expects "name" field but we're using email
    // You need to update your backend to accept email for login
    const loginData = {
        email: emailInput.value.trim(),
        password: passwordInput.value
    };

    // Show loading state
    setLoading(true);

    try {
        // Make API call to login endpoint
        const response = await fetch(`${AUTH_API}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData)
        });

        const data = await response.json();

        // Handle response
        if (response.ok) {
            // Login successful
            handleSuccessfulLogin(data);
            
        } else {
            // Login failed - show error from API
            let errorMessage = 'Login failed. Please try again.';
            
            if (data.message) {
                errorMessage = data.message;
            } else if (data.errors) {
                // Handle validation errors from backend
                const errors = Object.values(data.errors).flat();
                errorMessage = errors.join(', ');
            } else if (data.error) {
                errorMessage = data.error;
            }
            
            showApiError(errorMessage);
            
            // Scroll to error message
            apiError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    } catch (error) {
        // Network or other errors
        console.error('Login error:', error);
        showApiError('Network error. Please check your connection and try again.');
        
        // Scroll to error message
        apiError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } finally {
        // Reset loading state
        setLoading(false);
    }
});

// Initialize form on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
        // User is already logged in, redirect to home page
        window.location.href = '../Home Page/index.html';
    }
    
    // Check for remember me
    const rememberMe = localStorage.getItem('rememberMe');
    if (rememberMe === 'true') {
        const savedEmail = localStorage.getItem('userEmail');
        if (savedEmail) {
            emailInput.value = savedEmail;
            rememberCheckbox.checked = true;
        }
    }
    
    // Focus on email field
    emailInput.focus();
    
    // Check for redirect message from registration
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('registered') === 'true') {
        alert('Registration successful! You can now log in.');
    }
});

// Handle Enter key press
emailInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        passwordInput.focus();
    }
});

passwordInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        loginForm.dispatchEvent(new Event('submit'));
    }
});