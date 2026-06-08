"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_controller_1 = require("../controllers/admin.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticateJWT);
router.use(auth_1.requireStaff);
router.get('/analytics', admin_controller_1.getDashboardAnalytics);
router.get('/orders', admin_controller_1.getOrders);
router.put('/orders/:id/status', admin_controller_1.updateOrderStatus);
router.get('/customers', admin_controller_1.getCustomers);
router.get('/coupons', admin_controller_1.getCoupons);
router.post('/coupons', admin_controller_1.createCoupon);
// Sub-Admin & Audit Logs restricted to full ADMIN only
router.post('/sub-admin', auth_1.requireAdmin, admin_controller_1.createSubAdmin);
router.get('/audit-logs', auth_1.requireAdmin, admin_controller_1.getAuditLogs);
exports.default = router;
