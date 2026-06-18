'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Storefront({ sculptorData, intent, onProductClick, selectedProductId, sessionData }: any) {
  const [showAttributionToast, setShowAttributionToast] = useState(false);

  // Safe fallbacks
  const title = sculptorData?.hero_title || 'MOVE WITHOUT LIMITS';
  const subtitle = sculptorData?.hero_subtitle || 'Performance footwear designed to elevate your everyday.';
  const ctaText = sculptorData?.primary_cta_text || 'SHOP NEW ARRIVALS';
  
  // Dynamic Data Hydrated from Backend
  const heroProduct = sculptorData?.hero_product;
  const gridProducts = sculptorData?.full_products?.slice(1) || [];

  const handleCheckout = async () => {
    try {
      await fetch('https://im-amrith-auraflow-backend.hf.space/api/attribution/conversion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionData?.session_id || 'anon_s_fallback',
          variant_used: 'variant_B' // Hardcoded demo tracking variant
        })
      });
      setShowAttributionToast(true);
      setTimeout(() => setShowAttributionToast(false), 4000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-8 lg:p-12 space-y-12 h-full overflow-y-auto scrollbar-hide relative">
      {showAttributionToast && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="absolute top-4 right-4 bg-green-500/20 border border-green-500 text-green-500 px-4 py-2 font-mono text-xs z-50 shadow-lg shadow-green-500/10 backdrop-blur-md"
        >
          [ATTRIBUTION SUCCESS: CONVERSION CAPTURED AND FEEDBACK LOOP UPDATED]
        </motion.div>
      )}
      
      {/* 1. Hero Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-center">
        {/* Hero Text */}
        <div className="space-y-6">
          <div className="text-[#ED7D27] font-mono text-xs tracking-widest uppercase font-bold">
            ENGINEERED FOR MOTION // {intent}
          </div>
          <AnimatePresence mode="wait">
            <motion.h1 
              key={title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-6xl font-black uppercase leading-[0.9] tracking-tighter"
            >
              {title}
            </motion.h1>
          </AnimatePresence>
          <p className="text-[#ECE2D2]/80 max-w-sm">
            {subtitle}
          </p>
          <div className="flex gap-4 pt-4">
            <button 
              onClick={() => window.location.href = `/checkout?pid=${selectedProductId || heroProduct?.id || 'prod_1'}&intent=${intent}`}
              className="bg-[#ED7D27] text-[#141414] font-mono tracking-widest font-bold px-8 py-4 text-sm uppercase hover:bg-[#D9641E] transition-colors rounded-none"
            >
              {ctaText} →
            </button>
            <button 
              onClick={() => window.location.href = `/checkout?pid=${selectedProductId || heroProduct?.id || 'prod_1'}&intent=${intent}`}
              className="border border-[#41423A] bg-[#141414] hover:bg-[#ED7D27] hover:text-[#141414] hover:font-bold px-8 py-4 text-sm uppercase transition-all shadow-[0_0_15px_rgba(237,125,39,0.15)] hover:shadow-[0_0_25px_rgba(237,125,39,0.4)]"
            >
              Secure Checkout
            </button>
          </div>
        </div>

        {/* Hero Image (Replaces 3D Render Target) */}
        <div 
          onClick={() => heroProduct && onProductClick && onProductClick(heroProduct.id)}
          className={`relative h-[400px] w-full bg-[#1a1a1a] overflow-hidden group cursor-pointer ${heroProduct && selectedProductId === heroProduct.id ? 'border border-[#ED7D27] ring-2 ring-[#ED7D27] ring-offset-2 ring-offset-[#141414]' : 'border border-[#41423A]'}`}
        >
          <AnimatePresence mode="wait">
            {heroProduct && (
              <motion.img
                key={heroProduct.id}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                src={heroProduct.image}
                alt={heroProduct.name}
                className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-luminosity group-hover:mix-blend-normal transition-all duration-700"
              />
            )}
          </AnimatePresence>
          <div className="absolute bottom-4 left-4 font-mono text-xs text-white bg-black/50 px-2 py-1 backdrop-blur-md">
            [ HERO_TARGET: {heroProduct?.name} ]
          </div>
        </div>
      </div>

      {/* 2. Dynamic Product Grid */}
      <div className="pt-8">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-xl font-bold uppercase tracking-wider">New Arrivals</h2>
          <span className="text-[#ED7D27] text-xs font-mono cursor-pointer hover:underline">VIEW ALL</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {gridProducts.map((product: any, idx: number) => (
              <motion.div
                key={product.id + intent} // Force re-render on intent change
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => onProductClick && onProductClick(product.id)}
                className={`group border bg-[#141414] hover:border-[#ED7D27] transition-colors cursor-pointer ${selectedProductId === product.id ? 'border-[#ED7D27] ring-2 ring-[#ED7D27] ring-offset-2 ring-offset-[#141414]' : 'border-[#41423A]'}`}
              >
                <div className="relative h-64 w-full overflow-hidden bg-[#1a1a1a]">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-[#ED7D27] text-[#141414] text-[10px] font-bold px-2 py-0.5 uppercase">
                    AI Curated
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-sm tracking-wide">{product.name}</h3>
                    <span className="font-mono text-sm">{product.price}</span>
                  </div>
                  <p className="text-xs text-[#ECE2D2]/60">{product.category}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

    </div>
  );
}
