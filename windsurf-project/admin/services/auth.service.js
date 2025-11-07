import { SECURITY_CONFIG, ADMIN_CREDENTIALS } from '../config.js';

class AuthService {
    constructor() {
        this.initialize();
    }

    /**
     * Initialize authentication service
     */
    initialize() {
        this.setupInactivityTimer();
        this.setupEventListeners();
        this.checkSession();
    }

    /**
     * Check if user is authenticated
     * @returns {boolean} True if authenticated, false otherwise
     */
    isAuthenticated() {
        const authData = sessionStorage.getItem('auth_data');
        if (!authData) return false;

        try {
            const { token, expiresAt } = JSON.parse(authData);
            return token && new Date(expiresAt) > new Date();
        } catch (e) {
            console.error('Error parsing auth data:', e);
            return false;
        }
    }

    /**
     * Handle user login
     * @param {string} password - User's password
     * @returns {Promise<{success: boolean, message: string}>} Login result
     */
    async login(password) {
        try {
            // Check if account is locked
            if (this.isAccountLocked()) {
                return {
                    success: false,
                    message: `Account is temporarily locked. Please try again in ${this.getRemainingLockoutTime()} minutes.`
                };
            }

            // Validate password
            const isValid = await this.validatePassword(password);
            
            if (isValid) {
                // Reset failed attempts on successful login
                this.resetFailedAttempts();
                
                // Create session
                this.createSession();
                
                return {
                    success: true,
                    message: 'Login successful'
                };
            } else {
                // Increment failed attempts
                this.recordFailedAttempt();
                const remainingAttempts = SECURITY_CONFIG.RATE_LIMIT.maxAttempts - ADMIN_CREDENTIALS.failedLoginAttempts;
                
                return {
                    success: false,
                    message: `Invalid password. ${remainingAttempts} attempts remaining.`
                };
            }
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                message: 'An error occurred during login. Please try again.'
            };
        }
    }

    /**
     * Log out the current user
     */
    logout() {
        sessionStorage.removeItem('auth_data');
        localStorage.removeItem('last_activity');
        window.location.href = 'login.html';
    }

    /**
     * Validate password against stored hash
     * @private
     */
    async validatePassword(password) {
        // In a real app, this would use a proper password hashing algorithm
        // like bcrypt with per-user salt
        const hashedPassword = await this.hashPassword(password);
        return hashedPassword === ADMIN_CREDENTIALS.passwordHash;
    }

    /**
     * Hash a password
     * @private
     */
    async hashPassword(password) {
        // In a real app, use a proper password hashing algorithm like bcrypt
        // This is a simplified example using SHA-256 (not suitable for production)
        const encoder = new TextEncoder();
        const data = encoder.encode(SECURITY_CONFIG.SALT + password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    /**
     * Create a new session
     * @private
     */
    createSession() {
        const now = new Date();
        const expiresAt = new Date(now.getTime() + (SECURITY_CONFIG.SESSION_TIMEOUT * 60 * 1000));
        
        // In a real app, this would be a JWT or similar token
        const token = this.generateToken();
        
        sessionStorage.setItem('auth_data', JSON.stringify({
            token,
            expiresAt: expiresAt.toISOString(),
            lastActivity: now.toISOString()
        }));
        
        localStorage.setItem('last_activity', now.toISOString());
        this.resetInactivityTimer();
    }

    /**
     * Generate a simple token (in a real app, use JWT or similar)
     * @private
     */
    generateToken() {
        return 'token-' + Math.random().toString(36).substr(2) + Date.now().toString(36);
    }

    /**
     * Check and validate current session
     * @private
     */
    checkSession() {
        if (window.location.pathname.includes('login.html')) {
            if (this.isAuthenticated()) {
                window.location.href = 'dashboard.html';
            }
        } else if (!this.isAuthenticated()) {
            window.location.href = 'login.html';
        }
    }

    /**
     * Set up event listeners for user activity
     * @private
     */
    setupEventListeners() {
        // Track user activity
        ['mousemove', 'keypress', 'scroll', 'click', 'touchstart'].forEach(event => {
            document.addEventListener(event, () => this.resetInactivityTimer());
        });
    }

    /**
     * Reset the inactivity timer
     * @private
     */
    resetInactivityTimer() {
        clearTimeout(this.inactivityTimer);
        this.inactivityTimer = setTimeout(
            () => this.handleInactivity(),
            SECURITY_CONFIG.SESSION_TIMEOUT * 60 * 1000
        );
        
        localStorage.setItem('last_activity', new Date().toISOString());
    }

    /**
     * Handle user inactivity
     * @private
     */
    handleInactivity() {
        if (this.isAuthenticated()) {
            this.logout();
            alert('You have been logged out due to inactivity.');
        }
    }

    /**
     * Check if account is locked due to too many failed attempts
     * @private
     */
    isAccountLocked() {
        const { failedLoginAttempts, accountLockedUntil } = ADMIN_CREDENTIALS;
        
        if (accountLockedUntil && new Date(accountLockedUntil) > new Date()) {
            return true;
        }
        
        if (failedLoginAttempts >= SECURITY_CONFIG.RATE_LIMIT.maxAttempts) {
            // Lock the account
            const lockoutTime = new Date();
            lockoutTime.setMinutes(lockoutTime.getMinutes() + SECURITY_CONFIG.RATE_LIMIT.lockoutDuration);
            ADMIN_CREDENTIALS.accountLockedUntil = lockoutTime.toISOString();
            return true;
        }
        
        return false;
    }

    /**
     * Get remaining lockout time in minutes
     * @private
     */
    getRemainingLockoutTime() {
        if (!ADMIN_CREDENTIALS.accountLockedUntil) return 0;
        
        const remainingMs = new Date(ADMIN_CREDENTIALS.accountLockedUntil) - new Date();
        return Math.ceil(remainingMs / (60 * 1000));
    }

    /**
     * Record a failed login attempt
     * @private
     */
    recordFailedAttempt() {
        ADMIN_CREDENTIALS.failedLoginAttempts = (ADMIN_CREDENTIALS.failedLoginAttempts || 0) + 1;
        
        // Lock account if max attempts reached
        if (ADMIN_CREDENTIALS.failedLoginAttempts >= SECURITY_CONFIG.RATE_LIMIT.maxAttempts) {
            this.isAccountLocked(); // This will set the lockout time
        }
    }

    /**
     * Reset failed login attempts
     * @private
     */
    resetFailedAttempts() {
        ADMIN_CREDENTIALS.failedLoginAttempts = 0;
        ADMIN_CREDENTIALS.accountLockedUntil = null;
    }
}

export const authService = new AuthService();
