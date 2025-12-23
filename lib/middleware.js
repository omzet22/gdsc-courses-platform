/**
 * Authentication and Authorization Middleware
 * 
 * Middleware functions for protecting routes and checking user roles.
 */

const { verifyToken, extractToken } = require('./auth');

/**
 * Middleware to verify JWT token and attach user to request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Next middleware function
 */
function authenticate(req, res, next) {
  try {
    // Try to get token from Authorization header
    const authHeader = req.headers.authorization;
    let token = extractToken(authHeader);

    // If no token in header, try to get from cookies (for web requests)
    if (!token && req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Verify token
    const decoded = verifyToken(token);
    
    // Attach user info to request
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

/**
 * Middleware to check if user has required role(s)
 * @param {string|Array<string>} allowedRoles - Role(s) allowed to access
 * @returns {Function} Middleware function
 */
function authorize(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userRole = req.user.role;
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    if (!roles.includes(userRole)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
}

/**
 * Middleware to check if user is admin
 */
function requireAdmin(req, res, next) {
  return authorize('admin')(req, res, next);
}

/**
 * Middleware to check if user is instructor or admin
 */
function requireInstructorOrAdmin(req, res, next) {
  return authorize(['instructor', 'admin'])(req, res, next);
}

/**
 * Middleware to check if user is student, instructor, or admin (any authenticated user)
 */
function requireUser(req, res, next) {
  return authorize(['student', 'instructor', 'admin'])(req, res, next);
}

module.exports = {
  authenticate,
  authorize,
  requireAdmin,
  requireInstructorOrAdmin,
  requireUser,
};





