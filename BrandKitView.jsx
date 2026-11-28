import { useState } from "react";

const COLORS = [
  { name: "Midnight Asphalt", hex: "#090D16", role: "Primary dark background" },
  { name: "Slate Night", hex: "#161F30", role: "Cards & elevated surfaces" },
  { name: "Signal Emerald", hex: "#10B981", role: "Safe routes & primary CTAs" },
  { name: "Civic Cyan", hex: "#06B6D4", role: "Telemetry & highlights" },
  { name: "Alert Crimson", hex: "#F43F5E", role: "Unsafe routes & SOS alerts" },
];

export default function BrandKitView({ onBackToLanding }) {
  const [copiedHex, setCopiedHex] = useState("");

  const copyColor = (hex) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(""), 1500);
  };

  return (
    <section className="mx-auto max-w-6xl space-y-10 px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Identity &amp; Design System
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-white">
            SafeStep Brand Kit
          </h1>
          <p className="mt-2 text-slate-400">
            Tagline: <span className="text-slate-200 font-medium">“Every Step, Safe &amp; Connected.”</span>
          </p>
        </div>

        <button
          onClick={onBackToLanding}
          className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200 hover:border-slate-500 cursor-pointer"
        >
          Back to Landing Page
        </button>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-bold text-white">Color Palette</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {COLORS.map((c) => (
            <button
              key={c.hex}
              onClick={() => copyColor(c.hex)}
              className="group rounded-xl border border-slate-800 bg-[#161F30] p-4 text-left transition hover:border-emerald-400/60 cursor-pointer"
            >
              <div
                className="h-20 w-full rounded-lg border border-white/10"
                style={{ backgroundColor: c.hex }}
              />
              <div className="mt-3 flex items-center justify-between">
                <span className="font-semibold text-white">{c.name}</span>
                <span className="text-xs text-emerald-400">
                  {copiedHex === c.hex ? "Copied!" : c.hex}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">{c.role}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#161F30] p-6">
          <h2 className="text-lg font-bold text-white">Typography &amp; Tone</h2>
          <p className="mt-3 text-2xl font-bold text-white">
            Clear, calm, and high-contrast at night.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Designed for quick readability under low light and high-stress moments—prioritizing clear route labels, status badges, and unmistakable emergency actions.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#161F30] p-6">
          <h2 className="text-lg font-bold text-white">Core Pillars</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>• Busy &amp; Safe vs. Not Safe route clarity</li>
            <li>• Crowdsourced hazard alerts &amp; vendor verification</li>
            <li>• Family audio monitoring &amp; multi-recipient SOS</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
