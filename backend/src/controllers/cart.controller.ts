import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';

export const getCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: {
        product: true,
        variant: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return res.status(200).json({ success: true, cartItems });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { productId, variantId, quantity, designConfigJson, designUrl } = req.body;

    if (!productId || !variantId) {
      return res.status(400).json({ success: false, message: 'ProductId and VariantId are required.' });
    }

    const qty = parseInt(quantity || '1');

    // Verify stock
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
    });

    if (!variant || variant.stock < qty) {
      return res.status(400).json({
        success: false,
        message: `Requested quantity exceeds available stock (${variant ? variant.stock : 0} items).`,
      });
    }

    // Check if the item already exists in the cart (with same design, if customizer is used)
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        userId: req.user.id,
        productId,
        variantId,
        designConfigJson: designConfigJson || null,
      },
    });

    // Handle Cloudinary upload if design is base64
    let finalDesignUrl = designUrl;
    if (designUrl && (designUrl.startsWith('data:image') || designUrl.startsWith('data:'))) {
      const { uploadToCloudinary } = require('../services/cloudinary.service');
      finalDesignUrl = await uploadToCloudinary(designUrl);
    }

    let cartItem;
    if (existingItem) {
      // update quantity
      cartItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + qty },
      });
    } else {
      // create new item
      cartItem = await prisma.cartItem.create({
        data: {
          userId: req.user.id,
          productId,
          variantId,
          quantity: qty,
          designConfigJson: designConfigJson || null,
          designUrl: finalDesignUrl || null,
        },
      });
    }

    return res.status(201).json({ success: true, message: 'Item added to cart.', cartItem });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    const { id } = req.params;
    const { quantity } = req.body;

    if (!quantity) {
      return res.status(400).json({ success: false, message: 'Quantity is required.' });
    }

    const qty = parseInt(quantity);
    if (qty <= 0) {
      await prisma.cartItem.delete({ where: { id, userId: req.user.id } });
      return res.status(200).json({ success: true, message: 'Item removed from cart.' });
    }

    const cartItem = await prisma.cartItem.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!cartItem) {
      return res.status(404).json({ success: false, message: 'Cart item not found.' });
    }

    // Verify stock
    const variant = await prisma.productVariant.findUnique({
      where: { id: cartItem.variantId },
    });

    if (!variant || variant.stock < qty) {
      return res.status(400).json({
        success: false,
        message: `Requested quantity exceeds available stock (${variant ? variant.stock : 0} items).`,
      });
    }

    const updated = await prisma.cartItem.update({
      where: { id },
      data: { quantity: qty },
    });

    return res.status(200).json({ success: true, message: 'Cart updated.', cartItem: updated });
  } catch (error) {
    next(error);
  }
};

export const removeFromCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    const { id } = req.params;

    const cartItem = await prisma.cartItem.findUnique({
      where: { id, userId: req.user.id },
    });

    if (!cartItem) {
      return res.status(404).json({ success: false, message: 'Cart item not found.' });
    }

    await prisma.cartItem.delete({ where: { id } });

    return res.status(200).json({ success: true, message: 'Item removed from cart.' });
  } catch (error) {
    next(error);
  }
};

export const getWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const wishlist = await prisma.wishlistItem.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          include: { category: true, variants: true },
        },
      },
    });

    return res.status(200).json({ success: true, wishlist });
  } catch (error) {
    next(error);
  }
};

export const addToWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'ProductId is required.' });
    }

    const exists = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId,
        },
      },
    });

    if (exists) {
      return res.status(200).json({ success: true, message: 'Item already in wishlist.' });
    }

    const wish = await prisma.wishlistItem.create({
      data: {
        userId: req.user.id,
        productId,
      },
    });

    return res.status(201).json({ success: true, message: 'Item added to wishlist.', wish });
  } catch (error) {
    next(error);
  }
};

export const removeFromWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    const { productId } = req.params;

    const exists = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId,
        },
      },
    });

    if (!exists) {
      return res.status(404).json({ success: false, message: 'Item not in wishlist.' });
    }

    await prisma.wishlistItem.delete({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId,
        },
      },
    });

    return res.status(200).json({ success: true, message: 'Item removed from wishlist.' });
  } catch (error) {
    next(error);
  }
};
