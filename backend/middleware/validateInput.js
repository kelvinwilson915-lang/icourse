const { body, param, query, validationResult } = require('express-validator');

/**
 * Validation Error Handler
 * Middleware to check validation results and return errors
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors.array().map(err => ({
                field: err.path,
                message: err.msg,
                value: err.value
            }))
        });
    }
    next();
};

/**
 * Checkout Validation Rules
 */
const validateCheckout = [
    body('courseId')
        .notEmpty().withMessage('Course ID is required')
        .isUUID().withMessage('Invalid course ID format'),

    body('firstName')
        .notEmpty().withMessage('First name is required')
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters')
        .matches(/^[a-zA-Z\s'-]+$/).withMessage('First name contains invalid characters'),

    body('email')
        .notEmpty().withMessage('Email is required')
        .trim()
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),

    body('phone')
        .optional()
        .trim()
        .matches(/^[\d\s+()-]+$/).withMessage('Invalid phone number format'),

    handleValidationErrors
];

/**
 * Course Creation Validation
 */
const validateCourseCreation = [
    body('title')
        .notEmpty().withMessage('Title is required')
        .trim()
        .isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),

    body('slug')
        .notEmpty().withMessage('Slug is required')
        .trim()
        .matches(/^[a-z0-9-]+$/).withMessage('Slug can only contain lowercase letters, numbers, and hyphens'),

    body('description')
        .notEmpty().withMessage('Description is required')
        .trim()
        .isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),

    body('price')
        .notEmpty().withMessage('Price is required')
        .isFloat({ min: 0 }).withMessage('Price must be a positive number'),

    body('category')
        .notEmpty().withMessage('Category is required')
        .trim(),

    body('instructor_id')
        .notEmpty().withMessage('Instructor ID is required')
        .isUUID().withMessage('Invalid instructor ID format'),

    handleValidationErrors
];

/**
 * Module Creation Validation
 */
const validateModuleCreation = [
    body('course_id')
        .notEmpty().withMessage('Course ID is required')
        .isUUID().withMessage('Invalid course ID format'),

    body('title')
        .notEmpty().withMessage('Title is required')
        .trim()
        .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),

    body('order_index')
        .notEmpty().withMessage('Order index is required')
        .isInt({ min: 0 }).withMessage('Order index must be a non-negative integer'),

    handleValidationErrors
];

/**
 * Lesson Creation Validation
 */
const validateLessonCreation = [
    body('module_id')
        .notEmpty().withMessage('Module ID is required')
        .isUUID().withMessage('Invalid module ID format'),

    body('title')
        .notEmpty().withMessage('Title is required')
        .trim()
        .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),

    body('order_index')
        .notEmpty().withMessage('Order index is required')
        .isInt({ min: 0 }).withMessage('Order index must be a non-negative integer'),

    body('video_duration')
        .optional()
        .isInt({ min: 0 }).withMessage('Video duration must be a non-negative integer'),

    handleValidationErrors
];

/**
 * UUID Parameter Validation
 */
const validateUuidParam = (paramName = 'id') => [
    param(paramName)
        .isUUID().withMessage(`Invalid ${paramName} format`),

    handleValidationErrors
];

/**
 * Email Validation
 */
const validateEmail = [
    body('email')
        .notEmpty().withMessage('Email is required')
        .trim()
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),

    handleValidationErrors
];

/**
 * Payout Request Validation
 */
const validatePayoutRequest = [
    body('amount')
        .notEmpty().withMessage('Amount is required')
        .isFloat({ min: 1 }).withMessage('Amount must be greater than 0'),

    body('bank_account_name')
        .notEmpty().withMessage('Bank account name is required')
        .trim()
        .isLength({ min: 3, max: 100 }).withMessage('Bank account name must be between 3 and 100 characters'),

    body('bank_account_number')
        .notEmpty().withMessage('Bank account number is required')
        .trim()
        .matches(/^\d{10}$/).withMessage('Bank account number must be 10 digits'),

    body('bank_name')
        .notEmpty().withMessage('Bank name is required')
        .trim(),

    handleValidationErrors
];

/**
 * Sanitize HTML/Script inputs to prevent XSS
 */
const sanitizeInputs = (req, res, next) => {
    // Basic XSS prevention - remove script tags and dangerous characters
    const sanitize = (value) => {
        if (typeof value === 'string') {
            return value
                .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                .replace(/javascript:/gi, '')
                .replace(/on\w+\s*=/gi, '');
        }
        return value;
    };

    // Sanitize body
    if (req.body) {
        Object.keys(req.body).forEach(key => {
            req.body[key] = sanitize(req.body[key]);
        });
    }

    // Sanitize query params
    if (req.query) {
        Object.keys(req.query).forEach(key => {
            req.query[key] = sanitize(req.query[key]);
        });
    }

    next();
};

module.exports = {
    validateCheckout,
    validateCourseCreation,
    validateModuleCreation,
    validateLessonCreation,
    validateUuidParam,
    validateEmail,
    validatePayoutRequest,
    sanitizeInputs,
    handleValidationErrors
};
