// API Configuration
const API_BASE_URL = 'http://localhost:5000/api'; // Your backend URL
const AUTH_API = `${API_BASE_URL}/auth`;

// DOM Elements
const registerForm = document.getElementById('registerForm');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitSpinner = document.getElementById('submitSpinner');
const successMessage = document.getElementById('successMessage');
const apiError = document.getElementById('apiError');

// Form fields
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const termsCheckbox = document.getElementById('terms');

// Error elements
const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const phoneError = document.getElementById('phoneError');
const passwordError = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');
const termsError = document.getElementById('termsError');

// Password strength checker
passwordInput.addEventListener('input', function() {
    const password = this.value;
    const strengthText = document.getElementById('passwordStrength');
    
    if (password.length === 0) {
        strengthText.textContent = '';
        strengthText.className = 'password-strength';
        return;
    }
    
    // Simple password strength logic
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    // Update strength text
    switch(strength) {
        case 0:
        case 1:
            strengthText.textContent = 'Weak password';
            strengthText.className = 'password-strength weak';
            break;
        case 2:
        case 3:
            strengthText.textContent = 'Medium strength password';
            strengthText.className = 'password-strength medium';
            break;
        case 4:
            strengthText.textContent = 'Strong password';
            strengthText.className = 'password-strength strong';
            break;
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

// Password match checker
confirmPasswordInput.addEventListener('input', function() {
    const passwordValue = passwordInput.value;
    const confirmPasswordValue = this.value;
    
    if (confirmPasswordValue && passwordValue !== confirmPasswordValue) {
        this.classList.add('error');
        confirmPasswordError.textContent = 'Passwords do not match';
    } else {
        this.classList.remove('error');
        confirmPasswordError.textContent = '';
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
clearError(nameInput, nameError);
clearError(emailInput, emailError);
clearError(phoneInput, phoneError);
clearError(passwordInput, passwordError);
clearError(confirmPasswordInput, confirmPasswordError);
termsCheckbox.addEventListener('change', () => {
    termsCheckbox.classList.remove('error');
    termsError.textContent = '';
});

// Form validation
function validateForm() {
    let isValid = true;

    // Clear previous errors
    [nameError, emailError, phoneError, passwordError, confirmPasswordError, termsError].forEach(el => el.textContent = '');
    
    [nameInput, emailInput, phoneInput, passwordInput, confirmPasswordInput].forEach(field => {
        field.classList.remove('error');
    });
    termsCheckbox.classList.remove('error');

    // Validate name
    if (!nameInput.value.trim()) {
        nameInput.classList.add('error');
        nameError.textContent = 'Full name is required';
        isValid = false;
    }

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
    } else if (passwordInput.value.length < 6) {
        passwordInput.classList.add('error');
        passwordError.textContent = 'Password must be at least 6 characters long';
        isValid = false;
    }

    // Validate confirm password
    if (!confirmPasswordInput.value) {
        confirmPasswordInput.classList.add('error');
        confirmPasswordError.textContent = 'Please confirm your password';
        isValid = false;
    } else if (passwordInput.value !== confirmPasswordInput.value) {
        confirmPasswordInput.classList.add('error');
        confirmPasswordError.textContent = 'Passwords do not match';
        isValid = false;
    }

    // Validate terms
    if (!termsCheckbox.checked) {
        termsCheckbox.classList.add('error');
        termsError.textContent = 'You must agree to the terms and conditions';
        isValid = false;
    }

    // Phone is optional, no validation needed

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

// Handle successful registration
function handleSuccessfulRegistration(data) {
    // Save token to localStorage for future requests
    if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.data));
    }
    
    // Show success message
    successMessage.style.display = 'block';
    
    // Redirect to login page after delay
    setTimeout(() => {
        // Clear form
        registerForm.reset();
        
        // Redirect to login page
        window.location.href = '../Login Page/index.html';
    }, 2000);
}

// Handle form submission
registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Hide previous API error
    hideApiError();
    
    // Validate form
    if (!validateForm()) {
        return;
    }

    // Prepare registration data according to your authController.js
    const registrationData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        password: passwordInput.value,
        phone: phoneInput.value.trim() || null // Phone is optional
    };

    // Show loading state
    setLoading(true);

    try {
        // Make API call to register endpoint
        const response = await fetch(`${AUTH_API}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(registrationData)
        });

        const data = await response.json();

        // Handle response
        if (response.ok) {
            // Registration successful
            handleSuccessfulRegistration(data);
            
        } else {
            // Registration failed - show error from API
            let errorMessage = 'Registration failed. Please try again.';
            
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
        console.error('Registration error:', error);
        showApiError('Network error. Please check your connection and try again.');
        
        // Scroll to error message
        apiError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } finally {
        // Reset loading state
        setLoading(false);
    }
});

// Optional: Remove phone formatting function and allow any format
phoneInput.addEventListener('input', function(e) {
    // Allow any phone number format
    // Remove any error styling if present
    this.classList.remove('error');
    phoneError.textContent = '';
});

// Initialize form on page load
document.addEventListener('DOMContentLoaded', function() {
    // Focus on name field
    nameInput.focus();
    
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
        // User is already logged in, redirect to home page
        window.location.href = '../Home Page/index.html';
    }
    
    // Check if there's a redirect message from login page
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('registered') === 'true') {
        successMessage.style.display = 'block';
        setTimeout(() => {
            window.location.href = '../Login Page/index.html';
        }, 3000);
    }
    
    // Set phone input to accept any format
    phoneInput.setAttribute('pattern', '.*'); // Allow any pattern
    phoneInput.setAttribute('title', 'Enter phone number in any format (optional)');
});