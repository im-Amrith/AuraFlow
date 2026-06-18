import Link from "next/link";
import MetricsUI from "../../components/MetricsUI";

export default function AnalyticsPage() {
  return (
    <main className="min-h-screen bg-[#141414] text-[#F7F7F7] font-sans selection:bg-[#ED7D27] selection:text-[#141414]">
      {/* Top Navigation */}
      <nav className="w-full border-b border-[#41423A] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center">
          <Link 
            href="/" 
            className="text-xs font-mono uppercase tracking-widest text-[#ECE2D2] hover:text-[#ED7D27] transition-colors duration-200"
          >
            ← Back to Swarm Console
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-6 mt-4">
        <MetricsUI />
      </div>
    </main>
  );
}
