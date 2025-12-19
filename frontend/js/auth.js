/**
 * Smart Glass - Authentication JavaScript
 * ========================================
 * User Registration and Login System
 */

// ==========================================
// DOM Elements
// ==========================================
const signupCard = document.getElementById('signupCard');
const loginCard = document.getElementById('loginCard');
const signupForm = document.getElementById('signupForm');
const loginForm = document.getElementById('loginForm');
const switchToLogin = document.getElementById('switchToLogin');
const switchToSignup = document.getElementById('switchToSignup');

// ==========================================
// Toggle Between Sign Up and Login
// ==========================================
switchToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    signupCard.style.display = 'none';
    loginCard.style.display = 'block';
    loginCard.style.animation = 'slideUp 0.5s ease-out';
});

switchToSignup.addEventListener('click', (e) => {
    e.preventDefault();
    loginCard.style.display = 'none';
    signupCard.style.display = 'block';
    signupCard.style.animation = 'slideUp 0.5s ease-out';
});

// ==========================================
// Password Toggle Visibility
// ==========================================
document.getElementById('togglePassword').addEventListener('click', () => {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeIcon.classList.replace('bi-eye', 'bi-eye-slash');
    } else {
        passwordInput.type = 'password';
        eyeIcon.classList.replace('bi-eye-slash', 'bi-eye');
    }
});

// ==========================================
// Password Strength Checker
// ==========================================
document.getElementById('password').addEventListener('input', (e) => {
    const password = e.target.value;
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    
    // Calculate password strength
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    // Reset classes
    strengthBar.className = 'password-strength-bar';
    
    // Apply strength styling
    if (strength === 0) {
        strengthText.textContent = '';
    } else if (strength <= 2) {
        strengthBar.classList.add('strength-weak');
        strengthText.textContent = 'Weak password - Add more characters and variety';
        strengthText.style.color = '#ef4444';
    } else if (strength === 3) {
        strengthBar.classList.add('strength-medium');
        strengthText.textContent = 'Medium password - Good, but can be stronger';
        strengthText.style.color = '#facc15';
    } else {
        strengthBar.classList.add('strength-strong');
        strengthText.textContent = 'Strong password ✓';
        strengthText.style.color = '#22c55e';
    }
});

// ==========================================
// Profile Picture Preview
// ==========================================
document.getElementById('profilePic').addEventListener('change', (e) => {
    const file = e.target.files[0];
    
    if (file) {
        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB');
            e.target.value = '';
            return;
        }
        
        // Check file type
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            e.target.value = '';
            return;
        }
        
        // Preview image
        const reader = new FileReader();
        reader.onload = (event) => {
            document.getElementById('profileIcon').style.display = 'none';
            const img = document.getElementById('profileImage');
            img.src = event.target.result;
            img.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
});

// ==========================================
// Email Validation
// ==========================================
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ==========================================
// Phone Validation
// ==========================================
function isValidPhone(phone) {
    const phoneRegex = /^[+]?[\d\s()-]{10,}$/;
    return phoneRegex.test(phone);
}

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

    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.className = 'position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '9999';
        document.body.appendChild(toastContainer);
    }

    const toastId = 'toast-' + Date.now();
    const toastHTML = `
        <div class="toast align-items-center border-0" role="alert" id="${toastId}" 
             data-bs-autohide="true" data-bs-delay="4000">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center">
                    <i class="bi ${icons[type]} ${colors[type]} fs-4 me-3"></i>
                    <span>${message}</span>
                </div>
                <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast"></button>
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
// Sign Up Form Submission
// ==========================================
signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form values
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const impairmentLevel = document.getElementById('impairmentLevel').value;
    const emergencyContact = document.getElementById('emergencyContact').value.trim();
    const terms = document.getElementById('terms').checked;
    const profileImage = document.getElementById('profileImage').src || null;
    
    // Validation
    if (!fullName || fullName.length < 3) {
        showToast('Please enter your full name (at least 3 characters)', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    if (!isValidPhone(phone)) {
        showToast('Please enter a valid phone number', 'error');
        return;
    }
    
    if (password.length < 8) {
        showToast('Password must be at least 8 characters long', 'error');
        return;
    }
    
    if (!impairmentLevel) {
        showToast('Please select your visual impairment level', 'error');
        return;
    }
    
    if (!terms) {
        showToast('Please accept the Terms of Service', 'error');
        return;
    }
    
    // Check if email already exists
    const users = JSON.parse(localStorage.getItem('smartGlassUsers') || '[]');
    const emailExists = users.some(user => user.email === email);
    
    if (emailExists) {
        showToast('This email is already registered. Please login instead.', 'error');
        return;
    }
    
    // Create user object
    const userData = {
        id: Date.now().toString(),
        fullName: fullName,
        email: email,
        phone: phone,
        password: password, // In production, this should be hashed!
        impairmentLevel: impairmentLevel,
        emergencyContact: emergencyContact,
        profilePicture: profileImage,
        createdAt: new Date().toISOString(),
        lastLogin: null
    };
    
    // Save user data
    users.push(userData);
    localStorage.setItem('smartGlassUsers', JSON.stringify(users));
    
    // Create session (without password)
    const sessionData = { ...userData };
    delete sessionData.password;
    sessionData.lastLogin = new Date().toISOString();
    localStorage.setItem('currentUser', JSON.stringify(sessionData));
    
    // Show success message
    showToast('Account created successfully! ✅', 'success');
    
    // Redirect after 1.5 seconds
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
});

// ==========================================
// Login Form Submission
// ==========================================
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form values
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const remember = document.getElementById('remember').checked;
    
    // Validation
    if (!isValidEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    if (!password) {
        showToast('Please enter your password', 'error');
        return;
    }
    
    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('smartGlassUsers') || '[]');
    
    // Find user
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Create session (without password)
        const sessionData = { ...user };
        delete sessionData.password;
        sessionData.lastLogin = new Date().toISOString();
        
        // Save session
        localStorage.setItem('currentUser', JSON.stringify(sessionData));
        
        // Save remember me preference
        if (remember) {
            localStorage.setItem('rememberMe', email);
        } else {
            localStorage.removeItem('rememberMe');
        }
        
        // Show success message
        showToast(`Welcome back, ${user.fullName}! 👋`, 'success');
        
        // Redirect after 1 second
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } else {
        showToast('Invalid email or password. Please try again.', 'error');
    }
});

// ==========================================
// Check if user is already logged in
// ==========================================
window.addEventListener('load', () => {
    const currentUser = localStorage.getItem('currentUser');
    
    if (currentUser) {
        // User is already logged in, redirect to main app
        showToast('You are already logged in. Redirecting...', 'info');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }
    
    // Check remember me
    const rememberedEmail = localStorage.getItem('rememberMe');
    if (rememberedEmail) {
        document.getElementById('loginEmail').value = rememberedEmail;
        document.getElementById('remember').checked = true;
    }
});

// ==========================================
// Form Input Animations
// ==========================================
document.querySelectorAll('.form-control, .form-select').forEach(input => {
    input.addEventListener('focus', function() {
        this.parentElement.style.transform = 'translateY(-2px)';
        this.parentElement.style.transition = 'transform 0.3s ease';
    });
    
    input.addEventListener('blur', function() {
        this.parentElement.style.transform = 'translateY(0)';
    });
});