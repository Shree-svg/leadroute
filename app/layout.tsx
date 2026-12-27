import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "LeadRoute — lead distribution for service providers",
  description: "Lead generation and distribution platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
      </head>
      <body style={{minHeight:"100vh",display:"flex",flexDirection:"column"}}>

        
        <nav className="topnav flex justify-between items-center px-8 bg-white border-b-2 border-[#23281f]">
          <div style={{display:"flex",alignItems:"center",gap:"2rem"}}>
            <Link href="/" style={{fontWeight:800,letterSpacing:"-0.02em",color:"#23281f",fontSize:"1.25rem",textDecoration:"none"}}>
              LeadRoute
            </Link>
            <div style={{display:"flex",gap:"0.25rem"}}>
              <Link href="/dashboard"       style={{color:"#3d4636",padding:"0.375rem 0.75rem",borderRadius:"0.25rem",fontSize:"0.875rem",fontFamily:"inherit",textDecoration:"none"}}>Dashboard</Link>
              <Link href="/test-tools"      style={{color:"#3d4636",padding:"0.375rem 0.75rem",borderRadius:"0.25rem",fontSize:"0.875rem",fontFamily:"inherit",textDecoration:"none"}}>Test Tools</Link>
              <Link href="/request-service" style={{color:"#3d4636",padding:"0.375rem 0.75rem",borderRadius:"0.25rem",fontSize:"0.875rem",fontFamily:"inherit",textDecoration:"none"}}>Services</Link>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:"0.75rem"}}>
            <div style={{display:"flex",alignItems:"center",gap:"0.5rem",background:"#fdf0d3",padding:"0.375rem 0.75rem",borderRadius:"0.25rem",border:"1px solid #d6d9ce"}}>
              <div className="glow-orb-green" />
              <span style={{fontSize:"0.8rem",color:"#3d4636"}}>Live</span>
            </div>
            <Link href="/request-service" style={{background:"#2e7d4f",color:"#ffffff",fontWeight:600,fontSize:"0.875rem",padding:"0.5rem 1rem",borderRadius:"0.25rem",textDecoration:"none"}}>
              Request a service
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
