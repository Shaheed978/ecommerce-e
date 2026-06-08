import React from 'react';
import DesignStudio from '../../components/customizer/DesignStudio';

export default function CustomizerPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 text-center mb-8 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
          Personalization Customizer
        </h1>
        <p className="text-slate-500 text-sm max-w-lg mx-auto">
          Add custom quotes, change font sizes, upload brand graphics, and preview merchandise in real time before checkout.
        </p>
      </div>
      <DesignStudio />
    </div>
  );
}
