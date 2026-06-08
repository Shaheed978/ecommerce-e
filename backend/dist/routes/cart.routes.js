"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const cart_controller_1 = require("../controllers/cart.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_1.authenticateJWT);
// Cart routes
router.get('/', cart_controller_1.getCart);
router.post('/', cart_controller_1.addToCart);
router.put('/:id', cart_controller_1.updateCartItem);
router.delete('/:id', cart_controller_1.removeFromCart);
// Wishlist routes
router.get('/wishlist/items', cart_controller_1.getWishlist); // changed path to differentiate from cart CRUD
router.post('/wishlist', cart_controller_1.addToWishlist);
router.delete('/wishlist/:productId', cart_controller_1.removeFromWishlist);
exports.default = router;
