import Link from "next/link";
import AllocationSimulator from "./AllocationSimulator";

export default function Home() {
  return (
    <div className="p-6 md:p-12 relative z-10">
      <div className="max-w-4xl mx-auto fade-in">
        <div className="hero-band p-6 md:p-8 mb-8">
        <p className="text-sm font-bold text-[#1f5c39] mb-2">
          Lead distribution for service providers
        </p>
        <h1 className="text-5xl font-extrabold tracking-tight text-[#23281f] mb-3">
          LeadRoute
        </h1>
        <p className="text-[#5c6656] text-base mb-10">
          Customer enquiries are assigned to three providers each, in turn, within their monthly quotas.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/request-service" className="bg-[#2e7d4f] text-[#ffffff] font-bold px-6 py-3 rounded text-sm transition-colors">
            Request a service
          </Link>
          <Link href="/dashboard" className="border border-[#b7bda9] bg-[#f4f9ec] text-[#1e3a2a] font-semibold px-6 py-3 rounded text-sm transition-colors">
            Provider dashboard
          </Link>
          <Link href="/test-tools" className="border border-[#b7bda9] text-[#3d4636] font-bold px-6 py-3 rounded text-sm transition-colors">
            Test tools
          </Link>
        </div>
        </div>
        <AllocationSimulator />
        <dl className="mt-10 border-t-2 border-[#2e7d4f]">
          <div className="flex justify-between gap-6 py-3 border-b border-[#d6d9ce]"><dt className="font-semibold">Providers per enquiry</dt><dd>3</dd></div>
          <div className="flex justify-between gap-6 py-3 border-b border-[#d6d9ce]"><dt className="font-semibold">Monthly quota</dt><dd>10 leads per provider</dd></div>
          <div className="flex justify-between gap-6 py-3 border-b border-[#d6d9ce]"><dt className="font-semibold">Allocation</dt><dd className="text-right">Round-robin, with mandatory providers per service</dd></div>
          <div className="flex justify-between gap-6 py-3 border-b border-[#d6d9ce]"><dt className="font-semibold">Duplicates</dt><dd className="text-right">Same phone and service is rejected</dd></div>
        </dl>
      </div>
    </div>
  );
}
