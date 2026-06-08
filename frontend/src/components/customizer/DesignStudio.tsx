'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import {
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
  TextItem,
  ImageItem,
} from '../../store/slices/customizerSlice';
import { addToCartLocal } from '../../store/slices/cartSlice';
import {
  Type,
  Image as ImageIcon,
  Trash2,
  Undo,
  RotateCcw,
  Sparkles,
  Layers,
  ArrowRight,
  Upload,
  Plus,
} from 'lucide-react';

const FONT_OPTIONS = [
  { name: 'Modern Inter', value: 'var(--font-inter), sans-serif' },
  { name: 'Bold Impact', value: 'Impact, sans-serif' },
  { name: 'Elegant Serif', value: 'Playfair Display, Georgia, serif' },
  { name: 'Casual Comic', value: 'Comic Sans MS, cursive' },
  { name: 'Retro Monospace', value: 'Courier New, monospace' },
];

const SHIRT_COLORS = [
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Deep Black', hex: '#111827' },
  { name: 'Royal Blue', hex: '#1E40AF' },
  { name: 'Ruby Red', hex: '#991B1B' },
  { name: 'Carbon Grey', hex: '#4B5563' },
];

export default function DesignStudio() {
  const dispatch = useDispatch();
  const designState = useSelector((state: RootState) => state.customizer);
  
  const [inputText, setInputText] = useState('');
  const [selectedFont, setSelectedFont] = useState(FONT_OPTIONS[0].value);
  const [textColor, setTextColor] = useState('#000000');
  const [fontSize, setFontSize] = useState(24);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Dragging and positioning states
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Reset design on mount
  useEffect(() => {
    dispatch(clearDesign());
  }, [dispatch]);

  const handleAddText = () => {
    if (!inputText.trim()) return;
    const newItem: TextItem = {
      id: `text_${Date.now()}`,
      text: inputText,
      fontFamily: selectedFont,
      color: textColor,
      fontSize: fontSize,
      x: 100,
      y: 150,
    };
    dispatch(addTextItem(newItem));
    setInputText('');
    setSelectedItemId(newItem.id);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const newItem: ImageItem = {
          id: `image_${Date.now()}`,
          url: event.target.result as string,
          x: 100,
          y: 100,
          scale: 1,
          rotation: 0,
        };
        dispatch(addImageItem(newItem));
        setSelectedItemId(newItem.id);
      }
    };
    reader.readAsDataURL(file);
  };

  // Draggable node event handlers
  const handleMouseDown = (e: React.MouseEvent, id: string, x: number, y: number) => {
    e.stopPropagation();
    setSelectedItemId(id);
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - x,
      y: e.clientY - y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedItemId || !canvasRef.current) return;

    const bounds = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(0, Math.min(bounds.width - 80, e.clientX - dragOffset.x));
    const newY = Math.max(0, Math.min(bounds.height - 40, e.clientY - dragOffset.y));

    if (selectedItemId.startsWith('text_')) {
      dispatch(updateTextItem({ id: selectedItemId, x: newX, y: newY }));
    } else if (selectedItemId.startsWith('image_')) {
      dispatch(updateImageItem({ id: selectedItemId, x: newX, y: newY }));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleDeleteItem = (id: string) => {
    if (id.startsWith('text_')) {
      dispatch(removeTextItem(id));
    } else {
      dispatch(removeImageItem(id));
    }
    if (selectedItemId === id) {
      setSelectedItemId(null);
    }
  };

  const handleSaveToCart = () => {
    // Compile variant based on choice
    const isApparel = designState.productType !== 'mug';
    const variantId = isApparel ? 'v_tshirt_blk_m_mock' : 'v_mug_wht_mock';
    const title = `Customized PrintStyle ${designState.productType.toUpperCase()}`;
    const basePrice = designState.productType === 'tshirt' ? 24.99 : designState.productType === 'hoodie' ? 44.99 : 14.99;

    const cartItem = {
      id: `cart_${Date.now()}`,
      productId: `prod_${designState.productType}`,
      variantId,
      quantity: 1,
      designConfigJson: JSON.stringify({
        texts: designState.texts,
        images: designState.images.map(img => ({ id: img.id, x: img.x, y: img.y, scale: img.scale })),
        color: designState.canvasColor,
        viewMode: designState.viewMode,
      }),
      designUrl: designState.images[0]?.url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop',
      product: {
        id: `prod_${designState.productType}`,
        title,
        basePrice,
        baseImage: designState.productType === 'tshirt' ? 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop' : 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop',
      },
      variant: {
        id: variantId,
        size: 'M',
        colorName: designState.canvasColor === '#FFFFFF' ? 'White' : 'Custom Color',
        colorHex: designState.canvasColor,
        price: 0,
        stock: 50,
        sku: `CUST-${designState.productType.toUpperCase()}-M`,
      },
    };

    dispatch(addToCartLocal(cartItem));
    alert('Design saved! Added customized item to cart.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto px-4 py-8">
      {/* Studio Configuration Side Panel */}
      <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 shadow-xl shadow-slate-100/50 flex flex-col gap-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Design Studio
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Personalize hoodies, shirts, or mugs with live graphics.
          </p>
        </div>

        {/* 1. Base Product Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Select Merchandise Base
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['tshirt', 'hoodie', 'mug'] as const).map((type) => (
              <button
                key={type}
                onClick={() => dispatch(setProductType(type))}
                className={`py-3 px-2 rounded-xl text-xs font-semibold capitalize border transition-all ${
                  designState.productType === type
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-bold'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {type === 'tshirt' ? 'T-Shirt' : type}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Color selection */}
        {designState.productType !== 'mug' && (
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Fabric Color
            </label>
            <div className="flex gap-3">
              {SHIRT_COLORS.map((col) => (
                <button
                  key={col.hex}
                  onClick={() => dispatch(setCanvasColor(col.hex))}
                  title={col.name}
                  className={`w-8 h-8 rounded-full border border-slate-300 transition-transform ${
                    designState.canvasColor === col.hex ? 'scale-125 ring-2 ring-indigo-500 ring-offset-2' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: col.hex }}
                />
              ))}
            </div>
          </div>
        )}

        {/* 3. Text Designer Area */}
        <div className="border-t border-slate-100 pt-5 space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Type className="w-4 h-4 text-slate-400" /> Add Custom Text
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your slogan here..."
              className="flex-1 px-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
            <button
              onClick={handleAddText}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 text-sm font-semibold flex items-center gap-1 transition-all"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          {inputText && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <span className="text-[10px] text-slate-400 block mb-1">Font Family</span>
                <select
                  value={selectedFont}
                  onChange={(e) => setSelectedFont(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block mb-1">Text Color</span>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-full h-8 border border-slate-200 rounded-lg p-0.5 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* 4. Graphic Upload Area */}
        <div className="border-t border-slate-100 pt-5 space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-slate-400" /> Upload Graphics (PNG/JPG)
          </label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-50 hover:bg-indigo-50/20"
          >
            <Upload className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
            <span className="text-xs font-medium text-slate-600 block">Click to upload photo</span>
            <span className="text-[10px] text-slate-400">transparent png works best</span>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
          </div>
        </div>

        {/* Active Overlay Adjustments */}
        {selectedItemId && (
          <div className="border-t border-slate-100 pt-5 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Selected Item Settings</span>
            <button
              onClick={() => handleDeleteItem(selectedItemId)}
              className="text-red-500 hover:text-red-700 flex items-center gap-1 text-xs font-medium"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove Selected
            </button>
          </div>
        )}

        <button
          onClick={handleSaveToCart}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2 mt-auto transition-colors"
        >
          Save Design & Add to Cart
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive Canvas Rendering Area */}
      <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-50 border border-slate-100 rounded-2xl p-8 shadow-inner relative min-h-[500px]">
        {/* Apparel Front/Back Switch Controls */}
        {designState.productType !== 'mug' && (
          <div className="absolute top-4 right-4 flex bg-white rounded-xl p-1 border border-slate-200/80 shadow-md gap-1 z-10">
            <button
              onClick={() => dispatch(setViewMode('front'))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                designState.viewMode === 'front'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Front
            </button>
            <button
              onClick={() => dispatch(setViewMode('back'))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                designState.viewMode === 'back'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Back
            </button>
          </div>
        )}

        {/* Live Canvas Mockup */}
        <div
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="relative w-80 h-96 flex items-center justify-center transition-colors rounded-xl shadow-lg border border-slate-200 overflow-hidden"
          style={{
            backgroundColor: designState.productType === 'mug' ? '#F8FAFC' : designState.canvasColor,
          }}
        >
          {/* Mug Template rendering */}
          {designState.productType === 'mug' && (
            <div className="absolute inset-0 flex items-center justify-center p-8 pointer-events-none">
              {/* Simple aesthetic mug outline */}
              <div className="w-48 h-56 border-8 border-slate-200 bg-white rounded-b-3xl rounded-t-lg relative flex items-center justify-center">
                <div className="absolute -right-12 top-12 w-16 h-28 border-8 border-slate-200 rounded-r-3xl" />
                <div className="text-[10px] text-slate-300 font-bold uppercase tracking-widest text-center mt-12">
                  Mug Wrap Area
                </div>
              </div>
            </div>
          )}

          {/* Apparel Design Boundary Box */}
          {designState.productType !== 'mug' && (
            <div className="absolute w-44 h-60 border border-dashed border-slate-400/40 flex items-center justify-center pointer-events-none z-0">
              <span className="text-[9px] text-slate-400/60 uppercase tracking-widest font-semibold text-center select-none">
                Print Area Limit
              </span>
            </div>
          )}

          {/* Dynamic Graphic Images rendering */}
          {designState.images.map((img) => (
            <div
              key={img.id}
              onMouseDown={(e) => handleMouseDown(e, img.id, img.x, img.y)}
              style={{
                position: 'absolute',
                left: `${img.x}px`,
                top: `${img.y}px`,
                cursor: 'move',
                zIndex: selectedItemId === img.id ? 20 : 10,
                transform: `scale(${img.scale}) rotate(${img.rotation}deg)`,
              }}
              className={`p-1 ${selectedItemId === img.id ? 'ring-2 ring-indigo-500 rounded' : ''}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt="custom print logo"
                className="w-16 h-16 object-contain pointer-events-none"
              />
            </div>
          ))}

          {/* Dynamic Graphic Texts rendering */}
          {designState.texts.map((item) => (
            <div
              key={item.id}
              onMouseDown={(e) => handleMouseDown(e, item.id, item.x, item.y)}
              style={{
                position: 'absolute',
                left: `${item.x}px`,
                top: `${item.y}px`,
                fontFamily: item.fontFamily,
                color: item.color,
                fontSize: `${item.fontSize}px`,
                fontWeight: 'bold',
                cursor: 'move',
                zIndex: selectedItemId === item.id ? 20 : 10,
                userSelect: 'none',
              }}
              className={`p-1 whitespace-nowrap ${
                selectedItemId === item.id ? 'ring-2 ring-indigo-500 rounded' : ''
              }`}
            >
              {item.text}
            </div>
          ))}
        </div>

        <p className="text-[11px] text-slate-400 mt-4 text-center">
          Drag text and uploaded pictures inside the canvas container to adjust positioning.
        </p>
      </div>
    </div>
  );
}
