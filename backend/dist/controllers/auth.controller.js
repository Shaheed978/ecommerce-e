"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.logout = exports.googleLogin = exports.toggle2FA = exports.resetPassword = exports.forgotPassword = exports.verifyEmail = exports.verify2FA = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
const email_service_1 = require("../services/email.service");
const JWT_SECRET = process.env.JWT_SECRET || 'printstyle_super_secure_jwt_secret_key_12345!';
const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};
const register = async (req, res, next) => {
    try {
        const { email, password, name } = req.body;
        if (!email || !password || !name) {
            return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
        }
        const existingUser = await db_1.default.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already registered.' });
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 12);
        const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        // Register user. First user registered in system is ADMIN, subsequent are CUSTOMER.
        const userCount = await db_1.default.user.count();
        const role = userCount === 0 ? 'ADMIN' : 'CUSTOMER';
        const newUser = await db_1.default.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role,
                verificationToken,
            },
        });
        // Send verification email
        await (0, email_service_1.sendVerificationEmail)(email, name, verificationToken);
        return res.status(201).json({
            success: true,
            message: 'Registration successful. Please check your email to verify your account.',
            userId: newUser.id,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide email and password.' });
        }
        const user = await db_1.default.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }
        if (!user.emailVerified) {
            return res.status(403).json({ success: false, message: 'Please verify your email address before logging in.' });
        }
        // Check if 2FA is enabled
        if (user.twoFactorEnabled) {
            // Generate standard 6 digit code
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            await db_1.default.user.update({
                where: { id: user.id },
                data: { twoFactorSecret: code }, // Store code temporarily in secret field for verification
            });
            await (0, email_service_1.sendTwoFactorEmail)(user.email, code);
            return res.status(200).json({
                success: true,
                twoFactorRequired: true,
                userId: user.id,
                message: 'Two-Factor code sent to your email.',
            });
        }
        // Generate JWT token
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.cookie('token', token, COOKIE_OPTIONS);
        // Write CSRF cookie double submit token
        const csrfToken = Math.random().toString(36).substring(2, 15);
        res.cookie('csrf-token', csrfToken, { ...COOKIE_OPTIONS, httpOnly: false });
        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            csrfToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const verify2FA = async (req, res, next) => {
    try {
        const { userId, code } = req.body;
        if (!userId || !code) {
            return res.status(400).json({ success: false, message: 'User ID and 2FA code are required.' });
        }
        const user = await db_1.default.user.findUnique({ where: { id: userId } });
        if (!user || user.twoFactorSecret !== code) {
            return res.status(401).json({ success: false, message: 'Invalid 2FA code.' });
        }
        // Clear verification secret
        await db_1.default.user.update({
            where: { id: userId },
            data: { twoFactorSecret: null },
        });
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.cookie('token', token, COOKIE_OPTIONS);
        const csrfToken = Math.random().toString(36).substring(2, 15);
        res.cookie('csrf-token', csrfToken, { ...COOKIE_OPTIONS, httpOnly: false });
        return res.status(200).json({
            success: true,
            message: '2FA authentication successful.',
            csrfToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.verify2FA = verify2FA;
const verifyEmail = async (req, res, next) => {
    try {
        const { token } = req.query;
        if (!token || typeof token !== 'string') {
            return res.status(400).json({ success: false, message: 'Invalid token.' });
        }
        const user = await db_1.default.user.findFirst({
            where: { verificationToken: token },
        });
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired verification token.' });
        }
        await db_1.default.user.update({
            where: { id: user.id },
            data: {
                emailVerified: true,
                verificationToken: null,
            },
        });
        return res.status(200).json({
            success: true,
            message: 'Email address verified successfully. You can now log in.',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.verifyEmail = verifyEmail;
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ success: false, message: 'Please provide email.' });
        }
        const user = await db_1.default.user.findUnique({ where: { email } });
        if (!user) {
            // Return 200 for security, preventing account enumeration
            return res.status(200).json({ success: true, message: 'If email exists, a password reset link has been sent.' });
        }
        const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const expiry = new Date(Date.now() + 3600000); // 1 hour
        await db_1.default.user.update({
            where: { id: user.id },
            data: {
                resetToken,
                resetTokenExpiry: expiry,
            },
        });
        await (0, email_service_1.sendResetPasswordEmail)(user.email, user.name, resetToken);
        return res.status(200).json({
            success: true,
            message: 'If email exists, a password reset link has been sent.',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (req, res, next) => {
    try {
        const { token, newPassword } = req.body;
        if (!token || !newPassword) {
            return res.status(400).json({ success: false, message: 'Please provide token and new password.' });
        }
        const user = await db_1.default.user.findFirst({
            where: {
                resetToken: token,
                resetTokenExpiry: { gt: new Date() },
            },
        });
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired password reset token.' });
        }
        const hashedPassword = await bcryptjs_1.default.hash(newPassword, 12);
        await db_1.default.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetToken: null,
                resetTokenExpiry: null,
            },
        });
        return res.status(200).json({
            success: true,
            message: 'Password reset successful. You can now log in with your new password.',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.resetPassword = resetPassword;
const toggle2FA = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const user = await db_1.default.user.findUnique({ where: { id: req.user.id } });
        if (!user)
            return res.status(404).json({ success: false, message: 'User not found' });
        const updated = await db_1.default.user.update({
            where: { id: user.id },
            data: { twoFactorEnabled: !user.twoFactorEnabled },
            select: { twoFactorEnabled: true },
        });
        return res.status(200).json({
            success: true,
            message: `Two-factor authentication has been ${updated.twoFactorEnabled ? 'enabled' : 'disabled'}.`,
            twoFactorEnabled: updated.twoFactorEnabled,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.toggle2FA = toggle2FA;
const googleLogin = async (req, res, next) => {
    try {
        const { email, name, googleToken } = req.body;
        if (!email || !name) {
            return res.status(400).json({ success: false, message: 'Google email and name are required.' });
        }
        // In a real application, you verify the token with google-auth-library:
        // const ticket = await client.verifyIdToken({ idToken: googleToken, audience: CLIENT_ID });
        // const payload = ticket.getPayload();
        // Validate email matching, etc.
        console.log(`[Google OAuth] Simulating login verification for token: ${googleToken?.substring(0, 15)}...`);
        let user = await db_1.default.user.findUnique({ where: { email } });
        if (!user) {
            // Create account
            const dummyPassword = await bcryptjs_1.default.hash(Math.random().toString(36), 12);
            user = await db_1.default.user.create({
                data: {
                    email,
                    name,
                    password: dummyPassword,
                    emailVerified: true, // Auto verified since Google accounts are verified
                },
            });
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.cookie('token', token, COOKIE_OPTIONS);
        const csrfToken = Math.random().toString(36).substring(2, 15);
        res.cookie('csrf-token', csrfToken, { ...COOKIE_OPTIONS, httpOnly: false });
        return res.status(200).json({
            success: true,
            message: 'Google login successful.',
            csrfToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.googleLogin = googleLogin;
const logout = (req, res) => {
    res.clearCookie('token');
    res.clearCookie('csrf-token');
    return res.status(200).json({ success: true, message: 'Logged out successfully.' });
};
exports.logout = logout;
const getMe = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }
        const user = await db_1.default.user.findUnique({
            where: { id: req.user.id },
            include: { addresses: true },
        });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        return res.status(200).json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                twoFactorEnabled: user.twoFactorEnabled,
                addresses: user.addresses,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMe = getMe;
