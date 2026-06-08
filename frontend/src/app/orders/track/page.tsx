'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../../lib/api';
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  TrendingUp,
} from 'lucide-react';

const STATUS_STEPS = [
  { status: 'PROCESSING', label: 'Order Placed', desc: 'Payment verified, custom prints queuing.', icon: Clock },
  { status: 'PACKED', label: 'Item Printed & Packed', desc: 'Custom designs printed, quality checklist complete.', icon: Package },
  { status: 'SHIPPED', label: 'Shipped', desc: 'Package picked up by logistics carrier.', icon: Truck },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Package is in delivery van transit to destination.', icon: Truck },
  { status: 'DELIVERED', label: 'Delivered', desc: 'Successfully delivered and signed.', icon: CheckCircle },
];

export default function OrderTrackingPage() {
  const params = useSearchParams();
  const orderId = params.get('id') || '';

  const [order, setOrder] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!orderId) return;

    const loadOrder = async () => {
      try {
        const res = await api.get(`/orders/${orderId}`);
        if (res.data?.success) {
          setOrder(res.data.order);
          // Determine step index based on status
          const idx = STATUS_STEPS.findIndex(s => s.status === res.data.order.status);
          setCurrentStep(idx !== -1 ? idx : 0);
        }
      } catch (err) {
        // Fallback simulation mock order
        const mockOrder = {
          id: orderId,
          createdAt: new Date().toISOString(),
          status: 'PROCESSING',
          trackingNumber: 'TRK928394857610',
          totalAmount: 45.98,
          paymentStatus: 'PAID',
          shippingFee: 5.99,
          address: {
            addressLine1: '123 Tech Lane',
            city: 'Silicon Valley',
            state: 'CA',
            postalCode: '94025',
            country: 'US',
          },
          items: [
            { id: '1', product: { title: 'Custom Customized Cotton Tee' }, quantity: 1, price: 19.99 },
          ],
        };
        setOrder(mockOrder);
        setCurrentStep(0); // simulation starts at index 0 (PROCESSING)
      }
    };

    loadOrder();
  }, [orderId]);

  if (!orderId) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <h2 className="text-xl font-bold">No Order ID provided.</h2>
        <p className="text-slate-500 text-sm">Please check your email receipt or order logs.</p>
        <Link href="/profile" className="text-indigo-600 font-bold hover:underline">
          Go to Order History
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400 font-bold">
        Fetching tracking details...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-100/50 space-y-6">
        {/* Header summary */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-50 pb-6">
          <div>
            <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider">
              Transit Update
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Track Order #{order.id}</h1>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-slate-400 block uppercase">Carrier Tracking #</span>
            <span className="font-extrabold text-slate-700 text-sm">{order.trackingNumber || 'Queued'}</span>
          </div>
        </div>

        {/* Visual Progress Steps vertical layout */}
        <div className="relative pl-8 space-y-8 before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
          {STATUS_STEPS.map((step, idx) => {
            const IconComponent = step.icon;
            const isCompleted = idx <= currentStep;
            const isActive = idx === currentStep;

            return (
              <div key={step.status} className="relative flex gap-4 items-start">
                {/* Dot Icon */}
                <div
                  className={`absolute -left-8 w-7.5 h-7.5 rounded-full border-2 flex items-center justify-center transition-all z-10 ${
                    isCompleted
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-200'
                      : 'bg-white border-slate-200 text-slate-300'
                  } ${isActive ? 'scale-110 animate-pulse' : ''}`}
                >
                  <IconComponent className="w-3.5 h-3.5" />
                </div>

                <div className="space-y-1">
                  <h4 className={`font-bold text-sm ${isCompleted ? 'text-slate-950 font-black' : 'text-slate-400'}`}>
                    {step.label}
                  </h4>
                  <p className={`text-xs ${isCompleted ? 'text-slate-500' : 'text-slate-300'}`}>
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Address and total sum details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-100 text-xs font-semibold text-slate-500">
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 flex items-center gap-1">
              <MapPin className="w-4 h-4 text-indigo-600" /> Shipping Destination
            </h4>
            <p className="text-slate-500">
              {order.address.addressLine1}<br />
              {order.address.city}, {order.address.state} - {order.address.postalCode}<br />
              {order.address.country}
            </p>
          </div>

          <div className="space-y-2 sm:text-right">
            <h4 className="font-bold text-slate-900 flex sm:justify-end items-center gap-1">
              <TrendingUp className="w-4 h-4 text-indigo-600" /> Order Summary
            </h4>
            <p className="text-slate-500">
              Subtotal Amount: ${(order.totalAmount - order.shippingFee).toFixed(2)}<br />
              Logistics Delivery: ${order.shippingFee.toFixed(2)}<br />
              <span className="font-extrabold text-slate-900 text-sm">Total Paid: ${order.totalAmount.toFixed(2)}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
