"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const product_controller_1 = require("../controllers/product.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Public routes
router.get('/', product_controller_1.getProducts);
router.get('/categories', product_controller_1.getCategories);
router.get('/:id', product_controller_1.getProductById);
// Protected user review route
router.post('/review', auth_1.authenticateJWT, product_controller_1.submitReview);
// Administrative routes
router.post('/', auth_1.authenticateJWT, auth_1.requireStaff, product_controller_1.createProduct);
router.put('/:id', auth_1.authenticateJWT, auth_1.requireStaff, product_controller_1.updateProduct);
router.delete('/:id', auth_1.authenticateJWT, auth_1.requireAdmin, product_controller_1.deleteProduct);
router.post('/category', auth_1.authenticateJWT, auth_1.requireStaff, product_controller_1.createCategory);
exports.default = router;
