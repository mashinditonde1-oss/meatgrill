/**
 * Security Configuration
 * Note: In a production environment, these values should be set through environment variables
 * and never committed to version control. This is for demonstration purposes only.
 */

// Generate a secure random salt (should be done once and stored securely)
const SECURITY_CONFIG = {
    // This should be replaced with environment variables in production
    SALT: 'MeatGrillSecureSalt2023!@#',
    // Session timeout in minutes
    SESSION_TIMEOUT: 30,
    // Password requirements
    PASSWORD_POLICY: {
        minLength: 12,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: true,
        // Password history (number of previous passwords to remember)
        passwordHistory: 5
    },
    // Rate limiting
    RATE_LIMIT: {
        // Maximum number of login attempts before lockout
        maxAttempts: 5,
        // Lockout duration in minutes
        lockoutDuration: 15,
        // Time window for rate limiting in minutes
        timeWindow: 15
    }
};

// This would be stored in a secure database in production
const ADMIN_CREDENTIALS = {
    // This is a hashed password (for demo purposes only)
    // In production, use a proper password hashing algorithm with per-user salt
    passwordHash: 'c9d9f6d3a5e2f4b8a1c7e3d9f6a2b4c8e1f3a5d7b9e2c4f6a8d3b1e7c5f9a2',
    lastPasswordChange: new Date().toISOString(),
    failedLoginAttempts: 0,
    accountLockedUntil: null
};

// Export configuration
export { SECURITY_CONFIG, ADMIN_CREDENTIALS };
