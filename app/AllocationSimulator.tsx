"use client";
import { useRef, useState } from "react";

/* Allocation simulator (simulation only — the real dashboard and API are
   untouched). Shows the same rules the backend enforces: mandatory
   providers per service, round-robin for the rest, monthly quota of 10. */

const SERVICES = [
  { name: "Plumbing", mandatory: [1], pool: [2, 3, 4] },
  { name: "Electrical", mandatory: [5], pool: [6, 7, 8] },
  { name: "Home cleaning", mandatory: [1, 4], pool: [2, 3, 5, 6, 7, 8] },
];
const QUOTA = 10;

export default function AllocationSimulator() {
  const [service, setService] = useState(0);
  const [counts, setCounts] = useState<number[]>(Array(8).fill(0));
  const [assigned, setAssigned] = useState<number[]>([]);
  const [enquiries, setEnquiries] = useState(0);
  const pointer = useRef<Record<number, number>>({});

  function simulate() {
    const svc = SERVICES[service];
    const picks = [...svc.mandatory];
    let p = pointer.current[service] ?? 0;
    while (picks.length < 3) {
      const candidate = svc.pool[p % svc.pool.length];
      p += 1;
      if (!picks.includes(candidate) && counts[candidate - 1] < QUOTA) picks.push(candidate);
      if (p > 50) break;
    }
    pointer.current[service] = p;
    setAssigned([]);
    picks.forEach((provider, i) => {
      window.setTimeout(() => {
        setAssigned((prev) => [...prev, provider]);
        setCounts((prev) => prev.map((c, idx) => (idx === provider - 1 ? Math.min(QUOTA, c + 1) : c)));
      }, 280 * (i + 1));
    });
    setEnquiries((n) => n + 1);
  }

  function reset() {
    setCounts(Array(8).fill(0)); setAssigned([]); setEnquiries(0); pointer.current = {};
  }

  return (
    <section aria-label="Allocation simulator" className="glass-panel mt-10 p-6" style={{ background: "#eef6e4" }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-extrabold" style={{ color: "#1e3a2a" }}>See how an enquiry is routed</h2>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "#fdf0d3", border: "1px solid #e3b959", color: "#7a5200" }}>simulation</span>
      </div>
      <p className="text-sm mt-1" style={{ color: "#4d6b57" }}>
        Pick a service and send a test enquiry. Three providers get it: the mandatory ones first, then round-robin, never past the monthly quota of {QUOTA}.
      </p>
      <div className="flex flex-wrap gap-2 mt-4" role="group" aria-label="Choose service">
        {SERVICES.map((s, i) => (
          <button key={s.name} onClick={() => { setService(i); setAssigned([]); }} aria-pressed={service === i}
            className="px-4 py-2 rounded-[10px] text-sm font-bold border"
            style={service === i
              ? { background: "#2e7d4f", color: "#f0fdf4", borderColor: "#2e7d4f" }
              : { background: "#f4f9ec", color: "#1e3a2a", borderColor: "#a9cba4" }}>
            {s.name}
          </button>
        ))}
        <button onClick={simulate} className="px-4 py-2 rounded-[10px] text-sm font-bold text-white" style={{ background: "#d97706" }}>
          Send test enquiry
        </button>
        <button onClick={reset} className="px-3 py-2 rounded-[10px] text-sm font-semibold border" style={{ background: "#f4f9ec", color: "#4d6b57", borderColor: "#a9cba4" }}>
          Reset
        </button>
      </div>
      <p className="text-xs mt-3 font-semibold" style={{ color: "#4d6b57" }} aria-live="polite">
        {enquiries === 0 ? "No test enquiries yet." : `${enquiries} test ${enquiries === 1 ? "enquiry" : "enquiries"} routed${assigned.length ? ` — latest went to ${assigned.map((p) => `Provider ${p}`).join(", ")}` : ""}.`}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        {counts.map((count, i) => {
          const isAssigned = assigned.includes(i + 1);
          const mandatory = SERVICES[service].mandatory.includes(i + 1);
          return (
            <div key={i} className={`chip rounded-[12px] p-3 border ${isAssigned ? "assigned" : ""}`}
              style={{ background: isAssigned ? "#cdeeda" : "#f4f9ec", borderColor: isAssigned ? "#2e7d4f" : "#bcd2ba" }}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold" style={{ color: "#1e3a2a" }}>Provider {i + 1}</span>
                {mandatory && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#fdf0d3", color: "#7a5200" }}>mandatory</span>}
              </div>
              <div className="h-2.5 rounded-full mt-2 overflow-hidden" style={{ background: "#dcead2" }} aria-hidden="true">
                <div className="quota-fill h-full rounded-full" style={{ width: `${(count / QUOTA) * 100}%`, background: count >= QUOTA ? "#dc2626" : "#2e7d4f" }} />
              </div>
              <div className="text-[11px] mt-1 font-semibold" style={{ color: "#4d6b57" }}>{count} / {QUOTA} this month</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
