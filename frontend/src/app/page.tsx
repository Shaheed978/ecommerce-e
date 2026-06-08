'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Palette,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  Truck,
  Heart,
  Star,
  Instagram,
  ShoppingBag,
} from 'lucide-react';

const FEATURED_COLLECTIONS = [
  {
    title: 'Custom T-Shirts',
    desc: 'Soft cotton crewnecks, oversized fits, and collared polos.',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop',
    link: '/products?category=t-shirts',
  },
  {
    title: 'Warm Hoodies & Sweats',
    desc: 'Cozy heavy-blend fleece hoodies and comfy crewneck sweatshirts.',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop',
    link: '/products?category=hoodies',
  },
  {
    title: 'Personalized Mugs',
    desc: 'Glossy ceramic, color changing magic mugs, and personalized wraps.',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop',
    link: '/products?category=coffee-mugs',
  },
];

const BEST_SELLERS = [
  {
    id: 'prod_1',
    title: 'Classic Customized Cotton Tee',
    price: 19.99,
    rating: 5,
    reviews: 142,
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=400&auto=format&fit=crop',
    link: '/products/prod_1',
  },
  {
    id: 'prod_2',
    title: 'Custom Fleece Pullover Hoodie',
    price: 39.99,
    rating: 4.9,
    reviews: 98,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=400&auto=format&fit=crop',
    link: '/products/prod_2',
  },
  {
    id: 'prod_3',
    title: 'Heat Activated Magic Mug',
    price: 14.99,
    rating: 4.8,
    reviews: 64,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=400&auto=format&fit=crop',
    link: '/products/prod_3',
  },
];

const TESTIMONIALS = [
  {
    name: 'Sarah Jenkins',
    role: 'Creative Director',
    stars: 5,
    comment: 'The live canvas tool was incredibly intuitive! Uploaded our company logo, adjusted font size, and the printed polo shirts arrived looking incredibly premium.',
  },
  {
    name: 'David Miller',
    role: 'Merchandiser',
    stars: 5,
    comment: 'Magic Mugs were a massive hit for our corporate gifts! The heat activation works perfectly and looks state-of-the-art. Free shipping arrived in 3 days.',
  },
];

export default function Home() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section */}
      <section className="relative bg-slate-900 overflow-hidden min-h-[600px] flex items-center">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#312e81,transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,#4338ca,transparent_45%)]" />
        <div className="absolute inset-0 bg-slate-950/40" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 py-16 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <span className="inline-flex items-center gap-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> High-Quality Merchandise Customizer
            </span>
            <h1 className="text-4xl sm:text-6xl font-black text-white leading-tight">
              Design Your Style<br />
              <span className="text-indigo-400">Order Custom Prints.</span>
            </h1>
            <p className="text-lg text-slate-300 max-w-xl mx-auto lg:mx-0">
              Create unique customized T-shirts, premium fleeced hoodies, magic color-changing mugs, and corporate team gifts with our interactive Design Studio.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                href="/customizer"
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8 py-4 font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all hover:scale-105"
              >
                <Palette className="w-5 h-5" /> Start Customizing
              </Link>
              <Link
                href="/products"
                className="bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-xl px-8 py-4 font-bold flex items-center justify-center gap-2 transition-all hover:scale-105"
              >
                Browse Catalog <ArrowRight className="w-4.5 h-4.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 hidden lg:flex justify-center">
            {/* Visual Customization mockup */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 w-80 shadow-2xl backdrop-blur-md relative transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <span className="absolute -top-3 -left-3 bg-indigo-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-lg">
                Studio View
              </span>
              {/* Product graphic mockup */}
              <div className="bg-slate-950 rounded-2xl h-80 flex items-center justify-center relative overflow-hidden">
                {/* Image placeholder */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=400&auto=format&fit=crop"
                  alt="t-shirt base template"
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute border-2 border-dashed border-indigo-400/40 w-32 h-44 flex items-center justify-center">
                  <div className="bg-white/95 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-black uppercase shadow-lg shadow-black/25">
                    Your Logo Here
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Value Propositions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col items-center">
          <span className="p-3 bg-indigo-50 text-indigo-600 rounded-xl mb-4">
            <Award className="w-6 h-6" />
          </span>
          <h3 className="font-bold text-slate-900 text-lg">Premium Grade Cotton</h3>
          <p className="text-slate-500 text-sm mt-2">
            Combed ring-spun cotton and high-density ceramic mugs designed to withstand regular washing.
          </p>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col items-center">
          <span className="p-3 bg-indigo-50 text-indigo-600 rounded-xl mb-4">
            <Palette className="w-6 h-6" />
          </span>
          <h3 className="font-bold text-slate-900 text-lg">Vibrant Graphic Prints</h3>
          <p className="text-slate-500 text-sm mt-2">
            Direct-to-garment (DTG) laser ink injection producing vivid color resolutions that won&apos;t crack.
          </p>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col items-center">
          <span className="p-3 bg-indigo-50 text-indigo-600 rounded-xl mb-4">
            <Truck className="w-6 h-6" />
          </span>
          <h3 className="font-bold text-slate-900 text-lg">Fast Real-Time Shipping</h3>
          <p className="text-slate-500 text-sm mt-2">
            Locally printed and shipped directly to your door with real-time route status tracking codes.
          </p>
        </div>
      </section>

      {/* 3. Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-md mx-auto space-y-2">
          <h2 className="text-3xl font-black tracking-tight text-slate-900">Featured Collections</h2>
          <p className="text-slate-500 text-sm">
            Choose from a wide variety of base apparel or drinkware items.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {FEATURED_COLLECTIONS.map((c) => (
            <div
              key={c.title}
              className="group bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="h-64 relative overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.image}
                  alt={c.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-6 space-y-4 flex-1 flex flex-col">
                <h3 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">
                  {c.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed flex-1">
                  {c.desc}
                </p>
                <Link
                  href={c.link}
                  className="text-indigo-600 hover:text-indigo-800 text-sm font-bold flex items-center gap-1.5"
                >
                  Configure Collection <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Best Sellers / Trending Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 bg-indigo-50/30 rounded-3xl py-12 border border-slate-100">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-1.5">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              Trending Apparel & Merchandise
            </h2>
            <p className="text-slate-500 text-sm">
              Popular designs chosen by customers this week.
            </p>
          </div>
          <Link href="/products" className="text-indigo-600 hover:text-indigo-800 text-sm font-bold">
            Shop All Products
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {BEST_SELLERS.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col group"
            >
              <div className="h-64 relative bg-slate-50 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <button className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-white text-slate-600 hover:text-red-500 rounded-xl backdrop-blur-sm transition-all shadow-sm">
                  <Heart className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors text-sm sm:text-base line-clamp-1">
                    {p.title}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">({p.reviews} reviews)</span>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                  <span className="text-indigo-600 font-extrabold text-lg">${p.price}</span>
                  <Link
                    href={p.link}
                    className="p-2 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Customer Testimonials */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-6">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          Happy Customers
        </span>
        <h2 className="text-3xl font-black text-slate-900">What designers are saying</h2>

        <div className="bg-white border border-slate-100 rounded-3xl p-8 sm:p-12 shadow-xl shadow-slate-100/50 space-y-6 relative">
          <div className="flex justify-center text-amber-400 gap-1">
            {[...Array(TESTIMONIALS[activeTestimonial].stars)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-current" />
            ))}
          </div>
          <p className="text-slate-600 text-base sm:text-lg italic leading-relaxed">
            &ldquo;{TESTIMONIALS[activeTestimonial].comment}&rdquo;
          </p>
          <div>
            <h4 className="font-bold text-slate-900">{TESTIMONIALS[activeTestimonial].name}</h4>
            <span className="text-xs text-slate-400">{TESTIMONIALS[activeTestimonial].role}</span>
          </div>

          <div className="flex justify-center gap-2 pt-4">
            {TESTIMONIALS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTestimonial(idx)}
                className={`w-2 h-2 rounded-full transition-all ${
                  activeTestimonial === idx ? 'bg-indigo-600 w-6' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Instagram Mock Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black text-slate-900 flex items-center justify-center gap-2">
            <Instagram className="w-6 h-6 text-indigo-600" />
            #PrintStyleGallery
          </h2>
          <p className="text-slate-500 text-sm">
            Tag us in your custom creations to get featured on our gallery grid.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=300&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=300&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=300&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=300&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=300&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=300&auto=format&fit=crop',
          ].map((url, i) => (
            <div
              key={i}
              className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 group cursor-pointer shadow-sm hover:shadow-md transition-all"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt="instagram item mockup"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Heart className="w-5 h-5 text-white fill-current animate-bounce" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
