// My Books Page JavaScript
const API_BASE_URL = 'http://localhost:5000/api';
const BOOKS_API = `${API_BASE_URL}/books`;
const BORROW_API = `${API_BASE_URL}/borrowed`;
const RESERVED_API = `${API_BASE_URL}/reserved`;

// State
let user = null;
let isLoggedIn = false;
let borrowedBooks = [];
let reservedBooks = [];
let historyItems = [];

// DOM Elements
const loadingOverlay = document.getElementById('loadingOverlay');
const statsGrid = document.getElementById('statsGrid');
const borrowedCount = document.getElementById('borrowedCount');
const reservedCount = document.getElementById('reservedCount');
const historyCount = document.getElementById('historyCount');
const borrowedBooksContainer = document.getElementById('borrowedBooksContainer');
const reservationsContainer = document.getElementById('reservationsContainer');
const historyContainer = document.getElementById('historyContainer');
const emptyBorrowed = document.getElementById('emptyBorrowed');
const emptyReservations = document.getElementById('emptyReservations');
const emptyHistory = document.getElementById('emptyHistory');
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

// Return Modal Elements
const returnModal = document.getElementById('returnModal');
const returnModalClose = document.getElementById('returnModalClose');
const returnModalCancel = document.getElementById('returnModalCancel');
const returnModalConfirm = document.getElementById('returnModalConfirm');
const returnModalMessage = document.getElementById('returnModalMessage');
const returnBookPreview = document.getElementById('returnBookPreview');

// Cancel Reservation Modal Elements
const cancelReservationModal = document.getElementById('cancelReservationModal');
const cancelReservationModalClose = document.getElementById('cancelReservationModalClose');
const cancelReservationModalCancel = document.getElementById('cancelReservationModalCancel');
const cancelReservationModalConfirm = document.getElementById('cancelReservationModalConfirm');
const cancelReservationModalMessage = document.getElementById('cancelReservationModalMessage');
const cancelReservationBookPreview = document.getElementById('cancelReservationBookPreview');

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
            
            // Get role from JWT or user object
            if (decodedToken && decodedToken.role) {
                user.role = decodedToken.role;
            } else if (user.role) {
                user.role = user.role;
            } else {
                user.role = 'member'; // Default to member
            }
            
            // Ensure other properties are mapped correctly
            if (!user.name && user.MemberName) {
                user.name = user.MemberName;
            }
            
            console.log('User logged in:', user);
            console.log('User role:', user.role);
            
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
        
        // Show login required message
        showLoading(false);
        document.querySelector('main').innerHTML = `
            <div class="container">
                <div class="login-required" style="text-align: center; padding: 60px 20px;">
                    <i class="fas fa-lock" style="font-size: 64px; color: var(--primary); margin-bottom: 20px; opacity: 0.5;"></i>
                    <h2 style="color: var(--dark); margin-bottom: 15px; font-weight: 600;">Login Required</h2>
                    <p style="color: var(--text); font-size: 16px; max-width: 500px; margin: 0 auto 30px; line-height: 1.6;">
                        Please login to view your borrowed books and reservations.
                    </p>
                    <div style="display: flex; gap: 15px; justify-content: center;">
                        <a href="../Login Page/index.html" class="btn btn-primary">
                            <i class="fas fa-sign-in-alt"></i> Login
                        </a>
                        <a href="../Register Page/index.html" class="btn btn-secondary">
                            <i class="fas fa-user-plus"></i> Register
                        </a>
                    </div>
                </div>
            </div>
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

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Format datetime for display
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Calculate days remaining or overdue
function calculateDaysStatus(dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
        return {
            days: Math.abs(diffDays),
            status: 'overdue',
            text: `${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''} overdue`,
            color: 'danger'
        };
    } else if (diffDays === 0) {
        return {
            days: 0,
            status: 'due-today',
            text: 'Due today',
            color: 'warning'
        };
    } else if (diffDays <= 3) {
        return {
            days: diffDays,
            status: 'due-soon',
            text: `Due in ${diffDays} day${diffDays !== 1 ? 's' : ''}`,
            color: 'warning'
        };
    } else {
        return {
            days: diffDays,
            status: 'active',
            text: `Due in ${diffDays} day${diffDays !== 1 ? 's' : ''}`,
            color: 'success'
        };
    }
}

// Fetch all user data
async function fetchUserData() {
    if (!isLoggedIn || !user || !user.MemberID) {
        return;
    }
    
    try {
        showLoading(true);
        
        // Fetch borrowed books
        await fetchBorrowedBooks();
        
        // Fetch reservations
        await fetchReservations();
        
        // Fetch history (mock data for now)
        fetchHistory();
        
        // Update stats
        updateStats();
        
    } catch (error) {
        console.error('Error fetching user data:', error);
        showToast('error', 'Error', 'Failed to load your books. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Fetch borrowed books
async function fetchBorrowedBooks() {
    try {
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${BORROW_API}/member/${user.MemberID}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            borrowedBooks = data.data || [];
            console.log('Borrowed books found:', borrowedBooks);
            renderBorrowedBooks();
        } else {
            borrowedBooks = [];
            console.log('No borrowed books found');
            renderBorrowedBooks();
        }
    } catch (error) {
        console.error('Error fetching borrowed books:', error);
        borrowedBooks = [];
        renderBorrowedBooks();
    }
}

// Fetch reservations - FIXED VERSION
async function fetchReservations() {
    try {
        const token = localStorage.getItem('token');
        
        console.log('Fetching reservations for member ID:', user.MemberID);
        console.log('User role:', user.role);
        
        // Try different approaches to get reservations
        reservedBooks = [];
        
        // APPROACH 1: Try to get all reservations (works for admin)
        if (user.role === 'admin') {
            console.log('User is admin, trying to fetch all reservations...');
            const response = await fetch(`${RESERVED_API}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log('All reservations data:', data);
                
                // Filter reservations for current member
                reservedBooks = (data.data || []).filter(reservation => 
                    parseInt(reservation.MemberID) === parseInt(user.MemberID)
                );
                console.log('Filtered reservations for member:', reservedBooks);
                
                if (reservedBooks.length > 0) {
                    renderReservations();
                    return;
                }
            } else {
                console.log('Admin endpoint failed, status:', response.status);
            }
        }
        
        // APPROACH 2: Try to get member reservations by checking each book
        console.log('Trying alternative approach...');
        
        // First get all books
        const booksResponse = await fetch(`${BOOKS_API}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (booksResponse.ok) {
            const booksData = await booksResponse.json();
            const allBooks = booksData.data || [];
            console.log('Total books available:', allBooks.length);
            
            // Check each book for reservations
            const checkPromises = allBooks.map(async (book) => {
                try {
                    const reservationCheck = await fetch(`${RESERVED_API}/${user.MemberID}/${book.BookID}`, {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });
                    
                    if (reservationCheck.ok) {
                        const reservationData = await reservationCheck.json();
                        if (reservationData.data) {
                            console.log('Found reservation for book:', book.BookName);
                            return {
                                BookID: book.BookID,
                                BookName: book.BookName,
                                AuthorName: book.AuthorName,
                                MemberID: user.MemberID,
                                MemberName: user.name || user.MemberName,
                                ReservedDate: reservationData.data.ReservedDate
                            };
                        }
                    } else if (reservationCheck.status === 404) {
                        // 404 means not reserved - this is normal
                        return null;
                    }
                } catch (err) {
                    console.log(`Error checking book ${book.BookID}:`, err);
                    return null;
                }
                return null;
            });
            
            // Wait for all checks to complete
            const results = await Promise.all(checkPromises);
            reservedBooks = results.filter(result => result !== null);
            
            console.log('Reservations found (individual check):', reservedBooks);
            renderReservations();
            
        } else {
            console.log('Failed to fetch books');
            reservedBooks = [];
            renderReservations();
        }
        
    } catch (error) {
        console.error('Error fetching reservations:', error);
        reservedBooks = [];
        renderReservations();
    }
}

// Fetch history (mock data for now)
function fetchHistory() {
    // This would normally come from an API
    // For now, we'll create mock history from borrowed books
    historyItems = [];
    
    borrowedBooks.forEach(book => {
        historyItems.push({
            id: `borrow-${book.BorrowID}`,
            type: 'borrow',
            title: `Borrowed "${book.BookName}"`,
            details: `Borrowed on ${formatDate(book.BorrowDate)}`,
            date: book.BorrowDate,
            status: 'active'
        });
    });
    
    // Add reservations to history
    reservedBooks.forEach(reservation => {
        historyItems.push({
            id: `reserve-${reservation.BookID}`,
            type: 'reservation',
            title: `Reserved "${reservation.BookName}"`,
            details: `Reserved on ${formatDate(reservation.ReservedDate)}`,
            date: reservation.ReservedDate,
            status: 'active'
        });
    });
    
    // Add some mock completed items if no real history
    if (historyItems.length === 0) {
        historyItems.push(
            {
                id: 'history-1',
                type: 'return',
                title: 'Returned "The Great Gatsby"',
                details: 'Returned on time, no fines',
                date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'completed'
            },
            {
                id: 'history-2',
                type: 'borrow',
                title: 'Borrowed "To Kill a Mockingbird"',
                details: 'Borrowed for 14 days',
                date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'completed'
            },
            {
                id: 'history-3',
                type: 'reservation',
                title: 'Reserved "1984"',
                details: 'Reservation expired',
                date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'completed'
            }
        );
    }
    
    // Sort by date, newest first
    historyItems.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    renderHistory();
}

// Update stats
function updateStats() {
    const totalBorrowed = borrowedBooks.length;
    const totalReserved = reservedBooks.length;
    const totalHistory = historyItems.length;
    
    // Update tab counts
    if (borrowedCount) borrowedCount.textContent = totalBorrowed;
    if (reservedCount) reservedCount.textContent = totalReserved;
    if (historyCount) historyCount.textContent = totalHistory;
    
    // Update stats grid
    if (statsGrid) {
        const overdueCount = borrowedBooks.filter(book => {
            const status = calculateDaysStatus(book.DueDate);
            return status.status === 'overdue';
        }).length;
        
        const dueSoonCount = borrowedBooks.filter(book => {
            const status = calculateDaysStatus(book.DueDate);
            return status.status === 'due-today' || status.status === 'due-soon';
        }).length;
        
        statsGrid.innerHTML = `
            <div class="stat-card">
                <i class="fas fa-book"></i>
                <span class="stat-value">${totalBorrowed}</span>
                <span class="stat-label">Currently Borrowed</span>
                ${dueSoonCount > 0 ? `<span class="stat-subtext">${dueSoonCount} due soon</span>` : ''}
            </div>
            <div class="stat-card">
                <i class="fas fa-calendar-check"></i>
                <span class="stat-value">${totalReserved}</span>
                <span class="stat-label">Active Reservations</span>
                ${totalReserved > 0 ? '<span class="stat-subtext">Ready for pickup</span>' : ''}
            </div>
            <div class="stat-card">
                <i class="fas fa-history"></i>
                <span class="stat-value">${totalHistory}</span>
                <span class="stat-label">Total History</span>
                <span class="stat-subtext">All your library activities</span>
            </div>
            <div class="stat-card">
                <i class="fas fa-clock"></i>
                <span class="stat-value">${overdueCount}</span>
                <span class="stat-label">Overdue Books</span>
                ${overdueCount > 0 ? '<span class="stat-subtext">Please return soon</span>' : '<span class="stat-subtext">All books on time</span>'}
            </div>
        `;
    }
}

// Render borrowed books
function renderBorrowedBooks() {
    if (!borrowedBooksContainer) return;
    
    if (borrowedBooks.length === 0) {
        borrowedBooksContainer.innerHTML = '';
        if (emptyBorrowed) emptyBorrowed.style.display = 'block';
        return;
    }
    
    if (emptyBorrowed) emptyBorrowed.style.display = 'none';
    
    let html = '';
    
    borrowedBooks.forEach(book => {
        const daysStatus = calculateDaysStatus(book.DueDate);
        const borrowDate = formatDate(book.BorrowDate);
        const dueDate = formatDate(book.DueDate);
        const category = book.Category || 'General';
        
        let statusBadge = '';
        if (daysStatus.status === 'overdue') {
            statusBadge = `<span class="status-badge status-overdue">Overdue</span>`;
        } else if (daysStatus.status === 'due-today' || daysStatus.status === 'due-soon') {
            statusBadge = `<span class="status-badge status-pending">Due Soon</span>`;
        } else {
            statusBadge = `<span class="status-badge status-active">Active</span>`;
        }
        
        html += `
            <div class="book-card" data-book-id="${book.BookID}">
                <div class="book-card-header">
                    <div class="book-card-cover">
                        <i class="fas fa-book"></i>
                    </div>
                    <div class="book-card-info">
                        <h3 class="book-card-title">${book.BookName}</h3>
                        <p class="book-card-author">
                            <i class="fas fa-user-pen"></i> ${book.AuthorName}
                        </p>
                        <span class="book-card-category">${category}</span>
                        ${statusBadge}
                    </div>
                </div>
                <div class="book-card-body">
                    <div class="book-card-meta">
                        <div class="meta-item">
                            <span class="label">Borrow Date</span>
                            <span class="value">${borrowDate}</span>
                        </div>
                        <div class="meta-item">
                            <span class="label">Due Date</span>
                            <span class="value ${daysStatus.status}">${dueDate}</span>
                        </div>
                        <div class="meta-item">
                            <span class="label">Status</span>
                            <span class="value ${daysStatus.color}">${daysStatus.text}</span>
                        </div>
                        <div class="meta-item">
                            <span class="label">Borrow ID</span>
                            <span class="value">#${book.BorrowID}</span>
                        </div>
                    </div>
                    <div class="book-card-actions">
                        <button class="btn btn-primary view-book-btn" data-book-id="${book.BookID}">
                            <i class="fas fa-eye"></i> View Book
                        </button>
                        <button class="btn btn-success return-book-btn" data-book-id="${book.BookID}" data-book-name="${book.BookName}">
                            <i class="fas fa-undo"></i> Return
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    borrowedBooksContainer.innerHTML = html;
    
    // Add event listeners
    document.querySelectorAll('.view-book-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const bookId = e.target.closest('.view-book-btn').dataset.bookId;
            window.location.href = `../Book Info/index.html?id=${bookId}`;
        });
    });
    
    document.querySelectorAll('.return-book-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const bookId = e.target.closest('.return-book-btn').dataset.bookId;
            const bookName = e.target.closest('.return-book-btn').dataset.bookName;
            showReturnModal(bookId, bookName);
        });
    });
}

// Render reservations
function renderReservations() {
    if (!reservationsContainer) return;
    
    console.log('Rendering reservations, count:', reservedBooks.length);
    
    if (reservedBooks.length === 0) {
        reservationsContainer.innerHTML = '';
        if (emptyReservations) {
            emptyReservations.style.display = 'block';
            console.log('Showing empty reservations state');
        }
        return;
    }
    
    if (emptyReservations) emptyReservations.style.display = 'none';
    
    let html = '';
    
    reservedBooks.forEach(reservation => {
        const reservedDate = formatDate(reservation.ReservedDate);
        const expiresDate = new Date(reservation.ReservedDate);
        expiresDate.setDate(expiresDate.getDate() + 2); // Reservations last 48 hours
        const expiresFormatted = formatDate(expiresDate);
        
        // Calculate hours remaining
        const now = new Date();
        const expires = new Date(expiresDate);
        const diffHours = Math.ceil((expires - now) / (1000 * 60 * 60));
        
        let statusText = '';
        let statusColor = 'success';
        
        if (diffHours < 0) {
            statusText = 'Expired';
            statusColor = 'danger';
        } else if (diffHours < 24) {
            statusText = `Expires in ${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
            statusColor = 'warning';
        } else {
            statusText = `Expires in ${Math.floor(diffHours / 24)} day${Math.floor(diffHours / 24) !== 1 ? 's' : ''}`;
            statusColor = 'success';
        }
        
        html += `
            <div class="book-card" data-book-id="${reservation.BookID}">
                <div class="book-card-header">
                    <div class="book-card-cover">
                        <i class="fas fa-calendar-alt"></i>
                    </div>
                    <div class="book-card-info">
                        <h3 class="book-card-title">${reservation.BookName}</h3>
                        <p class="book-card-author">
                            <i class="fas fa-user-pen"></i> ${reservation.AuthorName || 'Unknown'}
                        </p>
                        <span class="status-badge status-reserved">Reserved</span>
                    </div>
                </div>
                <div class="book-card-body">
                    <div class="book-card-meta">
                        <div class="meta-item">
                            <span class="label">Reserved Date</span>
                            <span class="value">${reservedDate}</span>
                        </div>
                        <div class="meta-item">
                            <span class="label">Expires On</span>
                            <span class="value">${expiresFormatted}</span>
                        </div>
                        <div class="meta-item">
                            <span class="label">Status</span>
                            <span class="value ${statusColor}">${statusText}</span>
                        </div>
                        <div class="meta-item">
                            <span class="label">Reservation ID</span>
                            <span class="value">#${reservation.MemberID}-${reservation.BookID}</span>
                        </div>
                    </div>
                    <div class="book-card-actions">
                        <button class="btn btn-primary view-book-btn" data-book-id="${reservation.BookID}">
                            <i class="fas fa-eye"></i> View Book
                        </button>
                        <button class="btn btn-danger cancel-reservation-btn" 
                                data-book-id="${reservation.BookID}" 
                                data-book-name="${reservation.BookName}">
                            <i class="fas fa-calendar-times"></i> Cancel
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    reservationsContainer.innerHTML = html;
    
    console.log('Reservations HTML rendered');
    
    // Add event listeners
    document.querySelectorAll('.view-book-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const bookId = e.target.closest('.view-book-btn').dataset.bookId;
            window.location.href = `../Book Info/index.html?id=${bookId}`;
        });
    });
    
    document.querySelectorAll('.cancel-reservation-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const bookId = e.target.closest('.cancel-reservation-btn').dataset.bookId;
            const bookName = e.target.closest('.cancel-reservation-btn').dataset.bookName;
            showCancelReservationModal(bookId, bookName);
        });
    });
}

// Render history
function renderHistory() {
    if (!historyContainer) return;
    
    if (historyItems.length === 0) {
        historyContainer.innerHTML = '';
        if (emptyHistory) emptyHistory.style.display = 'block';
        return;
    }
    
    if (emptyHistory) emptyHistory.style.display = 'none';
    
    let html = '';
    
    historyItems.forEach(item => {
        const dateFormatted = formatDateTime(item.date);
        let icon = 'fa-book';
        let iconColor = 'var(--primary)';
        let statusClass = '';
        let statusText = 'Completed';
        
        if (item.type === 'borrow') {
            icon = 'fa-arrow-circle-down';
            iconColor = 'var(--info)';
            if (item.status === 'active') {
                statusClass = '';
                statusText = 'Active';
            }
        } else if (item.type === 'return') {
            icon = 'fa-arrow-circle-up';
            iconColor = 'var(--success)';
        } else if (item.type === 'reservation') {
            icon = 'fa-calendar-check';
            iconColor = 'var(--warning)';
        }
        
        if (item.status === 'completed') {
            statusClass = 'completed';
        }
        
        html += `
            <div class="history-item ${statusClass}">
                <div class="history-icon" style="background: ${iconColor.replace('var(--', 'rgba(').replace(')', ', 0.1)')}">
                    <i class="fas ${icon}" style="color: ${iconColor};"></i>
                </div>
                <div class="history-content">
                    <h4 class="history-title">${item.title}</h4>
                    <p class="history-details">${item.details}</p>
                    <p class="history-date">${dateFormatted}</p>
                </div>
                <div class="history-status" style="background: ${iconColor.replace('var(--', 'rgba(').replace(')', ', 0.1)')}; color: ${iconColor}; border: 1px solid ${iconColor.replace('var(--', 'rgba(').replace(')', ', 0.2)')}">
                    ${statusText}
                </div>
            </div>
        `;
    });
    
    historyContainer.innerHTML = html;
}

// Show return modal
function showReturnModal(bookId, bookName) {
    if (!returnModal || !returnModalMessage || !returnBookPreview) return;
    
    returnModalMessage.textContent = `Are you sure you want to return "${bookName}"?`;
    
    returnBookPreview.innerHTML = `
        <div class="book-preview-cover">
            <i class="fas fa-book"></i>
        </div>
        <div class="book-preview-info">
            <h4>${bookName}</h4>
            <p>Book ID: #${bookId}</p>
        </div>
    `;
    
    returnModal.classList.add('show');
    
    // Store book ID for confirmation
    returnModalConfirm.dataset.bookId = bookId;
}

// Show cancel reservation modal
function showCancelReservationModal(bookId, bookName) {
    if (!cancelReservationModal || !cancelReservationModalMessage || !cancelReservationBookPreview) return;
    
    cancelReservationModalMessage.textContent = `Are you sure you want to cancel your reservation for "${bookName}"?`;
    
    cancelReservationBookPreview.innerHTML = `
        <div class="book-preview-cover">
            <i class="fas fa-calendar-alt"></i>
        </div>
        <div class="book-preview-info">
            <h4>${bookName}</h4>
            <p>Book ID: #${bookId}</p>
        </div>
    `;
    
    cancelReservationModal.classList.add('show');
    
    // Store book ID for confirmation
    cancelReservationModalConfirm.dataset.bookId = bookId;
    cancelReservationModalConfirm.dataset.bookName = bookName;
}

// Handle return book
async function handleReturnBook(bookId) {
    try {
        showLoading(true);
        
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${BORROW_API}/return/${bookId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to return book');
        }
        
        // Remove from borrowed books
        const returnedBook = borrowedBooks.find(book => book.BookID == bookId);
        borrowedBooks = borrowedBooks.filter(book => book.BookID != bookId);
        
        // Re-render borrowed books and update stats
        renderBorrowedBooks();
        updateStats();
        
        // Add to history
        if (returnedBook) {
            historyItems.unshift({
                id: `return-${Date.now()}`,
                type: 'return',
                title: `Returned "${returnedBook.BookName}"`,
                details: 'Returned successfully',
                date: new Date().toISOString(),
                status: 'completed'
            });
            renderHistory();
        }
        
        showToast('success', 'Book Returned', 'Book returned successfully');
        
    } catch (error) {
        console.error('Error returning book:', error);
        showToast('error', 'Error', error.message || 'Failed to return book');
    } finally {
        showLoading(false);
        returnModal.classList.remove('show');
    }
}

// Handle cancel reservation
async function handleCancelReservation(bookId, bookName) {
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
                bookId: parseInt(bookId)
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to cancel reservation');
        }
        
        // Remove from reservations
        reservedBooks = reservedBooks.filter(reservation => reservation.BookID != bookId);
        
        // Re-render reservations and update stats
        renderReservations();
        updateStats();
        
        // Add to history
        historyItems.unshift({
            id: `cancel-${Date.now()}`,
            type: 'reservation',
            title: `Cancelled reservation for "${bookName}"`,
            details: 'Reservation cancelled',
            date: new Date().toISOString(),
            status: 'completed'
        });
        renderHistory();
        
        showToast('success', 'Reservation Cancelled', 'Your reservation has been cancelled');
        
    } catch (error) {
        console.error('Error cancelling reservation:', error);
        showToast('error', 'Error', error.message || 'Failed to cancel reservation');
    } finally {
        showLoading(false);
        cancelReservationModal.classList.remove('show');
    }
}

// Handle logout
function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../Home Page/index.html';
}

// Initialize tabs
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            
            // Update active button
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Show active content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}Tab`) {
                    content.classList.add('active');
                }
            });
        });
    });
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
    
    // Return modal buttons
    if (returnModalClose) {
        returnModalClose.addEventListener('click', () => returnModal.classList.remove('show'));
    }
    if (returnModalCancel) {
        returnModalCancel.addEventListener('click', () => returnModal.classList.remove('show'));
    }
    if (returnModalConfirm) {
        returnModalConfirm.addEventListener('click', () => {
            const bookId = returnModalConfirm.dataset.bookId;
            if (bookId) {
                handleReturnBook(bookId);
            }
        });
    }
    
    // Cancel reservation modal buttons
    if (cancelReservationModalClose) {
        cancelReservationModalClose.addEventListener('click', () => cancelReservationModal.classList.remove('show'));
    }
    if (cancelReservationModalCancel) {
        cancelReservationModalCancel.addEventListener('click', () => cancelReservationModal.classList.remove('show'));
    }
    if (cancelReservationModalConfirm) {
        cancelReservationModalConfirm.addEventListener('click', () => {
            const bookId = cancelReservationModalConfirm.dataset.bookId;
            const bookName = cancelReservationModalConfirm.dataset.bookName;
            if (bookId && bookName) {
                handleCancelReservation(bookId, bookName);
            }
        });
    }
    
    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    }
    
    // Close modals when clicking outside
    const modals = [confirmationModal, returnModal, cancelReservationModal];
    modals.forEach(modal => {
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('show');
                }
            });
        }
    });
    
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
    // Check auth status
    updateUI();
    
    if (isLoggedIn) {
        // Initialize components
        initMobileMenu();
        initTabs();
        initEventListeners();
        
        // Load user data
        fetchUserData();
    }
}

// Start when page loads
document.addEventListener('DOMContentLoaded', init);