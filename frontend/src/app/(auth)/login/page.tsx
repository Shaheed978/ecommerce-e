'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { setAuthStart, setAuthSuccess, setAuthFailed, set2FARequired } from '../../../store/slices/authSlice';
import { api } from '../../../lib/api';
import {
  Lock,
  Mail,
  Chrome,
  ShieldAlert,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // 2FA state handlers
  const [twoFactorActive, setTwoFactorActive] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorUserId, setTwoFactorUserId] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    dispatch(setAuthStart());

    try {
      const res = await api.post('/auth/login', { email, password });
      
      if (res.data?.twoFactorRequired) {
        // Trigger 2FA visual swap
        setTwoFactorActive(true);
        setTwoFactorUserId(res.data.userId);
        dispatch(set2FARequired({ userId: res.data.userId }));
      } else if (res.data?.success) {
        dispatch(setAuthSuccess({ user: res.data.user }));
        router.push('/');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Please check credentials.';
      setErrorMsg(msg);
      dispatch(setAuthFailed(msg));
    } finally {
      setLoading(false);
    }
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await api.post('/auth/verify-2fa', {
        userId: twoFactorUserId,
        code: twoFactorCode,
      });

      if (res.data?.success) {
        dispatch(setAuthSuccess({ user: res.data.user }));
        router.push('/');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Invalid 2FA code.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const res = await api.post('/auth/google-login', {
        email: 'googleuser@printstyle.com',
        name: 'Google User',
        googleToken: 'mock_google_oauth_token_9283948576',
      });
      if (res.data?.success) {
        dispatch(setAuthSuccess({ user: res.data.user }));
        router.push('/');
      }
    } catch (err: any) {
      setErrorMsg('Google login simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[600px] flex items-center justify-center px-4 py-12">
      <div className="bg-white border border-slate-100 rounded-3xl p-8 max-w-md w-full shadow-2xl shadow-slate-100/50 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {twoFactorActive ? 'Two-Factor Verification' : 'Welcome Back'}
          </h2>
          <p className="text-xs text-slate-400 font-semibold">
            {twoFactorActive
              ? 'Enter the 6-digit confirmation code sent to your email.'
              : 'Log in to access design save items and checkout tracking.'}
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl p-3 text-xs font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {twoFactorActive ? (
          /* Two-Factor verification form */
          <form onSubmit={handle2FASubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                6-Digit Security Token
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none font-bold text-center tracking-widest"
                  required
                />
                <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 text-sm font-bold transition-all shadow-lg"
            >
              {loading ? 'Verifying...' : 'Verify Login'}
            </button>
          </form>
        ) : (
          /* Normal Username / Password Form */
          <>
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                    required
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Password
                  </label>
                  <Link href="/forgot" className="text-[10px] font-bold text-indigo-600 hover:underline">
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                    required
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-slate-200"
              >
                {loading ? 'Logging in...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="relative flex items-center justify-center border-t border-slate-100 my-6">
              <span className="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider absolute">
                Or Continue With
              </span>
            </div>

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all"
            >
              <Chrome className="w-4 h-4 text-indigo-600" /> Google Login
            </button>

            <p className="text-center text-xs font-semibold text-slate-400 pt-4">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-indigo-600 hover:underline">
                Create Account
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
