"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveAddress = exports.getAddresses = exports.applyCouponCode = exports.getOrderById = exports.getMyOrders = exports.createOrder = void 0;
const db_1 = __importDefault(require("../config/db"));
const payment_service_1 = require("../services/payment.service");
const shipping_service_1 = require("../services/shipping.service");
const email_service_1 = require("../services/email.service");
const createOrder = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const { addressId, couponCode, paymentMethod, // STRIPE, PAYPAL, RAZORPAY, COD
        shippingCarrier, // Ground, Air
         } = req.body;
        if (!addressId || !paymentMethod) {
            return res.status(400).json({ success: false, message: 'Address and payment method are required.' });
        }
        // Get Cart Items
        const cartItems = await db_1.default.cartItem.findMany({
            where: { userId: req.user.id },
            include: { product: true, variant: true },
        });
        if (cartItems.length === 0) {
            return res.status(400).json({ success: false, message: 'Your shopping cart is empty.' });
        }
        // Validate Address
        const address = await db_1.default.address.findUnique({
            where: { id: addressId, userId: req.user.id },
        });
        if (!address) {
            return res.status(400).json({ success: false, message: 'Invalid shipping address.' });
        }
        // Verify Stock Levels & Calculate Subtotal
        let subtotal = 0;
        for (const item of cartItems) {
            if (item.variant.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Product ${item.product.title} variant is out of stock or does not meet quantity.`,
                });
            }
            // Calculate unit price: variant specific price or basePrice
            const unitPrice = item.variant.price > 0 ? item.variant.price : item.product.basePrice;
            subtotal += unitPrice * item.quantity;
        }
        // Check Coupon
        let discountAmount = 0;
        let coupon = null;
        if (couponCode) {
            coupon = await db_1.default.coupon.findUnique({
                where: { code: couponCode, active: true },
            });
            if (coupon && coupon.expiryDate > new Date()) {
                if (coupon.usageLimit === null || coupon.usageCount < coupon.usageLimit) {
                    if (coupon.discountType === 'PERCENTAGE') {
                        discountAmount = subtotal * (coupon.discountValue / 100);
                    }
                    else {
                        discountAmount = coupon.discountValue;
                    }
                    discountAmount = Math.min(discountAmount, subtotal); // discount cannot exceed subtotal
                }
            }
        }
        // Calculate Shipping
        const shippingEstimates = await (0, shipping_service_1.calculateShippingRates)(address.postalCode, address.country, cartItems.reduce((acc, i) => acc + i.quantity, 0));
        const selectedShip = shippingEstimates.find(s => s.carrier.toLowerCase().includes(shippingCarrier?.toLowerCase() || 'standard')) || shippingEstimates[0];
        const shippingFee = selectedShip.rate;
        const totalAmount = Number((subtotal - discountAmount + shippingFee).toFixed(2));
        // Execute order creation within a Transaction
        const order = await db_1.default.$transaction(async (tx) => {
            // 1. Create Order
            const newOrder = await tx.order.create({
                data: {
                    userId: req.user.id,
                    addressId,
                    couponId: coupon ? coupon.id : undefined,
                    totalAmount,
                    discountAmount,
                    shippingFee,
                    status: 'PROCESSING',
                    trackingNumber: (0, shipping_service_1.generateTrackingNumber)(),
                    paymentStatus: 'PENDING',
                },
            });
            // 2. Create Order Items and Deduct Stock
            for (const item of cartItems) {
                const unitPrice = item.variant.price > 0 ? item.variant.price : item.product.basePrice;
                await tx.orderItem.create({
                    data: {
                        orderId: newOrder.id,
                        productId: item.productId,
                        variantId: item.variantId,
                        quantity: item.quantity,
                        price: unitPrice,
                        designConfigJson: item.designConfigJson,
                        designUrl: item.designUrl,
                    },
                });
                // Deduct variant stock
                await tx.productVariant.update({
                    where: { id: item.variantId },
                    data: { stock: { decrement: item.quantity } },
                });
            }
            // 3. Update Coupon usage
            if (coupon) {
                await tx.coupon.update({
                    where: { id: coupon.id },
                    data: { usageCount: { increment: 1 } },
                });
            }
            // 4. Delete Cart Items
            await tx.cartItem.deleteMany({
                where: { userId: req.user.id },
            });
            return newOrder;
        });
        // Process Gateway Payments (Stripe, Paypal, Razorpay, COD)
        let paymentResult = { success: true, transactionId: 'COD-' + Math.random().toString(36).substring(2, 9).toUpperCase() };
        if (paymentMethod === 'STRIPE') {
            paymentResult = await (0, payment_service_1.processStripePayment)(totalAmount);
        }
        else if (paymentMethod === 'PAYPAL') {
            paymentResult = await (0, payment_service_1.processPayPalPayment)(totalAmount);
        }
        else if (paymentMethod === 'RAZORPAY') {
            paymentResult = await (0, payment_service_1.processRazorpayPayment)(totalAmount);
        }
        if (paymentResult.success) {
            const isPaid = paymentMethod !== 'COD'; // COD starts as PENDING, gateways start as PAID in simulation
            // Update order and create payment log
            await db_1.default.order.update({
                where: { id: order.id },
                data: {
                    paymentStatus: isPaid ? 'PAID' : 'PENDING',
                },
            });
            await db_1.default.payment.create({
                data: {
                    orderId: order.id,
                    transactionId: paymentResult.transactionId,
                    paymentGateway: paymentMethod,
                    amount: totalAmount,
                    status: isPaid ? 'PAID' : 'PENDING',
                },
            });
            // Fetch complete order with relations to send receipt email
            const completeOrder = await db_1.default.order.findUnique({
                where: { id: order.id },
                include: {
                    items: {
                        include: { product: true, variant: true },
                    },
                },
            });
            // Send email notifications asynchronously
            (0, email_service_1.sendOrderReceiptEmail)(req.user.email, req.user.name, completeOrder).catch(console.error);
            // Create Push notification log
            await db_1.default.notification.create({
                data: {
                    userId: req.user.id,
                    message: `Order #${order.id} placed successfully! Standard delivery will arrive in 3-5 days.`,
                    type: 'ORDER_STATUS',
                },
            });
            return res.status(201).json({
                success: true,
                message: 'Order created successfully.',
                orderId: order.id,
                paymentResult,
            });
        }
        else {
            // payment failed, rollback or mark payment status as FAILED
            await db_1.default.order.update({
                where: { id: order.id },
                data: { paymentStatus: 'FAILED' },
            });
            return res.status(400).json({ success: false, message: 'Payment authorization failed.', orderId: order.id });
        }
    }
    catch (error) {
        next(error);
    }
};
exports.createOrder = createOrder;
const getMyOrders = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const orders = await db_1.default.order.findMany({
            where: { userId: req.user.id },
            include: {
                items: {
                    include: { product: true, variant: true },
                },
                address: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return res.status(200).json({ success: true, orders });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyOrders = getMyOrders;
const getOrderById = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const { id } = req.params;
        const order = await db_1.default.order.findUnique({
            where: { id },
            include: {
                items: {
                    include: { product: true, variant: true },
                },
                address: true,
                payments: true,
            },
        });
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }
        // Role gate check: customers can only view their own orders
        if (req.user.role === 'CUSTOMER' && order.userId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }
        return res.status(200).json({ success: true, order });
    }
    catch (error) {
        next(error);
    }
};
exports.getOrderById = getOrderById;
const applyCouponCode = async (req, res, next) => {
    try {
        const { code, cartSubtotal } = req.body;
        if (!code || !cartSubtotal) {
            return res.status(400).json({ success: false, message: 'Coupon code and cart subtotal are required.' });
        }
        const coupon = await db_1.default.coupon.findUnique({
            where: { code, active: true },
        });
        if (!coupon || coupon.expiryDate < new Date()) {
            return res.status(400).json({ success: false, message: 'Coupon code is invalid or has expired.' });
        }
        if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
            return res.status(400).json({ success: false, message: 'Coupon code usage limit has been reached.' });
        }
        let discount = 0;
        if (coupon.discountType === 'PERCENTAGE') {
            discount = cartSubtotal * (coupon.discountValue / 100);
        }
        else {
            discount = coupon.discountValue;
        }
        discount = Math.min(discount, cartSubtotal);
        return res.status(200).json({
            success: true,
            message: 'Coupon code applied successfully.',
            discount: Number(discount.toFixed(2)),
            couponId: coupon.id,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.applyCouponCode = applyCouponCode;
const getAddresses = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const addresses = await db_1.default.address.findMany({
            where: { userId: req.user.id },
            orderBy: { isDefault: 'desc' },
        });
        return res.status(200).json({ success: true, addresses });
    }
    catch (error) {
        next(error);
    }
};
exports.getAddresses = getAddresses;
const saveAddress = async (req, res, next) => {
    try {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        const { addressLine1, addressLine2, city, state, postalCode, country, phoneNumber, isDefault } = req.body;
        if (!addressLine1 || !city || !state || !postalCode || !country || !phoneNumber) {
            return res.status(400).json({ success: false, message: 'Missing address fields.' });
        }
        if (isDefault) {
            // Remove default from previous addresses
            await db_1.default.address.updateMany({
                where: { userId: req.user.id, isDefault: true },
                data: { isDefault: false },
            });
        }
        const address = await db_1.default.address.create({
            data: {
                userId: req.user.id,
                addressLine1,
                addressLine2,
                city,
                state,
                postalCode,
                country,
                phoneNumber,
                isDefault: !!isDefault,
            },
        });
        return res.status(201).json({ success: true, message: 'Address saved successfully.', address });
    }
    catch (error) {
        next(error);
    }
};
exports.saveAddress = saveAddress;
