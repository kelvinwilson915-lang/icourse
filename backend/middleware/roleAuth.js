/**
 * Role-Based Authorization Middleware
 * Checks if authenticated user has required role(s)
 */

/**
 * Check if user has admin role
 */
const requireAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            error: 'Authentication required',
            message: 'You must be logged in to access this resource'
        });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({
            error: 'Forbidden',
            message: 'This resource requires admin privileges'
        });
    }

    next();
};

/**
 * Check if user has instructor role or admin
 */
const requireInstructor = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            error: 'Authentication required',
            message: 'You must be logged in to access this resource'
        });
    }

    if (req.user.role !== 'instructor' && req.user.role !== 'admin') {
        return res.status(403).json({
            error: 'Forbidden',
            message: 'This resource requires instructor privileges'
        });
    }

    next();
};

/**
 * Check if user has any of the specified roles
 */
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Authentication required',
                message: 'You must be logged in to access this resource'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Forbidden',
                message: `This resource requires one of the following roles: ${roles.join(', ')}`
            });
        }

        next();
    };
};

/**
 * Check if user owns the resource (based on user_id or instructor_id)
 */
const requireOwnership = (userIdField = 'user_id') => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Authentication required',
                message: 'You must be logged in to access this resource'
            });
        }

        // Allow admins to access anything
        if (req.user.role === 'admin') {
            return next();
        }

        // Check ownership from request params, body, or query
        const resourceOwnerId = req.params[userIdField] ||
            req.body[userIdField] ||
            req.query[userIdField];

        if (resourceOwnerId && resourceOwnerId !== req.user.id) {
            return res.status(403).json({
                error: 'Forbidden',
                message: 'You can only access your own resources'
            });
        }

        next();
    };
};

module.exports = {
    requireAdmin,
    requireInstructor,
    requireRole,
    requireOwnership
};
