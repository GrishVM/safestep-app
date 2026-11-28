import React, { useMemo, useState } from 'react';
import {
  Shield,
  Search,
  MapPin,
  AlertTriangle,
  Store,
  PhoneCall,
  ArrowRight,
  Palette,
  BookOpen,
  CheckCircle2
} from 'lucide-react';

const NCRB_STATE_RESEARCH = [
  {
    state: 'Gujarat',
    region: 'West India',
    corridorFocus: 'Transit hubs, bus stands & late-evening industrial/IT corridors',
    riskNote: 'High commuter flow around metro/BRTS stops where short unlit side lanes sit beside busy roads.',
    recommendedAction: 'Prioritize vendor-verified tea/medical stops and lit main roads for last-mile walks.'
  },
  {
    state: 'Maharashtra',
    region: 'West India',
    corridorFocus: 'Suburban rail stations, dense mixed-use streets & night shift routes',
    riskNote: 'Heavy footfall outside stations transitioning quickly into narrow lanes with uneven lighting.',
    recommendedAction: 'Use live family audio sharing and shopkeeper open-status check-ins after 9 PM.'
  },
  {
    state: 'Delhi NCR',
    region: 'North India',
    corridorFocus: 'Metro feeder stretches, park/underpass edges & isolated shortcuts',
    riskNote: 'Long stretches between lit intersections create visibility gaps for solo pedestrians.',
    recommendedAction: 'Avoid deserted shortcuts flagged by community photo alerts; keep 3-way SOS ready.'
  },
  {
    state: 'West Bengal',
    region: 'East India',
    corridorFocus: 'High-density market alleys, transit terminals & late evening walks',
    riskNote: 'Narrow lanes and seasonal monsoon waterlogging/potholes slow walking speed in low light.',
    recommendedAction: 'Combine pothole/streetlight photo alerts with well-lit commercial thoroughfares.'
  },
  {
    state: 'Tamil Nadu',
    region: 'South India',
    corridorFocus: 'University zones, bus termini & commercial evening corridors',
    riskNote: 'Students and night workers often cut through quiet side streets to save 3–5 minutes.',
    recommendedAction: 'Compare Busy & Safe safety score vs. Not Safe shortcut before starting walk.'
  },
  {
    state: 'Rajasthan',
    region: 'North-West India',
    corridorFocus: 'Outer city connectors, highway service lanes & quiet residential edges',
    riskNote: 'Wide roads and sparse late-night shops reduce natural bystander presence.',
    recommendedAction: 'Rely on verified open shops and live location link sharing with two trusted contacts.'
  },
  {
    state: 'Karnataka',
    region: 'South India',
    corridorFocus: 'Tech corridors, bus stops & unlit interior connector roads',
    riskNote: 'Construction detours and dim interior lanes increase isolation after dark.',
    recommendedAction: 'Log broken streetlights via Photo Alert and route along active vendor corridors.'
  },
  {
    state: 'Telangana',
    region: 'South India',
    corridorFocus: 'IT hubs, flyover service roads & late-shift transit routes',
    riskNote: 'Service roads under flyovers can have dark pockets and fewer open storefronts.',
    recommendedAction: 'Select main illuminated corridors with confirmed open shops and active family tracking.'
  }
];

export default function LandingPage({ onLaunchApp, onOpenBrandKit }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');

  const regions = ['All', 'West India', 'North India', 'South India', 'East India', 'North-West India'];

  const filteredStates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NCRB_STATE_RESEARCH.filter((item) => {
      const matchesRegion = selectedRegion === 'All' || item.region === selectedRegion;
      const matchesSearch =
        !q ||
        item.state.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.corridorFocus.toLowerCase().includes(q) ||
        item.riskNote.toLowerCase().includes(q);
      return matchesRegion && matchesSearch;
    });
  }, [searchQuery, selectedRegion]);

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6">
      <section className="rounded-3xl border border-slate-800 bg-[#161F30] p-6 sm:p-10 shadow-2xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold text-emerald-300">
          <Shield className="h-3.5 w-3.5" />
          SafeStep • Civic Safety &amp; Anti-Trafficking Navigation
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Every Step, Safe &amp; Connected.
        </h1>

        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Standard navigation maps optimize for shortest distance—often sending pedestrians down
          dark, deserted shortcuts. SafeStep helps walkers choose well-lit, active corridors,
          report hazards by photo, check route-specific open vendors, share live family audio,
          and trigger a 3-way SOS alert when needed.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onLaunchApp}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 cursor-pointer"
          >
            Launch Live Prototype
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenBrandKit}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-[#090D16] px-5 py-3 text-sm font-bold text-cyan-300 transition hover:border-cyan-400 cursor-pointer"
          >
            <Palette className="h-4 w-4" />
            Explore Brand Kit
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-[#090D16] p-4">
            <MapPin className="h-5 w-5 text-emerald-400" />
            <h2 className="mt-2.5 text-sm font-bold text-white">Dual-Route Safety</h2>
            <p className="mt-1 text-xs text-slate-400">
              Compares 1. Busy &amp; Safe against 2. Not Safe shortcuts with live scores.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#090D16] p-4">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            <h2 className="mt-2.5 text-sm font-bold text-white">Photo Hazard Alerts</h2>
            <p className="mt-1 text-xs text-slate-400">
              Flags broken streetlights, deserted roads, and potholes to update routes.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#090D16] p-4">
            <Store className="h-5 w-5 text-cyan-400" />
            <h2 className="mt-2.5 text-sm font-bold text-white">Route Vendor Check-Ins</h2>
            <p className="mt-1 text-xs text-slate-400">
              Vendors per route confirm open shops so walkers know where active help is nearby.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#090D16] p-4">
            <PhoneCall className="h-5 w-5 text-rose-400" />
            <h2 className="mt-2.5 text-sm font-bold text-white">Family Audio &amp; 3-Way SOS</h2>
            <p className="mt-1 text-xs text-slate-400">
              Streams live audio, enables two-way talk, and alerts 2 contacts + police.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-[#161F30] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
          <BookOpen className="h-4 w-4" />
          Origin Story &amp; Anti-Trafficking Context
        </div>
        <h2 className="mt-2 text-2xl font-extrabold text-white">Why SafeStep Exists</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2 text-sm leading-relaxed text-slate-300">
          <p>
            National Crime Records Bureau (NCRB) reporting on human trafficking and abductions
            highlights that women and girls make up the majority of rescued victims—underscoring
            how vulnerable unmonitored transit and isolated last-mile corridors can be.
          </p>
          <p>
            SafeStep approaches street safety proactively: pairing safer corridor routing with
            community-verified open shops, hazard reporting, live family voice connection, and
            instant emergency location sharing with trusted contacts and local police.
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-[#161F30] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Research Explorer
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-white">
              State-Wise India Safety &amp; Corridor Research
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Search any state, region, or corridor factor to review local commuting context and safety recommendations.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search state (e.g., Gujarat, Delhi)..."
              className="w-full rounded-xl border border-slate-700 bg-[#090D16] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {regions.map((reg) => (
            <button
              type="button"
              key={reg}
              onClick={() => setSelectedRegion(reg)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                selectedRegion === reg
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-[#090D16] text-slate-300 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {reg}
            </button>
          ))}
        </div>

        {filteredStates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#090D16] p-6 text-center text-sm text-slate-400">
            No matching state research entry for &ldquo;{searchQuery}&rdquo;. Try searching another state or clearing the filter.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredStates.map((item) => (
              <div
                key={item.state}
                className="rounded-2xl border border-slate-800 bg-[#090D16] p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">{item.state}</h3>
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                    {item.region}
                  </span>
                </div>

                <p className="text-xs font-semibold text-emerald-300">
                  Focus: {item.corridorFocus}
                </p>
                <p className="text-xs leading-relaxed text-slate-300">
                  {item.riskNote}
                </p>
                <div className="pt-1 flex items-start gap-1.5 text-xs text-slate-400">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{item.recommendedAction}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
