"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeFromWishlist = exports.addToWishlist = exports.getWishlist = exports.removeFromCart = exports.updateCartItem = exports.addToCart = exports.getCart = void 0;
const db_1 = __importDefault(require("../config/db"));
const getCart = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const cartItems = await db_1.default.cartItem.findMany({
            where: { userId: req.user.id },
            include: {
                product: true,
                variant: true,
            },
            orderBy: { createdAt: 'asc' },
        });
        return res.status(200).json({ success: true, cartItems });
    }
    catch (error) {
        next(error);
    }
};
exports.getCart = getCart;
const addToCart = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const { productId, variantId, quantity, designConfigJson, designUrl } = req.body;
        if (!productId || !variantId) {
            return res.status(400).json({ success: false, message: 'ProductId and VariantId are required.' });
        }
        const qty = parseInt(quantity || '1');
        // Verify stock
        const variant = await db_1.default.productVariant.findUnique({
            where: { id: variantId },
        });
        if (!variant || variant.stock < qty) {
            return res.status(400).json({
                success: false,
                message: `Requested quantity exceeds available stock (${variant ? variant.stock : 0} items).`,
            });
        }
        // Check if the item already exists in the cart (with same design, if customizer is used)
        const existingItem = await db_1.default.cartItem.findFirst({
            where: {
                userId: req.user.id,
                productId,
                variantId,
                designConfigJson: designConfigJson || null,
            },
        });
        // Handle Cloudinary upload if design is base64
        let finalDesignUrl = designUrl;
        if (designUrl && (designUrl.startsWith('data:image') || designUrl.startsWith('data:'))) {
            const { uploadToCloudinary } = require('../services/cloudinary.service');
            finalDesignUrl = await uploadToCloudinary(designUrl);
        }
        let cartItem;
        if (existingItem) {
            // update quantity
            cartItem = await db_1.default.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: existingItem.quantity + qty },
            });
        }
        else {
            // create new item
            cartItem = await db_1.default.cartItem.create({
                data: {
                    userId: req.user.id,
                    productId,
                    variantId,
                    quantity: qty,
                    designConfigJson: designConfigJson || null,
                    designUrl: finalDesignUrl || null,
                },
            });
        }
        return res.status(201).json({ success: true, message: 'Item added to cart.', cartItem });
    }
    catch (error) {
        next(error);
    }
};
exports.addToCart = addToCart;
const updateCartItem = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const { id } = req.params;
        const { quantity } = req.body;
        if (!quantity) {
            return res.status(400).json({ success: false, message: 'Quantity is required.' });
        }
        const qty = parseInt(quantity);
        if (qty <= 0) {
            await db_1.default.cartItem.delete({ where: { id, userId: req.user.id } });
            return res.status(200).json({ success: true, message: 'Item removed from cart.' });
        }
        const cartItem = await db_1.default.cartItem.findUnique({
            where: { id, userId: req.user.id },
        });
        if (!cartItem) {
            return res.status(404).json({ success: false, message: 'Cart item not found.' });
        }
        // Verify stock
        const variant = await db_1.default.productVariant.findUnique({
            where: { id: cartItem.variantId },
        });
        if (!variant || variant.stock < qty) {
            return res.status(400).json({
                success: false,
                message: `Requested quantity exceeds available stock (${variant ? variant.stock : 0} items).`,
            });
        }
        const updated = await db_1.default.cartItem.update({
            where: { id },
            data: { quantity: qty },
        });
        return res.status(200).json({ success: true, message: 'Cart updated.', cartItem: updated });
    }
    catch (error) {
        next(error);
    }
};
exports.updateCartItem = updateCartItem;
const removeFromCart = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const { id } = req.params;
        const cartItem = await db_1.default.cartItem.findUnique({
            where: { id, userId: req.user.id },
        });
        if (!cartItem) {
            return res.status(404).json({ success: false, message: 'Cart item not found.' });
        }
        await db_1.default.cartItem.delete({ where: { id } });
        return res.status(200).json({ success: true, message: 'Item removed from cart.' });
    }
    catch (error) {
        next(error);
    }
};
exports.removeFromCart = removeFromCart;
const getWishlist = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const wishlist = await db_1.default.wishlistItem.findMany({
            where: { userId: req.user.id },
            include: {
                product: {
                    include: { category: true, variants: true },
                },
            },
        });
        return res.status(200).json({ success: true, wishlist });
    }
    catch (error) {
        next(error);
    }
};
exports.getWishlist = getWishlist;
const addToWishlist = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const { productId } = req.body;
        if (!productId) {
            return res.status(400).json({ success: false, message: 'ProductId is required.' });
        }
        const exists = await db_1.default.wishlistItem.findUnique({
            where: {
                userId_productId: {
                    userId: req.user.id,
                    productId,
                },
            },
        });
        if (exists) {
            return res.status(200).json({ success: true, message: 'Item already in wishlist.' });
        }
        const wish = await db_1.default.wishlistItem.create({
            data: {
                userId: req.user.id,
                productId,
            },
        });
        return res.status(201).json({ success: true, message: 'Item added to wishlist.', wish });
    }
    catch (error) {
        next(error);
    }
};
exports.addToWishlist = addToWishlist;
const removeFromWishlist = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const { productId } = req.params;
        const exists = await db_1.default.wishlistItem.findUnique({
            where: {
                userId_productId: {
                    userId: req.user.id,
                    productId,
                },
            },
        });
        if (!exists) {
            return res.status(404).json({ success: false, message: 'Item not in wishlist.' });
        }
        await db_1.default.wishlistItem.delete({
            where: {
                userId_productId: {
                    userId: req.user.id,
                    productId,
                },
            },
        });
        return res.status(200).json({ success: true, message: 'Item removed from wishlist.' });
    }
    catch (error) {
        next(error);
    }
};
exports.removeFromWishlist = removeFromWishlist;
