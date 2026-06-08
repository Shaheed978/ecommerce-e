"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateTrackingNumber = exports.calculateShippingRates = void 0;
const calculateShippingRates = async (postalCode, country, totalItemsCount) => {
    // Mocking real-time APIs (like FedEx, UPS, or local logistics partners)
    // based on country and zip rules
    const baseRate = country.toLowerCase() === 'us' || country.toLowerCase() === 'usa' ? 5.99 : 15.00;
    const perItemCharge = 1.50;
    const standardRate = baseRate + (totalItemsCount * perItemCharge);
    return [
        {
            carrier: 'Standard Delivery',
            service: 'Ground Shipping',
            rate: Number(standardRate.toFixed(2)),
            estimatedDays: country.toLowerCase() === 'us' ? 3 : 7,
        },
        {
            carrier: 'Express Delivery',
            service: 'Air Shipping',
            rate: Number((standardRate * 2.2).toFixed(2)),
            estimatedDays: country.toLowerCase() === 'us' ? 1 : 3,
        },
    ];
};
exports.calculateShippingRates = calculateShippingRates;
const generateTrackingNumber = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let tracking = 'TRK';
    for (let i = 0; i < 12; i++) {
        tracking += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return tracking;
};
exports.generateTrackingNumber = generateTrackingNumber;
