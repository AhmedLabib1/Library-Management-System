// Profile Page JavaScript
const API_BASE_URL = 'http://localhost:5000/api';
const AUTH_API = `${API_BASE_URL}/auth`;
const PROFILE_API = `${AUTH_API}/me`;

// State
let user = null;
let isLoggedIn = false;
let userProfile = null;
let originalProfileData = null;
let isEditing = false;

// DOM Elements
const loadingOverlay = document.getElementById('loadingOverlay');
const authButtons = document.getElementById('authButtons');
const userMenu = document.getElementById('userMenu');
const userName = document.getElementById('userName');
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

// Profile Elements
const displayName = document.getElementById('displayName');
const displayEmail = document.getElementById('displayEmail');
const displayMemberId = document.getElementById('displayMemberId');
const userAvatar = document.getElementById('userAvatar');
const userBadges = document.getElementById('userBadges');

// Form Elements
const profileForm = document.getElementById('profileForm');
const memberNameInput = document.getElementById('memberName');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const addressInput = document.getElementById('address');
const genderInput = document.getElementById('gender');
const birthDateInput = document.getElementById('birthDate');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

// Sidebar Links
const sidebarLinks = document.querySelectorAll('.sidebar-link');
const profileSections = document.querySelectorAll('.profile-section');

// Password Modal Elements
const changePasswordModal = document.getElementById('changePasswordModal');
const changePasswordBtn = document.getElementById('changePasswordBtn');
const changePasswordModalClose = document.getElementById('changePasswordModalClose');
const changePasswordModalCancel = document.getElementById('changePasswordModalCancel');
const changePasswordModalConfirm = document.getElementById('changePasswordModalConfirm');
const passwordForm = document.getElementById('passwordForm');
const currentPasswordInput = document.getElementById('currentPassword');
const newPasswordInput = document.getElementById('newPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const passwordStrength = document.getElementById('passwordStrength');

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
        if (userName) {
            const displayNameText = user.name || user.MemberName || 'User';
            userName.textContent = displayNameText;
        }
        
        // Setup user dropdown
        setupUserDropdown();
        
        // Load user profile
        loadUserProfile();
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
                        Please login to view and edit your profile.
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

// Load user profile
async function loadUserProfile() {
    try {
        showLoading(true);
        
        const token = localStorage.getItem('token');
        
        const response = await fetch(PROFILE_API, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`Failed to load profile: ${response.status}`);
        }
        
        const data = await response.json();
        userProfile = data.data;
        originalProfileData = { ...userProfile };
        
        // Update UI with profile data
        updateProfileUI();
        
        // Enable editing
        enableEditing();
        
    } catch (error) {
        console.error('Error loading profile:', error);
        showToast('error', 'Error', 'Failed to load profile. Please try again.');
        
        // Fallback to basic user data
        userProfile = {
            MemberName: user.name || 'User',
            Email: user.email || 'user@example.com',
            MemberID: user.MemberID || 'Unknown'
        };
        updateProfileUI();
    } finally {
        showLoading(false);
    }
}

// Update profile UI
function updateProfileUI() {
    if (!userProfile) return;
    
    // Update sidebar user card
    if (displayName) {
        displayName.textContent = userProfile.MemberName || userProfile.name || 'User';
    }
    
    if (displayEmail) {
        displayEmail.textContent = userProfile.Email || userProfile.email || 'user@example.com';
    }
    
    if (displayMemberId) {
        displayMemberId.textContent = `Member ID: #${userProfile.MemberID || userProfile.id || '0000'}`;
    }
    
    // Update user badges
    updateUserBadges();
    
    // Update form fields
    updateFormFields();
}

// Update user badges based on role and status
function updateUserBadges() {
    if (!userBadges) return;
    
    let badgesHTML = '';
    
    // Member badge (always shown)
    badgesHTML += `<span class="badge badge-member">Member</span>`;
    
    // Role-based badges
    if (user.role === 'admin') {
        badgesHTML += `<span class="badge badge-admin">Admin</span>`;
    }
    
    // Status badges (based on user activity or properties)
    if (userProfile.IsActive !== false) {
        badgesHTML += `<span class="badge badge-active">Active</span>`;
    }
    
    // Premium badge (example)
    if (userProfile.IsPremium || userProfile.MembershipType === 'premium') {
        badgesHTML += `<span class="badge badge-premium">Premium</span>`;
    }
    
    userBadges.innerHTML = badgesHTML;
}

// Update form fields with profile data
function updateFormFields() {
    if (!userProfile) return;
    
    // Map backend fields to form fields
    memberNameInput.value = userProfile.MemberName || userProfile.name || '';
    emailInput.value = userProfile.Email || userProfile.email || '';
    phoneInput.value = userProfile.PhoneNumber || userProfile.phone || '';
    addressInput.value = userProfile.Address || userProfile.address || '';
    
    // Handle gender
    if (userProfile.Gender) {
        genderInput.value = userProfile.Gender.toLowerCase();
    } else if (userProfile.gender) {
        genderInput.value = userProfile.gender.toLowerCase();
    } else {
        genderInput.value = '';
    }
    
    // Handle date of birth
    if (userProfile.DateOfBirth) {
        const dob = new Date(userProfile.DateOfBirth);
        birthDateInput.value = dob.toISOString().split('T')[0];
    } else if (userProfile.birthDate) {
        const dob = new Date(userProfile.birthDate);
        birthDateInput.value = dob.toISOString().split('T')[0];
    } else {
        birthDateInput.value = '';
    }
    
    // Disable email if it's the primary login email
    emailInput.disabled = true;
}

// Enable/disable editing
function enableEditing() {
    if (!profileForm) return;
    
    // Enable all form fields except email
    const formInputs = profileForm.querySelectorAll('input, select, textarea');
    formInputs.forEach(input => {
        if (input.id !== 'email') {
            input.disabled = false;
        }
    });
    
    isEditing = true;
    updateEditButtons();
}

function disableEditing() {
    if (!profileForm) return;
    
    // Disable all form fields
    const formInputs = profileForm.querySelectorAll('input, select, textarea');
    formInputs.forEach(input => {
        input.disabled = true;
    });
    
    isEditing = false;
    updateEditButtons();
}

function updateEditButtons() {
    if (!saveProfileBtn || !cancelEditBtn) return;
    
    if (isEditing) {
        saveProfileBtn.style.display = 'flex';
        cancelEditBtn.style.display = 'flex';
    } else {
        saveProfileBtn.style.display = 'none';
        cancelEditBtn.style.display = 'none';
    }
}

// Save profile changes
async function saveProfileChanges() {
    try {
        showLoading(true);
        
        const token = localStorage.getItem('token');
        
        // Prepare update data
        const updateData = {
            MemberName: memberNameInput.value,
            PhoneNumber: phoneInput.value || null,
            Address: addressInput.value || null,
            Gender: genderInput.value || null,
            DateOfBirth: birthDateInput.value || null
        };
        
        // Only include fields that have changed
        const changedData = {};
        for (const key in updateData) {
            if (updateData[key] !== originalProfileData[key]) {
                changedData[key] = updateData[key];
            }
        }
        
        // If nothing changed, just return
        if (Object.keys(changedData).length === 0) {
            showToast('info', 'No Changes', 'No changes were made to your profile.');
            return;
        }
        
        // Make API call to update profile
        // Note: You need to implement this endpoint in your backend
        const response = await fetch(`${API_BASE_URL}/members/update-profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(changedData)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to update profile');
        }
        
        const data = await response.json();
        
        // Update local profile data
        userProfile = { ...userProfile, ...changedData };
        originalProfileData = { ...userProfile };
        
        // Update UI
        updateProfileUI();
        
        showToast('success', 'Profile Updated', 'Your profile has been updated successfully!');
        
    } catch (error) {
        console.error('Error saving profile:', error);
        showToast('error', 'Error', error.message || 'Failed to update profile');
    } finally {
        showLoading(false);
    }
}

// Change password
async function changePassword(currentPassword, newPassword) {
    try {
        showLoading(true);
        
        const token = localStorage.getItem('token');
        
        const response = await fetch(`${AUTH_API}/change-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to change password');
        }
        
        showToast('success', 'Password Changed', 'Your password has been changed successfully!');
        
        // Clear form
        passwordForm.reset();
        changePasswordModal.classList.remove('show');
        
    } catch (error) {
        console.error('Error changing password:', error);
        showToast('error', 'Error', error.message || 'Failed to change password');
    } finally {
        showLoading(false);
    }
}

// Validate password strength
function validatePassword(password) {
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    // Update requirement indicators
    document.getElementById('reqLength').className = requirements.length ? 'valid' : '';
    document.getElementById('reqUppercase').className = requirements.uppercase ? 'valid' : '';
    document.getElementById('reqLowercase').className = requirements.lowercase ? 'valid' : '';
    document.getElementById('reqNumber').className = requirements.number ? 'valid' : '';
    document.getElementById('reqSpecial').className = requirements.special ? 'valid' : '';
    
    // Calculate strength
    const metRequirements = Object.values(requirements).filter(Boolean).length;
    const strength = (metRequirements / 5) * 100;
    
    // Update strength bar
    const strengthBar = passwordStrength.querySelector('.strength-bar');
    const strengthText = passwordStrength.querySelector('.strength-text');
    
    strengthBar.style.width = `${strength}%`;
    
    if (strength < 25) {
        passwordStrength.className = 'password-strength weak';
        strengthText.textContent = 'Weak';
    } else if (strength < 50) {
        passwordStrength.className = 'password-strength medium';
        strengthText.textContent = 'Medium';
    } else if (strength < 75) {
        passwordStrength.className = 'password-strength strong';
        strengthText.textContent = 'Strong';
    } else {
        passwordStrength.className = 'password-strength very-strong';
        strengthText.textContent = 'Very Strong';
    }
    
    return metRequirements >= 3; // At least 3 requirements met
}

// Initialize sidebar navigation
function initSidebarNavigation() {
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const sectionId = link.getAttribute('data-section');
            
            // Update active link
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show corresponding section
            profileSections.forEach(section => {
                section.classList.remove('active');
                if (section.id === sectionId) {
                    section.classList.add('active');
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
    
    // Profile form
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveProfileChanges();
        });
    }
    
    // Cancel edit button
    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', () => {
            // Reset form to original values
            updateFormFields();
            showToast('info', 'Changes Cancelled', 'Your changes have been discarded.');
        });
    }
    
    // Change password button
    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', () => {
            changePasswordModal.classList.add('show');
        });
    }
    
    // Password modal buttons
    if (changePasswordModalClose) {
        changePasswordModalClose.addEventListener('click', () => changePasswordModal.classList.remove('show'));
    }
    if (changePasswordModalCancel) {
        changePasswordModalCancel.addEventListener('click', () => changePasswordModal.classList.remove('show'));
    }
    if (changePasswordModalConfirm) {
        changePasswordModalConfirm.addEventListener('click', () => {
            const currentPassword = currentPasswordInput.value;
            const newPassword = newPasswordInput.value;
            const confirmPassword = confirmPasswordInput.value;
            
            // Validate passwords
            if (!currentPassword || !newPassword || !confirmPassword) {
                showToast('error', 'Error', 'Please fill in all password fields');
                return;
            }
            
            if (newPassword !== confirmPassword) {
                showToast('error', 'Error', 'New passwords do not match');
                return;
            }
            
            if (!validatePassword(newPassword)) {
                showToast('error', 'Error', 'Password does not meet strength requirements');
                return;
            }
            
            changePassword(currentPassword, newPassword);
        });
    }
    
    // Password strength checker
    if (newPasswordInput) {
        newPasswordInput.addEventListener('input', (e) => {
            validatePassword(e.target.value);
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
    const modals = [confirmationModal, changePasswordModal];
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

// Handle logout
function handleLogout() {
    showConfirmationModal(
        'Confirm Logout',
        'Are you sure you want to logout?',
        () => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '../Home Page/index.html';
        }
    );
}

// Initialize the page
function init() {
    // Check auth status
    updateUI();
    
    if (isLoggedIn) {
        // Initialize components
        initMobileMenu();
        initSidebarNavigation();
        initEventListeners();
    }
}

// Start when page loads
document.addEventListener('DOMContentLoaded', init);