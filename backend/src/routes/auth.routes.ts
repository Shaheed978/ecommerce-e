import { Router } from 'express';
import {
  register,
  login,
  verify2FA,
  verifyEmail,
  forgotPassword,
  resetPassword,
  toggle2FA,
  googleLogin,
  logout,
  getMe,
} from '../controllers/auth.controller';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-2fa', verify2FA);
router.get('/verify-email', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/google-login', googleLogin);
router.post('/logout', logout);

// Protected routes
router.get('/me', authenticateJWT, getMe);
router.post('/toggle-2fa', authenticateJWT, toggle2FA);

export default router;
