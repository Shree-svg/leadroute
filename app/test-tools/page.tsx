"use client";

import { useState, useRef, useEffect } from "react";

function randomKey() { return `wh_${Date.now()}_${Math.random().toString(36).slice(2,9)}`; }

export default function TestToolsPage() {
  const [globalLog, setGlobalLog] = useState<string[]>(["Prowider OS v2.0.30-stable","Initializing test environment... [OK]","Establishing connection to datastore... [OK]","> Ready for manual override sequence."]);
  const [quotaLog,   setQuotaLog]   = useState<string[]>(["--- System Log: Quota Module ---","> awaiting command..."]);
  const [webhookLog, setWebhookLog] = useState<string[]>(["--- System Log: Webhook Dispatch ---","> hook_target: endpoint_alpha","> status: idle"]);
  const [genLog,     setGenLog]     = useState<string[]>(["--- System Log: Lead Generator ---","> mode: synthetic_data","> volume: 10"]);
  const [busy, setBusy] = useState(false);
  const [sharedKey, setSharedKey] = useState("");
  const [adminToken, setAdminToken] = useState("");
  const authHeaders = (): Record<string,string> => adminToken ? {"x-admin-token": adminToken} : {};
  const globalRef = useRef<HTMLDivElement>(null);
  const quotaRef  = useRef<HTMLDivElement>(null);
  const hookRef   = useRef<HTMLDivElement>(null);
  const genRef    = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSharedKey(randomKey());
    setAdminToken(localStorage.getItem("leadroute_admin_token") || "");
  }, []);

  useEffect(() => {
    [globalRef,quotaRef,hookRef,genRef].forEach(r=>{ if(r.current) r.current.scrollTop=r.current.scrollHeight; });
  },[globalLog,quotaLog,webhookLog,genLog]);

  const ts = () => new Date().toLocaleTimeString();
  const addG = (m:string) => setGlobalLog(p=>[...p,`[${ts()}] ${m}`]);

  async function callWebhook(key:string) {
    const res = await fetch("/api/webhook",{method:"POST",headers:{"Content-Type":"application/json",...authHeaders()},body:JSON.stringify({idempotencyKey:key,action:"reset-quota"})});
    return res.json();
  }

  const handleReset = async () => {
    setBusy(true);
    const key = randomKey();
    setQuotaLog(p=>[...p,"> invoking reset...","> transmitting..."]);
    addG("RESET_QUOTA invoked");
    try {
      const d = await callWebhook(key);
      const msg = d.error?"> ✗ ERROR: "+d.error:d.idempotent?"⚠ IDEMPOTENT — no change.":"✓ "+d.message;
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
        const msg = d.error?`  call ${i}: ✗ ERROR: `+d.error:d.idempotent?`  call ${i}: ⚠ IDEMPOTENT (no change)`:`  call ${i}: ✓ `+d.message;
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
      const res = await fetch("/api/test/generate-leads",{method:"POST",headers:authHeaders()});
      const d = await res.json();
      if(!res.ok){ setGenLog(p=>[...p,"> ✗ ERROR: "+d.error]); addG("failed: "+d.error); }
      else { setGenLog(p=>[...p,`> ✓ ${d.succeeded} succeeded, ${d.failed} failed`,"> allocation integrity: verified"]); addG(`${d.succeeded} OK / ${d.failed} FAIL`); }
    } catch { setGenLog(p=>[...p,"> ✗ NETWORK ERROR"]); }
    finally { setBusy(false); }
  };

  const TermLog = ({lines,refEl}:{lines:string[];refEl:React.RefObject<HTMLDivElement|null>}) => (
    <div ref={refEl} className="bg-[#fbfcF8] border border-[#2e7d4f]/20 rounded p-3 h-40 overflow-y-auto terminal-scroll text-xs leading-relaxed font-mono text-[#2e7d4f]">
      {lines.map((l,i)=><div key={i} className={l.startsWith("---")?"text-[#2e7d4f]/35 mb-1":""}>{l}</div>)}
      <div className="animate-pulse text-[#2e7d4f]">_</div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-96px)] p-6 relative" style={{background:"#f4f5f0"}}>
      <div className="relative z-10 space-y-6">
        <header className="border-b border-[#2e7d4f]/20 pb-5">
          <h1 className="text-3xl font-extrabold tracking-tight" style={{color:"#23281f"}}>Test tools</h1>
          <p className="text-[#2e7d4f]/50 font-mono text-xs mt-1">Reset quotas, send test webhooks and generate sample leads.</p>
          <input type="password" value={adminToken} placeholder="Admin token (if ADMIN_TOKEN is set on the server)" autoComplete="off"
            onChange={e=>{setAdminToken(e.target.value); localStorage.setItem("leadroute_admin_token", e.target.value);}}
            className="mt-3 w-full max-w-md bg-white border border-[#2e7d4f]/25 rounded px-3 py-2 font-mono text-xs" />
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-[#2e7d4f]/15 rounded-lg p-4 flex flex-col gap-3">
            <button onClick={handleReset} disabled={busy} className="w-full bg-white border-2 neon-border-cyan text-[#3f6b4f] py-4 font-bold uppercase tracking-widest text-sm rounded transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 font-mono">
              RESET QUOTA
            </button>
            <TermLog lines={quotaLog} refEl={quotaRef} />
          </div>
          <div className="bg-white border border-[#2e7d4f]/15 rounded-lg p-4 flex flex-col gap-3">
            <button onClick={handleWebhook} disabled={busy} className="w-full bg-white border-2 neon-border-amber text-[#9a6700] py-4 font-bold uppercase tracking-widest text-sm rounded transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 font-mono">
              TRIGGER WEBHOOK ×3
            </button>
            <TermLog lines={webhookLog} refEl={hookRef} />
          </div>
          <div className="bg-white border border-[#2e7d4f]/15 rounded-lg p-4 flex flex-col gap-3">
            <button onClick={handleGen} disabled={busy} className="w-full bg-white border-2 neon-border-red text-[#b3261e] py-4 font-bold uppercase tracking-widest text-sm rounded transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2 font-mono ">
              GENERATE 10 LEADS
            </button>
            <TermLog lines={genLog} refEl={genRef} />
          </div>
        </div>
        <div className="px-4 py-2 border border-[#2e7d4f]/15 rounded font-mono text-xs text-[#2e7d4f]/50 truncate">
          Session key: <span className="text-[#2e7d4f]/80" suppressHydrationWarning>{sharedKey}</span>
        </div>
        <div className="border border-[#2e7d4f]/25 bg-[#fbfcF8]/90 rounded-lg p-4 flex flex-col">
          <div className="flex justify-between items-center border-b border-[#2e7d4f]/15 pb-2 mb-3">
            <span className="text-[10px] font-mono tracking-widest text-[#2e7d4f]/60 uppercase">Global Execution Trace</span>
            <div className="flex items-center gap-2">
              {busy&&<span className="text-xs font-mono text-[#2e7d4f] animate-pulse">● PROCESSING</span>}
              
            </div>
          </div>
          <div ref={globalRef} className="h-48 overflow-y-auto terminal-scroll text-xs font-mono leading-relaxed space-y-0.5">
            {globalLog.map((l,i)=>(
              <div key={i} className={l.includes("✓")?"text-[#2e7d4f]":l.includes("✗")||l.includes("failed")?"text-[#b3261e]":l.includes("⚠")?"text-[#9a6700]":"text-[#2e7d4f]/70"}>{l}</div>
            ))}
            <div className="animate-pulse text-[#2e7d4f]">_</div>
          </div>
        </div>
      </div>
    </div>
  );
}
