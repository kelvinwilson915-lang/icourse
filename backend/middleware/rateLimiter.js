const rateLimit = require('express-rate-limit');

/**
 * General API Rate Limiter
 * Applies to most API endpoints
 */
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests',
        message: 'You have exceeded the rate limit. Please try again later.',
        retryAfter: '15 minutes'
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    // Skip rate limiting for successful requests to avoid penalizing legitimate users
    skipSuccessfulRequests: false,
});

/**
 * Checkout Rate Limiter
 * More restrictive for payment-related endpoints
 */
const checkoutLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 checkout attempts per windowMs
    message: {
        error: 'Too many checkout attempts',
        message: 'You have exceeded the checkout limit. Please try again later.',
        retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

/**
 * Authentication Rate Limiter
 * Protects login/signup endpoints from brute force
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 auth attempts per windowMs
    message: {
        error: 'Too many authentication attempts',
        message: 'Too many login attempts. Please try again later.',
        retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
    // Slow down response time after limit is reached
    skipFailedRequests: false,
});

/**
 * Upload Rate Limiter
 * Moderate limits for file uploads
 */
const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20, // Limit each IP to 20 uploads per hour
    message: {
        error: 'Too many upload requests',
        message: 'You have exceeded the upload limit. Please try again later.',
        retryAfter: '1 hour'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

/**
 * Admin Operations Limiter
 * Generous limits for admin operations
 */
const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200, // Higher limit for admin operations
    message: {
        error: 'Rate limit exceeded',
        message: 'Too many requests. Please slow down.',
        retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

/**
 * Webhook Limiter (very permissive, relies on signature verification)
 */
const webhookLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 100, // 100 webhooks per minute should be more than enough
    message: {
        error: 'Webhook rate limit exceeded',
        message: 'Too many webhook requests',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = {
    apiLimiter,
    checkoutLimiter,
    authLimiter,
    uploadLimiter,
    adminLimiter,
    webhookLimiter
};
