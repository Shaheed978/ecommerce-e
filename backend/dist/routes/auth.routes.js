"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/register', auth_controller_1.register);
router.post('/login', auth_controller_1.login);
router.post('/verify-2fa', auth_controller_1.verify2FA);
router.get('/verify-email', auth_controller_1.verifyEmail);
router.post('/forgot-password', auth_controller_1.forgotPassword);
router.post('/reset-password', auth_controller_1.resetPassword);
router.post('/google-login', auth_controller_1.googleLogin);
router.post('/logout', auth_controller_1.logout);
// Protected routes
router.get('/me', auth_1.authenticateJWT, auth_controller_1.getMe);
router.post('/toggle-2fa', auth_1.authenticateJWT, auth_controller_1.toggle2FA);
exports.default = router;
