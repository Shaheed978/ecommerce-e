import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  designConfigJson?: string | null;
  designUrl?: string | null;
  product: {
    id: string;
    title: string;
    basePrice: number;
    baseImage: string;
  };
  variant: {
    id: string;
    size: string;
    colorName: string;
    colorHex: string;
    price: number;
    stock: number;
    sku: string;
  };
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  discountAmount: number;
  shippingCarrier: string;
  shippingFee: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  couponCode: null,
  discountAmount: 0,
  shippingCarrier: 'Standard',
  shippingFee: 5.99,
  isLoading: false,
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setCartItems: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
      state.isLoading = false;
    },
    addToCartLocal: (state, action: PayloadAction<CartItem>) => {
      const existingIdx = state.items.findIndex(
        (i) =>
          i.productId === action.payload.productId &&
          i.variantId === action.payload.variantId &&
          i.designConfigJson === action.payload.designConfigJson
      );
      if (existingIdx !== -1) {
        state.items[existingIdx].quantity += action.payload.quantity;
      } else {
        state.items.push(action.payload);
      }
      state.isLoading = false;
    },
    updateCartItemLocal: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const idx = state.items.findIndex((i) => i.id === action.payload.id);
      if (idx !== -1) {
        if (action.payload.quantity <= 0) {
          state.items.splice(idx, 1);
        } else {
          state.items[idx].quantity = action.payload.quantity;
        }
      }
    },
    removeFromCartLocal: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    applyCouponLocal: (state, action: PayloadAction<{ code: string; discount: number }>) => {
      state.couponCode = action.payload.code;
      state.discountAmount = action.payload.discount;
    },
    removeCouponLocal: (state) => {
      state.couponCode = null;
      state.discountAmount = 0;
    },
    setShippingLocal: (state, action: PayloadAction<{ carrier: string; fee: number }>) => {
      state.shippingCarrier = action.payload.carrier;
      state.shippingFee = action.payload.fee;
    },
    clearCartLocal: (state) => {
      state.items = [];
      state.couponCode = null;
      state.discountAmount = 0;
      state.shippingFee = 5.99;
    },
    setCartFailed: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
  },
});

export const {
  setCartStart,
  setCartItems,
  addToCartLocal,
  updateCartItemLocal,
  removeFromCartLocal,
  applyCouponLocal,
  removeCouponLocal,
  setShippingLocal,
  clearCartLocal,
  setCartFailed,
} = cartSlice.actions;

export default cartSlice.reducer;
