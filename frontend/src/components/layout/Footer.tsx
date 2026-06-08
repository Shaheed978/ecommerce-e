'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Palette, Mail, ChevronRight } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subbed, setSubbed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubbed(true);
      setEmail('');
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      {/* Newsletter Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-2">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-indigo-400" />
              Subscribe to our Newsletter
            </h3>
            <p className="text-sm text-slate-400">
              Get weekly discount coupons, stock alerts, and customization design design tips.
            </p>
          </div>
          <div className="md:col-span-6">
            {subbed ? (
              <div className="bg-indigo-950/40 border border-indigo-900 rounded-2xl p-4 text-center text-sm font-semibold text-indigo-300">
                🎉 Welcome to the inner circle! Check your inbox for 10% off.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  required
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-3 text-sm font-semibold transition-colors flex items-center gap-1.5"
                >
                  Join <ChevronRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="bg-indigo-600 text-white p-2 rounded-xl">
              <Palette className="w-5 h-5" />
            </span>
            <span className="text-xl font-black tracking-tight text-white">
              PrintStyle<span className="text-indigo-400">.</span>
            </span>
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed">
            Create high-quality customized and personalized merchandise. T-shirts, Hoodies, Mugs, and gifts crafted to fit your brand or style.
          </p>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Shop Collections</h4>
          <ul className="space-y-2 text-sm font-medium">
            <li><Link href="/products?category=t-shirts" className="hover:text-white transition-colors">Apparel T-Shirts</Link></li>
            <li><Link href="/products?category=hoodies" className="hover:text-white transition-colors">Pullover Hoodies</Link></li>
            <li><Link href="/products?category=coffee-mugs" className="hover:text-white transition-colors">Premium Coffee Mugs</Link></li>
            <li><Link href="/products?category=corporate-gifts" className="hover:text-white transition-colors">Corporate Gifts</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Design Studio</h4>
          <ul className="space-y-2 text-sm font-medium">
            <li><Link href="/customizer" className="hover:text-white transition-colors">Apparel Customizer</Link></li>
            <li><Link href="/customizer" className="hover:text-white transition-colors">Mug Wrap Creator</Link></li>
            <li><Link href="/products" className="hover:text-white transition-colors">Corporate Branding</Link></li>
            <li><Link href="/customizer" className="hover:text-white transition-colors">Save Mockups</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Support & Care</h4>
          <ul className="space-y-2 text-sm font-medium">
            <li><Link href="/faqs" className="hover:text-white transition-colors">FAQs & Shipping Info</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
            <li><Link href="/orders/track" className="hover:text-white transition-colors">Order Tracking</Link></li>
            <li><Link href="/blogs" className="hover:text-white transition-colors">Style Blogs</Link></li>
          </ul>
        </div>
      </div>

      <div className="bg-slate-950 py-6 border-t border-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-semibold">
          <p>© 2026 PrintStyle Store. All rights reserved. Crafted by pair programming.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
