// Admin Authentication
class AdminAuth {
    constructor() {
        this.isAuthenticated = this.checkAuth();
        this.adminCredentials = {
            username: 'admin',
            password: 'admin123' // In production, use proper authentication with hashed passwords
        };
        
        this.init();
    }

    init() {
        // Redirect to login if not authenticated
        if (!this.isAuthenticated && !window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
            return;
        }

        // If on login page and already authenticated, redirect to dashboard
        if (this.isAuthenticated && window.location.pathname.includes('login.html')) {
            window.location.href = 'dashboard.html';
            return;
        }

        // Set up event listeners
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form submission
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }

        // Toggle password visibility
        const togglePassword = document.querySelector('.toggle-password');
        if (togglePassword) {
            togglePassword.addEventListener('click', this.togglePasswordVisibility);
        }
    }

    handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const errorElement = document.getElementById('errorMessage');

        // Basic validation
        if (!username || !password) {
            this.showError('Please enter both username and password', errorElement);
            return;
        }

        // Simulate API call
        setTimeout(() => {
            if (username === this.adminCredentials.username && password === this.adminCredentials.password) {
                // Successful login
                this.setAuthToken('admin_token');
                window.location.href = 'dashboard.html';
            } else {
                this.showError('Invalid username or password', errorElement);
            }
        }, 800);
    }

    handleLogout() {
        this.clearAuth();
        window.location.href = 'login.html';
    }

    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password');
        const icon = this.querySelector('i');
        
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            passwordInput.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }

    setAuthToken(token) {
        localStorage.setItem('admin_token', token);
        // Set cookie that expires in 1 day
        const date = new Date();
        date.setTime(date.getTime() + (24 * 60 * 60 * 1000));
        document.cookie = `admin_token=${token};expires=${date.toUTCString()};path=/`;
        this.isAuthenticated = true;
    }

    checkAuth() {
        // Check local storage or cookie for auth token
        return !!localStorage.getItem('admin_token') || 
               document.cookie.split(';').some(item => item.trim().startsWith('admin_token='));
    }

    clearAuth() {
        localStorage.removeItem('admin_token');
        // Clear cookie
        document.cookie = 'admin_token=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
        this.isAuthenticated = false;
    }

    showError(message, element) {
        if (element) {
            element.textContent = message;
            element.style.display = 'block';
            
            // Hide error after 5 seconds
            setTimeout(() => {
                element.style.display = 'none';
            }, 5000);
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminAuth = new AdminAuth();
});
