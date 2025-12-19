/**
 * Smart Glass - User Profile JavaScript
 * ======================================
 * Profile Management System
 */

// ==========================================
// Global Variables
// ==========================================
let currentUser = null;

// ==========================================
// Show Toast Notification
// ==========================================
function showToast(message, type = 'info') {
    const icons = {
        success: 'bi-check-circle-fill',
        error: 'bi-x-circle-fill',
        info: 'bi-info-circle-fill',
        warning: 'bi-exclamation-triangle-fill'
    };

    const colors = {
        success: 'text-success',
        error: 'text-danger',
        info: 'text-info',
        warning: 'text-warning'
    };

    const toastContainer = document.getElementById('toastContainer');
    const toastId = 'toast-' + Date.now();
    
    const toastHTML = `
        <div class="toast toast-${type}" role="alert" id="${toastId}" data-bs-autohide="true" data-bs-delay="4000">
            <div class="toast-body d-flex align-items-center">
                <i class="bi ${icons[type]} ${colors[type]} fs-4 me-3"></i>
                <div class="flex-grow-1">${message}</div>
                <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement);
    toast.show();

    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

// ==========================================
// Load User Profile
// ==========================================
function loadUserProfile() {
    const userSession = localStorage.getItem('currentUser');
    
    if (!userSession) {
        showToast('Please login to view your profile', 'warning');
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1500);
        return;
    }
    
    currentUser = JSON.parse(userSession);
    
    // Display user information
    document.getElementById('userFullName').textContent = currentUser.fullName;
    document.getElementById('userEmail').textContent = currentUser.email;
    
    // Profile picture
    const profilePic = document.getElementById('profilePicDisplay');
    if (currentUser.profilePicture && currentUser.profilePicture !== 'null') {
        profilePic.src = currentUser.profilePicture;
    } else {
        profilePic.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(currentUser.fullName) + '&size=150&background=768088&color=fff';
    }
    
    // Member since
    const createdDate = new Date(currentUser.createdAt);
    document.getElementById('memberSince').textContent = createdDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    
    // Fill form fields
    document.getElementById('editFullName').value = currentUser.fullName;
    document.getElementById('editEmail').value = currentUser.email;
    document.getElementById('editPhone').value = currentUser.phone;
    document.getElementById('editImpairmentLevel').value = currentUser.impairmentLevel;
    document.getElementById('editEmergencyContact').value = currentUser.emergencyContact || '';
    
    // Calculate statistics
    calculateStats();
}

// ==========================================
// Calculate User Statistics
// ==========================================
function calculateStats() {
    // Days active
    const createdDate = new Date(currentUser.createdAt);
    const today = new Date();
    const daysActive = Math.floor((today - createdDate) / (1000 * 60 * 60 * 24));
    document.getElementById('statDays').textContent = daysActive;
    
    // Last login
    if (currentUser.lastLogin) {
        const lastLogin = new Date(currentUser.lastLogin);
        const hours = Math.floor((today - lastLogin) / (1000 * 60 * 60));
        
        if (hours < 1) {
            document.getElementById('statLastLogin').textContent = 'Just now';
        } else if (hours < 24) {
            document.getElementById('statLastLogin').textContent = hours + 'h ago';
        } else {
            const days = Math.floor(hours / 24);
            document.getElementById('statLastLogin').textContent = days + 'd ago';
        }
    } else {
        document.getElementById('statLastLogin').textContent = 'Never';
    }
    
    // Known faces (placeholder - will be implemented with backend)
    document.getElementById('statKnownFaces').textContent = '0';
    
    // Total scans (placeholder)
    document.getElementById('statScans').textContent = '0';
}

// ==========================================
// Update User Profile in LocalStorage
// ==========================================
function updateUserInStorage(updatedUser) {
    // Update current user session
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    
    // Update in users array
    const users = JSON.parse(localStorage.getItem('smartGlassUsers') || '[]');
    const userIndex = users.findIndex(u => u.email === updatedUser.email);
    
    if (userIndex !== -1) {
        // Keep the password from the original user
        updatedUser.password = users[userIndex].password;
        users[userIndex] = updatedUser;
        localStorage.setItem('smartGlassUsers', JSON.stringify(users));
    }
    
    currentUser = updatedUser;
}

// ==========================================
// Profile Picture Upload
// ==========================================
document.getElementById('profilePicEdit').addEventListener('change', (e) => {
    const file = e.target.files[0];
    
    if (file) {
        if (file.size > 5 * 1024 * 1024) {
            showToast('Image size should be less than 5MB', 'error');
            e.target.value = '';
            return;
        }
        
        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file', 'error');
            e.target.value = '';
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (event) => {
            const newProfilePic = event.target.result;
            
            // Update display
            document.getElementById('profilePicDisplay').src = newProfilePic;
            
            // Update in storage
            currentUser.profilePicture = newProfilePic;
            updateUserInStorage(currentUser);
            
            showToast('Profile picture updated successfully!', 'success');
        };
        reader.readAsDataURL(file);
    }
});

// ==========================================
// Personal Information Form
// ==========================================
document.getElementById('personalInfoForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const fullName = document.getElementById('editFullName').value.trim();
    const phone = document.getElementById('editPhone').value.trim();
    const impairmentLevel = document.getElementById('editImpairmentLevel').value;
    
    if (!fullName || fullName.length < 3) {
        showToast('Full name must be at least 3 characters', 'error');
        return;
    }
    
    if (!phone || phone.length < 10) {
        showToast('Please enter a valid phone number', 'error');
        return;
    }
    
    // Update user data
    currentUser.fullName = fullName;
    currentUser.phone = phone;
    currentUser.impairmentLevel = impairmentLevel;
    
    updateUserInStorage(currentUser);
    
    // Update display
    document.getElementById('userFullName').textContent = fullName;
    
    showToast('Personal information updated successfully!', 'success');
});

// ==========================================
// Emergency Contact Form
// ==========================================
document.getElementById('emergencyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const emergencyContact = document.getElementById('editEmergencyContact').value.trim();
    
    currentUser.emergencyContact = emergencyContact;
    updateUserInStorage(currentUser);
    
    showToast('Emergency contact updated successfully!', 'success');
});

// ==========================================
// Password Strength Checker
// ==========================================
document.getElementById('newPassword').addEventListener('input', (e) => {
    const password = e.target.value;
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    strengthBar.className = 'password-strength-bar';
    
    if (strength === 0) {
        strengthText.textContent = '';
    } else if (strength <= 2) {
        strengthBar.classList.add('strength-weak');
        strengthText.textContent = 'Weak password';
        strengthText.style.color = '#ef4444';
    } else if (strength === 3) {
        strengthBar.classList.add('strength-medium');
        strengthText.textContent = 'Medium password';
        strengthText.style.color = '#facc15';
    } else {
        strengthBar.classList.add('strength-strong');
        strengthText.textContent = 'Strong password';
        strengthText.style.color = '#22c55e';
    }
});

// ==========================================
// Change Password Form
// ==========================================
document.getElementById('passwordForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Get user with password
    const users = JSON.parse(localStorage.getItem('smartGlassUsers') || '[]');
    const userWithPassword = users.find(u => u.email === currentUser.email);
    
    if (!userWithPassword) {
        showToast('User not found', 'error');
        return;
    }
    
    // Verify current password
    if (userWithPassword.password !== currentPassword) {
        showToast('Current password is incorrect', 'error');
        return;
    }
    
    // Validate new password
    if (newPassword.length < 8) {
        showToast('New password must be at least 8 characters', 'error');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    if (newPassword === currentPassword) {
        showToast('New password must be different from current password', 'error');
        return;
    }
    
    // Update password
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    users[userIndex].password = newPassword;
    localStorage.setItem('smartGlassUsers', JSON.stringify(users));
    
    // Clear form
    document.getElementById('passwordForm').reset();
    document.getElementById('strengthBar').className = 'password-strength-bar';
    document.getElementById('strengthText').textContent = '';
    
    showToast('Password changed successfully!', 'success');
});

// ==========================================
// Logout Button
// ==========================================
document.getElementById('btnLogout').addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        showToast('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1000);
    }
});

// ==========================================
// Delete Account Button
// ==========================================
document.getElementById('btnDeleteAccount').addEventListener('click', () => {
    const confirmation = prompt('This action cannot be undone. Type "DELETE" to confirm:');
    
    if (confirmation === 'DELETE') {
        // Remove user from users array
        const users = JSON.parse(localStorage.getItem('smartGlassUsers') || '[]');
        const filteredUsers = users.filter(u => u.email !== currentUser.email);
        localStorage.setItem('smartGlassUsers', JSON.stringify(filteredUsers));
        
        // Clear current session
        localStorage.removeItem('currentUser');
        
        showToast('Account deleted successfully', 'success');
        
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1500);
    } else if (confirmation !== null) {
        showToast('Account deletion cancelled - incorrect confirmation', 'info');
    }
});

// ==========================================
// Initialize on Page Load
// ==========================================
window.addEventListener('load', () => {
    loadUserProfile();
});