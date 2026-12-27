"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
interface LeadEntry { assignmentId: number; leadId: number; customerName: string; phone: string; city: string; service: string; description: string; createdAt: string; }
interface ProviderData { id: number; name: string; monthlyQuota: number; leadsCount: number; remainingQuota: number; leads: LeadEntry[]; }
export default function DashboardPage() {
  const [providers, setProviders] = useState<ProviderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [flash, setFlash] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fetchProviders = useCallback(async () => {
    try {
      const token = localStorage.getItem("leadroute_admin_token");
      const res = await fetch("/api/providers", token ? { headers: { "x-admin-token": token } } : undefined);
      const data = await res.json();
      setProviders(Array.isArray(data) ? data : []);
      setLastUpdated(new Date().toLocaleTimeString());
      setFlash(true);
      setTimeout(() => setFlash(false), 800);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    fetchProviders();
    const es = new EventSource("/api/sse");
    es.onmessage = e => { if (e.data === "update") fetchProviders(); };
    es.onerror = () => { es.close(); const id = setInterval(fetchProviders, 5000); return () => clearInterval(id); };
    return () => es.close();
  }, [fetchProviders]);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let raf: number; let t = 0; const NUM = 28;
    const resize = () => { const p = canvas.parentElement; if (!p) return; const r = p.getBoundingClientRect(); canvas.width = r.width; canvas.height = r.height; };
    resize(); window.addEventListener("resize", resize);
    const draw = () => {
      raf = requestAnimationFrame(draw); if (!canvas.width || !canvas.height) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const bw = canvas.width / NUM - 3;
      const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
      grad.addColorStop(0, "#3f6b4f"); grad.addColorStop(1, "#6b705c");
      for (let i = 0; i < NUM; i++) {
        const noise = (Math.random() - 0.5) * 0.25;
        let val = Math.sin(t * 0.05 + i * 0.3) * 0.5 + 0.5;
        val = val * 0.6 + (Math.sin(t * 0.02 - i * 0.1) * 0.5 + 0.5) * 0.4 + noise;
        if (Math.random() > 0.96) val += 0.25;
        val = Math.max(0.05, Math.min(0.95, val));
        const bh = val * canvas.height; const x = i * (canvas.width / NUM) + 1.5;
        ctx.fillStyle = grad; ctx.shadowBlur = 12; ctx.shadowColor = "#3f6b4f";
        ctx.fillRect(x, canvas.height - bh, bw, bh);
        ctx.fillStyle = "#fff"; ctx.shadowColor = "#fff";
        ctx.fillRect(x, canvas.height - bh - 3, bw, 2);
      }
      t++;
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  const totalQuota = providers.reduce((s, p) => s + p.remainingQuota, 0);
  const totalLeads = providers.reduce((s, p) => s + p.leadsCount, 0);
  const totalAssigned = providers.reduce((s, p) => s + p.leads.length, 0);
  const allRows = providers.flatMap(p => p.leads.map(l => ({ ...l, providerName: p.name, remainingQuota: p.remainingQuota }))).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  if (loading) return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
      <p className="font-mono text-[#3f6b4f] text-sm tracking-widest animate-pulse">LOADING SYSTEM DATA...</p>
    </div>
  );
  return (
    <div className="p-4 md:p-8 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8 fade-in">
          <div className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <span className="text-[#5c6656] text-xs font-mono tracking-widest uppercase">Quota Remaining</span>
              
            </div>
            <div className={`text-4xl md:text-5xl font-black font-mono text-[#23281f] transition-all duration-300 ${flash ? "text-[#3f6b4f]" : ""}`}>{totalQuota.toLocaleString()}</div>
            <div className="prog-track h-1"><div className="prog-fill bg-[#3f6b4f]" style={{ width: `${Math.min(100, providers.length > 0 ? (totalQuota / (providers.length * 10)) * 100 : 0)}%` }} /></div>
            <p className="text-[#7a8272] font-mono text-xs">across {providers.length} providers</p>
          </div>
          <div className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-3 fade-in-1">
            <div className="flex justify-between items-center">
              <span className="text-[#5c6656] text-xs font-mono tracking-widest uppercase">Leads Received</span>
              
            </div>
            <div className={`text-4xl md:text-5xl font-black font-mono text-[#23281f] transition-all duration-300 ${flash ? "text-[#2e7d4f]" : ""}`}>{totalLeads.toLocaleString()}</div>
            <p className="text-[#6b705c] font-mono text-xs">+{providers.filter(p => p.leadsCount > 0).length} active nodes</p>
          </div>
          <div className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-3 fade-in-2">
            <div className="flex justify-between items-center">
              <span className="text-[#5c6656] text-xs font-mono tracking-widest uppercase">Assignments</span>
              
            </div>
            <div className="text-4xl md:text-5xl font-black font-mono text-[#23281f]">{totalAssigned.toLocaleString()}</div>
            <p className="text-[#5c6656] font-mono text-xs">{totalLeads > 0 ? ((totalAssigned / (totalLeads * 3)) * 100).toFixed(1) : "0.0"}% fill rate</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 md:mb-8 fade-in-1">
          {providers.map(p => (
            <div key={p.id} className="glass-panel rounded-lg p-3 cursor-pointer transition-all" onClick={() => setExpanded(prev => ({ ...prev, [p.id]: !prev[p.id] }))}>
              <p className="text-xs font-mono text-[#5c6656] uppercase tracking-widest mb-1">{p.name}</p>
              <p className={`text-2xl font-black font-mono ${p.leadsCount > 0 ? "text-[#3f6b4f]" : "text-[#c9cec0]"}`}>{p.leadsCount}</p>
              <p className="text-xs text-[#7a8272] mb-1.5">leads received</p>
              <div className="prog-track h-1 mb-1"><div className="prog-fill" style={{ width: `${Math.min(100, (p.leadsCount / p.monthlyQuota) * 100)}%`, background: p.remainingQuota <= 3 ? "#b3261e" : "#3f6b4f" }} /></div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-[#7a8272]">{p.leadsCount}/{p.monthlyQuota}</span>
                <span className={p.remainingQuota > 3 ? "text-[#2e7d4f]" : "text-[#b3261e]"}>{p.remainingQuota} left</span>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 fade-in-2">
          <div className="lg:col-span-2 glass-panel rounded-xl p-4 md:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[#3f6b4f] font-bold text-base">Recent Routing Activity</h3>
              <Link href="/request-service" className="text-xs font-mono text-[#3f6b4f] border border-[#3f6b4f]/30 px-3 py-1.5 rounded hover:bg-[#3f6b4f]/10 transition-colors">+ New Lead</Link>
            </div>
            {lastUpdated && <p className="text-xs font-mono text-[#7a8272]">Last sync: {lastUpdated}</p>}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#d6d9ce] text-[#5c6656] text-xs font-mono tracking-widest uppercase">
                    <th className="py-2 px-2 font-normal">Lead ID</th>
                    <th className="py-2 px-2 font-normal">Customer</th>
                    <th className="py-2 px-2 font-normal hidden sm:table-cell">Service</th>
                    <th className="py-2 px-2 font-normal">Provider</th>
                    <th className="py-2 px-2 font-normal hidden md:table-cell">Time</th>
                    <th className="py-2 px-2 font-normal">Status</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-xs">
                  {allRows.slice(0, 15).map((row, i) => (
                    <tr key={row.assignmentId} className={`border-b border-white/5 hover:bg-[#ffffff]/50 transition-colors ${i % 2 === 1 ? "bg-white/[0.015]" : ""}`}>
                      <td className="py-2 px-2 text-[#3f6b4f]">L-{String(row.leadId).padStart(5, "0")}</td>
                      <td className="py-2 px-2 text-[#23281f]">{row.customerName}</td>
                      <td className="py-2 px-2 text-[#5c6656] hidden sm:table-cell">{row.service}</td>
                      <td className="py-2 px-2 text-[#23281f]">{row.providerName}</td>
                      <td className="py-2 px-2 text-[#7a8272] hidden md:table-cell">{new Date(row.createdAt).toLocaleTimeString()}</td>
                      <td className="py-2 px-2"><span className="flex items-center gap-1"><div className="glow-orb-green" style={{ width: 7, height: 7 }} /><span className="text-[#2e7d4f]">DELIVERED</span></span></td>
                    </tr>
                  ))}
                  {allRows.length === 0 && (
                    <tr><td colSpan={6} className="py-8 text-center font-mono text-xs">
                      <div className="flex flex-col items-center gap-3 text-[#7a8272]">
                        
                        No routing activity yet.{" "}
                        <Link href="/request-service" className="text-[#3f6b4f] hover:underline">Submit a lead to begin →</Link>
                      </div>
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {providers.filter(p => p.leads.length > 0 && expanded[p.id]).map(p => (
              <div key={p.id} className="border border-[#d6d9ce] rounded-lg overflow-hidden mt-2">
                <div className="px-4 py-2 bg-[#ffffff] flex justify-between items-center">
                  <span className="font-mono text-xs text-[#3f6b4f] uppercase">{p.name} — {p.leads.length} lead{p.leads.length !== 1 ? "s" : ""}</span>
                  <button onClick={() => setExpanded(prev => ({ ...prev, [p.id]: false }))} className="text-[#7a8272] hover:text-[#23281f]"></button>
                </div>
                {p.leads.map(l => (
                  <div key={l.assignmentId} className="px-4 py-2 border-t border-white/5 font-mono text-xs grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <span className="text-[#23281f]">{l.customerName}</span>
                    <span className="text-[#7a8272]">{l.phone} · {l.city}</span>
                    <span className="text-[#5c6656] truncate">{l.description}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="glass-panel rounded-xl p-4 md:p-6 flex flex-col gap-4">
            <h3 className="text-[#3f6b4f] font-bold text-base">Provider load</h3>
            <div className="flex-1 relative rounded overflow-hidden min-h-[180px] md:min-h-[200px]">
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {providers.slice(0, 4).map(p => (
                <div key={p.id} className="bg-[#eef0e8] rounded p-2 border border-white/5">
                  <p className="text-xs font-mono text-[#7a8272]">{p.name}</p>
                  <p className="text-sm font-bold font-mono"><span className={p.leadsCount > 0 ? "text-[#3f6b4f]" : "text-[#c9cec0]"}>{p.leadsCount}</span><span className="text-[#c9cec0]">/{p.monthlyQuota}</span></p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
