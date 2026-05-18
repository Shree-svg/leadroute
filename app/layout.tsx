import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Prowider — Mini Lead Distribution System",
  description: "Lead generation and distribution platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body style={{minHeight:"100vh",display:"flex",flexDirection:"column"}}>

        <div className="scanline" aria-hidden="true" />

        <nav className="topnav flex justify-between items-center px-8 bg-[#0d1321]/80 backdrop-blur-md border-b border-white/10 shadow-[0_0_20px_rgba(0,242,255,0.08)]">
          <div style={{display:"flex",alignItems:"center",gap:"2rem"}}>
            <Link href="/" style={{fontWeight:900,letterSpacing:"-0.04em",color:"#00f2ff",textTransform:"uppercase",fontSize:"1.25rem",textShadow:"0 0 10px rgba(0,242,255,0.5)",textDecoration:"none"}}>
              PROWIDER
            </Link>
            <div style={{display:"flex",gap:"0.25rem"}}>
              <Link href="/dashboard"       style={{color:"#b9cacb",padding:"0.375rem 0.75rem",borderRadius:"0.25rem",fontSize:"0.875rem",fontFamily:"JetBrains Mono,monospace",textDecoration:"none"}}>Dashboard</Link>
              <Link href="/test-tools"      style={{color:"#b9cacb",padding:"0.375rem 0.75rem",borderRadius:"0.25rem",fontSize:"0.875rem",fontFamily:"JetBrains Mono,monospace",textDecoration:"none"}}>Test Tools</Link>
              <Link href="/request-service" style={{color:"#b9cacb",padding:"0.375rem 0.75rem",borderRadius:"0.25rem",fontSize:"0.875rem",fontFamily:"JetBrains Mono,monospace",textDecoration:"none"}}>Services</Link>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:"0.75rem"}}>
            <div style={{display:"flex",alignItems:"center",gap:"0.5rem",background:"#070e1b",padding:"0.375rem 0.75rem",borderRadius:"0.25rem",border:"1px solid #3a494b"}}>
              <div className="glow-orb-green" />
              <span style={{fontSize:"0.7rem",fontFamily:"JetBrains Mono,monospace",color:"#dce2f5",letterSpacing:"0.1em"}}>SYSTEM LIVE</span>
            </div>
            <Link href="/request-service" style={{background:"#00f2ff",color:"#002022",fontWeight:700,fontSize:"0.7rem",fontFamily:"JetBrains Mono,monospace",padding:"0.5rem 1rem",borderRadius:"0.25rem",textDecoration:"none",letterSpacing:"0.08em",textTransform:"uppercase"}}>
              + Deploy
            </Link>
          </div>
        </nav>

        <main className="page">
          {children}
        </main>

      </body>
    </html>
  );
}
