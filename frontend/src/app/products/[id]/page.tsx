'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { addToCartLocal } from '../../../store/slices/cartSlice';
import { api } from '../../../lib/api';
import {
  Star,
  ShieldCheck,
  Truck,
  Palette,
  ShoppingBag,
  Heart,
  ChevronRight,
  ZoomIn,
} from 'lucide-react';

const MOCK_VARIANTS = [
  { id: 'v1', size: 'S', colorName: 'Jet Black', colorHex: '#000000', stock: 15, price: 0 },
  { id: 'v2', size: 'M', colorName: 'Jet Black', colorHex: '#000000', stock: 25, price: 0 },
  { id: 'v3', size: 'L', colorName: 'Jet Black', colorHex: '#000000', stock: 20, price: 0 },
  { id: 'v4', size: 'S', colorName: 'Pure White', colorHex: '#FFFFFF', stock: 3, price: 0 },
  { id: 'v5', size: 'M', colorName: 'Pure White', colorHex: '#FFFFFF', stock: 30, price: 0 },
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const dispatch = useDispatch();

  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Jet Black');
  const [zoomStyle, setZoomStyle] = useState({ display: 'none', backgroundPosition: '0% 0%' });

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        if (res.data?.success) {
          setProduct(res.data.product);
          setRelated(res.data.related || []);
          setActiveImage(res.data.product.baseImage);
        }
      } catch (err) {
        // Mock fallback
        const mockProduct = {
          id,
          title: id === 'prod_2' ? 'Custom Fleece Pullover Hoodie' : 'Classic Customized Cotton Tee',
          description: 'Designed from ringspun combed organic cotton. Extremely comfortable weight, durable seams, and flatlock cuffs. Excellent base template for designing personalized merchandise.',
          basePrice: id === 'prod_2' ? 39.99 : 19.99,
          baseImage: id === 'prod_2' ? 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop',
          images: [
            id === 'prod_2' ? 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=600&auto=format&fit=crop',
          ],
          category: { name: 'Apparel', slug: 't-shirts' },
          variants: MOCK_VARIANTS,
          avgRating: 4.9,
          reviewsCount: 142,
          reviews: [
            { id: '1', user: { name: 'Adam S.' }, rating: 5, comment: 'Perfect fit. Custom prints hold up in wash. 10/10' },
          ],
        };
        setProduct(mockProduct);
        setActiveImage(mockProduct.baseImage);
      }
    };
    loadProduct();
  }, [id]);

  const handleZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      display: 'block',
      backgroundPosition: `${x}% ${y}%`,
    });
  };

  const handleZoomLeave = () => {
    setZoomStyle({ display: 'none', backgroundPosition: '0% 0%' });
  };

  const handleAddToCart = () => {
    if (!product) return;
    const activeVariant = product.variants?.find(
      (v: any) => v.size === selectedSize && v.colorName === selectedColor
    ) || product.variants?.[0] || { id: 'default_v', sku: 'DF-SKU', price: 0, stock: 50 };

    const unitPrice = activeVariant.price > 0 ? activeVariant.price : product.basePrice;

    const cartItem = {
      id: `cart_${Date.now()}`,
      productId: product.id,
      variantId: activeVariant.id,
      quantity: 1,
      product: {
        id: product.id,
        title: product.title,
        basePrice: product.basePrice,
        baseImage: product.baseImage,
      },
      variant: {
        id: activeVariant.id,
        size: selectedSize,
        colorName: selectedColor,
        colorHex: activeVariant.colorHex || '#000000',
        price: activeVariant.price,
        stock: activeVariant.stock,
        sku: activeVariant.sku,
      },
    };

    dispatch(addToCartLocal(cartItem));
    alert('Standard item added to cart! Proceed to checkout or design customization.');
  };

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-400 font-bold">
        Loading product details...
      </div>
    );
  }

  // Get unique colors from variants
  const uniqueColors = Array.from(new Set(product.variants?.map((v: any) => v.colorName) || [])) as string[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      {/* Breadcrumbs */}
      <div className="text-xs font-semibold text-slate-400 flex items-center gap-1">
        <Link href="/" className="hover:text-slate-600">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/products" className="hover:text-slate-600">Shop Catalog</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-600 capitalize">{product.category.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Image Zoom Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className="border border-slate-100 rounded-3xl overflow-hidden relative cursor-zoom-in bg-white h-[450px] flex items-center justify-center group shadow-sm"
            onMouseMove={handleZoom}
            onMouseLeave={handleZoomLeave}
          >
            {/* Zoom lens box */}
            <div
              className="absolute inset-0 pointer-events-none bg-no-repeat bg-cover z-20 transition-opacity"
              style={{
                ...zoomStyle,
                backgroundImage: `url(${activeImage})`,
              }}
            />
            {/* Main view image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage}
              alt={product.title}
              className="max-h-full max-w-full object-contain pointer-events-none"
            />
            <span className="absolute bottom-4 right-4 bg-slate-900/60 text-white p-2 rounded-xl text-xs backdrop-blur-sm pointer-events-none flex items-center gap-1 font-semibold">
              <ZoomIn className="w-3.5 h-3.5" /> Hover to Zoom
            </span>
          </div>

          {/* Thumbnail list */}
          <div className="flex gap-4">
            {product.images?.map((imgUrl: string, idx: number) => (
              <button
                key={idx}
                onClick={() => setActiveImage(imgUrl)}
                className={`w-20 h-20 border rounded-xl overflow-hidden bg-white p-1 transition-all ${
                  activeImage === imgUrl ? 'border-indigo-600 ring-2 ring-indigo-500/20' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgUrl} alt="thumbnail product" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Specifications & Add Action Node */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              {product.category.name}
            </span>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
              {product.title}
            </h1>
            <div className="flex items-center gap-2">
              <div className="flex text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-xs text-slate-400 font-bold">({product.reviewsCount} verified reviews)</span>
            </div>
          </div>

          <div className="text-3xl font-black text-indigo-600">
            ${product.basePrice.toFixed(2)}
          </div>

          <p className="text-sm text-slate-500 leading-relaxed border-t border-b border-slate-100 py-4">
            {product.description}
          </p>

          {/* Color Selector */}
          {uniqueColors.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Color Variant: {selectedColor}</span>
              <div className="flex gap-2">
                {uniqueColors.map((colName) => {
                  const colHex = product.variants.find((v: any) => v.colorName === colName)?.colorHex || '#000000';
                  return (
                    <button
                      key={colName}
                      onClick={() => setSelectedColor(colName)}
                      className={`w-8 h-8 rounded-full border border-slate-300 transition-transform ${
                        selectedColor === colName ? 'scale-125 ring-2 ring-indigo-500 ring-offset-2' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: colHex }}
                      title={colName}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Size: {selectedSize}</span>
            <div className="flex gap-2">
              {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSelectedSize(sz)}
                  className={`w-10 h-10 rounded-xl font-bold text-xs border flex items-center justify-center transition-all ${
                    selectedSize === sz
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl py-4 font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <ShoppingBag className="w-5 h-5" /> Buy Standard Product
            </button>
            <Link
              href={`/customizer?base=${product.id}`}
              className="flex-1 border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 rounded-2xl py-4 font-extrabold flex items-center justify-center gap-2 transition-all text-center"
            >
              <Palette className="w-5 h-5" /> Customize in Studio
            </Link>
          </div>

          {/* Badges Support */}
          <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100 text-xs font-semibold text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Secure Transactions</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-indigo-600" />
              <span>Real-Time Shipment Updates</span>
            </div>
          </div>
        </div>
      </div>

      {/* Review Submission view */}
      <section className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm space-y-6">
        <h3 className="text-xl font-bold text-slate-900">Verified Reviews ({product.reviewsCount})</h3>
        <div className="space-y-6">
          {product.reviews?.map((rev: any) => (
            <div key={rev.id} className="border-b border-slate-50 pb-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-sm text-slate-800">{rev.user.name}</span>
                <div className="flex text-amber-400 gap-0.5">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 italic">{rev.comment}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
