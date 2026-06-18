'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { motion } from 'framer-motion';

interface AgentConsoleProps {
  swarmState: any;
  currentIntent: string;
  onIntentChange: (intent: string) => void;
  isUpdating: boolean;
  isAutonomousMode: boolean;
  setIsAutonomousMode: (val: boolean) => void;
  sensorMetrics: { velocity: number, scrollSpeed: number, clickCount: number };
  targetEmail: string;
  setTargetEmail: (email: string) => void;
}

const INTENT_OPTIONS = ['DEFAULT', 'STRESSED', 'FATIGUED', 'EXCITED', 'FRUSTRATED', 'HESITANT', 'EXIT_INTENT'];

const miniChartData1 = [
  { time: '10:06', val: 0.5 }, { time: '10:07', val: 0.6 }, { time: '10:08', val: 0.55 },
  { time: '10:09', val: 0.7 }, { time: '10:10', val: 0.65 }, { time: '10:11', val: 0.8 },
  { time: '10:12', val: 0.75 }, { time: '10:13', val: 0.85 }, { time: '10:14', val: 1.0 },
  { time: '10:15', val: 0.9 },
];

const miniChartData2 = [
  { time: '10:06', val: 0.4 }, { time: '10:07', val: 0.45 }, { time: '10:08', val: 0.5 },
  { time: '10:09', val: 0.6 }, { time: '10:10', val: 0.55 }, { time: '10:11', val: 0.7 },
  { time: '10:12', val: 0.8 }, { time: '10:13', val: 0.75 }, { time: '10:14', val: 0.85 },
  { time: '10:15', val: 0.95 },
];

const FleetOverview = () => (
  <div className="flex flex-col gap-4">
    <div className="uppercase text-[11px] font-bold text-[#F7F7F7] border-b border-[#41423A] pb-2">Active Fleet Nodes</div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {['Agent A: Sculptor', 'Agent B: Bridge', 'Agent C: Guardrail'].map((agent, i) => (
        <div key={i} className="border border-[#41423A] bg-[#1a1a1a] p-4 flex flex-col gap-3">
          <div className="flex justify-between items-center text-[10px] font-bold text-[#ED7D27]">
            <span>NODE_ID: AGT-0{i+1}</span>
            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>ONLINE</span>
          </div>
          <div className="text-[11px] font-bold text-white">{agent}</div>
          <div className="flex justify-between text-[9px] text-[#ECE2D2]/60 mt-2"><span>GPU Utilization</span><span className="text-white">{Math.floor(Math.random() * 30 + 60)}%</span></div>
          <div className="flex justify-between text-[9px] text-[#ECE2D2]/60"><span>Memory Usage</span><span className="text-white">{Math.floor(Math.random() * 1000 + 4000)} MB</span></div>
          <div className="flex justify-between text-[9px] text-[#ECE2D2]/60"><span>Token Rate</span><span className="text-white">{Math.floor(Math.random() * 50 + 10)} / sec</span></div>
        </div>
      ))}
    </div>
  </div>
);

const TaskRegistry = () => (
  <div className="flex flex-col gap-4">
    <div className="uppercase text-[11px] font-bold text-[#F7F7F7] border-b border-[#41423A] pb-2">Swarm Task Queue</div>
    <div className="border border-[#41423A] bg-[#1a1a1a] p-4">
      <table className="w-full text-left text-[9px]">
        <thead>
          <tr className="text-[#ECE2D2]/50 border-b border-[#41423A]">
            <th className="pb-2">TASK ID</th>
            <th className="pb-2">DESCRIPTION</th>
            <th className="pb-2">STATUS</th>
            <th className="pb-2">EXEC TIME</th>
            <th className="pb-2">PROBABILITY</th>
          </tr>
        </thead>
        <tbody className="text-[#ECE2D2]">
          {[
            { id: 'TSK-991', desc: 'UI Layout Mutation', status: 'RUNNING', time: '142ms', prob: '98%' },
            { id: 'TSK-992', desc: 'Bandit Math Re-weight', status: 'PENDING', time: '--', prob: '92%' },
            { id: 'TSK-993', desc: 'SMTP Handoff', status: 'QUEUED', time: '--', prob: '99%' }
          ].map((task, i) => (
            <tr key={i} className="border-b border-[#41423A]/30">
              <td className="py-3 text-[#ED7D27]">{task.id}</td>
              <td className="py-3 font-bold text-white">{task.desc}</td>
              <td className="py-3"><span className={`px-2 py-1 rounded-sm ${task.status === 'RUNNING' ? 'bg-green-500/20 text-green-500' : 'bg-[#41423A]/50 text-[#ECE2D2]/50'}`}>{task.status}</span></td>
              <td className="py-3">{task.time}</td>
              <td className="py-3">{task.prob}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const InfrastructureStatus = ({ banditStats }: any) => {
  const isHealthy = banditStats?.variants?.variant_B?.clicks > 0 ? 'GREEN' : 'ORANGE';
  return (
    <div className="flex flex-col gap-4">
      <div className="uppercase text-[11px] font-bold text-[#F7F7F7] border-b border-[#41423A] pb-2">Global Infrastructure</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-[#41423A] bg-[#1a1a1a] p-4 flex flex-col gap-4">
          <div className="text-[#ED7D27] text-[10px] font-bold">NETWORK THROUGHPUT</div>
          <div className="flex justify-between text-[11px]"><span>Messages Processed</span><span className="font-bold text-white">12,405 / s</span></div>
          <div className="flex justify-between text-[11px]"><span>API Ping</span><span className="font-bold text-green-500">14 ms</span></div>
          <div className="flex justify-between text-[11px]"><span>Vector DB Node</span><span className="font-bold text-white">SYNCED</span></div>
        </div>
        <div className="border border-[#41423A] bg-[#1a1a1a] p-4 flex flex-col gap-4 items-center justify-center text-center">
          <div className="text-[10px] text-[#ECE2D2]/50">SYSTEM INTEGRITY</div>
          <div className={`text-4xl font-black ${isHealthy === 'GREEN' ? 'text-green-500' : 'text-[#ED7D27]'}`}>{isHealthy === 'GREEN' ? 'OPTIMAL' : 'LEARNING'}</div>
          <div className="text-[9px] text-[#ECE2D2]/50">Bandit math adapting to user behavior</div>
        </div>
      </div>
    </div>
  );
};

export default function AgentConsole({ swarmState, currentIntent, onIntentChange, isUpdating, isAutonomousMode, setIsAutonomousMode, sensorMetrics, targetEmail, setTargetEmail }: AgentConsoleProps) {
  const terminalEndRef1 = useRef<HTMLDivElement>(null);
  const terminalEndRef2 = useRef<HTMLDivElement>(null);
  const terminalEndRef3 = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState('Agents');

  useEffect(() => {
    terminalEndRef1.current?.scrollIntoView({ behavior: 'smooth' });
    terminalEndRef2.current?.scrollIntoView({ behavior: 'smooth' });
    terminalEndRef3.current?.scrollIntoView({ behavior: 'smooth' });
  }, [swarmState?.logs, currentIntent]);

  const defaultLogs = [
    "[10:21:40] Swarm orchestrator started",
    "[10:21:41] All systems operational",
    "[10:21:42] Monitoring 12 agents",
    "[10:21:43] System check passed"
  ];

  const logs = swarmState?.logs || defaultLogs;
  const agentALogs = logs.filter((l: string) => l.includes('AGENT_A') || l.includes('Content') || l.includes('SYS'));
  const agentCLogs = logs.filter((l: string) => l.includes('AGENT_C') || l.includes('Bandit') || l.includes('SYS'));

  return (
    <div className="h-full bg-[#141414] text-[#ECE2D2] font-mono flex flex-col text-[10px]">
      {/* Header & Nav */}
      <header className="border-b border-[#41423A] p-5 flex flex-col gap-6 bg-[#141414]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="text-lg font-bold tracking-widest uppercase text-[#F7F7F7]">AURAFLOW SWARM CONSOLE</h2>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/analytics" className="border border-[#ED7D27] text-[#ED7D27] px-4 py-1.5 text-[10px] uppercase tracking-widest hover:bg-[#ED7D27] hover:text-[#141414] transition-colors font-bold">
              Full Analytics -&gt;
            </Link>
            <div className="flex items-center gap-2 border border-[#41423A] px-3 py-1.5 bg-[#1a1a1a]">
              <span className="uppercase text-[9px] text-[#ECE2D2]/60">Swarm Status</span>
              <div className="w-1.5 h-1.5 bg-[#ED7D27] rounded-full animate-pulse"></div>
              <span className="text-[#ED7D27] text-[10px] font-bold">LIVE</span>
            </div>
          </div>
        </div>

        {/* Intent Override Buttons */}
        <div className="flex flex-col gap-4 border-t border-[#41423A] pt-4">
          <div className="flex items-center justify-between">
            <span className="uppercase text-[9px] text-[#ECE2D2]/60">Intent Override Simulator</span>
            
            {/* AUTONOMOUS TOGGLE */}
            <div className="flex items-center gap-3">
               <div className="text-[9px] font-mono text-[#ECE2D2]/50 tracking-widest flex items-center gap-2">
                 <span className="w-20">VEL: {sensorMetrics?.velocity || 0}px/s</span>
                 <span className="w-20">SCR: {sensorMetrics?.scrollSpeed || 0}px/s</span>
                 <span className="w-16">CLK: {sensorMetrics?.clickCount || 0}</span>
               </div>
               <button
                 onClick={() => setIsAutonomousMode(!isAutonomousMode)}
                 className={`px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest border transition-colors flex items-center gap-2 ${
                   isAutonomousMode 
                     ? 'bg-[#141414] text-[#10B981] border-[#10B981]' 
                     : 'bg-[#1a1a1a] text-[#ECE2D2]/50 border-[#41423A]'
                 }`}
               >
                 <div className={`w-1.5 h-1.5 rounded-full ${isAutonomousMode ? 'bg-[#10B981] animate-pulse' : 'bg-[#41423A]'}`}></div>
                 [ AUTONOMOUS EDGE SENSOR: {isAutonomousMode ? 'ON' : 'OFF'} ]
               </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-2">
             <input
               type="email"
               placeholder="Target Email (for recovery)"
               value={targetEmail}
               onChange={(e) => setTargetEmail(e.target.value)}
               className="bg-[#141414] border border-[#41423A] text-[#ECE2D2] text-[9px] sm:text-[10px] px-2 py-1.5 focus:outline-none focus:border-[#ED7D27] min-w-[180px]"
             />
             {INTENT_OPTIONS.map((intent) => (
               <button
                 key={intent}
                 disabled={isUpdating || isAutonomousMode}
                 onClick={() => onIntentChange(intent)}
                 className={`px-2 py-1.5 text-[8px] sm:text-[9px] uppercase tracking-widest border transition-colors ${
                   currentIntent === intent ? 'bg-[#ED7D27] text-[#141414] border-[#ED7D27] font-bold' : 'border-[#41423A] hover:border-[#ED7D27] text-[#ECE2D2]'
                 } ${isAutonomousMode ? 'opacity-30 cursor-not-allowed' : ''}`}
               >
                 {intent}
               </button>
             ))}
          </div>
        </div>

        {/* Sub-nav tabs */}
        <nav className="flex gap-8 uppercase text-[10px] tracking-widest border-t border-[#41423A] pt-4">
          {['Overview', 'Agents', 'Fleet', 'Tasks', 'Metrics', 'System'].map(tab => (
            <span 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              className={`cursor-pointer transition-colors ${activeTab === tab ? 'text-[#ED7D27] border-b-2 border-[#ED7D27] pb-2' : 'text-[#ECE2D2]/50 hover:text-[#F7F7F7]'}`}
            >
              {tab}
            </span>
          ))}
        </nav>
      </header>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-5 flex flex-col gap-5">
        
        {activeTab === 'Fleet' && <FleetOverview />}
        {activeTab === 'Tasks' && <TaskRegistry />}
        {activeTab === 'System' && <InfrastructureStatus banditStats={swarmState?.agent_c_guardrail} />}

        {(activeTab === 'Agents' || activeTab === 'Overview' || activeTab === 'Metrics') && (
          <>
            {/* Top Metrics Row */}
        <div className="grid grid-cols-2 md:grid-cols-5 border border-[#41423A]">
          <div className="p-4 border-b md:border-b-0 md:border-r border-[#41423A] flex flex-col gap-1.5">
            <span className="uppercase text-[9px] text-[#ECE2D2]/60 tracking-widest">Swarm Health</span>
            <span className="text-2xl font-bold text-[#F7F7F7]">98.7%</span>
            <span className="text-[9px] text-[#ED7D27] flex items-center gap-1"><ArrowUp size={10}/> 2.4%</span>
          </div>
          <div className="p-4 border-b md:border-b-0 md:border-r border-[#41423A] flex flex-col gap-1.5">
            <span className="uppercase text-[9px] text-[#ECE2D2]/60 tracking-widest">Active Agents</span>
            <span className="text-2xl font-bold text-[#F7F7F7]">12 <span className="text-sm text-[#ECE2D2]/50">/ 16</span></span>
            <span className="text-[9px] text-[#ED7D27] flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-[#ED7D27] rounded-full"></div> 12 ACTIVE</span>
          </div>
          <div className="p-4 border-b md:border-b-0 md:border-r border-[#41423A] flex flex-col gap-1.5">
            <span className="uppercase text-[9px] text-[#ECE2D2]/60 tracking-widest">Tasks / Min</span>
            <span className="text-2xl font-bold text-[#F7F7F7]">245</span>
            <span className="text-[9px] text-[#ED7D27] flex items-center gap-1"><ArrowUp size={10}/> 18%</span>
          </div>
          <div className="p-4 border-r border-[#41423A] flex flex-col gap-1.5">
            <span className="uppercase text-[9px] text-[#ECE2D2]/60 tracking-widest">Success Rate</span>
            <span className="text-2xl font-bold text-[#F7F7F7]">96.3%</span>
            <span className="text-[9px] text-[#ED7D27] flex items-center gap-1"><ArrowUp size={10}/> 1.7%</span>
          </div>
          <div className="p-4 flex flex-col gap-1.5">
            <span className="uppercase text-[9px] text-[#ECE2D2]/60 tracking-widest">Avg Latency</span>
            <span className="text-2xl font-bold text-[#F7F7F7]">142ms</span>
            <span className="text-[9px] text-green-500 flex items-center gap-1"><ArrowDown size={10}/> 8ms</span>
          </div>
        </div>

        {/* Agent A Panel */}
        <div className="border border-[#41423A] flex flex-col">
          <div className="border-b border-[#41423A] p-3 flex justify-between items-center bg-[#1a1a1a]">
            <div className="flex items-center gap-3">
              <span className="uppercase font-bold text-[#F7F7F7] tracking-widest text-[11px]">Agent A: Content Sculptor</span>
              <div className="px-2 py-0.5 border border-[#ED7D27] text-[#ED7D27] text-[9px] flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-[#ED7D27] rounded-full"></div> ACTIVE
              </div>
            </div>
            <div className="flex gap-6 text-[9px] text-[#ECE2D2]/50 tracking-widest hidden md:flex">
              <span>UPTIME: 02:14:37</span>
              <span>ID: AGT-A-CS-01</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 md:h-[220px]">
            {/* Specs */}
            <div className="col-span-1 md:col-span-3 border-b md:border-b-0 md:border-r border-[#41423A] p-4 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Role</span>
                <span className="text-[10px]">Content generation & optimization</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Model</span>
                <span className="text-[10px]">gpt-4o-mini</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Temperature</span>
                <span className="text-[10px]">0.35</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Top P</span>
                <span className="text-[10px]">0.92</span>
              </div>
              <div className="flex flex-col gap-1.5 mt-auto">
                <div className="flex justify-between items-end"><span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Task Queue</span><span className="text-[9px]">62%</span></div>
                <div className="h-1 bg-[#41423A] w-full"><div className="h-full bg-[#ED7D27] w-[62%]"></div></div>
              </div>
            </div>
            {/* Log Stream */}
            <div className="col-span-1 md:col-span-6 border-b md:border-b-0 md:border-r border-[#41423A] p-4 flex flex-col h-[200px] md:h-auto">
              <span className="uppercase text-[10px] text-[#ECE2D2]/50 tracking-widest mb-3">Live Log Stream</span>
              <div className="flex-1 overflow-y-auto scrollbar-hide text-[10px] flex flex-col gap-1.5">
                {agentALogs.map((l: string, i: number) => (
                   <div key={i} className="flex gap-3">
                     <span className="text-[#ECE2D2]/40 shrink-0">[{new Date().toISOString().split('T')[1].slice(0,8)}]</span>
                     <span className={l.includes('AGENT_A') ? 'text-[#ED7D27]' : ''}>{l}</span>
                   </div>
                ))}
                {isUpdating && <div className="text-[#ED7D27] animate-pulse">Processing intent mutation...</div>}
                <div ref={terminalEndRef1} />
              </div>
            </div>
            {/* Charts */}
            <div className="col-span-1 md:col-span-3 p-4 flex flex-col">
              <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest mb-3">Performance (Last 15 Min)</span>
              <div className="h-[90px] w-full mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={miniChartData1}>
                    <XAxis dataKey="time" hide />
                    <YAxis domain={[0, 1]} hide />
                    <Line type="monotone" dataKey="val" stroke="#ED7D27" strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-between gap-4 mt-auto">
                <div className="flex flex-col gap-1.5">
                  <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Quality Score</span>
                  <span className="text-lg font-bold text-[#F7F7F7]">0.91</span>
                  <span className="text-[9px] text-[#ED7D27] flex items-center"><ArrowUp size={8}/> 3.2%</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Error Rate</span>
                  <span className="text-lg font-bold text-[#F7F7F7]">0.02%</span>
                  <span className="text-[9px] text-green-500 flex items-center"><ArrowDown size={8}/> 0.01%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Agent C Panel */}
        <div className="border border-[#41423A] flex flex-col">
          <div className="border-b border-[#41423A] p-3 flex justify-between items-center bg-[#1a1a1a]">
            <div className="flex items-center gap-3">
              <span className="uppercase font-bold text-[#F7F7F7] tracking-widest text-[11px]">Agent C: Multi-Armed Bandit Guardrail</span>
              <div className="px-2 py-0.5 border border-[#ED7D27] text-[#ED7D27] text-[9px] flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-[#ED7D27] rounded-full"></div> ACTIVE
              </div>
            </div>
            <div className="flex gap-6 text-[9px] text-[#ECE2D2]/50 tracking-widest hidden md:flex">
              <span>UPTIME: 03:47:12</span>
              <span>ID: AGT-C-MAB-01</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 md:h-[220px]">
            {/* Specs */}
            <div className="col-span-1 md:col-span-3 border-b md:border-b-0 md:border-r border-[#41423A] p-4 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Role</span>
                <span className="text-[10px]">Exploration vs Exploitation</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Algorithm</span>
                <span className="text-[10px]">Thompson Sampling</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Arms</span>
                <span className="text-[10px]">7</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Exploration Rate</span>
                <span className="text-[10px]">0.18</span>
              </div>
              <div className="flex flex-col gap-1.5 mt-auto">
                <div className="flex justify-between items-end"><span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Memory</span><span className="text-[9px]">48%</span></div>
                <div className="h-1 bg-[#41423A] w-full"><div className="h-full bg-[#ED7D27] w-[48%]"></div></div>
              </div>
            </div>
            {/* Log Stream */}
            <div className="col-span-1 md:col-span-6 border-b md:border-b-0 md:border-r border-[#41423A] p-4 flex flex-col h-[200px] md:h-auto">
              <span className="uppercase text-[10px] text-[#ECE2D2]/50 tracking-widest mb-3">Live Log Stream</span>
              <div className="flex-1 overflow-y-auto scrollbar-hide text-[10px] flex flex-col gap-1.5">
                {agentCLogs.map((l: string, i: number) => (
                   <div key={i} className="flex gap-3">
                     <span className="text-[#ECE2D2]/40 shrink-0">[{new Date().toISOString().split('T')[1].slice(0,8)}]</span>
                     <span className={l.includes('AGENT_C') ? 'text-[#ED7D27]' : ''}>{l}</span>
                   </div>
                ))}
                <div ref={terminalEndRef2} />
              </div>
            </div>
            {/* Charts */}
            <div className="col-span-1 md:col-span-3 p-4 flex flex-col">
              <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest mb-3">Cumulative Reward</span>
              <div className="h-[90px] w-full mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={miniChartData2}>
                    <XAxis dataKey="time" hide />
                    <YAxis domain={[0, 1]} hide />
                    <Line type="monotone" dataKey="val" stroke="#ED7D27" strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-between gap-4 mt-auto">
                <div className="flex flex-col gap-1.5">
                  <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Cum. Reward</span>
                  <span className="text-lg font-bold text-[#F7F7F7]">245.7</span>
                  <span className="text-[9px] text-[#ED7D27] flex items-center"><ArrowUp size={8}/> 12.4%</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest">Regret</span>
                  <span className="text-lg font-bold text-[#F7F7F7]">0.22</span>
                  <span className="text-[9px] text-green-500 flex items-center"><ArrowDown size={8}/> 4.3%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Unified Living Context Engine (RAG + Agent B) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:h-[180px]">
          {/* Left Column (New RAG Terminal) */}
          <motion.div 
            key={currentIntent}
            initial={{ opacity: 0.5, borderColor: '#ED7D27' }}
            animate={{ opacity: 1, borderColor: '#41423A' }}
            transition={{ duration: 1 }}
            className="border border-[#41423A] bg-[#141414] p-3 flex flex-col font-mono text-[9px] text-[#ECE2D2] h-[180px] md:h-auto"
          >
            <div className="text-[#ED7D27] uppercase tracking-widest font-bold mb-3">
              // VECTOR_DB RETRIEVAL (RAG)
            </div>
            <div className="mb-4 opacity-70">
              ACTIVE_EMBEDDING: {swarmState?.context_engine?.query_vector || "[0.84, -0.12, 0.44...]"}
            </div>
            <div className="flex flex-col gap-2 flex-1 overflow-y-auto scrollbar-hide">
              {swarmState?.context_engine?.retrieved_history?.map((item: any, i: number) => (
                <div key={i} className="flex flex-col border-l-2 border-[#ED7D27] pl-2 opacity-80">
                  <span className="text-[#ED7D27]">
                    &gt; [MATCH: {item.cosine_similarity}] CHANNEL: {item.channel}
                  </span>
                  <span className="text-[8px] opacity-60">TIME: {item.timestamp}</span>
                  <span className="truncate">SUMMARY: {item.summary}</span>
                </div>
              ))}
              {!swarmState?.context_engine && (
                <div className="opacity-50">Waiting for context hydration...</div>
              )}
            </div>
          </motion.div>

          {/* Right Column (Agent B Preview) */}
          <div className="border border-[#41423A] bg-[#1a1a1a] p-4 flex flex-col font-mono h-[180px] md:h-auto">
            <div className="flex items-center gap-3 mb-4">
              <span className="uppercase font-bold text-[#F7F7F7] tracking-widest text-[11px]">
                Agent B: Cross-Channel Bridge
              </span>
              <div className="px-2 py-0.5 border border-[#ED7D27] text-[#ED7D27] text-[9px] flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-[#ED7D27] rounded-full animate-pulse"></div> ACTIVE
              </div>
            </div>
            <span className="uppercase text-[9px] text-[#ECE2D2]/50 tracking-widest mb-2">WhatsApp Handoff Payload Generated:</span>
            <div className="flex-1 border border-[#41423A] bg-[#141414] p-3 text-[10px] text-[#ECE2D2] overflow-y-auto">
              {swarmState?.agent_b_bridge?.whatsapp_draft || "Waiting for cross-channel payload..."}
            </div>
            <div className="mt-3 flex justify-between items-center text-[9px] text-[#ECE2D2]/50">
              <span>Expected Continuity Rate:</span>
              <span className="text-[#ED7D27] font-bold">{swarmState?.agent_b_bridge?.expected_continuity_rate || "N/A"}</span>
            </div>
          </div>
        </div>
        </>
      )}

      </div>
    </div>
  );
}
