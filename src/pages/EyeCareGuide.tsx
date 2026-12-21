import React from 'react';
import { Droplets, Clock, Ban, CheckCircle2, Info, ShieldCheck, ArrowRight } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { EyeDropsIllustration } from '../components/EyeDropsIllustration';
import { eyeDropTypes, facts, steps, myths } from '../data/eyeDrops';

function SubtitleBar({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block bg-brand-blue text-white px-4 py-1.5 rounded-md text-sm font-semibold tracking-wide">
      {children}
    </span>
  );
}

export function EyeCareGuide() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16 space-y-28">
      {/* Hero */}
      <section className="pt-10 text-center space-y-8">
        <Reveal>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/30 text-brand-cyan text-xs font-semibold tracking-wide uppercase">
            <Droplets className="w-3.5 h-3.5" /> Education · Mode 3
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            The <span className="text-brand-blue">Eye Drops</span> Guide
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            What the common drops actually do, which one to reach for, how to apply them correctly — and the myths to ignore.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <a href="#types" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-brand-blue text-white font-semibold shadow-lg shadow-brand-blue/25 transition-transform duration-300 hover:scale-[1.04]">
            Start learning <ArrowRight className="w-5 h-5" />
          </a>
        </Reveal>
      </section>

      {/* Stat ticker — 5 quick facts */}
      <section className="space-y-10">
        <Reveal><SubtitleBar>Fast facts</SubtitleBar></Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facts.map((f, i) => (
            <Reveal key={f.label} delay={i * 0.07}>
              <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-brand-blue/50 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-blue/10 transition-all duration-500 h-full">
                <div className="text-4xl font-extrabold text-brand-blue mb-2">{f.value}</div>
                <p className="text-slate-500 text-sm leading-relaxed">{f.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* The five types — jump-cut education cards */}
      <section id="types" className="space-y-10">
        <Reveal><SubtitleBar>The five main types</SubtitleBar></Reveal>
        <Reveal>
          <p className="text-slate-500 text-lg max-w-3xl leading-relaxed">
            Each type targets a different problem. The name tells you the job — the caution tells you why it matters.
          </p>
        </Reveal>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {eyeDropTypes.map((t, i) => (
            <Reveal key={t.id} delay={(i % 2) * 0.08}>
              <article className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 hover:border-brand-blue/50 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand-blue/10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] h-full flex flex-col gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-6 items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-brand-sage leading-snug">{t.name}</h2>
                    <p className="text-brand-cyan text-sm font-medium mt-1.5">{t.tagline}</p>
                  </div>
                  <div className="w-28 h-28 shrink-0">
                    <EyeDropsIllustration variant={t.illustration} className="!w-28 !h-28" />
                  </div>
                </div>
                <ul className="space-y-2.5">
                  {t.uses.map((u) => (
                    <li key={u} className="flex gap-3 items-start text-slate-300 text-sm leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-brand-cyan" />
                      <span>{u}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto space-y-3 pt-4 border-t border-slate-800">
                  <div className="flex gap-2 items-start text-sm">
                    <Clock className="w-4 h-4 mt-0.5 shrink-0 text-brand-sage" />
                    <p className="text-slate-400"><span className="text-brand-sage font-medium">Frequency:</span> {t.frequency}</p>
                  </div>
                  <div className="flex gap-2 items-start text-sm">
                    <Info className="w-4 h-4 mt-0.5 shrink-0 text-brand-cyan" />
                    <p className="text-slate-400"><span className="text-brand-sage font-medium">Caution:</span> {t.caution}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How to apply — step sequence */}
      <section className="space-y-10">
        <Reveal><SubtitleBar>How to apply — the 6-step ritual</SubtitleBar></Reveal>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-brand-blue/50 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-blue/10 transition-all duration-500 flex flex-col items-center text-center h-full">
                <div className="w-24 h-24 mb-4">
                  <EyeDropsIllustration variant={s.illustration} className="!w-24 !h-24" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-full bg-brand-blue text-white text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  <h3 className="font-semibold text-brand-sage">{s.title}</h3>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed">{s.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Myth vs truth */}
      <section className="space-y-10">
        <Reveal><SubtitleBar>Myth vs. truth</SubtitleBar></Reveal>
        <div className="space-y-4">
          {myths.map((m, i) => (
            <Reveal key={m.claim} delay={i * 0.05}>
              <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 hover:border-brand-blue/50 transition-colors duration-300">
                <div className="flex gap-3 items-start">
                  <Ban className="w-5 h-5 mt-0.5 shrink-0 text-brand-cyan" />
                  <p className="text-slate-300 font-medium">{m.claim}</p>
                </div>
                <div className="flex gap-3 items-start">
                  <ShieldCheck className="w-5 h-5 mt-0.5 shrink-0 text-brand-sage" />
                  <p className="text-slate-400 text-sm leading-relaxed">{m.truth}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Disclaimer */}
      <Reveal>
        <div className="p-8 rounded-3xl border border-slate-800 bg-brand-dark/50 text-center">
          <p className="text-slate-500 text-sm max-w-2xl mx-auto leading-relaxed">
            This guide is for education only and is not a substitute for professional advice. Always consult an ophthalmologist before starting, changing, or stopping any eye drop, and never use prescription drops without a diagnosis.
          </p>
        </div>
      </Reveal>
    </div>
  );
}
