'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { logoutSuccess } from '../../store/slices/authSlice';
import { api } from '../../lib/api';
import {
  ShoppingBag,
  Heart,
  Search,
  User as UserIcon,
  Menu,
  X,
  Palette,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { items } = useSelector((state: RootState) => state.cart);
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  const cartTotalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal('');
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      dispatch(logoutSuccess());
      router.push('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <nav className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="bg-indigo-600 text-white p-2 rounded-xl group-hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
                <Palette className="w-5 h-5" />
              </span>
              <span className="text-xl font-black tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
                PrintStyle<span className="text-indigo-600 group-hover:text-slate-900">.</span>
              </span>
            </Link>
          </div>

          {/* Search Bar Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8 relative">
            <input
              type="text"
              placeholder="Search custom shirts, hoodies, mugs..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-full pl-4 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
            />
            <button type="submit" className="absolute right-3 top-2.5 text-slate-400 hover:text-indigo-600 transition-colors">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Navigation Links Desktop */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <Link href="/products" className="hover:text-indigo-600 transition-colors">Shop All</Link>
            <Link href="/products?category=t-shirts" className="hover:text-indigo-600 transition-colors">T-Shirts</Link>
            <Link href="/products?category=hoodies" className="hover:text-indigo-600 transition-colors">Hoodies</Link>
            <Link href="/products?category=coffee-mugs" className="hover:text-indigo-600 transition-colors">Mugs</Link>
            <Link
              href="/customizer"
              className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800 transition-colors px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold"
            >
              <Sparkles className="w-3.5 h-3.5" /> Design Studio
            </Link>
          </div>

          {/* Utility Controls (Cart, Wishlist, Account) */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/wishlist" className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 rounded-xl transition-all">
              <Heart className="w-5 h-5" />
            </Link>

            <Link href="/cart" className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 rounded-xl relative transition-all">
              <ShoppingBag className="w-5 h-5" />
              {cartTotalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                  {cartTotalItems}
                </span>
              )}
            </Link>

            {/* Auth Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-indigo-600 focus:outline-none py-1"
                >
                  <span className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-black uppercase text-xs">
                    {user.name.charAt(0)}
                  </span>
                  <span>{user.name.split(' ')[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-100 rounded-xl shadow-xl py-2 z-50 text-sm font-medium text-slate-600 animate-in fade-in slide-in-from-top-2 duration-150">
                    {['ADMIN', 'SUB_ADMIN'].includes(user.role) && (
                      <Link
                        href="/admin/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Admin Panel
                      </Link>
                    )}
                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                    >
                      <UserIcon className="w-4 h-4" /> My Profile
                    </Link>
                    <hr className="border-slate-100 my-1" />
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        handleLogout();
                      }}
                      className="w-full text-left flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-md shadow-slate-200"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Icon */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:bg-slate-50 rounded-xl focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-100 py-4 px-4 flex flex-col gap-3 font-semibold text-slate-700 animate-in slide-in-from-top duration-200">
          <form onSubmit={handleSearch} className="relative w-full">
            <input
              type="text"
              placeholder="Search..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-2 text-sm focus:outline-none"
            />
            <button type="submit" className="absolute right-3 top-2.5 text-slate-400">
              <Search className="w-4 h-4" />
            </button>
          </form>

          <Link href="/products" onClick={() => setMobileMenuOpen(false)} className="px-2 py-1.5 hover:bg-slate-50 rounded-lg">Shop All</Link>
          <Link href="/customizer" onClick={() => setMobileMenuOpen(false)} className="px-2 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg flex items-center gap-1.5 font-bold">
            <Sparkles className="w-4 h-4" /> Design Studio
          </Link>
          <Link href="/cart" onClick={() => setMobileMenuOpen(false)} className="px-2 py-1.5 hover:bg-slate-50 rounded-lg flex justify-between items-center">
            <span>My Cart</span>
            {cartTotalItems > 0 && <span className="bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full">{cartTotalItems}</span>}
          </Link>

          {user ? (
            <>
              {['ADMIN', 'SUB_ADMIN'].includes(user.role) && (
                <Link href="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} className="px-2 py-1.5 hover:bg-slate-50 rounded-lg text-indigo-600">Admin Dashboard</Link>
              )}
              <Link href="/profile" onClick={() => setMobileMenuOpen(false)} className="px-2 py-1.5 hover:bg-slate-50 rounded-lg">Profile</Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-2 py-1.5 text-red-600 hover:bg-red-50 rounded-lg"
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="text-center bg-slate-900 text-white rounded-xl py-2 px-4 mt-2">Sign In</Link>
          )}
        </div>
      )}
    </nav>
  );
}
