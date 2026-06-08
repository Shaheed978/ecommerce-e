import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Variant {
  id: string;
  sku: string;
  size: string;
  colorName: string;
  colorHex: string;
  stock: number;
  price: number;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  slug: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  basePrice: number;
  baseImage: string;
  images: string[];
  categoryId: string;
  category: Category;
  variants: Variant[];
  isBestSeller: boolean;
  isNewArrival: boolean;
  avgRating: number;
  reviewsCount: number;
  createdAt: string;
}

interface ProductsState {
  products: Product[];
  categories: Category[];
  searchQuery: string;
  selectedCategory: string; // Category slug
  minPrice: string;
  maxPrice: string;
  selectedSize: string;
  selectedColor: string;
  sortBy: string; // "newest" | "price-asc" | "price-desc"
  isLoading: boolean;
  error: string | null;
}

const initialState: ProductsState = {
  products: [],
  categories: [],
  searchQuery: '',
  selectedCategory: '',
  minPrice: '',
  maxPrice: '',
  selectedSize: '',
  selectedColor: '',
  sortBy: 'newest',
  isLoading: false,
  error: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProductsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setProductsSuccess: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
      state.isLoading = false;
    },
    setCategoriesSuccess: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
    },
    setFilters: (
      state,
      action: PayloadAction<{
        minPrice?: string;
        maxPrice?: string;
        size?: string;
        color?: string;
        sort?: string;
      }>
    ) => {
      if (action.payload.minPrice !== undefined) state.minPrice = action.payload.minPrice;
      if (action.payload.maxPrice !== undefined) state.maxPrice = action.payload.maxPrice;
      if (action.payload.size !== undefined) state.selectedSize = action.payload.size;
      if (action.payload.color !== undefined) state.selectedColor = action.payload.color;
      if (action.payload.sort !== undefined) state.sortBy = action.payload.sort;
    },
    clearFilters: (state) => {
      state.minPrice = '';
      state.maxPrice = '';
      state.selectedSize = '';
      state.selectedColor = '';
      state.selectedCategory = '';
      state.sortBy = 'newest';
      state.searchQuery = '';
    },
    setProductsFailed: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
  },
});

export const {
  setProductsStart,
  setProductsSuccess,
  setCategoriesSuccess,
  setSearchQuery,
  setSelectedCategory,
  setFilters,
  clearFilters,
  setProductsFailed,
} = productsSlice.actions;

export default productsSlice.reducer;
