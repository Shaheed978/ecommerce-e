'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { setProductsSuccess, setCategoriesSuccess } from '../../store/slices/productsSlice';
import { api } from '../../lib/api';
import {
  Filter,
  Search,
  Star,
  SlidersHorizontal,
  ChevronRight,
  Heart,
  ShoppingBag,
} from 'lucide-react';

const STATIC_PRODUCTS = [
  {
    id: 'prod_1',
    title: 'Classic Customized Cotton Tee',
    basePrice: 19.99,
    baseImage: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop',
    category: { name: 'T-Shirts', slug: 't-shirts' },
    isBestSeller: true,
    isNewArrival: false,
    avgRating: 4.9,
    reviewsCount: 142,
  },
  {
    id: 'prod_2',
    title: 'Custom Fleece Pullover Hoodie',
    basePrice: 39.99,
    baseImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop',
    category: { name: 'Hoodies', slug: 'hoodies' },
    isBestSeller: true,
    isNewArrival: false,
    avgRating: 4.8,
    reviewsCount: 98,
  },
  {
    id: 'prod_3',
    title: 'Color Changing Magic Mug',
    basePrice: 14.99,
    baseImage: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=600&auto=format&fit=crop',
    category: { name: 'Magic Mugs', slug: 'magic-mugs' },
    isBestSeller: false,
    isNewArrival: true,
    avgRating: 4.7,
    reviewsCount: 64,
  },
  {
    id: 'prod_4',
    title: 'Minimalist Ceramic Coffee Mug',
    basePrice: 9.99,
    baseImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop',
    category: { name: 'Coffee Mugs', slug: 'coffee-mugs' },
    isBestSeller: false,
    isNewArrival: false,
    avgRating: 4.9,
    reviewsCount: 12,
  },
  {
    id: 'prod_5',
    title: 'Retro Oversized Streetwear Tee',
    basePrice: 24.99,
    baseImage: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600&auto=format&fit=crop',
    category: { name: 'Oversized T-Shirts', slug: 'oversized-t-shirts' },
    isBestSeller: false,
    isNewArrival: true,
    avgRating: 4.6,
    reviewsCount: 37,
  },
];

const STATIC_CATEGORIES = [
  { id: '1', name: 'T-Shirts', slug: 't-shirts' },
  { id: '2', name: 'Oversized T-Shirts', slug: 'oversized-t-shirts' },
  { id: '3', name: 'Hoodies', slug: 'hoodies' },
  { id: '4', name: 'Coffee Mugs', slug: 'coffee-mugs' },
  { id: '5', name: 'Magic Mugs', slug: 'magic-mugs' },
];

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const { products, categories } = useSelector((state: RootState) => state.products);

  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || '');
  const [searchVal, setSearchVal] = useState(searchParams.get('search') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Load products from API
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const queryParams = new URLSearchParams();
        if (activeCategory) queryParams.append('category', activeCategory);
        if (searchVal) queryParams.append('search', searchVal);
        if (minPrice) queryParams.append('minPrice', minPrice);
        if (maxPrice) queryParams.append('maxPrice', maxPrice);
        if (selectedSize) queryParams.append('size', selectedSize);
        if (selectedColor) queryParams.append('color', selectedColor);
        queryParams.append('sort', sortBy);

        const res = await api.get(`/products?${queryParams.toString()}`);
        if (res.data?.success) {
          dispatch(setProductsSuccess(res.data.products));
        }
      } catch (err) {
        console.warn('API error, falling back to static products configuration.');
        dispatch(setProductsSuccess(STATIC_PRODUCTS as any));
      }
    };

    fetchCatalog();
  }, [dispatch, activeCategory, searchVal, minPrice, maxPrice, selectedSize, selectedColor, sortBy]);

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/products/categories');
        if (res.data?.success) {
          dispatch(setCategoriesSuccess(res.data.categories));
        }
      } catch (err) {
        dispatch(setCategoriesSuccess(STATIC_CATEGORIES));
      }
    };
    fetchCategories();
  }, [dispatch]);

  const handleResetFilters = () => {
    setActiveCategory('');
    setSearchVal('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedSize('');
    setSelectedColor('');
    setSortBy('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb / Page Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Merchandise Catalog</h1>
          <p className="text-slate-500 text-sm mt-1 flex items-center gap-1">
            Shop <ChevronRight className="w-3.5 h-3.5 text-slate-400" /> Catalog
            {activeCategory && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-indigo-600 font-bold capitalize">{activeCategory.replace('-', ' ')}</span>
              </>
            )}
          </p>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sort By</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="newest">New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3 bg-white border border-slate-100 rounded-2xl p-6 shadow-xl shadow-slate-100/50 flex flex-col gap-6 h-fit">
          <div className="flex justify-between items-center border-b border-slate-50 pb-3">
            <span className="font-bold text-slate-900 flex items-center gap-1.5 text-sm uppercase tracking-wider">
              <Filter className="w-4 h-4 text-slate-500" /> Filters
            </span>
            <button
              onClick={handleResetFilters}
              className="text-indigo-600 hover:text-indigo-800 text-xs font-bold"
            >
              Reset All
            </button>
          </div>

          {/* Search Sub-Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Keyword Search</label>
            <div className="relative">
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Ex: magic mug..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-8 py-2 text-xs focus:ring-2 focus:ring-indigo-500/20 outline-none"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5" />
            </div>
          </div>

          {/* Category List Filters */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Categories</label>
            <div className="flex flex-col gap-1 text-xs font-medium text-slate-600">
              <button
                onClick={() => setActiveCategory('')}
                className={`text-left px-2.5 py-2 rounded-xl transition-all ${
                  activeCategory === '' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'hover:bg-slate-50'
                }`}
              >
                All Merchandise
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`text-left px-2.5 py-2 rounded-xl transition-all ${
                    activeCategory === cat.slug ? 'bg-indigo-50 text-indigo-700 font-bold' : 'hover:bg-slate-50'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Price Range ($)</label>
            <div className="flex gap-2 items-center text-xs">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 outline-none text-center"
              />
              <span className="text-slate-300">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 outline-none text-center"
              />
            </div>
          </div>

          {/* Sizes Filters */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Apparel Size</label>
            <div className="flex flex-wrap gap-1.5">
              {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSelectedSize(selectedSize === sz ? '' : sz)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold border flex items-center justify-center transition-all ${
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
        </aside>

        {/* Product Cards Grid */}
        <main className="lg:col-span-9 space-y-6">
          {products.length === 0 ? (
            <div className="bg-white border border-slate-100 rounded-2xl p-16 text-center shadow-sm">
              <span className="text-slate-400 font-bold block text-lg mb-1">No products match filters</span>
              <p className="text-slate-400 text-sm">Try widening your search terms or resetting categories.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-slate-200 transition-all flex flex-col group"
                >
                  <div className="h-60 relative overflow-hidden bg-slate-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.baseImage}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <button className="absolute top-3 right-3 p-1.5 bg-white/80 text-slate-500 hover:text-red-500 hover:bg-white rounded-lg backdrop-blur-sm shadow-sm transition-all">
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider">
                        {p.category.name}
                      </span>
                      <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors text-sm sm:text-base line-clamp-1 mt-0.5">
                        {p.title}
                      </h3>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-current" />
                          ))}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">({p.reviewsCount || 0})</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                      <span className="text-indigo-600 font-black text-base">${p.basePrice}</span>
                      <Link
                        href={`/products/${p.id}`}
                        className="text-xs bg-slate-900 hover:bg-indigo-600 text-white rounded-xl py-2 px-3 transition-colors flex items-center gap-1 font-bold"
                      >
                        Customize <ShoppingBag className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
