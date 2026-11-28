import { useEffect, useMemo, useState } from "react";
import { Plus, Store, ShieldCheck, AlertTriangle, MapPin } from "lucide-react";
import {
  PLACES,
  INITIAL_VENDORS_BY_ROUTE,
  getRouteKey,
  buildDynamicRoutes,
} from "../data/routesAndVendors";

const STORAGE_KEY = "safestep_route_vendors_v1";

function toSvgPoints(points) {
  return points.map((p) => `${p.x * 10},${p.y * 6}`).join(" ");
}

export default function DynamicRouteAndVendors() {
  const placeNames = Object.keys(PLACES);
  const [origin, setOrigin] = useState(placeNames[0]);
  const [destination, setDestination] = useState(placeNames[1]);
  const [selectedRouteId, setSelectedRouteId] = useState("safe");

  const [vendorsByRoute, setVendorsByRoute] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_VENDORS_BY_ROUTE;
    } catch {
      return INITIAL_VENDORS_BY_ROUTE;
    }
  });

  const [shopName, setShopName] = useState("");
  const [shopType, setShopType] = useState("Tea / Snack Stall");
  const [openSafe, setOpenSafe] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(vendorsByRoute));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [vendorsByRoute]);

  const routeKey = getRouteKey(origin, destination);
  const currentVendors = vendorsByRoute[routeKey] || [];

  const routes = useMemo(
    () => buildDynamicRoutes(origin, destination, currentVendors),
    [origin, destination, currentVendors]
  );

  const handleOriginChange = (nextOrigin) => {
    setOrigin(nextOrigin);
    if (nextOrigin === destination) {
      const fallback = placeNames.find((p) => p !== nextOrigin);
      if (fallback) setDestination(fallback);
    }
  };

  const handleDestinationChange = (nextDest) => {
    setDestination(nextDest);
    if (nextDest === origin) {
      const fallback = placeNames.find((p) => p !== nextDest);
      if (fallback) setOrigin(fallback);
    }
  };

  const handleAddVendor = (e) => {
    e.preventDefault();
    const trimmed = shopName.trim();
    if (!trimmed) return;

    const newVendor = {
      id: `v-${Date.now()}`,
      name: trimmed,
      type: shopType,
      openSafe,
      latOffset: `${(0.2 + currentVendors.length * 0.25).toFixed(1)} km along route`,
    };

    setVendorsByRoute((prev) => ({
      ...prev,
      [routeKey]: [...(prev[routeKey] || []), newVendor],
    }));
    setShopName("");
  };

  const toggleVendorStatus = (vendorId) => {
    setVendorsByRoute((prev) => ({
      ...prev,
      [routeKey]: (prev[routeKey] || []).map((v) =>
        v.id === vendorId ? { ...v, openSafe: !v.openSafe } : v
      ),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Origin & Destination Controls */}
      <div className="grid gap-4 rounded-2xl border border-slate-800 bg-[#161F30] p-5 md:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Origin
          </label>
          <select
            value={origin}
            onChange={(e) => handleOriginChange(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          >
            {placeNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Destination
          </label>
          <select
            value={destination}
            onChange={(e) => handleDestinationChange(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          >
            {placeNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dynamic Route Map + Route Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-[#161F30] p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-emerald-400">
              Active Corridor: {origin} → {destination}
            </span>
            <span>{currentVendors.filter((v) => v.openSafe).length} open safe vendors</span>
          </div>

          <svg
            viewBox="0 0 1000 600"
            className="h-72 w-full rounded-xl border border-slate-800 bg-[#090D16]"
          >
            {/* Subtle grid lines */}
            {[150, 300, 450].map((y) => (
              <line
                key={`h-${y}`}
                x1="0"
                y1={y}
                x2="1000"
                y2={y}
                stroke="#1E293B"
                strokeWidth="1.5"
              />
            ))}
            {[250, 500, 750].map((x) => (
              <line
                key={`v-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2="600"
                stroke="#1E293B"
                strokeWidth="1.5"
              />
            ))}

            {/* 2. Not Safe Path */}
            <polyline
              fill="none"
              stroke="#F43F5E"
              strokeWidth={selectedRouteId === "unsafe" ? "6" : "4"}
              strokeDasharray="12 10"
              strokeLinecap="round"
              points={toSvgPoints(routes.unsafeRoute.points)}
            />

            {/* 1. Busy & Safe Path */}
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth={selectedRouteId === "safe" ? "7" : "5"}
              strokeLinecap="round"
              points={toSvgPoints(routes.safeRoute.points)}
            />

            {/* Start & End Pins */}
            <circle cx={routes.start.x * 10} cy={routes.start.y * 6} r="11" fill="#06B6D4" />
            <circle cx={routes.end.x * 10} cy={routes.end.y * 6} r="11" fill="#10B981" />
          </svg>
        </div>

        {/* Route Comparison Cards */}
        <div className="space-y-4">
          {[routes.safeRoute, routes.unsafeRoute].map((r) => {
            const isSafe = r.id === "safe";
            const active = selectedRouteId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRouteId(r.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  active
                    ? isSafe
                      ? "border-emerald-400 bg-emerald-950/30"
                      : "border-rose-400 bg-rose-950/30"
                    : "border-slate-800 bg-[#161F30] hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{r.name}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isSafe
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {r.safetyScore}% Safe
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-300">
                  {r.distanceKm} km • ~{r.etaMins} min walk
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Route-Specific Vendors + Add Vendor Form */}
      <div className="rounded-2xl border border-slate-800 bg-[#161F30] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">
              Vendors on {origin} → {destination}
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Stored per route ({currentVendors.length} listed)
          </span>
        </div>

        {/* Add Vendor Form */}
        <form
          onSubmit={handleAddVendor}
          className="mt-4 grid gap-3 rounded-xl border border-slate-800 bg-[#090D16] p-4 md:grid-cols-4"
        >
          <input
            type="text"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder="Vendor / shop name..."
            className="rounded-lg border border-slate-700 bg-[#161F30] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />

          <input
            type="text"
            value={shopType}
            onChange={(e) => setShopType(e.target.value)}
            placeholder="Shop category (e.g., Medical, Tea)"
            className="rounded-lg border border-slate-700 bg-[#161F30] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />

          <label className="flex items-center gap-2 px-2 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={openSafe}
              onChange={(e) => setOpenSafe(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
            Open &amp; Safe Haven
          </label>

          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            Add Vendor to Route
          </button>
        </form>

        {/* Vendors List for Current Route Only */}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {currentVendors.length === 0 ? (
            <p className="col-span-2 rounded-xl border border-dashed border-slate-700 p-4 text-sm text-slate-400">
              No vendors registered for <span className="text-white">{origin} → {destination}</span> yet. Add one above!
            </p>
          ) : (
            currentVendors.map((vendor) => (
              <div
                key={vendor.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090D16] p-4"
              >
                <div>
                  <p className="font-semibold text-white">{vendor.name}</p>
                  <p className="text-xs text-slate-400">
                    {vendor.type} • {vendor.latOffset}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleVendorStatus(vendor.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    vendor.openSafe
                      ? "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                      : "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                  }`}
                >
                  {vendor.openSafe ? (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      Open &amp; Safe
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-4 w-4" />
                      Check Status
                    </>
                  )}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}