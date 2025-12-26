// API Configuration
const API_BASE_URL = 'http://localhost:5000/api'; // Your backend URL
const BOOKS_API = `${API_BASE_URL}/books`;
const AUTH_API = `${API_BASE_URL}/auth`;

// DOM ElementsBrowse All Books
const authButtons = document.getElementById('authButtons');
const userMenu = document.getElementById('userMenu');
const userName = document.getElementById('userName');
const userBtn = document.getElementById('userBtn');
const logoutBtn = document.getElementById('logoutBtn');
const heroButtons = document.getElementById('heroButtons');
const ctaMessage = document.getElementById('ctaMessage');
const ctaButtons = document.getElementById('ctaButtons');
const statsGrid = document.getElementById('statsGrid');

// Check authentication status
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    return { isLoggedIn: !!token, user };
}

// Update UI based on authentication status
function updateUI() {
    const { isLoggedIn, user } = checkAuthStatus();
    
    // Update header
    if (isLoggedIn) {
        // Show user menu
        userMenu.style.display = 'block';
        authButtons.style.display = 'none';
        
        // Update user name
        userName.textContent = user.name || 'User';
        
        // Update hero section
        updateHeroSection(true, user.name);
        
        // Update CTA section
        updateCTASection(true);
        
    } else {
        // Show auth buttons
        userMenu.style.display = 'none';
        authButtons.style.display = 'flex';
        authButtons.innerHTML = `
            <a href="../Login Page/index.html" class="btn btn-outline">Login</a>
            <a href="../Register Page/index.html" class="btn">Register</a>
        `;
        
        // Update hero section
        updateHeroSection(false);
        
        // Update CTA section
        updateCTASection(false);
    }
    
    // Load stats if available
    loadStats();
}

// Update hero section based on auth status
function updateHeroSection(isLoggedIn, userName = '') {
    if (isLoggedIn) {
        heroButtons.innerHTML = `
            <a href="../Books List/index.html" class="btn">Browse Books</a>
            <a href="../My Borrowed & Reservations8/index.html" class="btn btn-outline">My Books</a>
        `;
    } else {
        heroButtons.innerHTML = `
            <a href="../Register Page/index.html" class="btn">Get Started</a>
            <a href="#features" class="btn btn-outline">Learn More</a>
        `;
    }
}

// Update CTA section based on auth status
function updateCTASection(isLoggedIn) {
    if (isLoggedIn) {
        ctaMessage.textContent = 'Start exploring our extensive collection of books';
        ctaButtons.innerHTML = `
            <a href="../Books List/index.html" class="btn">Browse All Books</a>
        `;
    } else {
        ctaMessage.textContent = 'Join LibraryPro today and unlock access to thousands of books and resources';
        ctaButtons.innerHTML = `
            <a href="../Register Page/index.html" class="btn">Create Your Account</a>
        `;
    }
}

// Load library statistics
async function loadStats() {
    try {
        // In a real app, you would have an API endpoint for stats
        // For now, we'll use mock data
        const booksResponse = await fetch(`${BOOKS_API}`);
        const books = await booksResponse.json();
        
        // Update stats with real data if available
        if (books && books.data) {
            const totalBooks = books.data.length || 10000;
            const availableBooks = books.data.filter(book => book.status === 'available').length || 8000;
            
            statsGrid.innerHTML = `
                <div class="stat-item">
                    <h3>${totalBooks}+</h3>
                    <p>Books Available</p>
                </div>
                <div class="stat-item">
                    <h3>5,000+</h3>
                    <p>Active Members</p>
                </div>
                <div class="stat-item">
                    <h3>500+</h3>
                    <p>Daily Visitors</p>
                </div>
                <div class="stat-item">
                    <h3>99%</h3>
                    <p>Member Satisfaction</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
        // Keep default stats if API fails
    }
}

// Handle logout
function handleLogout() {
    // Clear local storage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Update UI
    updateUI();
    
    // Show success message
    alert('You have been logged out successfully.');
    
    // Redirect to home page
    window.location.href = 'index.html';
}

// Load Lottie Animation
function loadLottieAnimation() {
    // Check if lottie is loaded
    if (typeof lottie === 'undefined') {
        console.error('Lottie library not loaded');
        
        // Fallback: Show a static book icon
        const animationContainer = document.getElementById('book-lottie-animation');
        if (animationContainer) {
            animationContainer.innerHTML = `
                <div style="
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                ">
                    <i class="fas fa-book" style="font-size: 100px; opacity: 0.8;"></i>
                </div>
            `;
        }
        return;
    }
    
    // Get animation container
    const animationContainer = document.getElementById('book-lottie-animation');
    if (!animationContainer) {
        console.error('Animation container not found');
        return;
    }
    
    try {
        // Try to load the animation from the JSON file
        const animation = lottie.loadAnimation({
            container: animationContainer,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            path: 'Book Animation.json' // Make sure this file is in the same directory
        });
        
        // Handle successful load
        animation.addEventListener('DOMLoaded', () => {
            console.log('Lottie animation loaded successfully!');
        });
        
        // Handle any errors
        animation.addEventListener('error', (error) => {
            console.error('Lottie animation error:', error);
            
            // Fallback: Show a static book icon
            animationContainer.innerHTML = `
                <div style="
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                ">
                    <i class="fas fa-book" style="font-size: 100px; opacity: 0.8;"></i>
                </div>
            `;
        });
    } catch (error) {
        console.error('Failed to load Lottie animation:', error);
        
        // Fallback: Show a static book icon
        animationContainer.innerHTML = `
            <div style="
                width: 100%;
                height: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
            ">
                <i class="fas fa-book" style="font-size: 100px; opacity: 0.8;"></i>
            </div>
        `;
    }
}

// Initialize mobile menu
function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    const authButtons = document.querySelector('.auth-buttons');
    const userMenu = document.querySelector('.user-menu');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            const isVisible = navLinks.classList.contains('show');
            
            if (isVisible) {
                navLinks.classList.remove('show');
                authButtons.classList.remove('show');
                userMenu.classList.remove('show');
            } else {
                navLinks.classList.add('show');
                authButtons.classList.add('show');
                userMenu.classList.add('show');
            }
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.navbar') && !e.target.closest('.menu-toggle')) {
                navLinks.classList.remove('show');
                authButtons.classList.remove('show');
                userMenu.classList.remove('show');
            }
        });
    }
}

// Smooth scrolling for anchor links
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize the page
function init() {
    // Update UI based on auth status
    updateUI();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize smooth scrolling
    initSmoothScrolling();
    
    // Load Lottie animation
    loadLottieAnimation();
    
    // Setup logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    }
    
    // Setup user dropdown
    if (userBtn) {
        userBtn.addEventListener('click', () => {
            const dropdown = document.querySelector('.dropdown-content');
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-dropdown')) {
                document.querySelector('.dropdown-content').style.display = 'none';
            }
        });
    }
    
    // Check for login/register success messages
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('registered') === 'true') {
        alert('Registration successful! You can now log in.');
    }
    if (urlParams.get('loggedin') === 'true') {
        alert('Login successful! Welcome to LibraryPro.');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);

// Handle window resize
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        const navLinks = document.querySelector('.nav-links');
        const authButtons = document.querySelector('.auth-buttons');
        const userMenu = document.querySelector('.user-menu');
        
        if (navLinks) navLinks.classList.remove('show');
        if (authButtons) authButtons.classList.remove('show');
        if (userMenu) userMenu.classList.remove('show');
    }
});