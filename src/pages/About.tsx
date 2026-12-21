import React from 'react';
import { ShieldCheck, Award, Users, Microscope } from 'lucide-react';

export function About() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16 space-y-20">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight">About OcuNano Labs</h1>
        <p className="text-slate-500 text-lg">Pioneering advanced ophthalmic drug delivery and bio-identical lipid restoration.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-brand-sage">Our Scientific Mission</h2>
          <p className="text-slate-300 leading-relaxed">
            Founded by leading corneal specialists and nanotechnologists, OcuNano Labs bridges the gap between laboratory innovation and everyday ocular health. We believe that dry eye relief shouldn't require application every 30 minutes.
          </p>
          <p className="text-slate-400 leading-relaxed">
            Our patented nano-micelle delivery system ensures active electrolytes and lipids adhere to the ocular mucosa, releasing therapeutic moisture gradually over 12 hours.
          </p>
        </div>
        <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue">
              <Microscope className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-brand-sage">Advanced R&D</h3>
              <p className="text-sm text-slate-400">Rigorous double-blind clinical trials.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-cyan/10 flex items-center justify-center text-brand-cyan">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-brand-sage">FDA Cleared Facility</h3>
              <p className="text-sm text-slate-400">Strict sterile manufacturing standards.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
