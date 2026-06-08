"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitReview = exports.createCategory = exports.getCategories = exports.deleteProduct = exports.updateProduct = exports.createProduct = exports.getProductById = exports.getProducts = void 0;
const db_1 = __importDefault(require("../config/db"));
const getProducts = async (req, res, next) => {
    try {
        const { search, category, minPrice, maxPrice, size, color, sort, isBestSeller, isNewArrival, } = req.query;
        const whereClause = {};
        // Search query
        if (search && typeof search === 'string') {
            whereClause.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        // Category filter
        if (category && typeof category === 'string') {
            whereClause.category = { slug: category };
        }
        // BestSeller & NewArrival filter
        if (isBestSeller === 'true') {
            whereClause.isBestSeller = true;
        }
        if (isNewArrival === 'true') {
            whereClause.isNewArrival = true;
        }
        // Price range filters
        if (minPrice || maxPrice) {
            whereClause.basePrice = {};
            if (minPrice)
                whereClause.basePrice.gte = parseFloat(minPrice);
            if (maxPrice)
                whereClause.basePrice.lte = parseFloat(maxPrice);
        }
        // Variant size/color filters
        if (size || color) {
            whereClause.variants = {
                some: {},
            };
            if (size && typeof size === 'string') {
                whereClause.variants.some.size = size;
            }
            if (color && typeof color === 'string') {
                // can match color name or color hex
                whereClause.variants.some.OR = [
                    { colorName: { contains: color, mode: 'insensitive' } },
                    { colorHex: color },
                ];
            }
        }
        // Sort mappings
        let orderBy = { createdAt: 'desc' }; // default: new arrivals first
        if (sort && typeof sort === 'string') {
            if (sort === 'price-asc')
                orderBy = { basePrice: 'asc' };
            else if (sort === 'price-desc')
                orderBy = { basePrice: 'desc' };
            else if (sort === 'rating')
                orderBy = { reviews: { _count: 'desc' } }; // proxy sorting by popular
        }
        const products = await db_1.default.product.findMany({
            where: whereClause,
            include: {
                category: true,
                variants: true,
                reviews: {
                    where: { isApproved: true },
                    select: { rating: true },
                },
            },
            orderBy,
        });
        // Compute average ratings
        const productsWithRating = products.map((prod) => {
            const activeReviews = prod.reviews;
            const avgRating = activeReviews.length > 0
                ? activeReviews.reduce((sum, r) => sum + r.rating, 0) / activeReviews.length
                : 0;
            return {
                ...prod,
                avgRating: Number(avgRating.toFixed(1)),
                reviewsCount: activeReviews.length,
            };
        });
        return res.status(200).json({ success: true, products: productsWithRating });
    }
    catch (error) {
        next(error);
    }
};
exports.getProducts = getProducts;
const getProductById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await db_1.default.product.findUnique({
            where: { id },
            include: {
                category: true,
                variants: true,
                reviews: {
                    where: { isApproved: true },
                    include: {
                        user: { select: { name: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }
        // Get related products in same category
        const related = await db_1.default.product.findMany({
            where: {
                categoryId: product.categoryId,
                id: { not: product.id },
            },
            take: 4,
            include: { category: true, variants: true },
        });
        // Compute average rating
        const activeReviews = product.reviews;
        const avgRating = activeReviews.length > 0
            ? activeReviews.reduce((sum, r) => sum + r.rating, 0) / activeReviews.length
            : 0;
        return res.status(200).json({
            success: true,
            product: {
                ...product,
                avgRating: Number(avgRating.toFixed(1)),
                reviewsCount: activeReviews.length,
            },
            related,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getProductById = getProductById;
const createProduct = async (req, res, next) => {
    try {
        const { title, description, basePrice, baseImage, images, categoryId, variants, // array of {sku, size, colorName, colorHex, stock, price}
        isBestSeller, isNewArrival, } = req.body;
        if (!title || !description || !basePrice || !baseImage || !categoryId) {
            return res.status(400).json({ success: false, message: 'Missing required product information fields.' });
        }
        const categoryExists = await db_1.default.category.findUnique({ where: { id: categoryId } });
        if (!categoryExists) {
            return res.status(400).json({ success: false, message: 'Invalid Category ID.' });
        }
        const newProduct = await db_1.default.product.create({
            data: {
                title,
                description,
                basePrice: parseFloat(basePrice),
                baseImage,
                images: images || [],
                categoryId,
                isBestSeller: !!isBestSeller,
                isNewArrival: !!isNewArrival,
                variants: variants && variants.length > 0
                    ? {
                        createMany: {
                            data: variants.map((v) => ({
                                sku: v.sku || `SKU-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
                                size: v.size || 'M',
                                colorName: v.colorName || 'Default',
                                colorHex: v.colorHex || '#000000',
                                stock: parseInt(v.stock || '0'),
                                price: parseFloat(v.price || '0'),
                            })),
                        },
                    }
                    : undefined,
            },
            include: { variants: true },
        });
        // Log action to AuditLog
        await db_1.default.auditLog.create({
            data: {
                userId: req.user.id,
                action: 'CREATE_PRODUCT',
                details: `Created product: ${newProduct.title} (ID: ${newProduct.id})`,
            },
        });
        return res.status(201).json({ success: true, message: 'Product created successfully.', product: newProduct });
    }
    catch (error) {
        next(error);
    }
};
exports.createProduct = createProduct;
const updateProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, description, basePrice, baseImage, images, categoryId, isBestSeller, isNewArrival, } = req.body;
        const product = await db_1.default.product.findUnique({ where: { id } });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }
        const updated = await db_1.default.product.update({
            where: { id },
            data: {
                title: title !== undefined ? title : product.title,
                description: description !== undefined ? description : product.description,
                basePrice: basePrice !== undefined ? parseFloat(basePrice) : product.basePrice,
                baseImage: baseImage !== undefined ? baseImage : product.baseImage,
                images: images !== undefined ? images : product.images,
                categoryId: categoryId !== undefined ? categoryId : product.categoryId,
                isBestSeller: isBestSeller !== undefined ? !!isBestSeller : product.isBestSeller,
                isNewArrival: isNewArrival !== undefined ? !!isNewArrival : product.isNewArrival,
            },
        });
        // Audit Log
        await db_1.default.auditLog.create({
            data: {
                userId: req.user.id,
                action: 'UPDATE_PRODUCT',
                details: `Updated product parameters: ${updated.title} (ID: ${updated.id})`,
            },
        });
        return res.status(200).json({ success: true, message: 'Product updated successfully.', product: updated });
    }
    catch (error) {
        next(error);
    }
};
exports.updateProduct = updateProduct;
const deleteProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await db_1.default.product.findUnique({ where: { id } });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }
        await db_1.default.product.delete({ where: { id } });
        // Audit Log
        await db_1.default.auditLog.create({
            data: {
                userId: req.user.id,
                action: 'DELETE_PRODUCT',
                details: `Deleted product: ${product.title} (ID: ${product.id})`,
            },
        });
        return res.status(200).json({ success: true, message: 'Product deleted successfully.' });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteProduct = deleteProduct;
const getCategories = async (req, res, next) => {
    try {
        const categories = await db_1.default.category.findMany();
        return res.status(200).json({ success: true, categories });
    }
    catch (error) {
        next(error);
    }
};
exports.getCategories = getCategories;
const createCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        if (!name) {
            return res.status(400).json({ success: false, message: 'Category name is required.' });
        }
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        const existing = await db_1.default.category.findUnique({ where: { slug } });
        if (existing) {
            return res.status(400).json({ success: false, message: 'Category name/slug already exists.' });
        }
        const cat = await db_1.default.category.create({
            data: { name, description, slug },
        });
        return res.status(201).json({ success: true, message: 'Category created successfully.', category: cat });
    }
    catch (error) {
        next(error);
    }
};
exports.createCategory = createCategory;
const submitReview = async (req, res, next) => {
    try {
        const { productId, rating, comment } = req.body;
        if (!productId || !rating || !comment) {
            return res.status(400).json({ success: false, message: 'ProductId, rating (1-5), and comment are required.' });
        }
        // Verify rating limit
        const numRating = parseInt(rating);
        if (numRating < 1 || numRating > 5) {
            return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5.' });
        }
        const product = await db_1.default.product.findUnique({ where: { id: productId } });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }
        // Auto approve review if user is administrator, otherwise require moderation
        const isApproved = req.user.role === 'ADMIN' || req.user.role === 'SUB_ADMIN';
        const review = await db_1.default.review.create({
            data: {
                userId: req.user.id,
                productId,
                rating: numRating,
                comment,
                isApproved,
            },
        });
        return res.status(201).json({
            success: true,
            message: isApproved
                ? 'Review submitted and published successfully.'
                : 'Review submitted successfully. It will display once approved by moderator.',
            review,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.submitReview = submitReview;
