'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import {
  updateCartItemLocal,
  removeFromCartLocal,
  applyCouponLocal,
  removeCouponLocal,
} from '../../store/slices/cartSlice';
import { api } from '../../lib/api';
import {
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  Ticket,
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { items, couponCode, discountAmount } = useSelector((state: RootState) => state.cart);
  
  const [couponVal, setCouponVal] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [couponErr, setCouponErr] = useState('');

  const cartSubtotal = items.reduce(
    (sum, item) => sum + (item.variant.price > 0 ? item.variant.price : item.product.basePrice) * item.quantity,
    0
  );

  const handleQtyChange = (itemId: string, currentQty: number, offset: number) => {
    dispatch(updateCartItemLocal({ id: itemId, quantity: currentQty + offset }));
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponErr('');
    setCouponMsg('');

    if (!couponVal.trim()) return;

    try {
      const res = await api.post('/orders/coupon/apply', {
        code: couponVal.trim().toUpperCase(),
        cartSubtotal,
      });

      if (res.data?.success) {
        dispatch(applyCouponLocal({ code: couponVal.toUpperCase(), discount: res.data.discount }));
        setCouponMsg(`Coupon ${couponVal.toUpperCase()} applied! Discount: $${res.data.discount}`);
        setCouponVal('');
      }
    } catch (err: any) {
      // Offline fallback simulations
      const dummyCode = couponVal.trim().toUpperCase();
      if (dummyCode === 'WELCOME10') {
        const disc = Number((cartSubtotal * 0.1).toFixed(2));
        dispatch(applyCouponLocal({ code: dummyCode, discount: disc }));
        setCouponMsg(`Coupon ${dummyCode} applied! (Simulation 10% Off)`);
        setCouponVal('');
      } else {
        setCouponErr(err.response?.data?.message || 'Invalid coupon code or expired.');
      }
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Your cart is empty</h2>
          <p className="text-slate-500 text-sm">Design some custom tees or explore our collections to get started.</p>
        </div>
        <div className="flex gap-4 justify-center">
          <Link href="/products" className="bg-slate-900 text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-slate-800 transition-colors">
            Shop Store
          </Link>
          <Link href="/customizer" className="bg-indigo-600 text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors flex items-center gap-1">
            <Sparkles className="w-4 h-4" /> Design Studio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <h1 className="text-3xl font-black text-slate-900 tracking-tight">Shopping Cart ({items.length} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items List */}
        <div className="lg:col-span-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
          {items.map((item) => {
            const price = item.variant.price > 0 ? item.variant.price : item.product.basePrice;
            const isCustom = !!item.designConfigJson;

            return (
              <div key={item.id} className="flex gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0 items-center">
                {/* Product Image */}
                <div className="w-20 h-20 bg-slate-50 rounded-xl border border-slate-200 overflow-hidden flex-shrink-0 flex items-center justify-center p-1 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.designUrl || item.product.baseImage} alt={item.product.title} className="max-h-full max-w-full object-contain" />
                  {isCustom && (
                    <span className="absolute bottom-1 right-1 bg-indigo-600 text-white text-[8px] font-black uppercase px-1 rounded">
                      Custom
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-950 text-sm sm:text-base truncate">{item.product.title}</h3>
                  <p className="text-xs text-slate-400 font-semibold mt-1 capitalize">
                    Variant: {item.variant.size} / {item.variant.colorName}
                  </p>
                  {isCustom && (
                    <span className="text-[10px] text-indigo-600 font-bold block mt-1">Includes live studio overlay</span>
                  )}
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center bg-slate-100 rounded-xl px-2 py-1 gap-2">
                  <button onClick={() => handleQtyChange(item.id, item.quantity, -1)} className="p-1 hover:text-indigo-600">
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-bold text-slate-800 w-6 text-center">{item.quantity}</span>
                  <button onClick={() => handleQtyChange(item.id, item.quantity, 1)} className="p-1 hover:text-indigo-600">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Price */}
                <div className="text-right">
                  <span className="font-black text-slate-900 block">${(price * item.quantity).toFixed(2)}</span>
                  <span className="text-[10px] text-slate-400 font-bold block">${price} each</span>
                </div>

                {/* Delete */}
                <button
                  onClick={() => dispatch(removeFromCartLocal(item.id))}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Right Column: Coupon & Totals Summary */}
        <div className="lg:col-span-4 space-y-6">
          {/* Coupon Code Panel */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-indigo-600" /> Apply Coupon
            </h3>
            
            {couponCode ? (
              <div className="flex justify-between items-center bg-indigo-50 border border-indigo-100 rounded-xl px-3 py-2 text-xs font-semibold text-indigo-700">
                <span>Code Active: {couponCode}</span>
                <button onClick={() => dispatch(removeCouponLocal())} className="text-red-500 hover:underline">
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="EX: WELCOME10"
                  value={couponVal}
                  onChange={(e) => setCouponVal(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500/20 outline-none uppercase"
                />
                <button type="submit" className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2 text-xs font-bold transition-colors">
                  Apply
                </button>
              </form>
            )}

            {couponMsg && <p className="text-[10px] text-green-600 font-bold">{couponMsg}</p>}
            {couponErr && <p className="text-[10px] text-red-500 font-bold">{couponErr}</p>}
          </div>

          {/* Totals Summary */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xl shadow-slate-100/50 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Order Summary</h3>
            
            <div className="space-y-2 text-sm font-semibold text-slate-500 border-b border-slate-50 pb-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-800">${cartSubtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-slate-800">Calculated next step</span>
              </div>
            </div>

            <div className="flex justify-between font-black text-slate-900 text-lg">
              <span>Total Estim.</span>
              <span className="text-indigo-600">${Math.max(0, cartSubtotal - discountAmount).toFixed(2)}</span>
            </div>

            <Link
              href="/checkout"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3.5 font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/25 transition-all"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
