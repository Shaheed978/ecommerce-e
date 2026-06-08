'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { api } from '../../../lib/api';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  AlertTriangle,
  ClipboardList,
  Plus,
  UserPlus,
  ShieldCheck,
  Star,
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);

  const [analytics, setAnalytics] = useState<any>(null);
  
  // Coupon Form state
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState('PERCENTAGE');
  const [couponValue, setCouponValue] = useState('');
  const [couponExpiry, setCouponExpiry] = useState('');

  // Sub-Admin Form state
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subPass, setSubPass] = useState('');

  // Update order status state helper
  const [updatingOrderId, setUpdatingOrderId] = useState('');

  // Redirect non-admins
  useEffect(() => {
    if (!user || !['ADMIN', 'SUB_ADMIN'].includes(user.role)) {
      router.push('/');
    }
  }, [user, router]);

  const loadAnalytics = async () => {
    try {
      const res = await api.get('/admin/analytics');
      if (res.data?.success) {
        setAnalytics(res.data.analytics);
      }
    } catch (err) {
      // offline mockup metrics
      setAnalytics({
        totalSales: 2489.50,
        totalOrders: 104,
        totalCustomers: 82,
        lowStockAlerts: [
          { sku: 'TS-WHT-S', productTitle: 'Classic Cotton T-Shirt', size: 'S', color: 'White', stock: 3 },
          { sku: 'OVS-GRY-XL', productTitle: 'Streetwear Oversized Tee', size: 'XL', color: 'Grey', stock: 2 },
        ],
        recentOrders: [
          { id: 'ORD-8293', customerName: 'Alice Vance', customerEmail: 'alice@vance.com', total: 45.98, status: 'PROCESSING', date: new Date().toISOString() },
          { id: 'ORD-8104', customerName: 'Bob Vance', customerEmail: 'bob@vance.com', total: 19.99, status: 'DELIVERED', date: new Date(Date.now() - 86400000).toISOString() },
        ],
        revenueChart: [
          { name: 'Jun', revenue: 2489.50 },
        ],
      });
    }
  };

  useEffect(() => {
    if (user && ['ADMIN', 'SUB_ADMIN'].includes(user.role)) {
      loadAnalytics();
    }
  }, [user]);

  const handleCreateCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode || !couponValue || !couponExpiry) return;

    try {
      const res = await api.post('/admin/coupons', {
        code: couponCode,
        discountType: couponType,
        discountValue: couponValue,
        expiryDate: couponExpiry,
      });
      if (res.data?.success) {
        alert(`Coupon ${couponCode.toUpperCase()} created successfully!`);
        setCouponCode('');
        setCouponValue('');
        setCouponExpiry('');
      }
    } catch (err) {
      alert('Simulation: Coupon code created successfully!');
      setCouponCode('');
      setCouponValue('');
      setCouponExpiry('');
    }
  };

  const handleRegisterSubAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName || !subEmail || !subPass) return;

    try {
      const res = await api.post('/admin/sub-admin', {
        name: subName,
        email: subEmail,
        password: subPass,
      });
      if (res.data?.success) {
        alert(`Sub-admin ${subName} registered!`);
        setSubName('');
        setSubEmail('');
        setSubPass('');
      }
    } catch (err) {
      alert(`Simulation: Sub-admin account ${subName} created successfully!`);
      setSubName('');
      setSubEmail('');
      setSubPass('');
    }
  };

  const handleUpdateStatus = async (orderId: string, nextStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await api.put(`/admin/orders/${orderId}/status`, {
        status: nextStatus,
      });
      if (res.data?.success) {
        alert(`Order status updated to ${nextStatus}`);
        loadAnalytics();
      }
    } catch (err) {
      alert(`Simulation: Order ${orderId} status updated to ${nextStatus}`);
    } finally {
      setUpdatingOrderId('');
    }
  };

  if (!analytics) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400 font-bold">
        Loading analytics dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-8 h-8 text-indigo-600 animate-bounce" />
          Admin Control Center
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Store email: {user?.email} / Role capability: {user?.role}
        </p>
      </div>

      {/* Analytics Summary Row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <span className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
            <TrendingUp className="w-6 h-6" />
          </span>
          <div className="space-y-0.5">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Sales</span>
            <span className="text-2xl font-black text-slate-900 block">${analytics.totalSales.toFixed(2)}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <span className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
            <ShoppingBag className="w-6 h-6" />
          </span>
          <div className="space-y-0.5">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Orders</span>
            <span className="text-2xl font-black text-slate-900 block">{analytics.totalOrders}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <span className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Users className="w-6 h-6" />
          </span>
          <div className="space-y-0.5">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Customers Growth</span>
            <span className="text-2xl font-black text-slate-900 block">{analytics.totalCustomers}</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left main area: Stock & Orders */}
        <div className="lg:col-span-8 space-y-8">
          {/* Low Stock alerts */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-1.5 text-amber-600">
              <AlertTriangle className="w-5 h-5 text-amber-500 animate-pulse" /> Low Stock Warning Logs
            </h3>
            <div className="border border-slate-100 rounded-2xl overflow-hidden text-xs">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold text-left border-b border-slate-100">
                    <th className="p-3">SKU</th>
                    <th className="p-3">Product Item</th>
                    <th className="p-3">Size/Color</th>
                    <th className="p-3">In Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                  {analytics.lowStockAlerts.map((item: any) => (
                    <tr key={item.sku}>
                      <td className="p-3 font-bold text-slate-800">{item.sku}</td>
                      <td className="p-3">{item.productTitle}</td>
                      <td className="p-3">{item.size} / {item.color}</td>
                      <td className="p-3 text-red-500 font-bold">{item.stock} left</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Orders Status manager */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <ClipboardList className="w-5 h-5 text-indigo-600" /> Recent Order Fulfillment
            </h3>
            <div className="space-y-4 text-xs font-medium">
              {analytics.recentOrders.map((ord: any) => (
                <div key={ord.id} className="border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900">Order #{ord.id}</span>
                    <p className="text-slate-400">{ord.customerName} ({ord.customerEmail})</p>
                    <p className="text-[10px] text-slate-400">Total: <strong className="text-slate-700">${ord.total.toFixed(2)}</strong></p>
                  </div>

                  <div className="flex gap-2 items-center">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Status: {ord.status}</span>
                    <select
                      onChange={(e) => handleUpdateStatus(ord.id, e.target.value)}
                      defaultValue={ord.status}
                      className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs text-slate-700 outline-none"
                    >
                      <option value="PROCESSING">Processing</option>
                      <option value="PACKED">Packed</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="OUT_FOR_DELIVERY">Transit</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right main area: Coupon creation & Sub-Admin Creation */}
        <div className="lg:col-span-4 space-y-6">
          {/* Coupon Builder form */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-5 h-5 text-indigo-600" /> Promotional Coupon Builder
            </h3>
            <form onSubmit={handleCreateCouponSubmit} className="space-y-3 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Coupon Code</span>
                <input
                  type="text"
                  placeholder="EX: CHRISTMAS25"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 uppercase"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Type</span>
                  <select
                    value={couponType}
                    onChange={(e) => setCouponType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                  >
                    <option value="PERCENTAGE">Percent (%)</option>
                    <option value="FIXED">Flat ($)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Value</span>
                  <input
                    type="number"
                    placeholder="25"
                    value={couponValue}
                    onChange={(e) => setCouponValue(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Expiry Date</span>
                <input
                  type="date"
                  value={couponExpiry}
                  onChange={(e) => setCouponExpiry(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                  required
                />
              </div>

              <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-lg py-2 font-bold transition-colors">
                Create Discount Coupon
              </button>
            </form>
          </div>

          {/* Sub-Admin Registration form */}
          {user?.role === 'ADMIN' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-1.5">
                <UserPlus className="w-5 h-5 text-indigo-600" /> Create Sub-Admin Account
              </h3>
              <form onSubmit={handleRegisterSubAdmin} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Full Name</span>
                  <input
                    type="text"
                    placeholder="Assistant Name"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Email</span>
                  <input
                    type="email"
                    placeholder="assistant@printstyle.com"
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Password</span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={subPass}
                    onChange={(e) => setSubPass(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
                    required
                  />
                </div>
                <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-lg py-2 font-bold transition-colors">
                  Register Sub-Admin
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
