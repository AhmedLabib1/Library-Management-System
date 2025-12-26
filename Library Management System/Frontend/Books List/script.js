// Books List Page JavaScript - Updated for 4 Columns
const API_BASE_URL = 'http://localhost:5000/api';
const BOOKS_API = `${API_BASE_URL}/books`;

// State
let allBooks = [];
let filteredBooks = [];
let categories = [];
let currentPage = 1;
const booksPerPage = 12; // Show 12 books per page (3 rows of 4)
let totalPages = 1;
let selectedCategory = '';
let isLoading = false;
let currentView = 'grid'; // 'grid' or 'list'

// DOM Elements
const booksGrid = document.getElementById('booksGrid');
const categoriesList = document.getElementById('categoriesList');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearch');
const clearCategoryBtn = document.getElementById('clearCategory');
const sortSelect = document.getElementById('sortSelect');
const resetFiltersBtn = document.getElementById('resetFilters');
const pagination = document.getElementById('pagination');
const authButtons = document.getElementById('authButtons');
const userMenu = document.getElementById('userMenu');
const menuToggle = document.getElementById('menuToggle');
const logoutBtn = document.getElementById('logoutBtn');
const booksCount = document.getElementById('booksCount');
const viewButtons = document.querySelectorAll('.view-btn');

// Stats Elements
const totalBooksEl = document.getElementById('totalBooks');
const totalCopiesEl = document.getElementById('totalCopies');
const availableCopiesEl = document.getElementById('availableCopies');
const sidebarTotalBooksEl = document.getElementById('sidebarTotalBooks');
const sidebarAvailableBooksEl = document.getElementById('sidebarAvailableBooks');

// Check authentication status
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return { isLoggedIn: !!token, user };
}

// Update UI based on auth status
function updateUI() {
    const { isLoggedIn, user } = checkAuthStatus();
    
    if (isLoggedIn) {
        userMenu.style.display = 'block';
        authButtons.style.display = 'none';
        document.getElementById('userName').textContent = user.name || 'User';
        
        // Setup user dropdown
        setupUserDropdown();
    } else {
        userMenu.style.display = 'none';
        authButtons.style.display = 'flex';
        authButtons.innerHTML = `
            <a href="../Login Page/index.html" class="btn btn-outline">Login</a>
            <a href="../Register Page/index.html" class="btn">Register</a>
        `;
    }
}

// Setup user dropdown
function setupUserDropdown() {
    const userBtn = document.getElementById('userBtn');
    const dropdownContent = document.querySelector('.dropdown-content');
    
    // Toggle dropdown on button click
    userBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = dropdownContent.style.display === 'block';
        dropdownContent.style.display = isVisible ? 'none' : 'block';
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.user-dropdown')) {
            dropdownContent.style.display = 'none';
        }
    });
    
    // Prevent dropdown from closing when clicking inside it
    dropdownContent.addEventListener('click', (e) => {
        e.stopPropagation();
    });
}

// Fetch books from API
async function fetchBooks() {
    if (isLoading) return;
    
    try {
        isLoading = true;
        showLoading(true);
        
        const response = await fetch(BOOKS_API);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        allBooks = data.data || [];
        
        // Extract categories from books
        extractCategories(allBooks);
        
        // Initialize stats
        updateStats(allBooks);
        
        // Apply initial filters
        applyFilters();
        
        // Render categories and books
        renderCategories();
        renderBooks();
        renderPagination();
        
    } catch (error) {
        console.error('Error fetching books:', error);
        showError('Failed to load books. Please check if the backend server is running on http://localhost:5000');
    } finally {
        isLoading = false;
        showLoading(false);
    }
}

// Extract unique categories from books
function extractCategories(books) {
    const categoryMap = {};
    
    books.forEach(book => {
        const category = book.Category || 'Uncategorized';
        if (!categoryMap[category]) {
            categoryMap[category] = {
                name: category,
                count: 1
            };
        } else {
            categoryMap[category].count++;
        }
    });
    
    // Convert to array and add "All Categories" option
    categories = [
        { name: 'All Categories', count: books.length }
    ].concat(Object.values(categoryMap));
}

// Calculate available copies for a book
function calculateAvailableCopies(book) {
    const total = parseInt(book.NumberOfCopies) || 1;
    const borrowed = parseInt(book.BorrowCount) || 0;
    return Math.max(0, total - borrowed);
}

// Get availability status
function getAvailabilityStatus(availableCopies) {
    if (availableCopies > 3) return { class: 'available', text: 'Available' };
    if (availableCopies > 0) return { class: 'limited', text: 'Limited' };
    return { class: 'unavailable', text: 'Unavailable' };
}

// Update statistics and books count
function updateStats(books) {
    if (!books || books.length === 0) {
        totalBooksEl.textContent = '0';
        totalCopiesEl.textContent = '0';
        availableCopiesEl.textContent = '0';
        sidebarTotalBooksEl.textContent = '0';
        sidebarAvailableBooksEl.textContent = '0';
        booksCount.textContent = '0 books found';
        return;
    }
    
    let totalCopies = 0;
    let availableCopies = 0;
    
    books.forEach(book => {
        const copies = parseInt(book.NumberOfCopies) || 1;
        const borrowed = parseInt(book.BorrowCount) || 0;
        
        totalCopies += copies;
        availableCopies += (copies - borrowed);
    });
    
    // Update main stats
    totalBooksEl.textContent = books.length;
    totalCopiesEl.textContent = totalCopies;
    availableCopiesEl.textContent = availableCopies;
    
    // Update sidebar stats
    sidebarTotalBooksEl.textContent = books.length;
    sidebarAvailableBooksEl.textContent = availableCopies;
    
    // Update books count
    const filteredCount = books.length;
    const totalCount = allBooks.length;
    booksCount.textContent = `${filteredCount} book${filteredCount !== 1 ? 's' : ''} found`;
}

// Apply filters and search
function applyFilters() {
    let result = [...allBooks];
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    // Apply search
    if (searchTerm) {
        result = result.filter(book => 
            book.BookName.toLowerCase().includes(searchTerm) ||
            book.AuthorName.toLowerCase().includes(searchTerm) ||
            (book.Category && book.Category.toLowerCase().includes(searchTerm))
        );
    }
    
    // Apply category filter
    if (selectedCategory && selectedCategory !== 'All Categories') {
        result = result.filter(book => book.Category === selectedCategory);
    }
    
    // Apply sorting
    const sortValue = sortSelect.value;
    switch(sortValue) {
        case 'title':
            result.sort((a, b) => a.BookName.localeCompare(b.BookName));
            break;
        case 'title-desc':
            result.sort((a, b) => b.BookName.localeCompare(a.BookName));
            break;
        case 'author':
            result.sort((a, b) => a.AuthorName.localeCompare(b.AuthorName));
            break;
        case 'author-desc':
            result.sort((a, b) => b.AuthorName.localeCompare(a.AuthorName));
            break;
        case 'available':
            result.sort((a, b) => {
                const aAvailable = calculateAvailableCopies(a);
                const bAvailable = calculateAvailableCopies(b);
                return bAvailable - aAvailable;
            });
            break;
        default:
            // Default sort by ID
            result.sort((a, b) => a.BookID - b.BookID);
    }
    
    filteredBooks = result;
    currentPage = 1; // Reset to first page when filters change
    updateStats(result);
}

// Render categories in sidebar
function renderCategories() {
    if (!categories || categories.length === 0) {
        categoriesList.innerHTML = `
            <div class="loading-categories">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading categories...</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    categories.forEach(category => {
        const isActive = selectedCategory === category.name || 
                        (!selectedCategory && category.name === 'All Categories');
        
        html += `
            <div class="category-item ${isActive ? 'active' : ''}" 
                 data-category="${category.name}">
                <span class="category-name">${category.name}</span>
                <span class="category-count">${category.count}</span>
            </div>
        `;
    });
    
    categoriesList.innerHTML = html;
    
    // Add click event listeners to category items
    document.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', () => {
            const category = item.getAttribute('data-category');
            selectCategory(category);
        });
    });
}

// Select category
function selectCategory(category) {
    selectedCategory = category === 'All Categories' ? '' : category;
    applyFilters();
    renderBooks();
    renderCategories(); // Re-render to update active state
    renderPagination();
}

// Render books based on current view
function renderBooks() {
    if (!filteredBooks || filteredBooks.length === 0) {
        booksGrid.innerHTML = `
            <div class="no-books" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: white; border-radius: var(--radius); box-shadow: var(--shadow);">
                <i class="fas fa-book-open" style="font-size: 50px; color: var(--border); margin-bottom: 20px;"></i>
                <h3 style="color: var(--dark); margin-bottom: 10px; font-weight: 600;">No books found</h3>
                <p style="color: var(--text-light); margin-bottom: 25px; max-width: 300px; margin-left: auto; margin-right: auto;">
                    Try adjusting your search or category filter
                </p>
                <button onclick="resetAllFilters()" class="btn">
                    <i class="fas fa-redo"></i> Reset All Filters
                </button>
            </div>
        `;
        return;
    }
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * booksPerPage;
    const endIndex = startIndex + booksPerPage;
    const booksToShow = filteredBooks.slice(startIndex, endIndex);
    
    let html = '';
    
    if (currentView === 'grid') {
        // Grid view - 4 columns
        booksToShow.forEach((book, index) => {
            html += renderBookCard(book, index);
        });
        
        // Set grid layout
        booksGrid.className = 'books-grid';
        
    } else {
        // List view
        booksToShow.forEach((book, index) => {
            html += renderBookListItem(book, index);
        });
        
        booksGrid.className = 'books-list';
    }
    
    booksGrid.innerHTML = html;
    
    // Add fade-in animation to book cards
    document.querySelectorAll('.book-card, .book-list-item').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.animation = 'fadeInUp 0.5s ease forwards';
        card.style.animationDelay = `${index * 0.05}s`;
    });
}

// Render book card for grid view
function renderBookCard(book, index) {
    const availableCopies = calculateAvailableCopies(book);
    const status = getAvailabilityStatus(availableCopies);
    const category = book.Category || 'Uncategorized';
    
    return `
        <div class="book-card" style="animation-delay: ${index * 0.05}s;">
            <div class="book-cover">
                <i class="fas fa-book book-icon"></i>
                <span class="book-category">${category}</span>
            </div>
            <div class="book-content">
                <h3 class="book-title" title="${book.BookName}">${book.BookName}</h3>
                <p class="book-author">
                    <i class="fas fa-user-pen"></i> ${book.AuthorName}
                </p>
                
                <div class="book-meta">
                    <div class="meta-item">
                        <span class="value">${book.NumberOfCopies}</span>
                        <span class="label">Copies</span>
                    </div>
                    <div class="meta-item">
                        <span class="value">${availableCopies}</span>
                        <span class="label">Available</span>
                    </div>
                </div>
                
                <div class="book-status">
                    <span class="availability-badge ${status.class}">
                        ${status.text}
                    </span>
                </div>
                
                <div class="book-actions">
                    <a href="../Book Info/index.html?id=${book.BookID}" class="view-btn">
                        <i class="fas fa-eye"></i> View Details
                    </a>
                </div>
            </div>
        </div>
    `;
}

// Render book list item for list view
function renderBookListItem(book, index) {
    const availableCopies = calculateAvailableCopies(book);
    const status = getAvailabilityStatus(availableCopies);
    const category = book.Category || 'Uncategorized';
    
    return `
        <div class="book-list-item" style="animation-delay: ${index * 0.05}s;">
            <div class="list-item-content">
                <div class="list-item-cover">
                    <i class="fas fa-book"></i>
                    <span class="list-category">${category}</span>
                </div>
                <div class="list-item-details">
                    <h3 class="list-item-title">${book.BookName}</h3>
                    <p class="list-item-author">
                        <i class="fas fa-user-pen"></i> ${book.AuthorName}
                    </p>
                    <div class="list-item-meta">
                        <span class="meta-item">
                            <i class="fas fa-copy"></i> ${book.NumberOfCopies} copies
                        </span>
                        <span class="meta-item">
                            <i class="fas fa-check-circle"></i> ${availableCopies} available
                        </span>
                        <span class="availability-badge ${status.class}">
                            ${status.text}
                        </span>
                    </div>
                </div>
                <div class="list-item-actions">
                    <a href="../Book Info/index.html?id=${book.BookID}" class="btn btn-small">
                        <i class="fas fa-eye"></i> Details
                    </a>
                </div>
            </div>
        </div>
    `;
}

// Render pagination
function renderPagination() {
    if (!filteredBooks || filteredBooks.length <= booksPerPage) {
        pagination.innerHTML = '';
        return;
    }
    
    totalPages = Math.ceil(filteredBooks.length / booksPerPage);
    let html = '';
    
    // Previous button
    html += `
        <button onclick="changePage(${currentPage - 1})" 
                ${currentPage === 1 ? 'disabled' : ''}
                class="pagination-prev">
            <i class="fas fa-chevron-left"></i>
        </button>
    `;
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    if (startPage > 1) {
        html += `<button onclick="changePage(1)">1</button>`;
        if (startPage > 2) html += `<span style="padding: 10px 5px; color: var(--text-light);">...</span>`;
    }
    
    for (let i = startPage; i <= endPage; i++) {
        if (i === currentPage) {
            html += `<button class="active">${i}</button>`;
        } else {
            html += `<button onclick="changePage(${i})">${i}</button>`;
        }
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) html += `<span style="padding: 10px 5px; color: var(--text-light);">...</span>`;
        html += `<button onclick="changePage(${totalPages})">${totalPages}</button>`;
    }
    
    // Next button
    html += `
        <button onclick="changePage(${currentPage + 1})" 
                ${currentPage === totalPages ? 'disabled' : ''}
                class="pagination-next">
            <i class="fas fa-chevron-right"></i>
        </button>
    `;
    
    pagination.innerHTML = html;
}

// Change page
function changePage(page) {
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    renderBooks();
    renderPagination();
    
    // Smooth scroll to top of books section
    const booksSection = document.querySelector('.books-section');
    if (booksSection) {
        booksSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Reset all filters
function resetAllFilters() {
    searchInput.value = '';
    sortSelect.value = '';
    selectedCategory = '';
    currentPage = 1;
    applyFilters();
    renderBooks();
    renderCategories();
    renderPagination();
    
    // Focus on search input
    searchInput.focus();
}

// Switch view mode
function switchView(mode) {
    currentView = mode;
    
    // Update active button
    viewButtons.forEach(btn => {
        if (btn.getAttribute('data-view') === mode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Re-render books
    renderBooks();
}

// Show loading state
function showLoading(show) {
    if (show) {
        booksGrid.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading books from library...</p>
            </div>
        `;
        
        categoriesList.innerHTML = `
            <div class="loading-categories">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading categories...</p>
            </div>
        `;
    }
}

// Show error message
function showError(message) {
    booksGrid.innerHTML = `
        <div class="error-message" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: white; border-radius: var(--radius); box-shadow: var(--shadow); border: 1px solid var(--border);">
            <i class="fas fa-exclamation-circle" style="font-size: 50px; color: var(--danger); margin-bottom: 20px;"></i>
            <h3 style="color: var(--danger); margin-bottom: 15px; font-weight: 600;">Error Loading Books</h3>
            <p style="color: var(--text); margin-bottom: 25px; line-height: 1.6; max-width: 400px; margin-left: auto; margin-right: auto;">${message}</p>
            <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                <button onclick="fetchBooks()" class="btn">
                    <i class="fas fa-redo"></i> Try Again
                </button>
                <button onclick="location.reload()" class="btn btn-secondary">
                    <i class="fas fa-sync-alt"></i> Refresh Page
                </button>
            </div>
            <div style="margin-top: 30px; padding-top: 25px; border-top: 1px solid var(--border);">
                <p style="color: var(--text-light); font-size: 14px;">
                    <i class="fas fa-info-circle"></i> Make sure your backend server is running on http://localhost:5000
                </p>
            </div>
        </div>
    `;
}

// Handle logout
function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../Home Page/index.html';
}

// Initialize mobile menu
function initMobileMenu() {
    menuToggle.addEventListener('click', () => {
        const navLinks = document.querySelector('.nav-links');
        const authButtons = document.querySelector('.auth-buttons');
        const userMenu = document.querySelector('.user-menu');
        
        [navLinks, authButtons, userMenu].forEach(el => {
            if (el) el.classList.toggle('show');
        });
    });
}

// Initialize view toggle
function initViewToggle() {
    viewButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.getAttribute('data-view');
            switchView(view);
        });
    });
}

// Initialize event listeners
function initEventListeners() {
    // Search input with debouncing
    let searchTimeout;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            applyFilters();
            renderBooks();
            renderPagination();
        }, 300);
    });
    
    // Clear search button
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchInput.focus();
        applyFilters();
        renderBooks();
        renderPagination();
    });
    
    // Clear category button
    clearCategoryBtn.addEventListener('click', () => {
        selectedCategory = '';
        applyFilters();
        renderBooks();
        renderCategories();
        renderPagination();
    });
    
    // Sort select
    sortSelect.addEventListener('change', () => {
        applyFilters();
        renderBooks();
        renderPagination();
    });
    
    // Reset filters button
    resetFiltersBtn.addEventListener('click', resetAllFilters);
    
    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl + F to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            searchInput.focus();
        }
        
        // Escape to clear search
        if (e.key === 'Escape' && document.activeElement === searchInput) {
            searchInput.value = '';
            applyFilters();
            renderBooks();
            renderPagination();
        }
    });
    
    // Handle window resize for responsive grid
    window.addEventListener('resize', () => {
        if (currentView === 'grid') {
            renderBooks();
        }
    });
}

// Initialize the page
function init() {
    updateUI();
    initMobileMenu();
    initViewToggle();
    initEventListeners();
    fetchBooks();
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    `;
    document.head.appendChild(style);
}

// Start when page loads
document.addEventListener('DOMContentLoaded', init);

// Global functions for button clicks
window.resetAllFilters = resetAllFilters;
window.changePage = changePage;