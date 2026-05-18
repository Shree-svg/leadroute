"use client";

import { useState, useEffect } from "react";

interface Service { id: number; name: string; }

export default function RequestServicePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", city: "", serviceId: "", description: "" });
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({ type: null, message: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/services").then(r => r.json()).then(setServices).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: null, message: "" });
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, serviceId: Number(form.serviceId) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: data.error || "Something went wrong." });
      } else {
        setStatus({ type: "success", message: `PROTOCOL ACCEPTED — Lead ID: ${data.leadId} dispatched to ${data.assignedProviders?.length ?? 3} nodes.` });
        setForm({ name: "", phone: "", city: "", serviceId: "", description: "" });
      }
    } catch {
      setStatus({ type: "error", message: "NETWORK ERROR — Connection to datastore failed." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative"
      style={{
        background: "linear-gradient(to bottom, #050b18, #0d1321)",
      }}
    >
      {/* Aurora blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(0,242,255,0.05) 0%, transparent 60%)" }} />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(116,33,248,0.05) 0%, transparent 60%)" }} />
      </div>

      <div className="glass-panel w-full max-w-2xl rounded-xl p-10 shadow-[0_0_40px_rgba(0,242,255,0.06)] fade-in relative z-10">

        {/* Header */}
        <div className="text-center border-b border-white/10 pb-6 mb-8">
          <h1 className="text-4xl font-black uppercase tracking-tight text-[#00f2ff] mb-1"
            style={{ fontFamily: "Inter, sans-serif" }}>
            DEPLOY REQUEST
          </h1>
          <p className="text-[#b9cacb] font-mono text-sm">Initialize new service protocol sequence.</p>
        </div>

        {/* Status banner */}
        {status.type && (
          <div className={`mb-6 px-4 py-3 rounded border font-mono text-sm fade-in ${
            status.type === "success"
              ? "bg-[#00ff88]/10 border-[#00ff88]/40 text-[#00ff88]"
              : "bg-[#ff1744]/10 border-[#ff1744]/40 text-[#ff1744]"
          }`}>
            <span className="mr-2">{status.type === "success" ? "✓" : "✗"}</span>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 font-mono text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[#b9cacb] text-xs tracking-widest uppercase">Operator ID (Name)</label>
              <input type="text" required value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="terminal-input" placeholder="_" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[#b9cacb] text-xs tracking-widest uppercase">Comms Link (Phone)</label>
              <input type="tel" required value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className="terminal-input" placeholder="+_" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[#b9cacb] text-xs tracking-widest uppercase">Sector (City)</label>
              <input type="text" required value={form.city}
                onChange={e => setForm({ ...form, city: e.target.value })}
                className="terminal-input" placeholder="_" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[#b9cacb] text-xs tracking-widest uppercase">Protocol Type</label>
              <select required value={form.serviceId}
                onChange={e => setForm({ ...form, serviceId: e.target.value })}
                className="terminal-input appearance-none cursor-pointer bg-transparent">
                <option value="">SELECT_PROTOCOL</option>
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.name.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[#b9cacb] text-xs tracking-widest uppercase">Mission Parameters (Description)</label>
            <textarea required rows={4} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="terminal-input resize-none" placeholder="Enter logic parameters here..._" />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 bg-[#00f2ff] text-[#002022] font-bold text-xs uppercase tracking-widest px-8 py-3 rounded transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_24px_rgba(0,242,255,0.6)]"
              style={{ fontFamily: "JetBrains Mono, monospace" }}>
              <span className="material-symbols-outlined text-base">terminal</span>
              {loading ? "TRANSMITTING..." : "EXECUTE REQUEST"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
