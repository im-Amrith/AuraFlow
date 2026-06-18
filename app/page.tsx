'use client';

import { useState, useEffect, useCallback } from 'react';
import Storefront from '@/components/Storefront';
import AgentConsole from '@/components/AgentConsole';
import { useBrowserSensor } from '@/hooks/useBrowserSensor';

export default function Home() {
  const [swarmState, setSwarmState] = useState<any>(null);
  const [currentIntent, setCurrentIntent] = useState<string>('DEFAULT');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [isAutonomousMode, setIsAutonomousMode] = useState<boolean>(false);
  const [targetEmail, setTargetEmail] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  // 0. Identity Stapling / Resolution
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('resolved_token');
    if (token) {
      console.log(`[IDENTITY STAPLING] Found token in URL: ${token}`);
      fetch('https://im-amrith-auraflow-backend.hf.space/api/identity/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, email: 'amrithesh23@gmail.com' })
      })
      .then(res => res.json())
      .then(data => {
        console.log('[IDENTITY STAPLING SUCCESS]', data);
        alert(`[AURA_FLOW IDENTITY RESOLUTION]\nAnonymous Token: ${token}\nResolved To: amrithesh23@gmail.com\nHistorical Web Physics Stapled to CRM Profile.`);
        
        // Remove token from URL for clean state
        window.history.replaceState({}, document.title, window.location.pathname);
      })
      .catch(err => console.error('Failed to resolve identity:', err));
    }
  }, []);

  // 1. Establish the Real-Time WebSocket Pipeline
  useEffect(() => {
    const ws = new WebSocket('wss://im-amrith-auraflow-backend.hf.space/ws');

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.event === 'SWARM_MUTATION') {
          setSwarmState(data);
          setCurrentIntent(data.session.intent);
        }
      } catch (error) {
        console.error('Error parsing WebSocket payload:', error);
      }
    };

    return () => ws.close();
  }, []);

  // 2. Trigger the Agent Swarm Evaluation via REST
  const handleIntentChange = async (newIntent: string) => {
    setIsUpdating(true);
    try {
      const response = await fetch('https://im-amrith-auraflow-backend.hf.space/api/update-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intent: newIntent,
          last_seen_product: selectedProduct || swarmState?.session?.last_seen_product || 'AURA_ELEMENT_01',
          target_email: targetEmail || '',
        }),
      });
      await response.json();
    } catch (error) {
      console.error('Failed to dispatch intent shift:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  // 3. Sensor Callback
  const handleSensorIntent = useCallback((newIntent: string) => {
    if (isAutonomousMode && newIntent !== currentIntent && !isUpdating) {
       handleIntentChange(newIntent);
    }
  }, [isAutonomousMode, currentIntent, isUpdating, targetEmail, selectedProduct]);

  const handleProductClick = async (productId: string) => {
    setSelectedProduct(productId);
    setIsUpdating(true);
    try {
      const response = await fetch('https://im-amrith-auraflow-backend.hf.space/api/update-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intent: currentIntent,
          last_seen_product: productId,
          target_email: targetEmail || '',
        }),
      });
      await response.json();
    } catch (error) {
      console.error('Failed to dispatch product click:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const metrics = useBrowserSensor(handleSensorIntent);

  return (
    <main className="grid grid-cols-1 lg:grid-cols-2 h-screen w-screen overflow-hidden bg-[#141414] text-[#F7F7F7]">
      {/* Left Column: Premium Interactive Storefront */}
      <div className="overflow-y-auto scrollbar-hide border-r border-[#41423A]">
        <Storefront 
          sculptorData={swarmState?.agent_a_sculptor} 
          intent={currentIntent}
          onProductClick={handleProductClick}
          selectedProductId={selectedProduct}
          sessionData={swarmState?.session}
        />
      </div>

      {/* Right Column: Mission Control & Logs */}
      <div className="overflow-y-auto scrollbar-hide bg-[#141414]">
        <AgentConsole 
          swarmState={swarmState} 
          currentIntent={currentIntent} 
          onIntentChange={handleIntentChange}
          isUpdating={isUpdating}
          isAutonomousMode={isAutonomousMode}
          setIsAutonomousMode={setIsAutonomousMode}
          sensorMetrics={metrics}
          targetEmail={targetEmail}
          setTargetEmail={setTargetEmail}
        />
      </div>
    </main>
  );
}
