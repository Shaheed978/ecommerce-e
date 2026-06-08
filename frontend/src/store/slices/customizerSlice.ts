import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface TextItem {
  id: string;
  text: string;
  fontFamily: string;
  color: string;
  fontSize: number;
  x: number;
  y: number;
}

export interface ImageItem {
  id: string;
  url: string; // Base64 data URL or external URL
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

interface CustomizerState {
  productType: 'tshirt' | 'hoodie' | 'mug';
  viewMode: 'front' | 'back'; // front vs back templates (for apparel) or flat vs wrapped (mugs)
  canvasColor: string; // Hex color selector (e.g. black, white, red, blue shirt colors)
  texts: TextItem[];
  images: ImageItem[];
  previewUrl: string | null;
  isLoading: boolean;
}

const initialState: CustomizerState = {
  productType: 'tshirt',
  viewMode: 'front',
  canvasColor: '#FFFFFF',
  texts: [],
  images: [],
  previewUrl: null,
  isLoading: false,
};

const customizerSlice = createSlice({
  name: 'customizer',
  initialState,
  reducers: {
    setProductType: (state, action: PayloadAction<'tshirt' | 'hoodie' | 'mug'>) => {
      state.productType = action.payload;
      // reset specific overlays when changing categories
      state.texts = [];
      state.images = [];
      state.previewUrl = null;
      if (action.payload === 'mug') {
        state.viewMode = 'front'; // mugs only have wrap-around template views
      }
    },
    setViewMode: (state, action: PayloadAction<'front' | 'back'>) => {
      state.viewMode = action.payload;
    },
    setCanvasColor: (state, action: PayloadAction<string>) => {
      state.canvasColor = action.payload;
    },
    addTextItem: (state, action: PayloadAction<TextItem>) => {
      state.texts.push(action.payload);
    },
    updateTextItem: (state, action: PayloadAction<{ id: string; text?: string; fontFamily?: string; color?: string; fontSize?: number; x?: number; y?: number }>) => {
      const idx = state.texts.findIndex(t => t.id === action.payload.id);
      if (idx !== -1) {
        state.texts[idx] = { ...state.texts[idx], ...action.payload };
      }
    },
    removeTextItem: (state, action: PayloadAction<string>) => {
      state.texts = state.texts.filter(t => t.id !== action.payload);
    },
    addImageItem: (state, action: PayloadAction<ImageItem>) => {
      state.images.push(action.payload);
    },
    updateImageItem: (state, action: PayloadAction<{ id: string; x?: number; y?: number; scale?: number; rotation?: number }>) => {
      const idx = state.images.findIndex(img => img.id === action.payload.id);
      if (idx !== -1) {
        state.images[idx] = { ...state.images[idx], ...action.payload };
      }
    },
    removeImageItem: (state, action: PayloadAction<string>) => {
      state.images = state.images.filter(img => img.id !== action.payload);
    },
    setPreviewUrl: (state, action: PayloadAction<string | null>) => {
      state.previewUrl = action.payload;
    },
    clearDesign: (state) => {
      state.texts = [];
      state.images = [];
      state.previewUrl = null;
    },
  },
});

export const {
  setProductType,
  setViewMode,
  setCanvasColor,
  addTextItem,
  updateTextItem,
  removeTextItem,
  addImageItem,
  updateImageItem,
  removeImageItem,
  setPreviewUrl,
  clearDesign,
} = customizerSlice.actions;

export default customizerSlice.reducer;
