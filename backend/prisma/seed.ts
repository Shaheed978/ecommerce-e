import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Default Admin User
  const adminEmail = 'admin@printstyle.com';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin@123', 12);
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: 'PrintStyle System Admin',
        role: 'ADMIN',
        emailVerified: true,
      },
    });
    console.log(`Created default Admin user: ${admin.email}`);
  } else {
    console.log('Admin user already exists.');
  }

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
    const category = await prisma.category.upsert({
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
  console.log(`Seeded ${categories.length} product categories.`);

  // 3. Create Sample Products & Variants
  const productsData = [
    {
      title: 'Classic Custom Cotton T-Shirt',
      description: '100% combed ringspun cotton t-shirt. Ideal for custom text or image prints. Ultra-durable double needle collar and sleeve hems.',
      basePrice: 19.99,
      baseImage: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop',
      categorySlug: 't-shirts',
      isBestSeller: true,
      isNewArrival: false,
      variants: [
        { size: 'S', colorName: 'Jet Black', colorHex: '#000000', stock: 15, sku: 'TS-BLK-S' },
        { size: 'M', colorName: 'Jet Black', colorHex: '#000000', stock: 25, sku: 'TS-BLK-M' },
        { size: 'L', colorName: 'Jet Black', colorHex: '#000000', stock: 20, sku: 'TS-BLK-L' },
        { size: 'XL', colorName: 'Jet Black', colorHex: '#000000', stock: 8, sku: 'TS-BLK-XL' },
        { size: 'S', colorName: 'Pure White', colorHex: '#FFFFFF', stock: 3, sku: 'TS-WHT-S' }, // Low Stock Alert
        { size: 'M', colorName: 'Pure White', colorHex: '#FFFFFF', stock: 30, sku: 'TS-WHT-M' },
        { size: 'L', colorName: 'Pure White', colorHex: '#FFFFFF', stock: 12, sku: 'TS-WHT-L' },
        { size: 'M', colorName: 'Royal Blue', colorHex: '#4169E1', stock: 18, sku: 'TS-BLU-M' },
        { size: 'L', colorName: 'Royal Blue', colorHex: '#4169E1', stock: 14, sku: 'TS-BLU-L' },
      ],
    },
    {
      title: 'Retro Oversized Streetwear Tee',
      description: 'Heavyweight oversized drop shoulder fit. Perfect for streetwear brands and custom large graphic designs.',
      basePrice: 24.99,
      baseImage: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600&auto=format&fit=crop',
      categorySlug: 'oversized-t-shirts',
      isBestSeller: false,
      isNewArrival: true,
      variants: [
        { size: 'M', colorName: 'Carbon Grey', colorHex: '#555555', stock: 20, sku: 'OVS-GRY-M' },
        { size: 'L', colorName: 'Carbon Grey', colorHex: '#555555', stock: 15, sku: 'OVS-GRY-L' },
        { size: 'XL', colorName: 'Carbon Grey', colorHex: '#555555', stock: 2, sku: 'OVS-GRY-XL' }, // Low Stock Alert
        { size: 'M', colorName: 'Acid Wash Black', colorHex: '#1C1C1C', stock: 10, sku: 'OVS-AWB-M' },
        { size: 'L', colorName: 'Acid Wash Black', colorHex: '#1C1C1C', stock: 12, sku: 'OVS-AWB-L' },
      ],
    },
    {
      title: 'Custom Fleece Pullover Hoodie',
      description: 'Comfortable premium blend fleece hoodie with adjustable drawstrings and spacious kangaroo pouch pocket. Ideal for personalized back prints.',
      basePrice: 39.99,
      baseImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop',
      categorySlug: 'hoodies',
      isBestSeller: true,
      isNewArrival: false,
      variants: [
        { size: 'M', colorName: 'Ruby Red', colorHex: '#E60000', stock: 15, sku: 'HD-RED-M' },
        { size: 'L', colorName: 'Ruby Red', colorHex: '#E60000', stock: 10, sku: 'HD-RED-L' },
        { size: 'XL', colorName: 'Ruby Red', colorHex: '#E60000', stock: 12, sku: 'HD-RED-XL' },
        { size: 'M', colorName: 'Jet Black', colorHex: '#000000', stock: 22, sku: 'HD-BLK-M' },
        { size: 'L', colorName: 'Jet Black', colorHex: '#000000', stock: 35, sku: 'HD-BLK-L' },
      ],
    },
    {
      title: 'Minimalist White Ceramic Mug',
      description: 'Standard 11oz gloss white ceramic mug. Microwave and dishwasher safe. Ideal for personalized photos, funny quotes, or corporate logos.',
      basePrice: 9.99,
      baseImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop',
      categorySlug: 'coffee-mugs',
      isBestSeller: true,
      isNewArrival: false,
      variants: [
        { size: '11oz', colorName: 'Glossy White', colorHex: '#FFFFFF', stock: 50, sku: 'MG-WHT-11' },
      ],
    },
    {
      title: 'Heat Activated Color Changing Magic Mug',
      description: 'Appears as a simple black mug until filled with a hot beverage, revealing your custom embedded photo or message in vibrant color details.',
      basePrice: 14.99,
      baseImage: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=600&auto=format&fit=crop',
      categorySlug: 'magic-mugs',
      isBestSeller: false,
      isNewArrival: true,
      variants: [
        { size: '11oz', colorName: 'Magic Black', colorHex: '#0B0B0B', stock: 30, sku: 'MG-MAG-11' },
      ],
    },
  ];

  for (const prod of productsData) {
    const category = categories.find((c) => c.slug === prod.categorySlug);
    if (!category) continue;

    const product = await prisma.product.create({
      data: {
        title: prod.title,
        description: prod.description,
        basePrice: prod.basePrice,
        baseImage: prod.baseImage,
        images: [prod.baseImage, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=600&auto=format&fit=crop'],
        categoryId: category.id,
        isBestSeller: prod.isBestSeller,
        isNewArrival: prod.isNewArrival,
      },
    });

    // Create variants
    for (const v of prod.variants) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          sku: v.sku,
          size: v.size,
          colorName: v.colorName,
          colorHex: v.colorHex,
          stock: v.stock,
          price: 0.00, // variant-specific override (0 means default basePrice)
        },
      });
    }

    // Add 1 sample review per product
    await prisma.review.create({
      data: {
        userId: (await prisma.user.findFirst())!.id,
        productId: product.id,
        rating: 5,
        comment: 'Outstanding quality and the prints hold up amazingly in the wash!',
        isApproved: true,
      },
    });
  }
  console.log('Sample products, variants, and reviews seeded.');

  // 4. Create Coupons
  const couponsData = [
    { code: 'WELCOME10', discountType: 'PERCENTAGE' as const, discountValue: 10, expiry: 30 },
    { code: 'FLASHSALE20', discountType: 'PERCENTAGE' as const, discountValue: 20, expiry: 5 },
    { code: 'SAVE15', discountType: 'FIXED' as const, discountValue: 15, expiry: 15 },
  ];

  for (const c of couponsData) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + c.expiry);

    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: {
        code: c.code,
        discountType: c.discountType,
        discountValue: c.discountValue,
        expiryDate,
        active: true,
        usageLimit: 100,
      },
    });
  }
  console.log('Seeded promotional discount coupons.');

  console.log('Database seeding successfully finished!');
}

main()
  .catch((e) => {
    console.error('Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
