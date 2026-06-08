"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.autoSeed = autoSeed;
const db_1 = __importDefault(require("./db"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
async function autoSeed() {
    console.log('[Auto-Seed] Starting automatic seeding script...');
    // 1. Create Default Admin User
    const adminEmail = 'admin@printstyle.com';
    const hashedPassword = await bcryptjs_1.default.hash('Admin@123', 12);
    const admin = await db_1.default.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
            email: adminEmail,
            password: hashedPassword,
            name: 'PrintStyle System Admin',
            role: 'ADMIN',
            emailVerified: true,
        },
    });
    console.log(`[Auto-Seed] Admin account checked/created: ${admin.email}`);
    // 2. Create Categories
    const categoriesData = [
        { name: 'T-Shirts', description: 'Premium fit standard t-shirts' },
        { name: 'Oversized T-Shirts', description: 'Comfortable baggy fit t-shirts' },
        { name: 'Polo T-Shirts', description: 'Elegant collared polo shirts' },
        { name: 'Hoodies', description: 'Cozy fleece pullover hoodies' },
        { name: 'Sweatshirts', description: 'Casual warm crewneck sweatshirts' },
        { name: 'Coffee Mugs', description: 'Standard 11oz ceramic mugs' },
        { name: 'Magic Mugs', description: 'Color changing heat-activated mugs' },
        { name: 'Personalized Mugs', description: 'Custom printed graphic mugs' },
        { name: 'Corporate Gifts', description: 'Custom branded merchandise for teams' },
        { name: 'Custom Printed Merchandise', description: 'Miscellaneous custom printed gifts' },
    ];
    const categories = [];
    for (const cat of categoriesData) {
        const slug = cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        const category = await db_1.default.category.upsert({
            where: { slug },
            update: {},
            create: {
                name: cat.name,
                description: cat.description,
                slug,
            },
        });
        categories.push(category);
    }
    console.log(`[Auto-Seed] ${categories.length} categories populated.`);
    // 3. Create Sample Products
    const productsCount = await db_1.default.product.count();
    if (productsCount === 0) {
        const productsData = [
            {
                title: 'Classic Custom Cotton T-Shirt',
                description: '100% combed ringspun cotton t-shirt. Ideal for custom text or image prints. Ultra-durable double needle collar and sleeve hems.',
                basePrice: 19.99,
                baseImage: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop',
                categorySlug: 't-shirts',
                variants: [
                    { size: 'S', colorName: 'Jet Black', colorHex: '#000000', stock: 15, sku: 'TS-BLK-S' },
                    { size: 'M', colorName: 'Jet Black', colorHex: '#000000', stock: 25, sku: 'TS-BLK-M' },
                    { size: 'L', colorName: 'Jet Black', colorHex: '#000000', stock: 20, sku: 'TS-BLK-L' },
                    { size: 'S', colorName: 'Pure White', colorHex: '#FFFFFF', stock: 3, sku: 'TS-WHT-S' },
                    { size: 'M', colorName: 'Pure White', colorHex: '#FFFFFF', stock: 30, sku: 'TS-WHT-M' },
                ],
            },
            {
                title: 'Custom Fleece Pullover Hoodie',
                description: 'Comfortable premium blend fleece hoodie with adjustable drawstrings and spacious kangaroo pouch pocket. Ideal for personalized back prints.',
                basePrice: 39.99,
                baseImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop',
                categorySlug: 'hoodies',
                variants: [
                    { size: 'M', colorName: 'Ruby Red', colorHex: '#E60000', stock: 15, sku: 'HD-RED-M' },
                    { size: 'L', colorName: 'Ruby Red', colorHex: '#E60000', stock: 10, sku: 'HD-RED-L' },
                    { size: 'M', colorName: 'Jet Black', colorHex: '#000000', stock: 22, sku: 'HD-BLK-M' },
                ],
            },
            {
                title: 'Minimalist White Ceramic Mug',
                description: 'Standard 11oz gloss white ceramic mug. Microwave and dishwasher safe. Ideal for personalized photos, funny quotes, or corporate logos.',
                basePrice: 9.99,
                baseImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop',
                categorySlug: 'coffee-mugs',
                variants: [
                    { size: '11oz', colorName: 'Glossy White', colorHex: '#FFFFFF', stock: 50, sku: 'MG-WHT-11' },
                ],
            },
        ];
        for (const prod of productsData) {
            const category = categories.find((c) => c.slug === prod.categorySlug);
            if (!category)
                continue;
            const product = await db_1.default.product.create({
                data: {
                    title: prod.title,
                    description: prod.description,
                    basePrice: prod.basePrice,
                    baseImage: prod.baseImage,
                    images: [prod.baseImage],
                    categoryId: category.id,
                    isBestSeller: true,
                },
            });
            for (const v of prod.variants) {
                await db_1.default.productVariant.create({
                    data: {
                        productId: product.id,
                        sku: v.sku,
                        size: v.size,
                        colorName: v.colorName,
                        colorHex: v.colorHex,
                        stock: v.stock,
                        price: 0.00,
                    },
                });
            }
        }
        console.log('[Auto-Seed] Products and variants populated.');
    }
    console.log('[Auto-Seed] Auto-seeding completed successfully.');
}
