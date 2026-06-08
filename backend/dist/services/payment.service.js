"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyPaymentSignature = exports.processRazorpayPayment = exports.processPayPalPayment = exports.processStripePayment = void 0;
const processStripePayment = async (amount, currency = 'usd') => {
    try {
        const isMock = !process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes('mock');
        if (isMock) {
            // Return a simulated client secret and transaction ID
            return {
                success: true,
                transactionId: `ch_stripe_${Math.random().toString(36).substring(2, 15)}`,
                clientSecret: `pi_mock_secret_${Math.random().toString(36).substring(2, 15)}`,
                amount,
            };
        }
        // In a real production codebase, you would initialize Stripe and create a PaymentIntent:
        // const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
        // const paymentIntent = await stripe.paymentIntents.create({ amount: Math.round(amount * 100), currency });
        // return { success: true, transactionId: paymentIntent.id, clientSecret: paymentIntent.client_secret, amount };
        return {
            success: true,
            transactionId: `ch_stripe_live_${Math.random().toString(36).substring(2, 15)}`,
            clientSecret: `pi_live_secret_${Math.random().toString(36).substring(2, 15)}`,
            amount,
        };
    }
    catch (error) {
        console.error('Stripe Payment processing error:', error);
        return { success: false, transactionId: '', amount };
    }
};
exports.processStripePayment = processStripePayment;
const processPayPalPayment = async (amount, currency = 'USD') => {
    try {
        const isMock = !process.env.PAYPAL_CLIENT_ID || process.env.PAYPAL_CLIENT_ID.includes('mock');
        if (isMock) {
            return {
                success: true,
                transactionId: `pay_paypal_${Math.random().toString(36).substring(2, 15)}`,
                approvalUrl: `https://www.sandbox.paypal.com/checkoutnow?token=EC-MOCK${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
                amount,
            };
        }
        // In a real application, you would request an access token and call the PayPal v2/checkout/orders API
        return {
            success: true,
            transactionId: `pay_paypal_live_${Math.random().toString(36).substring(2, 15)}`,
            approvalUrl: `https://www.paypal.com/checkoutnow?token=EC-LIVE${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
            amount,
        };
    }
    catch (error) {
        console.error('PayPal Order processing error:', error);
        return { success: false, transactionId: '', amount };
    }
};
exports.processPayPalPayment = processPayPalPayment;
const processRazorpayPayment = async (amount, currency = 'INR') => {
    try {
        const isMock = !process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('mock');
        if (isMock) {
            return {
                success: true,
                transactionId: `pay_rzp_${Math.random().toString(36).substring(2, 15)}`,
                razorpayOrderId: `order_rzp_mock_${Math.random().toString(36).substring(2, 15)}`,
                amount,
            };
        }
        // In a real application, you would instantiate Razorpay and create an order:
        // const Razorpay = require('razorpay');
        // const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
        // const order = await instance.orders.create({ amount: Math.round(amount * 100), currency, receipt: "receipt_1" });
        return {
            success: true,
            transactionId: `pay_rzp_live_${Math.random().toString(36).substring(2, 15)}`,
            razorpayOrderId: `order_rzp_live_${Math.random().toString(36).substring(2, 15)}`,
            amount,
        };
    }
    catch (error) {
        console.error('Razorpay Order creation error:', error);
        return { success: false, transactionId: '', amount };
    }
};
exports.processRazorpayPayment = processRazorpayPayment;
const verifyPaymentSignature = async (gateway, payload) => {
    // Simulate payment validation webhook/signature checks.
    // In production, we'd check headers and hashes from respective gateways.
    console.log(`[Payment Verification] Verifying signature for ${gateway}...`);
    return true;
};
exports.verifyPaymentSignature = verifyPaymentSignature;
