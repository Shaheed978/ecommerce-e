import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { sendEmail } from '../services/email.service';

export const getDashboardAnalytics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // 1. Total Sales & Total Orders
    const paidOrders = await prisma.order.findMany({
      where: { paymentStatus: 'PAID' },
      select: { totalAmount: true },
    });

    const totalSales = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrdersCount = await prisma.order.count();

    // 2. Low Stock Alerts (Variant stock <= 5)
    const lowStockVariants = await prisma.productVariant.findMany({
      where: { stock: { lte: 5 } },
      include: { product: true },
    });

    // 3. Best Selling Products (aggregated based on quantities ordered)
    const itemsGrouped = await prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    const bestSellers = [];
    for (const group of itemsGrouped) {
      const prod = await prisma.product.findUnique({
        where: { id: group.productId },
        select: { title: true, basePrice: true, baseImage: true },
      });
      if (prod) {
        bestSellers.push({
          productId: group.productId,
          title: prod.title,
          price: prod.basePrice,
          image: prod.baseImage,
          totalQtyOrdered: group._sum.quantity || 0,
        });
      }
    }

    // 4. Recent Orders
    const recentOrders = await prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    // 5. Customer Growth Count
    const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });

    // 6. Revenue Chart (Mock / Grouped monthly sales)
    const salesGroupedByMonth = await prisma.order.groupBy({
      by: ['createdAt'],
      where: { paymentStatus: 'PAID' },
      _sum: { totalAmount: true },
    });

    // Map database stamps to month aggregates for analytics graphs
    const monthlyData: { [key: string]: number } = {};
    salesGroupedByMonth.forEach((sale) => {
      const month = new Date(sale.createdAt).toLocaleString('default', { month: 'short' });
      monthlyData[month] = (monthlyData[month] || 0) + (sale._sum.totalAmount || 0);
    });

    const revenueChart = Object.keys(monthlyData).map((key) => ({
      name: key,
      revenue: Number(monthlyData[key].toFixed(2)),
    }));

    return res.status(200).json({
      success: true,
      analytics: {
        totalSales: Number(totalSales.toFixed(2)),
        totalOrders: totalOrdersCount,
        totalCustomers,
        bestSellers,
        lowStockAlerts: lowStockVariants.map((item) => ({
          sku: item.sku,
          productTitle: item.product.title,
          size: item.size,
          color: item.colorName,
          stock: item.stock,
        })),
        recentOrders: recentOrders.map((ord) => ({
          id: ord.id,
          customerName: ord.user.name,
          customerEmail: ord.user.email,
          total: ord.totalAmount,
          status: ord.status,
          date: ord.createdAt,
        })),
        revenueChart: revenueChart.length > 0 ? revenueChart : [{ name: 'Jun', revenue: 0 }],
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { product: true, variant: true } },
        address: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, trackingNumber } = req.body;

    const order = await prisma.order.findUnique({
      where: { id },
      include: { user: { select: { email: true, name: true } } },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: status || order.status,
        trackingNumber: trackingNumber || order.trackingNumber,
      },
    });

    // Send shipment update notification email
    if (status && status !== order.status) {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #4f46e5; text-align: center;">Order Status Update</h2>
          <p>Hi ${order.user.name},</p>
          <p>Your order <strong>#${order.id}</strong> status has been updated to: <strong>${status}</strong>.</p>
          ${trackingNumber || updated.trackingNumber ? `<p>Your tracking number is: <strong>${trackingNumber || updated.trackingNumber}</strong></p>` : ''}
          <p>You can track delivery status in detail on our website under Order Tracking.</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 40px; margin-bottom: 20px;" />
          <p style="font-size: 12px; color: #64748b; text-align: center;">PrintStyle Store © 2026</p>
        </div>
      `;
      sendEmail(order.user.email, `Shipping Update for Order #${order.id}`, emailHtml).catch(console.error);

      // Create internal notification
      await prisma.notification.create({
        data: {
          userId: order.userId,
          message: `Your Order #${order.id} is now ${status}. Tracking: ${updated.trackingNumber || 'N/A'}`,
          type: 'ORDER_STATUS',
        },
      });
    }

    // Audit Log
    await prisma.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'UPDATE_ORDER_STATUS',
        details: `Updated order ${order.id} status to ${status}`,
      },
    });

    return res.status(200).json({ success: true, message: 'Order status updated successfully.', order: updated });
  } catch (error) {
    next(error);
  }
};

export const getCustomers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        createdAt: true,
        orders: {
          where: { paymentStatus: 'PAID' },
          select: { totalAmount: true },
        },
      },
    });

    const formattedCustomers = customers.map((c) => {
      const totalSpend = c.orders.reduce((sum, o) => sum + o.totalAmount, 0);
      return {
        id: c.id,
        name: c.name,
        email: c.email,
        emailVerified: c.emailVerified,
        joinedAt: c.createdAt,
        totalOrders: c.orders.length,
        totalSpend: Number(totalSpend.toFixed(2)),
      };
    });

    return res.status(200).json({ success: true, customers: formattedCustomers });
  } catch (error) {
    next(error);
  }
};

export const createCoupon = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { code, discountType, discountValue, expiryDate, usageLimit } = req.body;

    if (!code || !discountType || !discountValue || !expiryDate) {
      return res.status(400).json({ success: false, message: 'Missing required coupon parameters.' });
    }

    const exists = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Coupon code already exists.' });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: code.toUpperCase(),
        discountType: discountType as 'PERCENTAGE' | 'FIXED',
        discountValue: parseFloat(discountValue),
        expiryDate: new Date(expiryDate),
        usageLimit: usageLimit ? parseInt(usageLimit) : null,
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'CREATE_COUPON',
        details: `Created coupon code: ${coupon.code}`,
      },
    });

    return res.status(201).json({ success: true, message: 'Coupon created successfully.', coupon });
  } catch (error) {
    next(error);
  }
};

export const getCoupons = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
    return res.status(200).json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
};

export const createSubAdmin = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const subAdmin = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: 'SUB_ADMIN',
        emailVerified: true, // auto-verified by administrator
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        userId: req.user!.id,
        action: 'CREATE_SUB_ADMIN',
        details: `Registered sub-admin: ${subAdmin.email}`,
      },
    });

    return res.status(201).json({
      success: true,
      message: `Sub-Admin account registered successfully for ${subAdmin.name}.`,
    });
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ success: true, logs });
  } catch (error) {
    next(error);
  }
};
