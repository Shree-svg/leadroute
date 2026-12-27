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
        background: "#f4f5f0",
      }}
    >

      <div className="glass-panel w-full max-w-2xl rounded-xl p-10 fade-in relative z-10">

        {/* Header */}
        <div className="text-center border-b border-[#d6d9ce] pb-6 mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#23281f] mb-1"
            style={{ fontFamily: "Inter, sans-serif" }}>
            Request a service
          </h1>
          <p className="text-[#5c6656] font-mono text-sm">Tell us what you need. Three providers will be assigned to your enquiry.</p>
        </div>

        {/* Status banner */}
        {status.type && (
          <div className={`mb-6 px-4 py-3 rounded border font-mono text-sm fade-in ${
            status.type === "success"
              ? "bg-[#2e7d4f]/10 border-[#2e7d4f]/40 text-[#2e7d4f]"
              : "bg-[#b3261e]/10 border-[#b3261e]/40 text-[#b3261e]"
          }`}>
            <span className="mr-2">{status.type === "success" ? "✓" : "✗"}</span>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 font-mono text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[#5c6656] text-xs tracking-widest uppercase">Operator ID (Name)</label>
              <input type="text" required value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="terminal-input" placeholder="_" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[#5c6656] text-xs tracking-widest uppercase">Comms Link (Phone)</label>
              <input type="tel" required value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className="terminal-input" placeholder="+_" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[#5c6656] text-xs tracking-widest uppercase">Sector (City)</label>
              <input type="text" required value={form.city}
                onChange={e => setForm({ ...form, city: e.target.value })}
                className="terminal-input" placeholder="_" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[#5c6656] text-xs tracking-widest uppercase">Protocol Type</label>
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
            <label className="text-[#5c6656] text-xs tracking-widest uppercase">Mission Parameters (Description)</label>
            <textarea required rows={4} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="terminal-input resize-none" placeholder="Enter logic parameters here..._" />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 bg-[#3f6b4f] text-[#ffffff] font-bold text-xs uppercase tracking-widest px-8 py-3 rounded transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_24px_rgba(63,107,79,0.6)]"
              style={{ fontFamily: "JetBrains Mono, monospace" }}>
              
              {loading ? "TRANSMITTING..." : "EXECUTE REQUEST"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
