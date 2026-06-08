"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireCustomer = exports.requireStaff = exports.requireAdmin = exports.requireRole = exports.authenticateJWT = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
const authenticateJWT = async (req, res, next) => {
    const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    }
    try {
        const secret = process.env.JWT_SECRET || 'printstyle_super_secure_jwt_secret_key_12345!';
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        // Verify user still exists in database
        const user = await db_1.default.user.findUnique({
            where: { id: decoded.id },
            select: { id: true, email: true, name: true, role: true, emailVerified: true },
        });
        if (!user) {
            return res.status(401).json({ success: false, message: 'User no longer exists.' });
        }
        req.user = user;
        next();
    }
    catch (error) {
        console.error('JWT Verification Error:', error);
        return res.status(403).json({ success: false, message: 'Invalid or expired authentication token.' });
    }
};
exports.authenticateJWT = authenticateJWT;
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Unauthorized. Please log in.' });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Forbidden. You do not have the required permissions (${roles.join(', ')}).`,
            });
        }
        next();
    };
};
exports.requireRole = requireRole;
exports.requireAdmin = (0, exports.requireRole)(['ADMIN']);
exports.requireStaff = (0, exports.requireRole)(['ADMIN', 'SUB_ADMIN']);
exports.requireCustomer = (0, exports.requireRole)(['CUSTOMER']);
