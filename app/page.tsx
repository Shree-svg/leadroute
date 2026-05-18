import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 relative z-10">
      <div className="text-center max-w-xl fade-in">
        <p className="text-xs font-mono text-[#00f2ff] tracking-[0.3em] uppercase mb-4 opacity-70">
          &gt; system_ready // v2.0.30-stable
        </p>
        <h1 className="text-5xl font-black uppercase tracking-tight text-[#e1fdff] mb-2 glitch" data-text="PROWIDER">
          PROWIDER
        </h1>
        <p className="text-[#b9cacb] font-mono text-sm mb-10">
          Mini Lead Distribution System — routes customer enquiries to the right providers, fairly and in real time.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/request-service" className="bg-[#00f2ff] text-[#002022] font-bold px-6 py-3 rounded font-mono text-sm uppercase tracking-widest hover:shadow-[0_0_24px_rgba(0,242,255,0.6)] transition-all active:scale-95">
            ⌨ Deploy Request
          </Link>
          <Link href="/dashboard" className="border border-[#e1fdff]/30 text-[#e1fdff] font-bold px-6 py-3 rounded font-mono text-sm uppercase tracking-widest hover:border-[#00f2ff] hover:shadow-[0_0_14px_rgba(0,242,255,0.3)] transition-all active:scale-95">
            ⚡ Provider Dashboard
          </Link>
          <Link href="/test-tools" className="border border-[#ffb300]/40 text-[#ffb300] font-bold px-6 py-3 rounded font-mono text-sm uppercase tracking-widest hover:shadow-[0_0_14px_rgba(255,179,0,0.3)] transition-all active:scale-95">
            ⚙ Test Tools
          </Link>
        </div>
      </div>
    </div>
  );
}
