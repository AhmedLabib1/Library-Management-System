// Book Details Page JavaScript
const API_BASE_URL = 'http://localhost:5000/api';
const BOOKS_API = `${API_BASE_URL}/books`;
const BORROW_API = `${API_BASE_URL}/borrowed`;
const RESERVED_API = `${API_BASE_URL}/reserved`;

// State
let currentBook = null;
let similarBooks = [];
let isBookBorrowed = false;
let isBookReserved = false;
let reservationInfo = null;
let user = null;
let isLoggedIn = false;

// DOM Elements
const loadingOverlay = document.getElementById('loadingOverlay');
const bookDetailsSection = document.getElementById('bookDetailsSection');
const reservationInfoSection = document.getElementById('reservationInfoSection');
const reservationDetails = document.getElementById('reservationDetails');
const similarBooksSection = document.getElementById('similarBooksSection');
const similarBooksGrid = document.getElementById('similarBooksGrid');
const bookTitleBreadcrumb = document.getElementById('bookTitleBreadcrumb');
const authButtons = document.getElementById('authButtons');
const userMenu = document.getElementById('userMenu');
const menuToggle = document.getElementById('menuToggle');
const logoutBtn = document.getElementById('logoutBtn');
const toast = document.getElementById('toast');
const toastIcon = document.getElementById('toastIcon');
const toastTitle = document.getElementById('toastTitle');
const toastMessage = document.getElementById('toastMessage');
const toastClose = document.getElementById('toastClose');
const confirmationModal = document.getElementById('confirmationModal');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
const modalClose = document.getElementById('modalClose');
const modalCancel = document.getElementById('modalCancel');
const modalConfirm = document.getElementById('modalConfirm');

// Get book ID from URL
function getBookIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// Function to decode JWT token
function decodeJWT(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('Error decoding JWT:', error);
        return null;
    }
}

// Check authentication status
function checkAuthStatus() {
    try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            user = JSON.parse(userData);
            isLoggedIn = true;
            
            // Decode JWT to get the ID
            const decodedToken = decodeJWT(token);
            
            // Get MemberID from decoded JWT or user object
            if (decodedToken && decodedToken.id) {
                user.MemberID = decodedToken.id;
            } else if (user.id) {
                // Fallback to user object id
                user.MemberID = user.id;
            }
            
            // Ensure other properties are mapped correctly
            if (!user.name && user.MemberName) {
                user.name = user.MemberName;
            }
            
            return { isLoggedIn: true, user };
        }
    } catch (error) {
        console.error('Error parsing user data:', error);
    }
    
    user = {};
    isLoggedIn = false;
    return { isLoggedIn: false, user: {} };
}

// Update UI based on auth status
function updateUI() {
    const authStatus = checkAuthStatus();
    isLoggedIn = authStatus.isLoggedIn;
    user = authStatus.user;
    
    if (isLoggedIn) {
        userMenu.style.display = 'block';
        authButtons.style.display = 'none';
        
        // Display user name properly
        const userNameElement = document.getElementById('userName');
        if (userNameElement) {
            const displayName = user.name || user.MemberName || 'User';
            userNameElement.textContent = displayName;
        }
        
        // Setup user dropdown
        setupUserDropdown();
    } else {
        userMenu.style.display = 'none';
        authButtons.style.display = 'flex';
        authButtons.innerHTML = `
            <a href="../Login Page/index.html" class="btn btn-outline">Login</a>
            <a href="../Register Page/index.html" class="btn btn-primary">Register</a>
        `;
    }
}

// Setup user dropdown
function setupUserDropdown() {
    const userBtn = document.getElementById('userBtn');
    const dropdownContent = document.querySelector('.dropdown-content');
    
    if (!userBtn || !dropdownContent) return;
    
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

// Show loading overlay
function showLoading(show) {
    if (loadingOverlay) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
}

// Show toast notification
function showToast(type, title, message) {
    if (!toast || !toastIcon || !toastTitle || !toastMessage) return;
    
    // Remove existing classes
    toast.classList.remove('success', 'error', 'warning', 'info');
    
    // Set icon based on type
    let icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    if (type === 'info') icon = 'fa-info-circle';
    
    toastIcon.className = `fas ${icon}`;
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    
    // Add type class
    toast.classList.add(type);
    
    // Show toast
    toast.classList.add('show');
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        hideToast();
    }, 5000);
}

// Hide toast
function hideToast() {
    if (toast) {
        toast.classList.remove('show');
    }
}

// Show confirmation modal
function showConfirmationModal(title, message, onConfirm) {
    if (!modalTitle || !modalMessage || !modalConfirm) return;
    
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    confirmationModal.classList.add('show');
    
    // Set up confirm button
    modalConfirm.onclick = () => {
        hideConfirmationModal();
        onConfirm();
    };
}

// Hide confirmation modal
function hideConfirmationModal() {
    confirmationModal.classList.remove('show');
}

// Fetch book details
async function fetchBookDetails(bookId) {
    try {
        showLoading(true);
        
        const response = await fetch(`${BOOKS_API}/${bookId}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        currentBook = data.data;
        
        // Update breadcrumb
        if (bookTitleBreadcrumb) {
            bookTitleBreadcrumb.textContent = currentBook.BookName;
        }
        
        // Check if user has borrowed this book
        await checkIfBookBorrowed();
        
        // Check if user has reserved this book
        await checkIfBookReserved();
        
        // Render book details
        renderBookDetails();
        
        // Fetch similar books
        await fetchSimilarBooks();
        
    } catch (error) {
        console.error('Error fetching book details:', error);
        showError('Failed to load book details. Please try again later.');
    } finally {
        showLoading(false);
    }
}

// Check if user has borrowed this book
async function checkIfBookBorrowed() {
    if (!isLoggedIn || !user || !user.MemberID) {
        isBookBorrowed = false;
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${BORROW_API}/member/${user.MemberID}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            
            if (data.data && Array.isArray(data.data)) {
                isBookBorrowed = data.data.some(book => 
                    book.BookID === currentBook.BookID
                );
            } else {
                isBookBorrowed = false;
            }
        } else {
            isBookBorrowed = false;
        }
    } catch (error) {
        console.error('Error checking borrowed status:', error);
        isBookBorrowed = false;
    }
}

// Check if user has reserved this book
async function checkIfBookReserved() {
    if (!isLoggedIn || !user || !user.MemberID) {
        isBookReserved = false;
        reservationInfo = null;
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${RESERVED_API}/${user.MemberID}/${currentBook.BookID}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            isBookReserved = true;
            reservationInfo = data.data;
            renderReservationInfo();
        } else if (response.status === 404) {
            // 404 means not reserved
            isBookReserved = false;
            reservationInfo = null;
            if (reservationInfoSection) {
                reservationInfoSection.style.display = 'none';
            }
        } else {
            isBookReserved = false;
            reservationInfo = null;
            if (reservationInfoSection) {
                reservationInfoSection.style.display = 'none';
            }
        }
    } catch (error) {
        console.error('Error checking reservation status:', error);
        isBookReserved = false;
        reservationInfo = null;
        if (reservationInfoSection) {
            reservationInfoSection.style.display = 'none';
        }
    }
}

// Calculate available copies
function calculateAvailableCopies(book) {
    const total = parseInt(book.NumberOfCopies) || 1;
    const borrowed = parseInt(book.BorrowCount) || 0;
    return Math.max(0, total - borrowed);
}

// Get availability status
function getAvailabilityStatus(availableCopies) {
    if (availableCopies > 3) return { 
        class: 'status-available', 
        text: 'Available',
        description: 'Multiple copies available'
    };
    if (availableCopies > 0) return { 
        class: 'status-limited', 
        text: 'Limited',
        description: 'Only a few copies left'
    };
    return { 
        class: 'status-unavailable', 
        text: 'Unavailable',
        description: 'All copies are currently borrowed'
    };
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Calculate time ago
function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return formatDate(dateString);
}

// Render reservation info
function renderReservationInfo() {
    if (!isBookReserved || !reservationInfo || !reservationInfoSection || !reservationDetails) return;
    
    const html = `
        <div class="reservation-info">
            <h4><i class="fas fa-calendar-check"></i> Your Reservation</h4>
            <p>You have reserved <strong>"${currentBook.BookName}"</strong> by ${currentBook.AuthorName}</p>
            <p>Reservation ID: <span class="reservation-id">${user.MemberID}-${currentBook.BookID}</span></p>
            <p>Your reservation is confirmed and will be held for 48 hours.</p>
        </div>
        <div class="reservation-date-display">
            <div class="date-label">Reserved On</div>
            <div class="date-value">${formatDate(reservationInfo.ReservedDate)}</div>
            <div class="time-ago">${getTimeAgo(reservationInfo.ReservedDate)}</div>
        </div>
    `;
    
    reservationDetails.innerHTML = html;
    reservationInfoSection.style.display = 'block';
}

// Render book details
function renderBookDetails() {
    if (!currentBook || !bookDetailsSection) return;
    
    const availableCopies = calculateAvailableCopies(currentBook);
    const status = getAvailabilityStatus(availableCopies);
    const category = currentBook.Category || 'Uncategorized';
    
    // Determine action buttons based on status and user
    let actionButtons = '';
    
    if (isLoggedIn && user && user.MemberID) {
        if (isBookBorrowed) {
            // User has borrowed this book - show return button
            actionButtons = `
                <button class="btn btn-danger" id="returnBtn">
                    <i class="fas fa-undo"></i> Return Book
                </button>
                <span class="borrowed-info" style="color: var(--success); font-size: 14px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-info-circle"></i> You have borrowed this book
                </span>
            `;
        } else if (isBookReserved) {
            // User has reserved this book - show cancel reservation button
            actionButtons = `
                <button class="btn btn-warning" id="cancelReservationBtn">
                    <i class="fas fa-calendar-times"></i> Cancel Reservation
                </button>
                <a href="../My Borrowed & Reservations/index.html" class="btn btn-info">
                    <i class="fas fa-list"></i> View My Reservations
                </a>
            `;
        } else if (availableCopies > 0) {
            // Book is available - show borrow and reserve buttons
            actionButtons = `
                <button class="btn btn-success" id="borrowBtn">
                    <i class="fas fa-book"></i> Borrow Book
                </button>
                <button class="btn btn-primary" id="reserveBtn">
                    <i class="fas fa-calendar-plus"></i> Reserve Book
                </button>
            `;
        } else {
            // Book is unavailable - show reserve only button
            actionButtons = `
                <button class="btn btn-primary" id="reserveBtn">
                    <i class="fas fa-calendar-plus"></i> Reserve Book
                </button>
                <span class="info-text" style="color: var(--warning); font-size: 14px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-info-circle"></i> Book is currently unavailable for borrowing
                </span>
            `;
        }
    } else {
        // User not logged in or missing MemberID
        if (availableCopies > 0) {
            actionButtons = `
                <a href="../Login Page/index.html" class="btn btn-success">
                    <i class="fas fa-sign-in-alt"></i> Login to Borrow
                </a>
                <a href="../Login Page/index.html" class="btn btn-primary">
                    <i class="fas fa-calendar-plus"></i> Login to Reserve
                </a>
            `;
        } else {
            actionButtons = `
                <a href="../Login Page/index.html" class="btn btn-primary">
                    <i class="fas fa-calendar-plus"></i> Login to Reserve
                </a>
                <span class="info-text" style="color: var(--warning); font-size: 14px; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-info-circle"></i> Book is currently unavailable for borrowing
                </span>
            `;
        }
    }
    
    // Add reservation status if reserved
    let reservationStatusHtml = '';
    if (isBookReserved) {
        reservationStatusHtml = `
            <div class="reservation-status">
                <h3><i class="fas fa-check-circle"></i> Reserved</h3>
                <p>You have reserved this book on ${reservationInfo ? formatDate(reservationInfo.ReservedDate) : 'N/A'}</p>
                <p>Your reservation will be held for 48 hours from the reservation date.</p>
                <div class="reservation-date">
                    Reserved: ${reservationInfo ? formatDate(reservationInfo.ReservedDate) : 'N/A'}
                </div>
            </div>
        `;
    }
    
    const html = `
        <div class="book-header">
            <div class="book-cover-large">
                <i class="fas fa-book"></i>
                <span class="book-category">${category}</span>
            </div>
            <div class="book-header-info">
                <h1 class="book-title">${currentBook.BookName}</h1>
                <p class="book-author">
                    <i class="fas fa-user-pen"></i> ${currentBook.AuthorName}
                </p>
                <div class="book-rating">
                    <div class="stars">
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star-half-alt"></i>
                    </div>
                    <span class="rating-text">4.5/5.0 (128 reviews)</span>
                </div>
                <div class="book-actions">
                    ${actionButtons}
                    <a href="../Books List/index.html" class="btn btn-secondary">
                        <i class="fas fa-arrow-left"></i> Back to Books
                    </a>
                </div>
            </div>
        </div>
        
        <div class="book-content">
            <div class="book-stats-grid">
                <div class="stat-card">
                    <span class="value">${currentBook.NumberOfCopies}</span>
                    <span class="label">Total Copies</span>
                </div>
                <div class="stat-card">
                    <span class="value">${currentBook.BorrowCount || 0}</span>
                    <span class="label">Currently Borrowed</span>
                </div>
                <div class="stat-card">
                    <span class="value">${availableCopies}</span>
                    <span class="label">Available Now</span>
                </div>
                <div class="stat-card">
                    <span class="value">${Math.floor(Math.random() * 100) + 50}</span>
                    <span class="label">Total Views</span>
                </div>
            </div>
            
            ${reservationStatusHtml}
            
            <div class="availability-status">
                <div class="status-info">
                    <h3><i class="fas fa-check-circle"></i> Availability Status</h3>
                    <p>${status.description}</p>
                </div>
                <div class="status-badge ${status.class}">${status.text}</div>
            </div>
            
            <div class="book-description">
                <h3><i class="fas fa-align-left"></i> Book Description</h3>
                <p>
                    ${currentBook.BookName} by ${currentBook.AuthorName} is a captivating read in the ${category} category. 
                    This book explores deep themes and engages readers with its compelling narrative. 
                    With ${currentBook.NumberOfCopies} copies in our library, it's one of the most popular books in our collection.
                    
                    ${availableCopies > 0 ? 
                        'This book is currently available for borrowing and reservation.' : 
                        'This book is currently very popular. You can reserve it to be next in line when a copy becomes available.'}
                    
                    ${isBookReserved ? 
                        '<strong>Note:</strong> You have already reserved this book. It will be held for you for 48 hours.' : 
                        ''}
                </p>
            </div>
            
            <div class="book-metadata">
                <div class="meta-item">
                    <i class="fas fa-book-open"></i>
                    <div>
                        <div class="meta-label">Category</div>
                        <div class="meta-value">${category}</div>
                    </div>
                </div>
                <div class="meta-item">
                    <i class="fas fa-hashtag"></i>
                    <div>
                        <div class="meta-label">Book ID</div>
                        <div class="meta-value">#${currentBook.BookID}</div>
                    </div>
                </div>
                <div class="meta-item">
                    <i class="fas fa-calendar"></i>
                    <div>
                        <div class="meta-label">Added Date</div>
                        <div class="meta-value">${new Date().toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                        })}</div>
                    </div>
                </div>
                <div class="meta-item">
                    <i class="fas fa-chart-line"></i>
                    <div>
                        <div class="meta-label">Popularity</div>
                        <div class="meta-value">Very High</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    bookDetailsSection.innerHTML = html;
    
    // Add event listeners to action buttons
    if (isLoggedIn && user && user.MemberID) {
        if (isBookBorrowed) {
            const returnBtn = document.getElementById('returnBtn');
            if (returnBtn) {
                returnBtn.addEventListener('click', handleReturnBook);
            }
        } else if (isBookReserved) {
            const cancelReservationBtn = document.getElementById('cancelReservationBtn');
            if (cancelReservationBtn) {
                cancelReservationBtn.addEventListener('click', handleCancelReservation);
            }
        } else {
            const borrowBtn = document.getElementById('borrowBtn');
            const reserveBtn = document.getElementById('reserveBtn');
            
            if (borrowBtn) {
                borrowBtn.addEventListener('click', handleBorrowBook);
            }
            if (reserveBtn) {
                reserveBtn.addEventListener('click', handleReserveBook);
            }
        }
    }
}

// Fetch similar books
async function fetchSimilarBooks() {
    if (!currentBook) return;
    
    try {
        const response = await fetch(`${BOOKS_API}?limit=4`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Filter out current book and get random books
        similarBooks = (data.data || [])
            .filter(book => book.BookID !== currentBook.BookID)
            .slice(0, 4);
        
        if (similarBooks.length > 0 && similarBooksSection && similarBooksGrid) {
            renderSimilarBooks();
            similarBooksSection.style.display = 'block';
        }
        
    } catch (error) {
        console.error('Error fetching similar books:', error);
        // Hide similar books section if error
        if (similarBooksSection) {
            similarBooksSection.style.display = 'none';
        }
    }
}

// Render similar books
function renderSimilarBooks() {
    let html = '';
    
    similarBooks.forEach(book => {
        const availableCopies = calculateAvailableCopies(book);
        const status = getAvailabilityStatus(availableCopies);
        const category = book.Category || 'Uncategorized';
        
        html += `
            <div class="similar-book-card">
                <div class="similar-book-cover">
                    <i class="fas fa-book"></i>
                    <span class="similar-book-category">${category}</span>
                </div>
                <div class="similar-book-content">
                    <h4 class="similar-book-title">${book.BookName}</h4>
                    <p class="similar-book-author">
                        <i class="fas fa-user-pen"></i> ${book.AuthorName}
                    </p>
                    <div class="similar-book-actions">
                        <a href="index.html?id=${book.BookID}" class="btn btn-small btn-primary">
                            <i class="fas fa-eye"></i> View
                        </a>
                        <span class="status-badge ${status.class}" style="font-size: 11px; padding: 4px 8px;">
                            ${availableCopies} available
                        </span>
                    </div>
                </div>
            </div>
        `;
    });
    
    if (similarBooksGrid) {
        similarBooksGrid.innerHTML = html;
    }
}

// Handle borrow book
function handleBorrowBook() {
    if (!isLoggedIn) {
        showToast('warning', 'Login Required', 'Please login to borrow books');
        setTimeout(() => {
            window.location.href = '../Login Page/index.html';
        }, 1500);
        return;
    }
    
    const availableCopies = calculateAvailableCopies(currentBook);
    
    if (availableCopies <= 0) {
        showToast('error', 'Unavailable', 'This book is currently unavailable');
        return;
    }
    
    showConfirmationModal(
        'Confirm Borrow',
        `Are you sure you want to borrow "${currentBook.BookName}"? You'll have 3 days to return it.`,
        () => {
            borrowBook();
        }
    );
}

// Borrow book API call
async function borrowBook() {
    try {
        showLoading(true);
        
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${BORROW_API}/borrow`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                bookId: currentBook.BookID
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to borrow book');
        }
        
        const data = await response.json();
        
        // Update book status
        isBookBorrowed = true;
        currentBook.BorrowCount = (currentBook.BorrowCount || 0) + 1;
        
        // Re-render book details
        renderBookDetails();
        
        showToast('success', 'Success!', data.message || 'Book borrowed successfully');
        
    } catch (error) {
        console.error('Error borrowing book:', error);
        showToast('error', 'Error', error.message || 'Failed to borrow book');
    } finally {
        showLoading(false);
    }
}

// Handle reserve book
function handleReserveBook() {
    if (!isLoggedIn) {
        showToast('warning', 'Login Required', 'Please login to reserve books');
        setTimeout(() => {
            window.location.href = '../Login Page/index.html';
        }, 1500);
        return;
    }
    
    showConfirmationModal(
        'Confirm Reservation',
        `Are you sure you want to reserve "${currentBook.BookName}"? Your reservation will be held for 48 hours.`,
        () => {
            reserveBook();
        }
    );
}

// Reserve book API call
async function reserveBook() {
    try {
        showLoading(true);
        
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${RESERVED_API}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                memberId: user.MemberID,
                bookId: currentBook.BookID
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to reserve book');
        }
        
        const data = await response.json();
        
        // Update reservation status
        isBookReserved = true;
        reservationInfo = data.data;
        
        // Re-render book details and show reservation info
        renderBookDetails();
        renderReservationInfo();
        
        showToast('success', 'Reservation Confirmed!', 'Book reserved successfully for 48 hours');
        
    } catch (error) {
        console.error('Error reserving book:', error);
        showToast('error', 'Error', error.message || 'Failed to reserve book');
    } finally {
        showLoading(false);
    }
}

// Handle cancel reservation
function handleCancelReservation() {
    if (!isLoggedIn) {
        showToast('error', 'Error', 'Please login to cancel reservation');
        return;
    }
    
    showConfirmationModal(
        'Cancel Reservation',
        `Are you sure you want to cancel your reservation for "${currentBook.BookName}"?`,
        () => {
            cancelReservation();
        }
    );
}

// Cancel reservation API call
async function cancelReservation() {
    try {
        showLoading(true);
        
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${RESERVED_API}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                memberId: user.MemberID,
                bookId: currentBook.BookID
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to cancel reservation');
        }
        
        // Update reservation status
        isBookReserved = false;
        reservationInfo = null;
        
        // Re-render book details and hide reservation info
        renderBookDetails();
        if (reservationInfoSection) {
            reservationInfoSection.style.display = 'none';
        }
        
        showToast('success', 'Cancellation Successful', 'Your reservation has been cancelled');
        
    } catch (error) {
        console.error('Error cancelling reservation:', error);
        showToast('error', 'Error', error.message || 'Failed to cancel reservation');
    } finally {
        showLoading(false);
    }
}

// Handle return book
function handleReturnBook() {
    showConfirmationModal(
        'Confirm Return',
        `Are you sure you want to return "${currentBook.BookName}"?`,
        () => {
            returnBook();
        }
    );
}

// Return book API call
async function returnBook() {
    try {
        showLoading(true);
        
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${BORROW_API}/return/${currentBook.BookID}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to return book');
        }
        
        // Update book status
        isBookBorrowed = false;
        currentBook.BorrowCount = Math.max(0, (currentBook.BorrowCount || 1) - 1);
        
        // Re-render book details
        renderBookDetails();
        
        showToast('success', 'Success!', 'Book returned successfully');
        
    } catch (error) {
        console.error('Error returning book:', error);
        showToast('error', 'Error', error.message || 'Failed to return book');
    } finally {
        showLoading(false);
    }
}

// Show error message
function showError(message) {
    if (!bookDetailsSection) return;
    
    bookDetailsSection.innerHTML = `
        <div class="error-message" style="padding: 60px 20px; text-align: center;">
            <i class="fas fa-exclamation-circle" style="font-size: 50px; color: var(--danger); margin-bottom: 20px;"></i>
            <h3 style="color: var(--danger); margin-bottom: 15px; font-weight: 600;">Error Loading Book</h3>
            <p style="color: var(--text); margin-bottom: 25px; line-height: 1.6;">${message}</p>
            <div style="display: flex; gap: 15px; justify-content: center;">
                <a href="../Books List/index.html" class="btn btn-primary">
                    <i class="fas fa-arrow-left"></i> Back to Books
                </a>
                <button onclick="location.reload()" class="btn btn-secondary">
                    <i class="fas fa-sync-alt"></i> Try Again
                </button>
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
    if (!menuToggle) return;
    
    menuToggle.addEventListener('click', () => {
        const navLinks = document.querySelector('.nav-links');
        const authButtons = document.querySelector('.auth-buttons');
        const userMenu = document.querySelector('.user-menu');
        
        [navLinks, authButtons, userMenu].forEach(el => {
            if (el) el.classList.toggle('show');
        });
    });
}

// Initialize event listeners
function initEventListeners() {
    // Toast close button
    if (toastClose) {
        toastClose.addEventListener('click', hideToast);
    }
    
    // Modal close buttons
    if (modalClose) {
        modalClose.addEventListener('click', () => confirmationModal.classList.remove('show'));
    }
    if (modalCancel) {
        modalCancel.addEventListener('click', () => confirmationModal.classList.remove('show'));
    }
    
    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    }
    
    // Close modal when clicking outside
    if (confirmationModal) {
        confirmationModal.addEventListener('click', (e) => {
            if (e.target === confirmationModal) {
                confirmationModal.classList.remove('show');
            }
        });
    }
    
    // Close toast when clicking outside (optional)
    if (toast) {
        toast.addEventListener('click', (e) => {
            if (e.target === toast) {
                hideToast();
            }
        });
    }
}

// Initialize the page
function init() {
    const bookId = getBookIdFromUrl();
    
    if (!bookId) {
        showError('Book ID is missing in the URL');
        return;
    }
    
    // Update UI first to ensure auth status is checked
    updateUI();
    
    initMobileMenu();
    initEventListeners();
    fetchBookDetails(bookId);
}

// Start when page loads
document.addEventListener('DOMContentLoaded', init);