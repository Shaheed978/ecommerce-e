import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUB_ADMIN';
  twoFactorEnabled: boolean;
}

export interface Address {
  id: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phoneNumber: string;
  isDefault: boolean;
}

interface AuthState {
  user: User | null;
  addresses: Address[];
  token: string | null;
  isLoading: boolean;
  error: string | null;
  twoFactorRequired: boolean;
  twoFactorUserId: string | null;
}

const initialState: AuthState = {
  user: null,
  addresses: [],
  token: null,
  isLoading: false,
  error: null,
  twoFactorRequired: false,
  twoFactorUserId: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setAuthSuccess: (state, action: PayloadAction<{ user: User; token?: string }>) => {
      state.user = action.payload.user;
      state.isLoading = false;
      state.error = null;
      state.twoFactorRequired = false;
      state.twoFactorUserId = null;
    },
    setAuthFailed: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    set2FARequired: (state, action: PayloadAction<{ userId: string }>) => {
      state.isLoading = false;
      state.twoFactorRequired = true;
      state.twoFactorUserId = action.payload.userId;
    },
    setAddresses: (state, action: PayloadAction<Address[]>) => {
      state.addresses = action.payload;
    },
    addAddressSuccess: (state, action: PayloadAction<Address>) => {
      if (action.payload.isDefault) {
        state.addresses = state.addresses.map(addr => ({ ...addr, isDefault: false }));
      }
      state.addresses.push(action.payload);
    },
    logoutSuccess: (state) => {
      state.user = null;
      state.addresses = [];
      state.token = null;
      state.twoFactorRequired = false;
      state.twoFactorUserId = null;
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setAuthStart,
  setAuthSuccess,
  setAuthFailed,
  set2FARequired,
  setAddresses,
  addAddressSuccess,
  logoutSuccess,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;
