"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.csrfProtection = exports.xssProtection = void 0;
// Simple Custom XSS Input Sanitizer Middleware
// Recursively cleans input strings from any potential HTML tags/injections
const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) {
        if (typeof obj === 'string') {
            // Basic replace for <script> and dangerous HTML tags
            return obj
                .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '')
                .replace(/<[^>]*>/g, '') // remove HTML tags
                .trim();
        }
        return obj;
    }
    if (Array.isArray(obj)) {
        return obj.map(sanitizeObject);
    }
    const sanitized = {};
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            sanitized[key] = sanitizeObject(obj[key]);
        }
    }
    return sanitized;
};
const xssProtection = (req, res, next) => {
    if (req.body)
        req.body = sanitizeObject(req.body);
    if (req.query)
        req.query = sanitizeObject(req.query);
    if (req.params)
        req.params = sanitizeObject(req.params);
    next();
};
exports.xssProtection = xssProtection;
// Double-Submit Cookie CSRF Protection Middleware
const csrfProtection = (req, res, next) => {
    // Safe methods do not require CSRF tokens
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    if (safeMethods.includes(req.method)) {
        return next();
    }
    const csrfCookie = req.cookies?.['csrf-token'];
    const csrfHeader = req.headers['x-csrf-token'];
    if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
        return res.status(403).json({
            success: false,
            message: 'CSRF token validation failed. Unauthorized request.',
        });
    }
    next();
};
exports.csrfProtection = csrfProtection;
// Centralized Error Handling Middleware
const errorHandler = (err, req, res, next) => {
    console.error('[Global Error Handler]:', err);
    const status = err.statusCode || err.status || 500;
    const message = err.message || 'An unexpected error occurred on the server.';
    res.status(status).json({
        success: false,
        message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};
exports.errorHandler = errorHandler;
