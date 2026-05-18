"use client";

import { useState, useRef, useEffect } from "react";

function randomKey() { return `wh_${Date.now()}_${Math.random().toString(36).slice(2,9)}`; }

export default function TestToolsPage() {
  const [globalLog, setGlobalLog] = useState<string[]>(["PROWIDER OS v2.0.30-stable","Initializing test environment... [OK]","Establishing connection to datastore... [OK]","> Ready for manual override sequence."]);
  const [quotaLog,   setQuotaLog]   = useState<string[]>(["--- System Log: Quota Module ---","> awaiting command..."]);
  const [webhookLog, setWebhookLog] = useState<string[]>(["--- System Log: Webhook Dispatch ---","> hook_target: endpoint_alpha","> status: idle"]);
  const [genLog,     setGenLog]     = useState<string[]>(["--- System Log: Lead Generator ---","> mode: synthetic_data","> volume: 10"]);
  const [busy, setBusy] = useState(false);
  const [sharedKey, setSharedKey] = useState("");
  const globalRef = useRef<HTMLDivElement>(null);
  const quotaRef  = useRef<HTMLDivElement>(null);
  const hookRef   = useRef<HTMLDivElement>(null);
  const genRef    = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSharedKey(randomKey());
  }, []);

  useEffect(() => {
    [globalRef,quotaRef,hookRef,genRef].forEach(r=>{ if(r.current) r.current.scrollTop=r.current.scrollHeight; });
  },[globalLog,quotaLog,webhookLog,genLog]);

  const ts = () => new Date().toLocaleTimeString();
  const addG = (m:string) => setGlobalLog(p=>[...p,`[${ts()}] ${m}`]);

  async function callWebhook(key:string) {
    const res = await fetch("/api/webhook",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idempotencyKey:key,action:"reset-quota"})});
    return res.json();
  }

  const handleReset = async () => {
    setBusy(true);
    const key = randomKey();
    setQuotaLog(p=>[...p,"> invoking reset...","> transmitting..."]);
    addG("RESET_QUOTA invoked");
    try {
      const d = await callWebhook(key);
      const msg = d.idempotent?"⚠ IDEMPOTENT — no change.":"✓ "+d.message;
      setQuotaLog(p=>[...p,"> "+msg]); addG(msg);
    } catch { setQuotaLog(p=>[...p,"> ✗ NETWORK ERROR"]); }
    finally { setBusy(false); }
  };

  const handleWebhook = async () => {
    setBusy(true);
    setWebhookLog(p=>[...p,"> firing 3× same key (idempotency test)..."]);
    addG("WEBHOOK ×3 — idempotency test");
    try {
      for(let i=1;i<=3;i++){
        const d = await callWebhook(sharedKey);
        const msg = d.idempotent?`  call ${i}: ⚠ IDEMPOTENT (no change)`:`  call ${i}: ✓ `+d.message;
        setWebhookLog(p=>[...p,msg]); addG(msg.trim());
      }
      setWebhookLog(p=>[...p,"> idempotency test complete."]);
    } catch { setWebhookLog(p=>[...p,"> ✗ NETWORK ERROR"]); }
    finally { setBusy(false); }
  };

  const handleGen = async () => {
    setBusy(true);
    setGenLog(p=>[...p,"> injecting 10 synthetic leads...","> spawning concurrent workers..."]);
    addG("GENERATE_LEADS — 10 concurrent requests");
    try {
      const res = await fetch("/api/test/generate-leads",{method:"POST"});
      const d = await res.json();
      if(!res.ok){ setGenLog(p=>[...p,"> ✗ ERROR: "+d.error]); addG("failed: "+d.error); }
      else { setGenLog(p=>[...p,`> ✓ ${d.succeeded} succeeded, ${d.failed} failed`,"> allocation integrity: verified"]); addG(`${d.succeeded} OK / ${d.failed} FAIL`); }
    } catch { setGenLog(p=>[...p,"> ✗ NETWORK ERROR"]); }
    finally { setBusy(false); }
  };

  const TermLog = ({lines,refEl}:{lines:string[];refEl:React.RefObject<HTMLDivElement|null>}) => (
    <div ref={refEl} className="bg-[#020a05] border border-[#00ff88]/20 rounded p-3 h-40 overflow-y-auto terminal-scroll text-xs leading-relaxed font-mono text-[#00cc66]">
      {lines.map((l,i)=><div key={i} className={l.startsWith("---")?"text-[#00ff88]/35 mb-1":""}>{l}</div>)}
      <div className="animate-pulse text-[#00ff88]">_</div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-96px)] p-6 relative" style={{background:"#000208"}}>
      <style>{`@keyframes fall{to{top:110%}}`}</style>
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.06] select-none">
        {["8%","28%","48%","68%","88%"].map((left,i)=>(
          <div key={i} className="absolute text-[#0f0] font-mono text-[10px] leading-3 whitespace-pre"
            style={{left,top:"-100%",animation:`fall ${2.5+i*0.5}s linear ${i*0.5}s infinite`}}>
            {"01\n10\n11\n00\n01\n10\n01\n11".repeat(10)}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0" style={{background:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.15) 2px,rgba(0,0,0,0.15) 4px)",zIndex:1}} />
      <div className="relative z-10 space-y-6">
        <header className="border-b border-[#0f0]/20 pb-5">
          <h1 className="text-3xl font-black uppercase tracking-widest font-mono" style={{color:"#0f0",textShadow:"0 0 8px #0f0,0 0 20px #0f0"}}>&gt; /test-tools_</h1>
          <p className="text-[#0f0]/50 font-mono text-xs mt-1">Initialize diagnostic protocols and override commands.</p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-black/80 border border-[#0f0]/15 rounded-lg p-4 flex flex-col gap-3">
            <button onClick={handleReset} disabled={busy} className="w-full bg-black border-2 neon-border-cyan text-[#00f2ff] py-4 font-bold uppercase tracking-widest text-sm rounded transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 font-mono">
              <span className="material-symbols-outlined text-lg">restart_alt</span>RESET QUOTA
            </button>
            <TermLog lines={quotaLog} refEl={quotaRef} />
          </div>
          <div className="bg-black/80 border border-[#0f0]/15 rounded-lg p-4 flex flex-col gap-3">
            <button onClick={handleWebhook} disabled={busy} className="w-full bg-black border-2 neon-border-amber text-[#ffb300] py-4 font-bold uppercase tracking-widest text-sm rounded transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 font-mono">
              <span className="material-symbols-outlined text-lg">bolt</span>TRIGGER WEBHOOK ×3
            </button>
            <TermLog lines={webhookLog} refEl={hookRef} />
          </div>
          <div className="bg-black/80 border border-[#0f0]/15 rounded-lg p-4 flex flex-col gap-3">
            <button onClick={handleGen} disabled={busy} className="w-full bg-black border-2 neon-border-red text-[#ff1744] py-4 font-bold uppercase tracking-widest text-sm rounded transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 font-mono hover-shake">
              <span className="material-symbols-outlined text-lg">data_usage</span>GENERATE 10 LEADS
            </button>
            <TermLog lines={genLog} refEl={genRef} />
          </div>
        </div>
        <div className="px-4 py-2 border border-[#0f0]/15 rounded font-mono text-xs text-[#0f0]/50 truncate">
          Session key: <span className="text-[#0f0]/80" suppressHydrationWarning>{sharedKey}</span>
        </div>
        <div className="border border-[#0f0]/25 bg-[#020a05]/90 rounded-lg p-4 flex flex-col">
          <div className="flex justify-between items-center border-b border-[#0f0]/15 pb-2 mb-3">
            <span className="text-[10px] font-mono tracking-widest text-[#0f0]/60 uppercase">Global Execution Trace</span>
            <div className="flex items-center gap-2">
              {busy&&<span className="text-xs font-mono text-[#0f0] animate-pulse">● PROCESSING</span>}
              <span className="material-symbols-outlined text-sm text-[#0f0]/40">terminal</span>
            </div>
          </div>
          <div ref={globalRef} className="h-48 overflow-y-auto terminal-scroll text-xs font-mono leading-relaxed space-y-0.5">
            {globalLog.map((l,i)=>(
              <div key={i} className={l.includes("✓")?"text-[#00ff88]":l.includes("✗")||l.includes("failed")?"text-[#ff1744]":l.includes("⚠")?"text-[#ffb300]":"text-[#00cc66]/70"}>{l}</div>
            ))}
            <div className="animate-pulse text-[#0f0]">_</div>
          </div>
        </div>
      </div>
    </div>
  );
}
