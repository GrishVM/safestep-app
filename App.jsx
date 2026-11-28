import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Navigation,
  AlertTriangle,
  Camera,
  Users,
  PhoneCall,
  MapPin,
  ArrowUpDown,
  CheckCircle2,
  Sparkles,
  Eye,
  X,
  Send,
  Search,
  Store,
  Mic,
  Volume2,
  Radio,
  Edit3,
  Plus,
  LayoutTemplate,
  Palette,
  Smartphone
} from 'lucide-react';
import LandingPage from './components/LandingPage';
import BrandKitView from './components/BrandKitView';

const VENDOR_STORAGE_KEY = 'safestep_vendors_by_route_v1';

const PRESET_PLACES = [
  { name: 'Navrangpura Metro Station', x: 55, y: 235 },
  { name: 'SG Highway Tech Park', x: 245, y: 70 },
  { name: 'IIM Ahmedabad Campus', x: 175, y: 155 },
  { name: 'CG Road Central', x: 95, y: 205 },
  { name: 'Vastrapur Lake Gate 1', x: 195, y: 115 }
];

const INITIAL_VENDORS_BY_ROUTE = {
  'Navrangpura Metro Station->SG Highway Tech Park': [
    {
      id: 'v1',
      shopName: 'Apollo 24/7 Pharmacy',
      owner: 'Rajesh Patel',
      segment: 'Main University Road',
      openConfirmed: true,
      lastVerified: '2 mins ago',
      x: 42,
      y: 48
    },
    {
      id: 'v2',
      shopName: 'Shreeji Night Tea & Snacks',
      owner: 'Maheshbhai',
      segment: 'Commerce Six Roads',
      openConfirmed: true,
      lastVerified: '5 mins ago',
      x: 62,
      y: 36
    },
    {
      id: 'v3',
      shopName: 'Umiya Kirana & General Store',
      owner: 'Kiran Shah',
      segment: 'Vastrapur Connector',
      openConfirmed: false,
      lastVerified: 'Pending check-in',
      x: 54,
      y: 64
    }
  ],
  'Navrangpura Metro Station->IIM Ahmedabad Campus': [
    {
      id: 'v4',
      shopName: 'Gujarat Vidyapith Chai Point',
      owner: 'Harshil Desai',
      segment: 'Ashram-Navrangpura Link',
      openConfirmed: true,
      lastVerified: '4 mins ago',
      x: 38,
      y: 58
    },
    {
      id: 'v5',
      shopName: 'CityCare Medical Store',
      owner: 'Nitin Joshi',
      segment: 'IIM Road Corner',
      openConfirmed: true,
      lastVerified: '9 mins ago',
      x: 60,
      y: 44
    }
  ],
  'CG Road Central->Vastrapur Lake Gate 1': [
    {
      id: 'v6',
      shopName: 'Swastik Cold Drink & Snacks',
      owner: 'Prakash Thakkar',
      segment: 'Stadium Cross Road',
      openConfirmed: true,
      lastVerified: '3 mins ago',
      x: 46,
      y: 52
    }
  ]
};

const INITIAL_HAZARDS = [
  {
    id: 'h1',
    category: 'Not Working Streetlight',
    location: 'Behind Old Mill Lane',
    severity: 'High Risk',
    x: 34,
    y: 62
  },
  {
    id: 'h2',
    category: 'Sunsaan (Deserted) Road',
    location: 'Canal Service Shortcut',
    severity: 'Avoid at Night',
    x: 72,
    y: 68
  }
];

function getRouteKey(origin, dest) {
  return `${origin.trim()}->${dest.trim()}`;
}

function hashText(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function getPlaceCoords(placeName, fallbackX, fallbackY, salt = 0) {
  const exact = PRESET_PLACES.find(
    (p) => p.name.toLowerCase() === placeName.trim().toLowerCase()
  );
  if (exact) return { x: exact.x, y: exact.y };

  const h = hashText(`${placeName.trim().toLowerCase()}_${salt}`);
  const x = 35 + (h % 230); // keeps pins comfortably inside 300x300 viewBox
  const y = 45 + ((h >> 5) % 210);
  return { x: x || fallbackX, y: y || fallbackY };
}

function calculateTwoRoutes(origin, dest, vendors, hazards) {
  const key = getRouteKey(origin, dest);
  const seed = hashText(key);
  const confirmedVendorsCount = vendors.filter((v) => v.openConfirmed).length;

  const safeDistanceKm = (3.1 + (seed % 34) / 10).toFixed(1);
  const safeTimeMin = Math.max(8, Math.round(Number(safeDistanceKm) * 3.8));
  const safeScore = Math.min(98, 80 + confirmedVendorsCount * 4 + (seed % 5));

  const unsafeDistanceKm = Math.max(1.8, Number(safeDistanceKm) - 0.8 - ((seed % 5) / 10)).toFixed(1);
  const unsafeTimeMin = Math.max(6, Math.round(Number(unsafeDistanceKm) * 3.3));
  const unsafeScore = Math.max(24, 52 - hazards.length * 6 - (seed % 7));

  const start = getPlaceCoords(origin, 55, 235, 1);
  let end = getPlaceCoords(dest, 245, 70, 2);

  // Ensure start and end never overlap if user enters identical text
  if (Math.hypot(end.x - start.x, end.y - start.y) < 35) {
    end = {
      x: start.x > 150 ? 55 : 245,
      y: start.y > 150 ? 65 : 230
    };
  }

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.max(1, Math.hypot(dx, dy));
  const perpX = -dy / dist;
  const perpY = dx / dist;

  const dir = seed % 2 === 0 ? 1 : -1;
  const curveAmt = Math.min(48, Math.max(22, dist * 0.24));

  const c1x = Math.min(282, Math.max(18, start.x + dx * 0.35 + perpX * curveAmt * dir));
  const c1y = Math.min(282, Math.max(18, start.y + dy * 0.35 + perpY * curveAmt * dir));
  const c2x = Math.min(282, Math.max(18, start.x + dx * 0.72 + perpX * curveAmt * 0.75 * dir));
  const c2y = Math.min(282, Math.max(18, start.y + dy * 0.72 + perpY * curveAmt * 0.75 * dir));

  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;
  const u1x = Math.min(282, Math.max(18, midX - perpX * curveAmt * 0.85 * dir));
  const u1y = Math.min(282, Math.max(18, midY - perpY * curveAmt * 0.85 * dir));

  const safePathD = `M ${start.x} ${start.y} Q ${c1x} ${c1y} ${c2x} ${c2y} T ${end.x} ${end.y}`;
  const unsafePathD = `M ${start.x} ${start.y} L ${u1x} ${u1y} L ${end.x} ${end.y}`;

  // Place vendor pins along the safe route curve so changing places moves pins too
  const positionedVendors = vendors.map((v, idx) => {
    const t = (idx + 1) / (vendors.length + 1);
    const vx = start.x + dx * t + perpX * curveAmt * 0.8 * dir;
    const vy = start.y + dy * t + perpY * curveAmt * 0.8 * dir;
    return {
      ...v,
      mapX: Math.min(90, Math.max(10, (vx / 300) * 100)),
      mapY: Math.min(88, Math.max(12, (vy / 300) * 100))
    };
  });

  // Place hazard pins near the unsafe shortcut
  const positionedHazards = hazards.map((h, idx) => {
    const t = (idx + 1) / (hazards.length + 1);
    const hx = start.x + (u1x - start.x) * t + ((idx % 2 === 0 ? 1 : -1) * 10);
    const hy = start.y + (u1y - start.y) * t + ((idx % 2 === 0 ? -1 : 1) * 10);
    return {
      ...h,
      mapX: Math.min(90, Math.max(10, (hx / 300) * 100)),
      mapY: Math.min(88, Math.max(12, (hy / 300) * 100))
    };
  });

  return {
    safe: {
      distance: `${safeDistanceKm} km`,
      time: `${safeTimeMin} min`,
      score: safeScore,
      vendorsOpen: confirmedVendorsCount
    },
    unsafe: {
      distance: `${unsafeDistanceKm} km`,
      time: `${unsafeTimeMin} min`,
      score: unsafeScore,
      hazardCount: hazards.length
    },
    start,
    end,
    safePathD,
    unsafePathD,
    positionedVendors,
    positionedHazards
  };
}

export default function App() {
  // Top-level screen switcher: 'landing' | 'prototype' | 'brand-kit'
  const [screen, setScreen] = useState('prototype');

  // Prototype tabs: 'map' | 'report' | 'vendors' | 'buddy'
  const [activeTab, setActiveTab] = useState('map');
  const [cleanRecordMode, setCleanRecordMode] = useState(false);

  // 1. Origin & Destination State
  const [originInput, setOriginInput] = useState('Navrangpura Metro Station');
  const [destInput, setDestInput] = useState('SG Highway Tech Park');
  const [activeOrigin, setActiveOrigin] = useState('Navrangpura Metro Station');
  const [activeDest, setActiveDest] = useState('SG Highway Tech Park');
  const [focusedField, setFocusedField] = useState(null);
  const [selectedRouteType, setSelectedRouteType] = useState('safe');

  // 2. Trusted Contacts & SOS State
  const [contacts, setContacts] = useState([
    { id: 1, label: 'Known Person 1 (Mom)', name: 'Meena Patel', phone: '+91 98250 11223' },
    { id: 2, label: 'Known Person 2 (Brother)', name: 'Rohan Patel', phone: '+91 98250 44556' }
  ]);
  const [nearestPolice] = useState({
    station: 'Navrangpura Police Station',
    phone: '112 / 079-26440100',
    distance: '450m away'
  });
  const [editingContacts, setEditingContacts] = useState(false);
  const [sosTriggered, setSosTriggered] = useState(false);
  const [tripActive, setTripActive] = useState(false);

  // 3. Citizen Hazard Photo Reporting State
  const [hazards, setHazards] = useState(INITIAL_HAZARDS);
  const [hazardCategory, setHazardCategory] = useState('Not Working Streetlight');
  const [hazardNote, setHazardNote] = useState('');
  const [photoCaptured, setPhotoCaptured] = useState(false);
  const [aiVerified, setAiVerified] = useState(false);
  const [routeUpdatedToast, setRouteUpdatedToast] = useState('');

  // 4. Route-Specific & User-Added Vendors State
  const [vendorsByRoute, setVendorsByRoute] = useState(() => {
    try {
      const saved = localStorage.getItem(VENDOR_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_VENDORS_BY_ROUTE;
    } catch {
      return INITIAL_VENDORS_BY_ROUTE;
    }
  });

  const [newShopName, setNewShopName] = useState('');
  const [newOwnerName, setNewOwnerName] = useState('');
  const [newSegment, setNewSegment] = useState('');
  const [newShopOpen, setNewShopOpen] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(VENDOR_STORAGE_KEY, JSON.stringify(vendorsByRoute));
    } catch {
      // Ignore storage errors
    }
  }, [vendorsByRoute]);

  const currentRouteKey = getRouteKey(activeOrigin, activeDest);
  const currentVendors = useMemo(
    () => vendorsByRoute[currentRouteKey] || [],
    [vendorsByRoute, currentRouteKey]
  );

  // 5. Family Surrounding Audio & Two-Way Talk State
  const [ambientMicOn, setAmbientMicOn] = useState(true);
  const [familyTalking, setFamilyTalking] = useState(false);
  const [activeListener, setActiveListener] = useState('Meena Patel');
  const [audioBars, setAudioBars] = useState([35, 65, 45, 80, 50, 70, 40, 60]);

  useEffect(() => {
    if (!ambientMicOn && !familyTalking) return;
    const interval = setInterval(() => {
      setAudioBars((prev) => prev.map(() => Math.floor(20 + Math.random() * 75)));
    }, 300);
    return () => clearInterval(interval);
  }, [ambientMicOn, familyTalking]);

  const routes = useMemo(
    () => calculateTwoRoutes(activeOrigin, activeDest, currentVendors, hazards),
    [activeOrigin, activeDest, currentVendors, hazards]
  );

  const showToast = (msg) => {
    setRouteUpdatedToast(msg);
    setTimeout(() => setRouteUpdatedToast(''), 3500);
  };

  const applyRouteChange = (nextOrigin, nextDest) => {
    const cleanO = nextOrigin.trim();
    const cleanD = nextDest.trim();
    if (!cleanO || !cleanD) return;
    setActiveOrigin(cleanO);
    setActiveDest(cleanD);
    setFocusedField(null);
    showToast(`Route updated: ${cleanO} → ${cleanD}`);
  };

  const handleUpdateRoute = (e) => {
    if (e) e.preventDefault();
    applyRouteChange(originInput, destInput);
  };

  const handleSwap = () => {
    setOriginInput(destInput);
    setDestInput(originInput);
    applyRouteChange(destInput, originInput);
  };

  const handlePublishHazardPhoto = () => {
    const newHazard = {
      id: `h-${Date.now()}`,
      category: hazardCategory,
      location: hazardNote.trim() || `Near ${activeOrigin}`,
      severity: 'Rerouted Automatically',
      x: 48 + ((hazards.length * 7) % 30),
      y: 55
    };
    setHazards([newHazard, ...hazards]);
    setPhotoCaptured(false);
    setAiVerified(false);
    setHazardNote('');
    setSelectedRouteType('safe');
    setActiveTab('map');
    showToast(`Hazard logged (${hazardCategory}) — Safe Route updated!`);
  };

  const handleAddVendor = (e) => {
    e.preventDefault();
    const trimmedName = newShopName.trim();
    if (!trimmedName) return;

    const added = {
      id: `v-${Date.now()}`,
      shopName: trimmedName,
      owner: newOwnerName.trim() || 'Local Vendor',
      segment: newSegment.trim() || `${activeOrigin} → ${activeDest} Corridor`,
      openConfirmed: newShopOpen,
      lastVerified: newShopOpen ? 'Added & Verified Just Now' : 'Added (Marked Closed)',
      x: 45 + ((currentVendors.length * 11) % 35),
      y: 42 + ((currentVendors.length * 9) % 30)
    };

    setVendorsByRoute((prev) => ({
      ...prev,
      [currentRouteKey]: [added, ...(prev[currentRouteKey] || [])]
    }));

    setNewShopName('');
    setNewOwnerName('');
    setNewSegment('');
    setNewShopOpen(true);
    showToast(`Added "${trimmedName}" to ${activeOrigin} → ${activeDest}`);
  };

  const toggleVendorConfirmation = (vendorId) => {
    setVendorsByRoute((prev) => ({
      ...prev,
      [currentRouteKey]: (prev[currentRouteKey] || []).map((v) =>
        v.id === vendorId
          ? {
              ...v,
              openConfirmed: !v.openConfirmed,
              lastVerified: !v.openConfirmed ? 'Just now by Vendor' : 'Marked Closed'
            }
          : v
      )
    }));
    showToast('Vendor status updated — Safe Route score recalculated!');
  };

  const trackingUrl = `https://safestep.live/track/AHM-${Math.floor(1000 + (hashText(currentRouteKey) % 8999))}`;

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col font-sans">
      {/* Top Global Navigation Bar (Landing Page | Live Prototype | Brand Kit) */}
      {!cleanRecordMode && (
        <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#090D16]/95 backdrop-blur px-4 py-3">
          <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                <Shield className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <span className="text-sm font-extrabold tracking-tight text-white">SafeStep</span>
                <span className="hidden sm:inline text-xs text-slate-400 ml-2">
                  Every Step, Safe &amp; Connected
                </span>
              </div>
            </div>

            <nav className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setScreen('landing')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  screen === 'landing'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                }`}
              >
                <LayoutTemplate className="w-3.5 h-3.5" />
                Landing Page
              </button>

              <button
                type="button"
                onClick={() => setScreen('prototype')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  screen === 'prototype'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Live Prototype
              </button>

              <button
                type="button"
                onClick={() => setScreen('brand-kit')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  screen === 'brand-kit'
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                Brand Kit
              </button>
            </nav>
          </div>
        </header>
      )}

      {/* ==================== SCREEN 1: LANDING PAGE ==================== */}
      {screen === 'landing' && (
        <LandingPage
          onLaunchApp={() => setScreen('prototype')}
          onOpenBrandKit={() => setScreen('brand-kit')}
        />
      )}

      {/* ==================== SCREEN 2: BRAND KIT ==================== */}
      {screen === 'brand-kit' && (
        <BrandKitView onBackToLanding={() => setScreen('landing')} />
      )}

      {/* ==================== SCREEN 3: LIVE PROTOTYPE ==================== */}
      {screen === 'prototype' && (
        <div className="flex-1 flex flex-col items-center justify-center p-3">
          {!cleanRecordMode ? (
            <div className="w-full max-w-[400px] mb-2.5 flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2 rounded-2xl">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-xs">SafeStep Full Civic Prototype</span>
              </div>
              <button
                type="button"
                onClick={() => setCleanRecordMode(true)}
                className="flex items-center gap-1 text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-lg cursor-pointer"
              >
                <Eye className="w-3 h-3" />
                Clean View
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setCleanRecordMode(false)}
              className="fixed top-3 right-3 z-50 text-xs bg-slate-900 text-slate-300 border border-slate-700 px-3 py-1 rounded-full cursor-pointer"
            >
              Exit Clean View
            </button>
          )}

          {/* Mobile Phone Frame */}
          <div className="w-full max-w-[400px] h-[810px] bg-slate-900 border-[6px] border-slate-800 rounded-[44px] shadow-2xl overflow-hidden flex flex-col relative">
            {/* Top Bar + Persistent SOS Trigger */}
            <div className="px-5 pt-4 pb-2.5 flex items-center justify-between border-b border-slate-800 bg-slate-900 z-20">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                  <Shield className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h1 className="text-sm font-bold text-white leading-none">SafeStep</h1>
                  <p className="text-[10px] text-emerald-400 mt-0.5">Vendor &amp; Crowd Verified</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSosTriggered(true)}
                className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-full shadow-lg shadow-rose-600/30 flex items-center gap-1.5 animate-pulse cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                SOS ALERT
              </button>
            </div>

            {/* Dynamic Toast Notification */}
            {routeUpdatedToast && (
              <div className="bg-emerald-500 text-slate-950 text-[11px] font-bold px-4 py-1.5 text-center z-30">
                {routeUpdatedToast}
              </div>
            )}

            {/* Live Family Audio & Tracking Strip */}
            {tripActive && (
              <div className="bg-emerald-500/15 border-b border-emerald-500/30 px-4 py-1.5 flex items-center justify-between text-[11px]">
                <span className="text-emerald-300 font-semibold flex items-center gap-1.5 truncate">
                  <Radio className="w-3.5 h-3.5 text-emerald-400 animate-ping" />
                  Live Audio &amp; GPS shared with {contacts[0].name} &amp; {contacts[1].name}
                </span>
                <button
                  type="button"
                  onClick={() => setTripActive(false)}
                  className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300 ml-2 cursor-pointer"
                >
                  Stop
                </button>
              </div>
            )}

            {/* SCREEN CONTENT */}
            <div className="flex-1 overflow-y-auto flex flex-col">
              {/* ==================== TAB 1: SAFE MAP & 2 ROUTES ==================== */}
              {activeTab === 'map' && (
                <div className="flex-1 flex flex-col">
                  <form onSubmit={handleUpdateRoute} className="p-3 space-y-2 bg-slate-900 z-20">
                    <div className="flex items-center gap-2 bg-slate-800 px-3 py-2 rounded-xl border border-slate-700 focus-within:border-cyan-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shrink-0" />
                      <input
                        type="text"
                        value={originInput}
                        onFocus={() => setFocusedField('origin')}
                        onChange={(e) => setOriginInput(e.target.value)}
                        placeholder="Enter Origin (Starting point)..."
                        className="bg-transparent text-xs text-white w-full focus:outline-none"
                      />
                      {originInput && (
                        <button
                          type="button"
                          onClick={() => setOriginInput('')}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 bg-slate-800 px-3 py-2 rounded-xl border border-slate-700 focus-within:border-emerald-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                      <input
                        type="text"
                        value={destInput}
                        onFocus={() => setFocusedField('dest')}
                        onChange={(e) => setDestInput(e.target.value)}
                        placeholder="Enter Destination..."
                        className="bg-transparent text-xs text-white w-full focus:outline-none"
                      />
                      {destInput && (
                        <button
                          type="button"
                          onClick={() => setDestInput('')}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSwap}
                        className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] px-2.5 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowUpDown className="w-3 h-3" />
                        Swap
                      </button>
                      <button
                        type="submit"
                        className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-[11px] py-1.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        Find Busy &amp; Safe Route
                      </button>
                    </div>

                    {focusedField && (
                      <div className="pt-1 flex flex-wrap gap-1 border-t border-slate-800">
                        {PRESET_PLACES.map((p) => (
                          <button
                            type="button"
                            key={p.name}
                            onClick={() => {
                              const nextO = focusedField === 'origin' ? p.name : originInput;
                              const nextD = focusedField === 'dest' ? p.name : destInput;
                              if (focusedField === 'origin') setOriginInput(p.name);
                              else setDestInput(p.name);
                              setFocusedField(null);
                              applyRouteChange(nextO, nextD);
                            }}
                            className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded-lg border border-slate-700 cursor-pointer"
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </form>

                  {/* Interactive Map Visualization */}
                  <div className="flex-1 mx-3 bg-slate-950 rounded-2xl border border-slate-800 relative overflow-hidden">
                    <div className="absolute top-2 left-2 right-2 z-10 bg-slate-900/90 backdrop-blur px-2.5 py-1 rounded-lg border border-slate-800 flex items-center justify-between text-[10px]">
                      <span className="truncate text-slate-300">
                        <strong className="text-cyan-400">{activeOrigin}</strong> →{' '}
                        <strong className="text-emerald-400">{activeDest}</strong>
                      </span>
                    </div>

                    <svg className="w-full h-full opacity-30" viewBox="0 0 300 300">
                      <defs>
                        <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse">
                          <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#334155" strokeWidth="1" />
                        </pattern>
                      </defs>
                      <rect width="300" height="300" fill="url(#grid)" />
                    </svg>

                    {/* Dynamic Route Paths */}
                    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 300">
                      <path
                        d={routes.unsafePathD}
                        fill="none"
                        stroke="#f43f5e"
                        strokeWidth={selectedRouteType === 'unsafe' ? '5' : '3'}
                        strokeDasharray="6 6"
                        opacity={selectedRouteType === 'unsafe' ? '1' : '0.5'}
                      />
                      <path
                        d={routes.safePathD}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth={selectedRouteType === 'safe' ? '6' : '3'}
                        opacity={selectedRouteType === 'safe' ? '1' : '0.45'}
                      />
                      <circle
                        cx={routes.start.x}
                        cy={routes.start.y}
                        r="7"
                        fill="#06b6d4"
                        stroke="#0f172a"
                        strokeWidth="2"
                      />
                      <circle
                        cx={routes.end.x}
                        cy={routes.end.y}
                        r="8"
                        fill="#10b981"
                        stroke="#0f172a"
                        strokeWidth="2"
                      />
                    </svg>

                    {/* Confirmed Vendor Pins on Current Route */}
                    {routes.positionedVendors
                      .filter((v) => v.openConfirmed)
                      .map((v) => (
                        <div
                          key={v.id}
                          style={{ left: `${v.mapX}%`, top: `${v.mapY}%` }}
                          title={`${v.shopName} (Confirmed Open)`}
                          className="absolute -translate-x-1/2 -translate-y-1/2 bg-cyan-500 text-slate-950 p-1 rounded-full border-2 border-slate-950 shadow"
                        >
                          <Store className="w-3 h-3" />
                        </div>
                      ))}

                    {/* Citizen Reported Hazard Pins */}
                    {routes.positionedHazards.map((h) => (
                      <div
                        key={h.id}
                        style={{ left: `${h.mapX}%`, top: `${h.mapY}%` }}
                        title={`${h.category} - ${h.location}`}
                        className="absolute -translate-x-1/2 -translate-y-1/2 bg-rose-500 text-white p-1 rounded-full border-2 border-slate-950 shadow"
                      >
                        <AlertTriangle className="w-3 h-3" />
                      </div>
                    ))}

                    <div className="absolute bottom-2 left-2 right-2 bg-slate-900/90 backdrop-blur px-2.5 py-1.5 rounded-xl border border-slate-800 flex items-center justify-between text-[10px]">
                      <span className="flex items-center gap-1 text-cyan-300">
                        <Store className="w-3 h-3" /> {routes.safe.vendorsOpen} Open Shops on Route
                      </span>
                      <span className="flex items-center gap-1 text-rose-300">
                        <AlertTriangle className="w-3 h-3" /> {routes.unsafe.hazardCount} Reported Hazards
                      </span>
                    </div>
                  </div>

                  {/* TWO ROUTE OPTIONS COMPARISON CARDS */}
                  <div className="p-3 space-y-2.5 bg-slate-900">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedRouteType('safe')}
                        className={`p-2.5 rounded-2xl border text-left transition cursor-pointer ${
                          selectedRouteType === 'safe'
                            ? 'bg-emerald-500/15 border-emerald-500'
                            : 'bg-slate-800/70 border-slate-800 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                            1. Busy &amp; Safe
                          </span>
                          <span className="text-[11px] font-black bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded">
                            {routes.safe.score}%
                          </span>
                        </div>
                        <div className="mt-1 flex items-baseline gap-1.5">
                          <span className="text-sm font-bold text-white">{routes.safe.time}</span>
                          <span className="text-[11px] text-slate-300">({routes.safe.distance})</span>
                        </div>
                        <p className="text-[10px] text-emerald-300 mt-0.5">
                          {routes.safe.vendorsOpen} Vendors Confirmed Open
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedRouteType('unsafe')}
                        className={`p-2.5 rounded-2xl border text-left transition cursor-pointer ${
                          selectedRouteType === 'unsafe'
                            ? 'bg-rose-500/15 border-rose-500'
                            : 'bg-slate-800/70 border-slate-800 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-400">
                            2. Not Safe
                          </span>
                          <span className="text-[11px] font-black bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded">
                            {routes.unsafe.score}%
                          </span>
                        </div>
                        <div className="mt-1 flex items-baseline gap-1.5">
                          <span className="text-sm font-bold text-white">{routes.unsafe.time}</span>
                          <span className="text-[11px] text-slate-400">({routes.unsafe.distance})</span>
                        </div>
                        <p className="text-[10px] text-rose-300 mt-0.5">
                          Sunsaan / Dark / Potholes
                        </p>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setTripActive(true);
                        showToast('Live GPS + Surrounding Audio shared with family!');
                      }}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
                    >
                      <Navigation className="w-4 h-4" />
                      {tripActive
                        ? 'Navigating Safe Route (Family Connected)'
                        : 'Start Busy & Safe Route + Share Live Audio'}
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== TAB 2: PHOTO HAZARD REPORTER ==================== */}
              {activeTab === 'report' && (
                <div className="p-4 space-y-3.5 flex-1">
                  <div>
                    <h2 className="text-base font-bold text-white">Report Road Hazard by Photo</h2>
                    <p className="text-xs text-slate-400">
                      Snap a photo of dark lights, sunsaan roads, or potholes to immediately update routes for others.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {['Not Working Streetlight', 'Sunsaan (Deserted) Road', 'Road Potholes'].map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => {
                          setHazardCategory(cat);
                          setPhotoCaptured(false);
                          setAiVerified(false);
                        }}
                        className={`p-2 rounded-xl text-[10px] font-bold border text-center leading-tight cursor-pointer ${
                          hazardCategory === cat
                            ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                            : 'bg-slate-800 border-slate-700 text-slate-300'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="h-44 rounded-2xl bg-slate-950 border-2 border-dashed border-slate-700 flex flex-col items-center justify-center p-4 text-center relative">
                    <Camera className="w-8 h-8 text-amber-400 mb-1.5" />
                    <p className="text-xs font-bold text-white">{hazardCategory}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {photoCaptured ? 'Photo Captured • GPS Tagged' : 'Tap below to capture live street photo'}
                    </p>

                    {aiVerified && (
                      <span className="mt-2 bg-emerald-500/20 border border-emerald-500 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Verified by AI (96% Match)
                      </span>
                    )}
                  </div>

                  <input
                    type="text"
                    value={hazardNote}
                    onChange={(e) => setHazardNote(e.target.value)}
                    placeholder={`Enter street/landmark (e.g., Near ${activeOrigin})`}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  />

                  {!photoCaptured ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoCaptured(true);
                        setTimeout(() => setAiVerified(true), 500);
                      }}
                      className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      Take Photo of {hazardCategory}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePublishHazardPhoto}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      Update Live Route &amp; Warn Travelers
                    </button>
                  )}

                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] font-bold text-slate-400">
                      Active Reported Hazards ({hazards.length})
                    </p>
                    {hazards.slice(0, 2).map((h) => (
                      <div
                        key={h.id}
                        className="bg-slate-800/70 border border-slate-700/80 px-3 py-2 rounded-xl flex justify-between items-center text-[11px]"
                      >
                        <div>
                          <p className="font-bold text-rose-300">{h.category}</p>
                          <p className="text-[10px] text-slate-400">{h.location}</p>
                        </div>
                        <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded">
                          Avoided
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ==================== TAB 3: ROUTE-SPECIFIC VENDOR CONFIRMATION & ADD ==================== */}
              {activeTab === 'vendors' && (
                <div className="p-4 space-y-3.5 flex-1">
                  <div>
                    <h2 className="text-base font-bold text-white">On-Route Vendors &amp; Add Shop</h2>
                    <p className="text-[11px] text-cyan-300 font-semibold mt-0.5">
                      Route: {activeOrigin} → {activeDest}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Add local shops for this route and confirm open status to boost safe corridor trust.
                    </p>
                  </div>

                  {/* Add Vendor Form for Current Route */}
                  <form
                    onSubmit={handleAddVendor}
                    className="bg-slate-950/90 border border-slate-700/90 rounded-2xl p-3 space-y-2"
                  >
                    <p className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5" />
                      Add Vendor to {activeOrigin} → {activeDest}
                    </p>

                    <input
                      type="text"
                      value={newShopName}
                      onChange={(e) => setNewShopName(e.target.value)}
                      placeholder="Shop / Vendor name (e.g., Gokul Tea Stall)"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={newOwnerName}
                        onChange={(e) => setNewOwnerName(e.target.value)}
                        placeholder="Owner name"
                        className="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                      />
                      <input
                        type="text"
                        value={newSegment}
                        onChange={(e) => setNewSegment(e.target.value)}
                        placeholder="Street / Landmark"
                        className="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newShopOpen}
                          onChange={(e) => setNewShopOpen(e.target.checked)}
                          className="accent-emerald-500 rounded"
                        />
                        Shop Open &amp; Safe
                      </label>

                      <button
                        type="submit"
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Vendor
                      </button>
                    </div>
                  </form>

                  {/* Vendors Belonging Only to Current Route */}
                  <div className="space-y-2.5">
                    {currentVendors.length === 0 ? (
                      <div className="bg-slate-800/60 border border-dashed border-slate-700 rounded-2xl p-4 text-center text-xs text-slate-400">
                        No vendors registered yet for <span className="text-white font-semibold">{activeOrigin} → {activeDest}</span>. Add one above!
                      </div>
                    ) : (
                      currentVendors.map((vendor) => (
                        <div
                          key={vendor.id}
                          className="bg-slate-800/80 border border-slate-700 rounded-2xl p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                                <Store className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                {vendor.shopName}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                Owner: {vendor.owner} • {vendor.segment}
                              </p>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                vendor.openConfirmed
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-slate-700 text-slate-400'
                              }`}
                            >
                              {vendor.openConfirmed ? 'Shop Open • Safe' : 'Closed'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-700/70">
                            <span className="text-[10px] text-slate-400">{vendor.lastVerified}</span>
                            <button
                              type="button"
                              onClick={() => toggleVendorConfirmation(vendor.id)}
                              className={`text-[11px] font-bold px-3 py-1 rounded-lg cursor-pointer transition ${
                                vendor.openConfirmed
                                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                              }`}
                            >
                              {vendor.openConfirmed ? 'Mark Closed' : 'Confirm Shop Open & Safe'}
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ==================== TAB 4: FAMILY AUDIO, TALK & CONTACTS ==================== */}
              {activeTab === 'buddy' && (
                <div className="p-4 space-y-3.5 flex-1">
                  <div className="bg-slate-800/90 border border-cyan-500/40 rounded-2xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <Volume2 className="w-4 h-4 text-cyan-400" />
                          Family Live Audio &amp; Talk
                        </h2>
                        <p className="text-[10px] text-slate-400">
                          Added family numbers can hear surroundings &amp; talk directly
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAmbientMicOn(!ambientMicOn)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full cursor-pointer ${
                          ambientMicOn ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {ambientMicOn ? 'Mic Live' : 'Mic Muted'}
                      </button>
                    </div>

                    <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 flex items-center justify-between">
                      <div className="text-[11px]">
                        <p className="text-cyan-300 font-semibold">
                          {familyTalking ? `${activeListener} is speaking...` : 'Streaming Surrounding Audio'}
                        </p>
                        <p className="text-[10px] text-slate-400">Encrypted 2-Way Voice Channel</p>
                      </div>
                      <div className="flex items-end gap-1 h-7">
                        {audioBars.map((height, idx) => (
                          <span
                            key={idx}
                            style={{ height: `${ambientMicOn || familyTalking ? height : 15}%` }}
                            className={`w-1 rounded-full transition-all duration-200 ${
                              familyTalking ? 'bg-amber-400' : 'bg-cyan-400'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {contacts.map((c) => (
                        <button
                          type="button"
                          key={c.id}
                          onClick={() => {
                            setActiveListener(c.name);
                            setFamilyTalking(!familyTalking);
                          }}
                          className={`flex-1 py-2 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition ${
                            familyTalking && activeListener === c.name
                              ? 'bg-amber-500 text-slate-950 border-amber-400'
                              : 'bg-slate-900 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          <Mic className="w-3.5 h-3.5" />
                          {familyTalking && activeListener === c.name
                            ? 'End Talk'
                            : `Talk: ${c.name.split(' ')[0]}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">SOS &amp; Tracking Recipients (3)</span>
                      <button
                        type="button"
                        onClick={() => setEditingContacts(!editingContacts)}
                        className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        {editingContacts ? 'Save Numbers' : 'Edit Numbers'}
                      </button>
                    </div>

                    {contacts.map((c, idx) => (
                      <div key={c.id} className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 space-y-1">
                        <p className="text-[10px] text-cyan-400 font-semibold">{c.label}</p>
                        {editingContacts ? (
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={c.name}
                              onChange={(e) => {
                                const updated = [...contacts];
                                updated[idx] = { ...updated[idx], name: e.target.value };
                                setContacts(updated);
                              }}
                              className="w-1/2 bg-slate-800 text-xs px-2 py-1 rounded text-white border border-slate-700"
                            />
                            <input
                              type="text"
                              value={c.phone}
                              onChange={(e) => {
                                const updated = [...contacts];
                                updated[idx] = { ...updated[idx], phone: e.target.value };
                                setContacts(updated);
                              }}
                              className="w-1/2 bg-slate-800 text-xs px-2 py-1 rounded text-white border border-slate-700"
                            />
                          </div>
                        ) : (
                          <div className="flex justify-between text-xs text-slate-200">
                            <span className="font-semibold">{c.name}</span>
                            <span>{c.phone}</span>
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/30">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-300">
                          3. Nearest Police Station (Auto-GPS)
                        </span>
                        <span className="text-[10px] text-slate-300">{nearestPolice.distance}</span>
                      </div>
                      <div className="flex justify-between text-xs text-white font-semibold mt-0.5">
                        <span>{nearestPolice.station}</span>
                        <span>{nearestPolice.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* BOTTOM 4-TAB NAVIGATION */}
            <div className="bg-slate-950 border-t border-slate-800 px-3 py-2.5 grid grid-cols-4 z-20">
              <button
                type="button"
                onClick={() => setActiveTab('map')}
                className={`flex flex-col items-center gap-1 cursor-pointer ${
                  activeTab === 'map' ? 'text-emerald-400' : 'text-slate-500'
                }`}
              >
                <MapPin className="w-4 h-4" />
                <span className="text-[10px] font-semibold">Safe Map</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('report')}
                className={`flex flex-col items-center gap-1 cursor-pointer ${
                  activeTab === 'report' ? 'text-amber-400' : 'text-slate-500'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span className="text-[10px] font-semibold">Photo Alert</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('vendors')}
                className={`flex flex-col items-center gap-1 cursor-pointer ${
                  activeTab === 'vendors' ? 'text-cyan-400' : 'text-slate-500'
                }`}
              >
                <Store className="w-4 h-4" />
                <span className="text-[10px] font-semibold">Vendors</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('buddy')}
                className={`flex flex-col items-center gap-1 cursor-pointer ${
                  activeTab === 'buddy' ? 'text-purple-400' : 'text-slate-500'
                }`}
              >
                <Users className="w-4 h-4" />
                <span className="text-[10px] font-semibold">Family Audio</span>
              </button>
            </div>

            {/* ==================== FULL SOS EMERGENCY DISPATCH MODAL ==================== */}
            {sosTriggered && (
              <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex flex-col justify-center p-5">
                <div className="bg-slate-900 border-2 border-rose-500 rounded-3xl p-4 space-y-3 shadow-2xl">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                      <PhoneCall className="w-5 h-5 animate-bounce" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white">SOS LIVE LOCATION RELEASED</h3>
                      <p className="text-[10px] text-rose-300">
                        Tracking link &amp; live mic dispatched to 3 emergency recipients
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-[11px]">
                    <p className="text-slate-400 text-[10px]">Live GPS &amp; Audio Tracking Link:</p>
                    <p className="text-emerald-400 font-mono font-bold truncate mt-0.5">{trackingUrl}</p>
                    <p className="text-slate-400 text-[10px] mt-1">
                      Current Route: {activeOrigin} → {activeDest}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {contacts.map((c) => (
                      <div
                        key={c.id}
                        className="bg-slate-800 px-3 py-2 rounded-xl flex items-center justify-between"
                      >
                        <div>
                          <p className="font-bold text-white text-[11px]">{c.name}</p>
                          <p className="text-[10px] text-slate-400">{c.phone}</p>
                        </div>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> SMS + Link Sent
                        </span>
                      </div>
                    ))}

                    <div className="bg-rose-500/20 border border-rose-500/40 px-3 py-2 rounded-xl flex items-center justify-between">
                      <div>
                        <p className="font-bold text-rose-200 text-[11px]">{nearestPolice.station}</p>
                        <p className="text-[10px] text-rose-300">
                          {nearestPolice.phone} • {nearestPolice.distance}
                        </p>
                      </div>
                      <span className="text-[10px] bg-rose-500 text-white px-2 py-0.5 rounded font-bold">
                        Police Pinged
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSosTriggered(false)}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs py-2.5 rounded-xl cursor-pointer"
                  >
                    Close SOS Panel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}