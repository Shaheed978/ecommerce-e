import { Router } from 'express';
import {
  getDashboardAnalytics,
  getOrders,
  updateOrderStatus,
  getCustomers,
  createCoupon,
  getCoupons,
  createSubAdmin,
  getAuditLogs,
} from '../controllers/admin.controller';
import { authenticateJWT, requireStaff, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticateJWT);
router.use(requireStaff);

router.get('/analytics', getDashboardAnalytics);
router.get('/orders', getOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/customers', getCustomers);
router.get('/coupons', getCoupons);
router.post('/coupons', createCoupon);

// Sub-Admin & Audit Logs restricted to full ADMIN only
router.post('/sub-admin', requireAdmin, createSubAdmin);
router.get('/audit-logs', requireAdmin, getAuditLogs);

export default router;
