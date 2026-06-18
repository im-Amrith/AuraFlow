'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';

const MOCK_CATALOG_LOOKUP: Record<string, { name: string; price: string; category: string; image: string }> = {
    "prod_1": { "name": "AeroStride Pro", "price": "$159.00", "category": "Performance Running", "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80" },
    "prod_2": { "name": "Cloud Motion", "price": "$139.00", "category": "Everyday Comfort", "image": "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80" },
    "prod_3": { "name": "Terra Grip X", "price": "$169.00", "category": "Trail Running", "image": "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80" },
    "prod_4": { "name": "Pulse React Neon", "price": "$129.00", "category": "Basketball", "image": "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80" },
    "prod_5": { "name": "Vector Classic", "price": "$149.00", "category": "Training", "image": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80" },
    "prod_6": { "name": "Volt Runner", "price": "$175.00", "category": "Track & Field", "image": "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=800&q=80" },
    "prod_7": { "name": "Oceanic Glide", "price": "$145.00", "category": "Performance Running", "image": "https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80" },
    "prod_8": { "name": "Urban High-Top", "price": "$185.00", "category": "Streetwear", "image": "https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&q=80" },
    "prod_9": { "name": "Neon Synthwave", "price": "$199.00", "category": "Limited Drop", "image": "https://images.unsplash.com/photo-1520256862855-398228c41684?w=800&q=80" },
    "prod_10": { "name": "Zenith Minimal", "price": "$115.00", "category": "Everyday Comfort", "image": "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&q=80" },
    "prod_11": { "name": "Ember Sprint", "price": "$165.00", "category": "Performance Running", "image": "https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=800&q=80" },
    "prod_12": { "name": "Heritage Low", "price": "$95.00", "category": "Lifestyle", "image": "https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800&q=80" },
    "prod_13": { "name": "Chroma Chunky", "price": "$210.00", "category": "High Fashion", "image": "https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?w=800&q=80" },
    "prod_14": { "name": "Stealth Phantom", "price": "$190.00", "category": "Streetwear", "image": "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800&q=80" },
    "prod_15": { "name": "Retro Court", "price": "$105.00", "category": "Basketball", "image": "https://images.pexels.com/photos/19090/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=800" },
    "prod_16": { "name": "Dune Drifter", "price": "$155.00", "category": "Trail & Hike", "image": "https://images.unsplash.com/photo-1521774971864-62e842046145?w=800&q=80" },
    "prod_17": { "name": "Aura Slip-On", "price": "$85.00", "category": "Lounge", "image": "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&q=80" },
    "prod_18": { "name": "Prism Flux", "price": "$175.00", "category": "Limited Drop", "image": "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_19": { "name": "Summit Peak", "price": "$179.00", "category": "Hiking", "image": "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80" },
    "prod_20": { "name": "Lunar Echo", "price": "$149.00", "category": "Casual", "image": "https://images.pexels.com/photos/1456706/pexels-photo-1456706.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_21": { "name": "Ignite Boost", "price": "$169.00", "category": "Performance Running", "image": "https://images.pexels.com/photos/2529157/pexels-photo-2529157.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_22": { "name": "Frostbite Low", "price": "$135.00", "category": "Winter Lifestyle", "image": "https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_23": { "name": "Thunder Strike", "price": "$195.00", "category": "Basketball", "image": "https://images.unsplash.com/photo-1605348532760-6753d2c43329?w=800&q=80" },
    "prod_24": { "name": "Moss Wanderer", "price": "$125.00", "category": "Trail", "image": "https://images.pexels.com/photos/2048548/pexels-photo-2048548.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_25": { "name": "Solar Flare", "price": "$189.00", "category": "Limited Drop", "image": "https://images.pexels.com/photos/2385477/pexels-photo-2385477.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_26": { "name": "Equinox Balance", "price": "$145.00", "category": "Training", "image": "https://images.pexels.com/photos/1598508/pexels-photo-1598508.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_27": { "name": "Velocity Rush", "price": "$165.00", "category": "Track & Field", "image": "https://images.pexels.com/photos/2526878/pexels-photo-2526878.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_28": { "name": "Shadow Veil", "price": "$155.00", "category": "Streetwear", "image": "https://images.pexels.com/photos/1580267/pexels-photo-1580267.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_29": { "name": "Blaze Trail", "price": "$175.00", "category": "Hiking", "image": "https://images.pexels.com/photos/1102838/pexels-photo-1102838.jpeg?auto=compress&cs=tinysrgb&w=800" },
    "prod_30": { "name": "Harmony Flow", "price": "$119.00", "category": "Lifestyle", "image": "https://images.pexels.com/photos/1307128/pexels-photo-1307128.jpeg?auto=compress&cs=tinysrgb&w=800" }
};

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const productId = searchParams.get('pid') || 'prod_1';
  const checkoutIntent = searchParams.get('intent') || 'DEFAULT';
  const product = MOCK_CATALOG_LOOKUP[productId] || MOCK_CATALOG_LOOKUP['prod_1'];

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderStatus, setOrderStatus] = useState<'IDLE' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [sessionToken] = useState('anon_' + Math.random().toString(36).substr(2, 9));
  const [pipelineData, setPipelineData] = useState<any>(null);

  const handleCompleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);

    try {
      const response = await fetch('https://im-amrith-auraflow-backend.hf.space/api/checkout/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: productId,
          email: email,
          intent_at_checkout: checkoutIntent,
          session_token: sessionToken
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setPipelineData(data);
        setOrderStatus('SUCCESS');
      } else {
        setOrderStatus('ERROR');
      }
    } catch (error) {
      setOrderStatus('ERROR');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 h-screen w-screen bg-[#141414] text-[#F7F7F7] font-mono select-none overflow-hidden">
      
      {/* Left Column: Checkout Processing Terminal Form */}
      <div className="p-12 border-r border-[#41423A] flex flex-col justify-between h-full overflow-y-auto scrollbar-hide">
        <div className="space-y-6">
          <Link href="/" className="text-xs text-[#ECE2D2] hover:text-[#ED7D27] transition-colors uppercase tracking-widest">
            ← Return to Storefront
          </Link>
          
          <div className="space-y-2">
            <h1 className="text-4xl font-black uppercase tracking-tighter text-[#F7F7F7]">
              GATEWAY_CHECKOUT
            </h1>
            <p className="text-xs text-[#ECE2D2]/60 uppercase">
              Secure drop execution loop // session context persistent
            </p>
          </div>

          {orderStatus === 'IDLE' && (
            <form onSubmit={handleCompleteOrder} className="space-y-6 pt-6">
              <div className="space-y-2">
                <label className="block text-xs uppercase tracking-wider text-[#ECE2D2]">
                  Target Notification Email (Live SMTP Dispatch)
                </label>
                <input 
                  type="email"
                  required
                  placeholder="enter_judge_email@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#141414] border border-[#41423A] focus:border-[#ED7D27] p-4 text-sm text-[#F7F7F7] rounded-none outline-none transition-colors lowercase"
                />
              </div>

              <div className="p-4 bg-[#41423A]/10 border border-[#41423A] text-[11px] text-[#ECE2D2] leading-relaxed space-y-1">
                <div>&gt; ATTACHED_SESSION_INTENT: <span className="text-[#ED7D27] font-bold">{checkoutIntent}</span></div>
                <div>&gt; CAUSAL_ATTRIBUTION_WINDOW: ACTIVE</div>
                <div>&gt; PAYMENT_GATEWAY: BYPASSED (MANUAL SETTLEMENT SIMULATION)</div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#ED7D27] text-[#141414] font-bold py-4 text-xs tracking-widest hover:bg-[#D9641E] transition-colors rounded-none uppercase"
              >
                {isSubmitting ? 'Processing Network State...' : 'Confirm & Dispatch Order'}
              </button>
            </form>
          )}

          {orderStatus === 'SUCCESS' && pipelineData && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 border border-[#ED7D27] bg-[#141414] space-y-6 pt-6 font-mono"
            >
              <h2 className="text-[#ED7D27] font-bold text-sm uppercase tracking-widest border-b border-[#41423A] pb-2">
                // PIPELINE_EXECUTION_COMPLETE
              </h2>
              
              <div className="space-y-4 text-xs text-[#ECE2D2]">
                
                <div className="space-y-1">
                  <div className="text-white font-bold uppercase">&gt; COREid_IDENTITY_RESOLUTION_ENGINE</div>
                  <div className="pl-4 text-[#ECE2D2]/70">Incoming Anonymous Token: <span className="text-[#ED7D27]">{pipelineData.identity_resolution.anonymous_token}</span></div>
                  <div className="pl-4 text-[#ECE2D2]/70">Detected Known PII: <span className="text-white">{pipelineData.identity_resolution.resolved_email}</span></div>
                  <div className="pl-4 text-green-400 font-bold">[SUCCESS] HISTORICAL CONTEXT STAPLED TO UNIFIED PROFILE</div>
                </div>

                <div className="space-y-1">
                  <div className="text-white font-bold uppercase">&gt; AUTONOMOUS_ATTRIBUTION_LOOP</div>
                  <div className="pl-4 text-[#ECE2D2]/70">Conversion Credited To: <span className="text-[#ED7D27]">{pipelineData.attribution_update.rewarded_variant}</span></div>
                  <div className="pl-4 text-[#ECE2D2]/70">Live Bandit Math Re-weighted. New Win Rate: <span className="text-white">{pipelineData.attribution_update.new_win_rate}</span></div>
                  <div className="pl-4 text-green-400 font-bold">[SUCCESS] AI SWARM LOGIC UPDATED WITHOUT HUMAN INTERVENTION</div>
                </div>

                <div className="space-y-1">
                  <div className="text-white font-bold uppercase">&gt; CROSS_CHANNEL_BRIDGE</div>
                  <div className="pl-4 text-[#ECE2D2]/70">SMTP Relay Status: {pipelineData.email_dispatched ? 'DELIVERED' : 'FAILED'}</div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#41423A]">
                <Link className="inline-block bg-[#ED7D27] text-black text-xs px-6 py-3 font-bold hover:bg-[#D9641E] transition-colors rounded-none uppercase w-full text-center tracking-widest" href="/analytics">
                  Verify Global Swarm Analytics →
                </Link>
              </div>
            </motion.div>
          )}

          {orderStatus === 'ERROR' && (
            <div className="p-6 border border-red-500 bg-red-500/5 text-xs text-red-400 uppercase">
              [CRITICAL_ERROR] Network execution node timeout. Verify backend server is alive on port 8000.
            </div>
          )}
        </div>

        <div className="text-[10px] text-[#ECE2D2]/30 uppercase tracking-widest">
          AuraFlow Platform Engine // Ver. 2026.06
        </div>
      </div>

      {/* Right Column: Asset Inventory Summary Layout View */}
      <div className="relative h-full w-full bg-[#1c1c1c] p-12 flex flex-col justify-between border-l border-[#41423A]">
        <div className="absolute inset-0 z-0">
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover opacity-20 mix-blend-luminosity"
          />
        </div>

        <div className="z-10 flex justify-between font-mono text-[10px] text-[#ECE2D2]/50 tracking-widest uppercase">
          <span>INVENTORY_LOCK</span>
          <span>ID: {productId.toUpperCase()}</span>
        </div>

        <div className="z-10 max-w-sm space-y-2 text-left">
          <span className="text-xs text-[#ED7D27] tracking-widest uppercase font-bold">// SELECTED_ALLOCATION</span>
          <h2 className="text-4xl font-black uppercase tracking-tighter leading-none text-[#F7F7F7]">
            {product.name}
          </h2>
          <p className="text-sm text-[#ECE2D2]">{product.category}</p>
          <div className="text-3xl font-black text-white pt-4">{product.price}</div>
        </div>

        <div className="z-10 font-mono text-[9px] text-[#ECE2D2]/40 leading-relaxed uppercase border-t border-[#41423A]/30 pt-4">
          Visual inventory matching verified against real-world Unsplash/Pexels ingestion nodes. Real-time token tracking active for multi-armed bandit optimization systems.
        </div>
      </div>

    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="h-screen w-screen bg-[#141414] text-[#F7F7F7] flex items-center justify-center font-mono text-sm tracking-widest uppercase">Initializing Secure Gateway...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
