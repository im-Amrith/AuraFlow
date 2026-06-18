'use client';

import { useState, useRef, useEffect } from 'react';
import { LineChart, Line, ResponsiveContainer, Tooltip, Legend, YAxis, XAxis } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

export default function MetricsUI() {
  const [metrics, setMetrics] = useState({ 
    active_journeys: 12450, 
    continuity_rate: 94, 
    personalization_acc: 88, 
    abandonment_recovery: 42,
    conversions_min: 24 
  });
  
  const [chartData, setChartData] = useState<any[]>([{ time: '0', treatment: 105, control: 95 }]);
  const [logs, setLogs] = useState<string[]>(["> [SYS] Omnichannel Orchestration Engine Standing By..."]);
  const [agentFleet, setAgentFleet] = useState<any[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);

  // New State variables for the Strategy Report
  const [simulationStatus, setSimulationStatus] = useState<'IDLE' | 'RUNNING' | 'COMPLETE'>('IDLE');
  const [insights, setInsights] = useState<any>(null);

  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  useEffect(() => {
    const socket = new WebSocket('wss://im-amrith-auraflow-backend.hf.space/ws/telemetry');
    
    socket.onopen = () => {
      setWs(socket);
      setLogs(prev => ["> [SYS] Connected to Causal Inference Engine...", ...prev]);
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.event === "TELEMETRY_TICK") {
        setMetrics(data.metrics);
        setChartData(prev => [...prev.slice(-20), { time: new Date().toISOString().split('T')[1].slice(0, 8), ...data.charts }]);
        if (data.new_log) {
          setLogs(prev => [data.new_log, ...prev]);
        }
        if (data.new_agent) {
          setAgentFleet(prev => [data.new_agent, ...prev].slice(0, 6));
        }
      }
      else if (data.event === "SIMULATION_COMPLETE") {
        setSimulationStatus('COMPLETE');
        setInsights(data.insights);
        setLogs(prev => ["> [SYS] Simulation complete. Compiling executive report...", ...prev]);
      }
    };

    socket.onclose = () => {
      setLogs(prev => ["> [SYS] Telemetry Engine Disconnected.", ...prev]);
      if (simulationStatus === 'RUNNING') setSimulationStatus('IDLE');
    };

    return () => socket.close();
  }, []);

  const initiateSimulation = () => {
    if (!ws || simulationStatus === 'RUNNING') return;
    setSimulationStatus('RUNNING');
    setChartData([{ time: new Date().toISOString().split('T')[1].slice(0, 8), treatment: 105, control: 95 }]);
    setLogs(["> [CMD] INITIATE_CAMPAIGN_SIMULATION Sent. Awaiting Anomaly..."]);
    setInsights(null);
    setAgentFleet([]);
    ws.send("START_STRESS_TEST");
  };

  const getButtonText = () => {
    if (simulationStatus === 'RUNNING') return '[ SIMULATING SWARM... ]';
    if (simulationStatus === 'COMPLETE') return '[ RE-RUN SCENARIO ]';
    return '[ INITIATE CAMPAIGN SIMULATION ]';
  };

  return (
    <div className="h-full w-full bg-[#141414] text-[#ECE2D2] font-mono flex flex-col p-4 overflow-hidden" style={{ maxHeight: '100vh' }}>
      
      {/* Top Header Row */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-[#41423A] pb-4 shrink-0">
        <h1 className="text-xl font-bold uppercase tracking-widest text-[#F7F7F7]">OMNICHANNEL JOURNEY ORCHESTRATION & ROI</h1>
        <button 
          onClick={initiateSimulation}
          disabled={simulationStatus === 'RUNNING'}
          className={`px-6 py-3 text-[10px] sm:text-xs font-bold uppercase tracking-widest border transition-all shrink-0 ${
            simulationStatus === 'RUNNING' ? 'opacity-50 cursor-not-allowed border-[#41423A] text-[#ECE2D2]/50' : 'border-[#ED7D27] text-[#141414] bg-[#ED7D27] hover:bg-transparent hover:text-[#ED7D27]'
          }`}
        >
          {getButtonText()}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 mt-4 overflow-hidden">
        {/* 1. Left Column (Col-span-3): Journey Success Metrics */}
        <div className="lg:col-span-3 flex flex-col gap-4 h-full overflow-hidden">
          <div className="border border-[#41423A] bg-[#141414] p-4 flex flex-col items-center justify-center flex-1">
            <span className="uppercase text-[10px] text-[#ECE2D2]/60 tracking-widest mb-2 text-center">Active Journeys Orchestrated</span>
            <div className="text-5xl xl:text-6xl font-black text-[#ED7D27]">{metrics.active_journeys.toLocaleString()}</div>
            {simulationStatus === 'RUNNING' && <div className="text-[10px] text-[#10B981] animate-pulse mt-2">[ SCALING CAMPAIGNS ]</div>}
          </div>

          <div className="border border-[#41423A] bg-[#141414] p-4 flex flex-col gap-6 flex-1">
            <span className="uppercase text-[10px] text-[#ECE2D2]/60 tracking-widest">Performance Effectiveness</span>
            
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-[10px]"><span>CROSS-CHANNEL CONTINUITY</span><span>{metrics.continuity_rate}%</span></div>
              <div className="h-2 w-full bg-[#41423A]"><div className="h-full bg-[#ED7D27] transition-all duration-300" style={{ width: `${metrics.continuity_rate}%` }}></div></div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-[10px]"><span>PERSONALIZATION ACCURACY</span><span>{metrics.personalization_acc}%</span></div>
              <div className="h-2 w-full bg-[#41423A]"><div className="h-full bg-[#ED7D27] transition-all duration-300" style={{ width: `${metrics.personalization_acc}%` }}></div></div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-[10px]"><span>ABANDONMENT RECOVERY RATE</span><span>{metrics.abandonment_recovery}%</span></div>
              <div className="h-2 w-full bg-[#41423A]"><div className="h-full bg-[#ED7D27] transition-all duration-300" style={{ width: `${metrics.abandonment_recovery}%` }}></div></div>
            </div>
            
            <div className="mt-auto pt-4 border-t border-[#41423A] flex justify-between items-center text-[10px]">
              <span>INCREMENTAL CONVERSIONS / MIN</span>
              <span className="font-bold text-[#F7F7F7] text-sm">{metrics.conversions_min}</span>
            </div>
          </div>
        </div>

        {/* 2. Middle Column (Col-span-6): Live Marketing Operations OR Post-Mortem */}
        <div className="lg:col-span-6 flex flex-col gap-4 h-full overflow-hidden">
          {/* Top Half: Logs (Always Visible) */}
          <div className="border border-[#41423A] bg-[#141414] p-4 flex flex-col flex-1 overflow-hidden max-h-[50%]">
            <div className="flex justify-between items-center mb-4 border-b border-[#41423A] pb-2 shrink-0">
               <span className="uppercase text-[10px] text-[#F7F7F7] font-bold tracking-widest">// LIVE ORCHESTRATION TERMINAL</span>
               <div className="flex items-center gap-2 text-[9px] uppercase tracking-widest text-[#ECE2D2]/60">
                  {simulationStatus === 'RUNNING' && <div className={`w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse`}></div>}
                  {simulationStatus === 'COMPLETE' && <div className={`w-1.5 h-1.5 rounded-full bg-[#ED7D27]`}></div>}
                  {simulationStatus === 'IDLE' && <div className={`w-1.5 h-1.5 rounded-full bg-[#41423A]`}></div>}
                  {simulationStatus === 'RUNNING' ? 'SIMULATION RUNNING' : simulationStatus === 'COMPLETE' ? 'REPORT GENERATED' : 'STANDING BY'}
               </div>
            </div>
            <div className="flex-1 overflow-hidden relative">
              <div className="absolute inset-0 flex flex-col justify-start overflow-hidden text-[10px] gap-1">
                <AnimatePresence>
                  {logs.map((log, index) => (
                    <motion.div
                      key={`${index}-${log}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`py-1 shrink-0 ${log.includes('[ALERT]') || log.includes('[AGENT_C]') ? 'text-[#ED7D27]' : log.includes('[SYS]') ? 'text-[#ECE2D2]/60' : 'text-[#F7F7F7]'}`}
                    >
                      {log}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Bottom Half: Conditional (Fleet Table OR Post-Mortem Report) */}
          {simulationStatus !== 'COMPLETE' ? (
            <div className="border border-[#41423A] bg-[#141414] p-4 flex flex-col flex-1 overflow-hidden">
              <span className="uppercase text-[10px] text-[#ECE2D2]/60 tracking-widest mb-4 shrink-0">Active Agent Campaigns</span>
              <div className="flex-1 overflow-y-auto scrollbar-hide">
                <table className="w-full text-left text-[10px]">
                  <thead className="sticky top-0 bg-[#141414] z-10">
                    <tr className="border-b border-[#41423A] text-[#ECE2D2]/60 uppercase tracking-widest">
                      <th className="pb-2 font-normal">Agent ID</th>
                      <th className="pb-2 font-normal">Status</th>
                      <th className="pb-2 font-normal">Campaign Objective</th>
                      <th className="pb-2 font-normal">Channel</th>
                      <th className="pb-2 font-normal">Lift</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {agentFleet.map((agent, i) => (
                        <motion.tr 
                          key={`${agent.id}-${i}`}
                          initial={{ opacity: 0, backgroundColor: '#ED7D27' }}
                          animate={{ opacity: 1, backgroundColor: 'transparent' }}
                          className="border-b border-[#41423A]/50 last:border-0"
                        >
                          <td className="py-3 font-bold text-[#F7F7F7]">{agent.id}</td>
                          <td className="py-3 flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${agent.status === 'ACTIVE' ? 'bg-[#10B981] animate-pulse' : 'bg-[#ED7D27]'}`}></div>
                            {agent.status}
                          </td>
                          <td className="py-3 text-[#ECE2D2]/80">{agent.objective}</td>
                          <td className="py-3 text-[#ED7D27]">{agent.channel}</td>
                          <td className="py-3 font-bold text-[#10B981]">{agent.lift}</td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
                {agentFleet.length === 0 && (
                  <div className="text-[10px] text-[#ECE2D2]/40 mt-4 text-center italic w-full">
                    Awaiting anomaly detection to spawn orchestrated sub-agents...
                  </div>
                )}
              </div>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-[#ED7D27] bg-[#41423A]/30 p-6 flex flex-col flex-1 overflow-y-auto scrollbar-hide"
            >
              <div className="flex items-center gap-3 mb-6 border-b border-[#ED7D27]/30 pb-3 shrink-0">
                <span className="text-[#ED7D27] text-lg">▣</span>
                <h2 className="text-[#F7F7F7] font-bold tracking-widest uppercase text-sm">// POST-MORTEM AI STRATEGY REPORT</h2>
              </div>
              
              {insights ? (
                <div className="flex flex-col gap-6 font-sans text-sm tracking-wide">
                  <div className="flex flex-col gap-1">
                    <span className="text-[#ED7D27] font-bold text-xs font-mono uppercase">1. The Hypothesis</span>
                    <p className="text-[#ECE2D2] leading-relaxed">{insights.hypothesis_tested}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[#ED7D27] font-bold text-xs font-mono uppercase">2. Causal Outcome</span>
                    <p className="text-[#ECE2D2] leading-relaxed">{insights.causal_outcome}</p>
                  </div>
                  <div className="flex flex-col gap-1 p-4 bg-[#141414]/50 border-l-2 border-[#10B981]">
                    <span className="text-[#10B981] font-bold text-xs font-mono uppercase">3. Next Best Action</span>
                    <p className="text-[#F7F7F7] leading-relaxed font-semibold">{insights.strategic_recommendation}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <span className="text-[#ED7D27] animate-pulse">Generating LLM Strategy Insights...</span>
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* 3. Right Column (Col-span-3): Causal Inference & Funnel */}
        <div className="lg:col-span-3 flex flex-col gap-4 h-full relative">

          {/* Top: Omnichannel Funnel */}
          <div className="border border-[#41423A] bg-[#141414] p-4 flex flex-col flex-1 relative overflow-hidden hidden md:flex">
            <span className="uppercase text-[10px] text-[#ECE2D2]/60 tracking-widest mb-4 z-10 shrink-0">Omnichannel Funnel</span>
            <div className="flex-1 flex flex-col items-center justify-center gap-4 relative">
               
               <div className="w-3/4 border border-[#41423A] bg-[#1a1a1a] py-3 flex flex-col items-center justify-center relative z-10">
                 <span className="text-[10px] text-[#F7F7F7] font-bold tracking-widest">WEB STOREFRONT</span>
                 <span className="text-[8px] text-[#ECE2D2]/50">INTENT DETECTION</span>
                 {simulationStatus === 'RUNNING' && <motion.div className="absolute inset-0 border border-[#ED7D27]" animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }} />}
               </div>
               
               <div className="h-6 w-[1px] bg-[#41423A] relative">
                 {simulationStatus === 'RUNNING' && <motion.div className="w-[3px] h-[3px] rounded-full bg-[#ED7D27] absolute -left-[1px]" animate={{ top: ['0%', '100%'] }} transition={{ repeat: Infinity, duration: 0.8 }} />}
               </div>

               <div className="w-3/4 border border-[#ED7D27] bg-[#141414] py-3 flex flex-col items-center justify-center relative z-10 shadow-[0_0_15px_rgba(237,125,39,0.1)]">
                 <span className="text-[10px] text-[#ED7D27] font-bold tracking-widest">AURAFLOW AI</span>
                 <span className="text-[8px] text-[#ECE2D2]/50">PROMPT MUTATION</span>
                 {simulationStatus === 'RUNNING' && <motion.div className="absolute w-2 h-2 rounded-full bg-[#ED7D27] -right-1 -top-1" animate={{ scale: [1, 2, 1], opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} />}
               </div>

               <div className="h-6 w-3/4 flex justify-between relative">
                 <div className="w-[1px] h-full bg-[#41423A] relative ml-[15%]">
                   {simulationStatus === 'RUNNING' && <motion.div className="w-[3px] h-[3px] rounded-full bg-[#ED7D27] absolute -left-[1px]" animate={{ top: ['0%', '100%'] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} />}
                 </div>
                 <div className="w-[1px] h-full bg-[#41423A] relative mr-[15%]">
                   {simulationStatus === 'RUNNING' && <motion.div className="w-[3px] h-[3px] rounded-full bg-[#ED7D27] absolute -left-[1px]" animate={{ top: ['0%', '100%'] }} transition={{ repeat: Infinity, duration: 1, delay: 0.5 }} />}
                 </div>
               </div>

               <div className="w-full flex justify-between gap-4 z-10">
                 <div className="flex-1 border border-[#41423A] bg-[#1a1a1a] py-3 flex flex-col items-center justify-center">
                   <span className="text-[10px] text-[#F7F7F7] font-bold tracking-widest">EMAIL</span>
                   <span className="text-[8px] text-[#10B981]">+15% LIFT</span>
                 </div>
                 <div className="flex-1 border border-[#41423A] bg-[#1a1a1a] py-3 flex flex-col items-center justify-center">
                   <span className="text-[10px] text-[#F7F7F7] font-bold tracking-widest">WHATSAPP</span>
                   <span className="text-[8px] text-[#10B981]">+12% LIFT</span>
                 </div>
               </div>

            </div>
          </div>

          {/* Bottom: Performance Metrics */}
          <div className="border border-[#41423A] bg-[#141414] p-4 flex flex-col flex-1 overflow-hidden">
            <span className="uppercase text-[10px] text-[#ECE2D2]/60 tracking-widest mb-4 shrink-0 line-clamp-1">CUMULATIVE CONVERSIONS (TREATMENT VS CONTROL)</span>
            <div className="flex-1 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <YAxis stroke="#41423A" tick={{ fill: '#ECE2D2', fontSize: 10 }} tickLine={false} axisLine={false} label={{ value: 'Incremental Conversions', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#ECE2D2', fontSize: 10, opacity: 0.6 } }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#141414', border: '1px solid #ED7D27', color: '#F7F7F7', fontFamily: 'monospace', fontSize: '10px' }}
                    itemStyle={{ color: '#F7F7F7' }}
                    labelStyle={{ display: 'none' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '9px', paddingTop: '5px' }} />
                  <Line type="monotone" dataKey="control" name="Control (Standard)" stroke="#ECE2D2" strokeDasharray="3 3" strokeWidth={1} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="treatment" name="Treatment (AuraFlow)" stroke="#ED7D27" strokeWidth={3} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
