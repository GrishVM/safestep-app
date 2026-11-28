// src/data/routesAndVendors.js

export const PLACES = {
  "SG Highway Metro": { id: "sg-metro", label: "SG Highway Metro", x: 18, y: 74, area: "SG Highway" },
  "ISKCON Cross Road": { id: "iskcon", label: "ISKCON Cross Road", x: 46, y: 52, area: "Satellite" },
  "Navrangpura Bus Stand": { id: "navrangpura", label: "Navrangpura Bus Stand", x: 74, y: 28, area: "Navrangpura" },
  "Law Garden Gate": { id: "law-garden", label: "Law Garden Gate", x: 82, y: 66, area: "Ellisbridge" },
};

export const INITIAL_VENDORS_BY_ROUTE = {
  "SG Highway Metro->ISKCON Cross Road": [
    { id: "v-101", name: "Patel Tea & Snacks", type: "Tea Stall", openSafe: true, latOffset: "0.2 km" },
    { id: "v-102", name: "Shivam 24x7 Medical", type: "Pharmacy", openSafe: true, latOffset: "0.5 km" },
  ],
  "SG Highway Metro->Navrangpura Bus Stand": [
    { id: "v-201", name: "Amdavad Book & Xerox", type: "Stationery", openSafe: true, latOffset: "0.4 km" },
    { id: "v-202", name: "Kaka Milk Parlour", type: "Dairy Parlour", openSafe: false, latOffset: "0.9 km" },
  ],
  "ISKCON Cross Road->Law Garden Gate": [
    { id: "v-301", name: "Night Owl Chai Point", type: "Cafe / Tea", openSafe: true, latOffset: "0.3 km" },
    { id: "v-302", name: "CarePlus Chemist", type: "Pharmacy", openSafe: true, latOffset: "0.7 km" },
  ],
};

export function getRouteKey(origin, destination) {
  return `${origin}->${destination}`;
}

// Deterministic hash so any origin/destination combo creates distinct geometry & metrics
function hashPair(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function buildDynamicRoutes(originName, destinationName, routeVendors = []) {
  const start = PLACES[originName] || { x: 20, y: 75, area: originName };
  const end = PLACES[destinationName] || { x: 80, y: 25, area: destinationName };
  const key = getRouteKey(originName, destinationName);
  const seed = hashPair(key);

  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.max(1, Math.hypot(dx, dy));

  // Unit perpendicular vector so safe & unsafe curves bend in opposite directions
  const perpX = -dy / len;
  const perpY = dx / len;
  const bend = Math.min(18, Math.max(9, len * 0.22));
  const dir = seed % 2 === 0 ? 1 : -1;

  // Busy & Safe path: curves toward active/lit corridor with intermediate checkpoints
  const safeWp1 = {
    x: Math.min(92, Math.max(8, start.x + dx * 0.35 + perpX * bend * dir)),
    y: Math.min(90, Math.max(10, start.y + dy * 0.35 + perpY * bend * dir)),
  };
  const safeWp2 = {
    x: Math.min(92, Math.max(8, start.x + dx * 0.72 + perpX * (bend * 0.75) * dir)),
    y: Math.min(90, Math.max(10, start.y + dy * 0.72 + perpY * (bend * 0.75) * dir)),
  };

  // Not Safe shortcut: bends opposite way through quieter/unlit shortcut
  const unsafeWp1 = {
    x: Math.min(92, Math.max(8, midX - perpX * (bend * 0.85) * dir)),
    y: Math.min(90, Math.max(10, midY - perpY * (bend * 0.85) * dir)),
  };

  const openCount = routeVendors.filter((v) => v.openSafe).length;
  const baseKm = Number((len * 0.055 + ((seed % 14) / 10)).toFixed(1));
  const safeKm = Number((baseKm * 1.15).toFixed(1));
  const unsafeKm = Number((baseKm * 0.85).toFixed(1));

  const safeMins = Math.max(4, Math.round(safeKm * 12));
  const unsafeMins = Math.max(3, Math.round(unsafeKm * 11));
  const safeScore = Math.min(99, 84 + openCount * 4 + (seed % 6));
  const unsafeScore = Math.max(22, 44 - (seed % 15));

  return {
    key,
    start,
    end,
    safeRoute: {
      id: "safe",
      name: "1. Busy & Safe",
      distanceKm: safeKm,
      etaMins: safeMins,
      safetyScore: safeScore,
      points: [start, safeWp1, safeWp2, end],
    },
    unsafeRoute: {
      id: "unsafe",
      name: "2. Not Safe",
      distanceKm: unsafeKm,
      etaMins: unsafeMins,
      safetyScore: unsafeScore,
      points: [start, unsafeWp1, end],
    },
  };
}