import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, CircleMarker, Popup, Rectangle, Polygon } from "react-leaflet";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import {
  LayoutDashboard,
  Wind,
  Flame,
  Satellite,
  Activity,
  Globe,
  ChevronRight,
  MapPin,
  TrendingUp,
  AlertTriangle,
  Play,
  Pause,
  Grid3X3,
  CloudFog,
  SplitSquareHorizontal,
} from "lucide-react";

// Fix Leaflet default icon paths
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// ─── DATA ────────────────────────────────────────────────────────────────────

const AQI_STATIONS = [
  { name: "Delhi", lat: 28.61, lng: 77.23, aqi: 285, predicted: 310, model: 295 },
  { name: "Lucknow", lat: 26.84, lng: 80.94, aqi: 312, predicted: 290, model: 305 },
  { name: "Kanpur", lat: 26.46, lng: 80.33, aqi: 298, predicted: 285, model: 290 },
  { name: "Varanasi", lat: 25.32, lng: 82.97, aqi: 254, predicted: 240, model: 248 },
  { name: "Patna", lat: 25.6, lng: 85.1, aqi: 267, predicted: 250, model: 260 },
  { name: "Kolkata", lat: 22.57, lng: 88.36, aqi: 178, predicted: 185, model: 180 },
  { name: "Amritsar", lat: 31.63, lng: 74.87, aqi: 176, predicted: 190, model: 183 },
  { name: "Jaipur", lat: 26.91, lng: 75.79, aqi: 118, predicted: 125, model: 120 },
  { name: "Ahmedabad", lat: 23.02, lng: 72.57, aqi: 142, predicted: 150, model: 145 },
  { name: "Bhopal", lat: 23.25, lng: 77.41, aqi: 98, predicted: 105, model: 100 },
  { name: "Mumbai", lat: 19.07, lng: 72.87, aqi: 95, predicted: 90, model: 93 },
  { name: "Hyderabad", lat: 17.38, lng: 78.48, aqi: 88, predicted: 85, model: 86 },
  { name: "Pune", lat: 18.52, lng: 73.86, aqi: 78, predicted: 82, model: 79 },
  { name: "Chennai", lat: 13.08, lng: 80.27, aqi: 72, predicted: 75, model: 70 },
  { name: "Bengaluru", lat: 12.97, lng: 77.59, aqi: 65, predicted: 68, model: 64 },
  { name: "Nagpur", lat: 21.14, lng: 79.08, aqi: 110, predicted: 115, model: 112 },
  { name: "Surat", lat: 21.17, lng: 72.83, aqi: 128, predicted: 130, model: 126 },
  { name: "Guwahati", lat: 26.18, lng: 91.73, aqi: 92, predicted: 95, model: 91 },
  { name: "Bhubaneswar", lat: 20.29, lng: 85.82, aqi: 105, predicted: 108, model: 104 },
  { name: "Coimbatore", lat: 11.01, lng: 76.97, aqi: 58, predicted: 60, model: 56 },
];

const HCHO_HOTSPOTS = [
  { name: "Punjab Crop Burning", lat: 30.8, lng: 75.5, hcho: 9.1, type: "Biomass" },
  { name: "Haryana Fields", lat: 29.5, lng: 76.5, hcho: 8.7, type: "Biomass" },
  { name: "IGP West — UP", lat: 27.5, lng: 78.5, hcho: 8.4, type: "Urban+Agri" },
  { name: "IGP East — Bihar", lat: 25.5, lng: 84.0, hcho: 7.2, type: "Urban+Agri" },
  { name: "Manipur — Nagaland", lat: 25.2, lng: 94.1, hcho: 7.5, type: "Forest Fire" },
  { name: "Assam Northeast", lat: 26.5, lng: 93.5, hcho: 6.8, type: "Forest Fire" },
  { name: "Odisha Forest Zone", lat: 20.5, lng: 83.5, hcho: 5.9, type: "Forest Fire" },
  { name: "Chhattisgarh Forest", lat: 21.0, lng: 81.5, hcho: 5.5, type: "Forest Fire" },
  { name: "Jharkhand Mining", lat: 23.5, lng: 85.5, hcho: 5.2, type: "Industrial" },
  { name: "West Bengal South", lat: 22.0, lng: 87.8, hcho: 4.5, type: "Urban+Agri" },
  { name: "Mumbai Industrial", lat: 19.2, lng: 73.0, hcho: 4.8, type: "Industrial" },
  { name: "Sundarbans", lat: 21.9, lng: 89.1, hcho: 4.1, type: "Biogenic" },
  { name: "Uttarakhand Hills", lat: 30.0, lng: 79.5, hcho: 3.8, type: "Biogenic" },
  { name: "Kerala Coast", lat: 10.5, lng: 76.5, hcho: 3.2, type: "Biogenic" },
  { name: "Rajasthan Desert", lat: 27.0, lng: 72.0, hcho: 2.1, type: "Dust" },
];

const FIRE_EVENTS = [
  { name: "Punjab Stubble", lat: 30.5, lng: 75.8, intensity: "extreme", frp: 145 },
  { name: "Haryana Stubble", lat: 29.3, lng: 76.8, intensity: "extreme", frp: 132 },
  { name: "Manipur Forest", lat: 25.0, lng: 93.9, intensity: "extreme", frp: 120 },
  { name: "Assam — Mizoram", lat: 24.5, lng: 92.5, intensity: "high", frp: 98 },
  { name: "UP Agri Fires", lat: 27.0, lng: 80.0, intensity: "high", frp: 88 },
  { name: "Mizoram — Tripura", lat: 23.5, lng: 92.0, intensity: "high", frp: 88 },
  { name: "Odisha Forest", lat: 20.8, lng: 83.9, intensity: "medium", frp: 62 },
  { name: "Chhattisgarh", lat: 21.2, lng: 81.8, intensity: "medium", frp: 55 },
  { name: "Uttarakhand Hills", lat: 30.3, lng: 79.2, intensity: "medium", frp: 48 },
  { name: "Madhya Pradesh", lat: 22.5, lng: 78.5, intensity: "low", frp: 32 },
  { name: "Kerala Hills", lat: 11.0, lng: 76.2, intensity: "low", frp: 28 },
];

interface TimelineStep {
  time: string;
  pblh: number;
  rh: number;
  desc: string;
  delhiPM: number;
  delhiAOD: number;
}

const TIMELINE_STEPS: TimelineStep[] = [
  { time: "08:00 AM", pblh: 82, rh: 90, desc: "Thermal inversion trap", delhiPM: 338, delhiAOD: 0.92 },
  { time: "10:00 AM", pblh: 148, rh: 78, desc: "Morning mixing begins", delhiPM: 254, delhiAOD: 0.78 },
  { time: "12:00 PM", pblh: 318, rh: 62, desc: "Boundary layer opening", delhiPM: 158, delhiAOD: 0.58 },
  { time: "02:00 PM", pblh: 438, rh: 48, desc: "Afternoon dilution peak", delhiPM: 112, delhiAOD: 0.44 },
  { time: "04:00 PM", pblh: 364, rh: 54, desc: "Residual layer transport", delhiPM: 146, delhiAOD: 0.52 },
  { time: "06:00 PM", pblh: 126, rh: 82, desc: "Evening inversion rebuilds", delhiPM: 284, delhiAOD: 0.84 },
  { time: "08:00 PM", pblh: 74, rh: 88, desc: "Nocturnal pollutant pooling", delhiPM: 362, delhiAOD: 0.96 },
];

type AQIStation = (typeof AQI_STATIONS)[number];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const INDIA_HCHO = [3.2, 3.8, 4.5, 5.2, 5.8, 4.9, 3.8, 3.5, 4.2, 7.8, 9.1, 5.5];
const STATE_HCHO: Record<string, number[]> = {
  Punjab: [5.2, 5.8, 4.2, 3.8, 3.5, 3.0, 2.8, 3.2, 5.8, 9.4, 11.2, 7.8],
  UP: [4.8, 5.1, 4.8, 5.2, 5.5, 4.2, 3.5, 3.8, 5.2, 8.5, 9.8, 6.5],
  Assam: [3.5, 3.8, 5.5, 7.2, 8.5, 6.5, 4.5, 4.2, 4.8, 7.5, 9.2, 5.8],
  Odisha: [3.0, 3.5, 5.2, 6.8, 7.5, 5.5, 3.8, 3.5, 4.0, 5.8, 7.2, 4.5],
  Maharashtra: [3.2, 3.5, 4.0, 4.8, 5.5, 4.5, 3.5, 3.2, 3.8, 5.5, 6.8, 4.2],
};
const STATE_COLORS: Record<string, string> = {
  Punjab: "#ff6b6b",
  UP: "#ffd93d",
  Assam: "#6bcb77",
  Odisha: "#4d96ff",
  Maharashtra: "#c77dff",
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function getAQIColor(aqi: number) {
  if (aqi <= 50) return "#00e676";
  if (aqi <= 100) return "#ffe57f";
  if (aqi <= 150) return "#ff9100";
  if (aqi <= 200) return "#ff5252";
  if (aqi <= 300) return "#aa00ff";
  return "#b71c1c";
}

function getAQICategory(aqi: number) {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "USG";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very Unhealthy";
  return "Hazardous";
}

function getHCHOColor(hcho: number) {
  if (hcho < 3) return "#40e0d0";
  if (hcho < 5) return "#69f0ae";
  if (hcho < 7) return "#ffa726";
  if (hcho < 9) return "#ff5252";
  return "#d500f9";
}

function getFireColor(intensity: string) {
  const m: Record<string, string> = {
    low: "#ffe57f",
    medium: "#ffa726",
    high: "#ef5350",
    extreme: "#b71c1c",
  };
  return m[intensity] ?? "#ff9800";
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getStationTemporalValue(station: AQIStation, step: TimelineStep) {
  const basePblh = 220;
  const inversionBoost = basePblh / step.pblh;
  const humidityBoost = 1 + (step.rh - 60) / 160;
  const regionalFactor = 0.82 + ((Math.abs(station.lat * 17 + station.lng * 7) % 42) / 100);
  const pm25 = Math.round(clamp(station.aqi * 0.74 * inversionBoost * humidityBoost * regionalFactor, 42, 430));
  const predicted = Math.round(clamp(pm25 * (0.94 + ((station.lat + station.lng) % 7) / 100), 35, 440));
  const model = Math.round(clamp(pm25 * (0.88 + step.delhiAOD / 5), 35, 440));
  const aod = Number(clamp(step.delhiAOD * regionalFactor * (0.88 + station.aqi / 900), 0.18, 1.35).toFixed(2));

  return {
    ...station,
    pm25,
    predicted,
    model,
    aod,
  };
}

function getFootprintCells(station: AQIStation, step: TimelineStep, splitSwath: boolean) {
  const cellLat = 0.036;
  const cellLng = 0.041;
  const cells = [];

  for (let row = -2; row <= 2; row += 1) {
    for (let col = -2; col <= 2; col += 1) {
      const distance = Math.sqrt(row * row + col * col);
      const plume = Math.exp(-(distance * distance) / 3.1);
      const westSide = col < 0;
      const intensity = clamp(0.25 + plume * 0.75, 0, 1);
      const aodColor = intensity > 0.68 ? "#ff9100" : intensity > 0.45 ? "#ffd93d" : "#00c9a7";
      const pmColor = intensity > 0.68 ? "#b71c1c" : intensity > 0.45 ? "#aa00ff" : "#4d96ff";

      cells.push({
        key: `${row}-${col}`,
        bounds: [
          [station.lat + row * cellLat, station.lng + col * cellLng],
          [station.lat + (row + 1) * cellLat, station.lng + (col + 1) * cellLng],
        ] as [[number, number], [number, number]],
        color: splitSwath ? (westSide ? aodColor : pmColor) : step.delhiAOD > 0.7 ? aodColor : pmColor,
        fillOpacity: 0.15 + intensity * 0.42,
      });
    }
  }

  return cells;
}

function getTensorCells(step: TimelineStep) {
  const cells = [];

  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const dx = col - 4;
      const dy = row - 4;
      const gaussian = Math.exp(-(dx * dx + dy * dy) / 9);
      const humiditySignal = step.rh / 100;
      const intensity = clamp(gaussian * 0.82 + humiditySignal * 0.18, 0, 1);
      const color =
        intensity > 0.78 ? "#b71c1c" : intensity > 0.58 ? "#ff5252" : intensity > 0.38 ? "#ff9100" : "#4d96ff";
      cells.push({ key: `${row}-${col}`, intensity, color });
    }
  }

  return cells;
}

const INDIA_CENTER: [number, number] = [22.5, 82.5];
const DARK_TILE = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
const CLOUD_MASK_POLYGON: [number, number][] = [
  [31.3, 74.2],
  [30.9, 78.4],
  [29.6, 82.8],
  [27.2, 83.6],
  [26.1, 80.1],
  [27.0, 75.8],
  [29.0, 73.9],
];

// ─── SHARED TOKENS ───────────────────────────────────────────────────────────

const glass = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  backdropFilter: "blur(12px)",
} as const;

const glassAccent = {
  background: "rgba(0,201,167,0.06)",
  border: "1px solid rgba(0,201,167,0.18)",
  backdropFilter: "blur(12px)",
} as const;

const mapPanel = {
  background: "rgba(6,10,22,0.88)",
  backdropFilter: "blur(14px)",
} as const;

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────

type Page = "dashboard" | "aqi" | "hcho" | "biomass";

const NAV_ITEMS = [
  { id: "dashboard" as Page, label: "Dashboard", icon: LayoutDashboard },
  { id: "aqi" as Page, label: "Surface AQI Map", icon: Wind },
  { id: "hcho" as Page, label: "HCHO Hotspots", icon: Satellite },
  { id: "biomass" as Page, label: "Biomass Burning", icon: Flame },
];

function Sidebar({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  return (
    <aside
      className="w-60 h-screen flex flex-col shrink-0"
      style={{
        background: "rgba(5, 10, 24, 0.85)",
        borderRight: "1px solid rgba(0,201,167,0.12)",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Logo */}
      <div className="p-5 border-b" style={{ borderColor: "rgba(0,201,167,0.1)" }}>
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: "linear-gradient(135deg, #00c9a7 0%, #0891b2 100%)" }}
          >
            <Globe size={17} className="text-white" />
          </div>
          <div>
            <div
              className="font-bold text-white leading-tight"
              style={{ fontFamily: "Rajdhani, sans-serif", fontSize: "1.05rem", letterSpacing: "0.04em" }}
            >
              AeroLytix
            </div>
            <div className="text-xs" style={{ color: "#6b8caa", fontFamily: "JetBrains Mono, monospace" }}>
              Satellite AQI
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 mt-1 space-y-0.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = page === id;
          return (
            <button
              key={id}
              onClick={() => setPage(id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left"
              style={{
                background: active
                  ? "linear-gradient(135deg, rgba(0,201,167,0.18) 0%, rgba(8,145,178,0.12) 100%)"
                  : "transparent",
                border: active ? "1px solid rgba(0,201,167,0.28)" : "1px solid transparent",
                color: active ? "#00c9a7" : "#6b8caa",
              }}
            >
              <Icon size={15} />
              <span
                className="text-sm flex-1"
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  fontWeight: 600,
                  letterSpacing: "0.03em",
                  color: active ? "#00c9a7" : "#6b8caa",
                }}
              >
                {label}
              </span>
              {active && <ChevronRight size={13} style={{ color: "#00c9a760" }} />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t" style={{ borderColor: "rgba(0,201,167,0.08)" }}>
        <div
          className="text-xs font-semibold mb-2"
          style={{ color: "#00c9a7", fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.08em" }}
        >
          DATA SOURCES
        </div>
        <div className="text-xs space-y-1" style={{ color: "#6b8caa", fontFamily: "JetBrains Mono, monospace" }}>
          <div>TROPOMI Sentinel-5P</div>
          <div>MODIS TERRA/AQUA</div>
          <div>CPCB Ground Stations</div>
        </div>
        <div
          className="mt-3 text-xs px-2 py-1 rounded-md text-center"
          style={{ background: "rgba(0,201,167,0.08)", color: "#00c9a780", border: "1px solid rgba(0,201,167,0.12)" }}
        >
          India Specific
        </div>
      </div>
    </aside>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  unit,
  sub,
  color,
  icon: Icon,
}: {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
  color: string;
  icon: React.ElementType;
}) {
  return (
    <div
      className="rounded-2xl p-5 relative overflow-hidden"
      style={{ ...glass, borderRadius: "1rem" }}
    >
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 10% 20%, ${color} 0%, transparent 65%)`,
        }}
      />
      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <span
            className="text-xs font-semibold uppercase"
            style={{ color: "#6b8caa", fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.08em" }}
          >
            {label}
          </span>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${color}18`, border: `1px solid ${color}30` }}
          >
            <Icon size={14} style={{ color }} />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span
            className="font-bold leading-none"
            style={{ color, fontFamily: "Rajdhani, sans-serif", fontSize: "2rem" }}
          >
            {value}
          </span>
          {unit && (
            <span className="text-sm" style={{ color: `${color}90` }}>
              {unit}
            </span>
          )}
        </div>
        {sub && (
          <div className="text-xs mt-2" style={{ color: "#6b8caa" }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-white"
          style={{ fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.02em" }}
        >
          Dashboard Overview
        </h1>
        <p className="text-sm mt-1" style={{ color: "#6b8caa" }}>
          Real-time satellite-derived surface air quality analysis — India
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label="Active Stations"
          value="2,847"
          sub="Ground + Satellite merged"
          color="#00c9a7"
          icon={Activity}
        />
        <StatCard
          label="National Avg AQI"
          value="168.5"
          sub="↑ 12.3% from last month"
          color="#ff9100"
          icon={Wind}
        />
        <StatCard
          label="HCHO Concentration"
          value="5.8"
          unit="ppb"
          sub="TROPOMI column density"
          color="#c77dff"
          icon={Satellite}
        />
        <StatCard
          label="Active Fire Events"
          value="1,247"
          sub="Oct – Nov 2024 season"
          color="#ff5252"
          icon={Flame}
        />
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Research outcomes */}
        <div className="col-span-2 rounded-2xl p-5" style={glass}>
          <h3
            className="text-xs font-bold mb-4"
            style={{
              color: "#00c9a7",
              fontFamily: "Rajdhani, sans-serif",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            Research Outcomes
          </h3>
          <div className="space-y-1">
            {[
              {
                icon: Wind,
                label: "Spatial maps of surface AQI over India",
                tag: "Active",
                color: "#00c9a7",
              },
              {
                icon: Satellite,
                label: "High-resolution HCHO hotspot maps during biomass burning seasons",
                tag: "Active",
                color: "#c77dff",
              },
              {
                icon: MapPin,
                label: "Identification of major source regions — IGP, forest fire zones",
                tag: "Analysis",
                color: "#4d96ff",
              },
              {
                icon: TrendingUp,
                label: "Fire activity influence on HCHO transport patterns",
                tag: "Ongoing",
                color: "#ffd93d",
              },
            ].map(({ icon: Icon, label, tag, color }) => (
              <div
                key={label}
                className="flex items-center gap-3 py-3 border-b last:border-0"
                style={{ borderColor: "rgba(255,255,255,0.05)" }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${color}14`, border: `1px solid ${color}30` }}
                >
                  <Icon size={15} style={{ color }} />
                </div>
                <span className="text-sm flex-1 leading-snug" style={{ color: "#c8daf0" }}>
                  {label}
                </span>
                <span
                  className="text-xs px-2.5 py-0.5 rounded-full shrink-0"
                  style={{ background: `${color}14`, color, border: `1px solid ${color}30` }}
                >
                  {tag}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* AQI legend + top hazardous cities */}
        <div className="rounded-2xl p-5 space-y-3" style={glass}>
          <h3
            className="text-xs font-bold"
            style={{
              color: "#00c9a7",
              fontFamily: "Rajdhani, sans-serif",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            AQI Scale
          </h3>
          {[
            { cat: "Good", range: "0–50", color: "#00e676" },
            { cat: "Moderate", range: "51–100", color: "#ffe57f" },
            { cat: "USG", range: "101–150", color: "#ff9100" },
            { cat: "Unhealthy", range: "151–200", color: "#ff5252" },
            { cat: "Very Unhealthy", range: "201–300", color: "#aa00ff" },
            { cat: "Hazardous", range: "301+", color: "#b71c1c" },
          ].map(({ cat, range, color }) => (
            <div key={cat} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                <span className="text-xs" style={{ color: "#c8daf0" }}>
                  {cat}
                </span>
              </div>
              <span
                className="text-xs"
                style={{ color: "#6b8caa", fontFamily: "JetBrains Mono, monospace" }}
              >
                {range}
              </span>
            </div>
          ))}

          <div className="pt-3 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
            <div
              className="flex items-center gap-1.5 mb-2"
              style={{ color: "#ff5252" }}
            >
              <AlertTriangle size={12} />
              <span
                className="text-xs font-semibold"
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                Hazardous Cities
              </span>
            </div>
            {AQI_STATIONS.filter((s) => s.aqi > 200)
              .slice(0, 5)
              .map((s) => (
                <div key={s.name} className="flex justify-between items-center py-1.5">
                  <span className="text-xs" style={{ color: "#c8daf0" }}>
                    {s.name}
                  </span>
                  <span
                    className="text-xs font-bold"
                    style={{ color: getAQIColor(s.aqi), fontFamily: "JetBrains Mono, monospace" }}
                  >
                    {s.aqi}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── AQI MAP ─────────────────────────────────────────────────────────────────

type AQIMode = "actual" | "predicted" | "model" | "columnar";

const AQI_MODE_LABELS: Record<AQIMode, string> = {
  actual: "STATION OBSERVED",
  predicted: "ML PREDICTED",
  model: "SATELLITE MODEL",
  columnar: "COLUMNAR DATA",
};

function AQIMapLegacy() {
  const [mode, setMode] = useState<AQIMode>("actual");

  const getValue = (s: (typeof AQI_STATIONS)[0]) => {
    if (mode === "predicted") return s.predicted;
    if (mode === "model") return s.model;
    return s.aqi;
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div
        className="px-5 py-3.5 shrink-0 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(0,201,167,0.1)" }}
      >
        <div>
          <h1
            className="text-xl font-bold text-white"
            style={{ fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.02em" }}
          >
            Surface AQI Map
          </h1>
          <p className="text-xs mt-0.5" style={{ color: "#6b8caa" }}>
            Satellite + Ground Station merged analysis — India
          </p>
        </div>
        {/* Mode toggle */}
        <div
          className="flex items-center gap-0.5 p-1 rounded-xl"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
        >
          {(["actual", "predicted", "model", "columnar"] as AQIMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="px-3 py-1.5 rounded-lg text-xs transition-all duration-200 capitalize"
              style={{
                background:
                  mode === m
                    ? "linear-gradient(135deg, rgba(0,201,167,0.25), rgba(8,145,178,0.18))"
                    : "transparent",
                color: mode === m ? "#00c9a7" : "#6b8caa",
                border: mode === m ? "1px solid rgba(0,201,167,0.35)" : "1px solid transparent",
                fontFamily: "Rajdhani, sans-serif",
                fontWeight: 600,
                letterSpacing: "0.04em",
              }}
            >
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Map + columnar panel */}
      <div className="flex flex-1 overflow-hidden">
        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={INDIA_CENTER}
            zoom={5}
            style={{ width: "100%", height: "100%" }}
          >
            <TileLayer url={DARK_TILE} attribution="&copy; CARTO" />
            {AQI_STATIONS.map((s) => {
              const val = getValue(s);
              const color = getAQIColor(val);
              return (
                <CircleMarker
                  key={s.name}
                  center={[s.lat, s.lng]}
                  radius={Math.max(7, val / 28)}
                  pathOptions={{
                    fillColor: color,
                    fillOpacity: 0.82,
                    color: "#ffffff",
                    weight: 1.5,
                    opacity: 0.5,
                  }}
                >
                  <Popup>
                    <div
                      style={{
                        fontFamily: "Inter, sans-serif",
                        padding: "12px 16px",
                        minWidth: 175,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: "Rajdhani, sans-serif",
                          fontWeight: 700,
                          fontSize: 15,
                          color: "#fff",
                          marginBottom: 8,
                        }}
                      >
                        {s.name}
                      </div>
                      {[
                        { label: "Actual AQI", val: s.aqi, color: getAQIColor(s.aqi) },
                        { label: "Predicted", val: s.predicted, color: "#4d96ff" },
                        { label: "Sat. Model", val: s.model, color: "#c77dff" },
                      ].map(({ label, val: v, color: c }) => (
                        <div
                          key={label}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 12,
                            marginBottom: 4,
                            color: "#c8daf0",
                          }}
                        >
                          <span style={{ color: "#6b8caa" }}>{label}</span>
                          <span style={{ color: c, fontWeight: 700, fontFamily: "JetBrains Mono, monospace" }}>
                            {v}
                          </span>
                        </div>
                      ))}
                      <div
                        style={{
                          marginTop: 8,
                          textAlign: "center",
                          fontSize: 11,
                          color,
                          fontWeight: 700,
                          padding: "4px 0",
                          borderRadius: 6,
                          background: `${color}1a`,
                          border: `1px solid ${color}40`,
                        }}
                      >
                        {getAQICategory(s.aqi)}
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>

          {/* AQI Legend */}
          <div
            className="absolute bottom-5 left-4 z-[1000] rounded-xl p-3.5"
            style={{ ...mapPanel, border: "1px solid rgba(0,201,167,0.2)", borderRadius: "0.75rem" }}
          >
            <div
              className="text-xs font-bold mb-2.5"
              style={{ color: "#00c9a7", fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.08em" }}
            >
              AQI LEGEND
            </div>
            {[
              { cat: "Good", range: "0–50", color: "#00e676" },
              { cat: "Moderate", range: "51–100", color: "#ffe57f" },
              { cat: "USG", range: "101–150", color: "#ff9100" },
              { cat: "Unhealthy", range: "151–200", color: "#ff5252" },
              { cat: "Very Unhealthy", range: "201–300", color: "#aa00ff" },
              { cat: "Hazardous", range: "301+", color: "#b71c1c" },
            ].map(({ cat, range, color }) => (
              <div key={cat} className="flex items-center gap-2 mb-1.5 last:mb-0 text-xs">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                <span style={{ color: "#c8daf0", minWidth: 98 }}>{cat}</span>
                <span style={{ color: "#6b8caa", fontFamily: "JetBrains Mono, monospace" }}>{range}</span>
              </div>
            ))}
          </div>

          {/* Mode tag */}
          <div
            className="absolute top-4 right-4 z-[1000] px-3 py-1.5 rounded-lg"
            style={{ ...mapPanel, border: "1px solid rgba(0,201,167,0.2)", borderRadius: "0.5rem" }}
          >
            <span
              className="text-xs font-bold"
              style={{
                fontFamily: "Rajdhani, sans-serif",
                color: "#00c9a7",
                letterSpacing: "0.1em",
              }}
            >
              {AQI_MODE_LABELS[mode]}
            </span>
          </div>
        </div>

        {/* Columnar panel */}
        {mode === "columnar" && (
          <div
            className="w-[22rem] shrink-0 flex flex-col overflow-hidden"
            style={{ background: "rgba(5,9,20,0.92)", borderLeft: "1px solid rgba(0,201,167,0.1)" }}
          >
            <div
              className="p-4 sticky top-0 z-10 shrink-0"
              style={{
                background: "rgba(5,9,20,0.98)",
                borderBottom: "1px solid rgba(0,201,167,0.1)",
              }}
            >
              <h3
                className="text-sm font-bold"
                style={{ fontFamily: "Rajdhani, sans-serif", color: "#00c9a7", letterSpacing: "0.06em" }}
              >
                COLUMNAR AQI DATA
              </h3>
              <p className="text-xs mt-0.5" style={{ color: "#6b8caa" }}>
                Vertical column integrated satellite values
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {[...AQI_STATIONS]
                .sort((a, b) => b.aqi - a.aqi)
                .map((s) => (
                  <div
                    key={s.name}
                    className="rounded-xl p-3"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <span
                        className="text-sm font-semibold"
                        style={{ color: "#c8daf0", fontFamily: "Rajdhani, sans-serif" }}
                      >
                        {s.name}
                      </span>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{
                          background: `${getAQIColor(s.aqi)}18`,
                          color: getAQIColor(s.aqi),
                          border: `1px solid ${getAQIColor(s.aqi)}35`,
                        }}
                      >
                        {getAQICategory(s.aqi)}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {[
                        { label: "Actual", val: s.aqi, color: getAQIColor(s.aqi) },
                        { label: "Predicted", val: s.predicted, color: "#4d96ff" },
                        { label: "Model", val: s.model, color: "#c77dff" },
                      ].map(({ label, val, color }) => (
                        <div key={label}>
                          <div className="text-xs mb-0.5" style={{ color: "#6b8caa" }}>
                            {label}
                          </div>
                          <div
                            className="text-sm font-bold"
                            style={{ color, fontFamily: "JetBrains Mono, monospace" }}
                          >
                            {val}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div
                      className="mt-2 h-1 rounded-full overflow-hidden"
                      style={{ background: "rgba(255,255,255,0.06)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (s.aqi / 400) * 100)}%`,
                          background: getAQIColor(s.aqi),
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── HCHO MAP ────────────────────────────────────────────────────────────────

function AQIMap() {
  const [mode, setMode] = useState<AQIMode>("actual");
  const [timeStep, setTimeStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selectedStationName, setSelectedStationName] = useState("Delhi");
  const [showFootprint, setShowFootprint] = useState(true);
  const [showCloudMask, setShowCloudMask] = useState(false);
  const [splitSwath, setSplitSwath] = useState(false);

  const activeStep = TIMELINE_STEPS[timeStep];
  const activeStations = useMemo(
    () => AQI_STATIONS.map((station) => getStationTemporalValue(station, activeStep)),
    [activeStep]
  );
  const selectedStation = activeStations.find((station) => station.name === selectedStationName) ?? activeStations[0];
  const tensorCells = useMemo(() => getTensorCells(activeStep), [activeStep]);
  const footprintCells = useMemo(
    () => getFootprintCells(selectedStation, activeStep, splitSwath),
    [selectedStation, activeStep, splitSwath]
  );
  const timelineChart = TIMELINE_STEPS.map((step) => ({
    time: step.time.replace(":00 ", ""),
    PM25: step.delhiPM,
    PBLH: step.pblh,
  }));

  useEffect(() => {
    if (!playing) return;

    const timer = window.setInterval(() => {
      setTimeStep((current) => (current + 1) % TIMELINE_STEPS.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [playing]);

  const getValue = (station: (typeof activeStations)[number]) => {
    if (mode === "predicted") return station.predicted;
    if (mode === "model") return station.model;
    if (mode === "columnar") return Math.round(station.aod * 260);
    return station.pm25;
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div
        className="px-5 py-3.5 shrink-0 flex items-center justify-between gap-4"
        style={{ borderBottom: "1px solid rgba(0,201,167,0.1)" }}
      >
        <div>
          <h1
            className="text-xl font-bold text-white"
            style={{ fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.02em" }}
          >
            Surface AQI Map
          </h1>
          <p className="text-xs mt-0.5" style={{ color: "#6b8caa" }}>
            Satellite + Ground Station merged analysis - India
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-0.5 p-1 rounded-xl"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            {(["actual", "predicted", "model", "columnar"] as AQIMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className="px-3 py-1.5 rounded-lg text-xs transition-all duration-200 capitalize"
                style={{
                  background:
                    mode === m
                      ? "linear-gradient(135deg, rgba(0,201,167,0.25), rgba(8,145,178,0.18))"
                      : "transparent",
                  color: mode === m ? "#00c9a7" : "#6b8caa",
                  border: mode === m ? "1px solid rgba(0,201,167,0.35)" : "1px solid transparent",
                  fontFamily: "Rajdhani, sans-serif",
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                }}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
          <button
            onClick={() => setPlaying((value) => !value)}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200"
            style={{
              background: playing ? "rgba(0,201,167,0.18)" : "rgba(255,255,255,0.04)",
              color: playing ? "#00c9a7" : "#6b8caa",
              border: playing ? "1px solid rgba(0,201,167,0.35)" : "1px solid rgba(255,255,255,0.07)",
            }}
            title={playing ? "Pause climate engine" : "Play climate engine"}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
        </div>
      </div>

      <div
        className="px-5 py-3 shrink-0 flex items-center gap-4"
        style={{ borderBottom: "1px solid rgba(0,201,167,0.08)", background: "rgba(5,9,20,0.55)" }}
      >
        <div className="min-w-28">
          <div className="text-xs font-bold" style={{ color: "#00c9a7", fontFamily: "JetBrains Mono, monospace" }}>
            {activeStep.time}
          </div>
          <div className="text-xs" style={{ color: "#6b8caa" }}>
            {activeStep.desc}
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={TIMELINE_STEPS.length - 1}
          step={1}
          value={timeStep}
          onChange={(event) => setTimeStep(Number(event.target.value))}
          className="flex-1 accent-[#00c9a7]"
        />
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: "PBLH", value: `${activeStep.pblh}m`, color: "#00c9a7" },
            { label: "RH", value: `${activeStep.rh}%`, color: "#4d96ff" },
            { label: "Delhi PM2.5", value: activeStep.delhiPM, color: getAQIColor(activeStep.delhiPM) },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg px-3 py-1.5"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div className="text-xs" style={{ color: "#6b8caa" }}>
                {item.label}
              </div>
              <div className="text-sm font-bold" style={{ color: item.color, fontFamily: "JetBrains Mono, monospace" }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 relative">
          <MapContainer center={INDIA_CENTER} zoom={5} style={{ width: "100%", height: "100%" }}>
            <TileLayer url={DARK_TILE} attribution="&copy; CARTO" />

            {showFootprint &&
              footprintCells.map((cell) => (
                <Rectangle
                  key={cell.key}
                  bounds={cell.bounds}
                  pathOptions={{
                    color: cell.color,
                    fillColor: cell.color,
                    fillOpacity: cell.fillOpacity,
                    opacity: 0.65,
                    weight: 1,
                  }}
                />
              ))}

            {showCloudMask && (
              <Polygon
                positions={CLOUD_MASK_POLYGON}
                pathOptions={{
                  color: "#c8daf0",
                  fillColor: "#9aa7b8",
                  fillOpacity: 0.22,
                  opacity: 0.55,
                  dashArray: "6 6",
                  weight: 1.5,
                }}
              >
                <Popup>
                  <div style={{ fontFamily: "Inter, sans-serif", padding: "10px 12px", maxWidth: 230 }}>
                    <div style={{ color: "#fff", fontWeight: 700, marginBottom: 6 }}>Cloud Mask / Fog Occlusion</div>
                    <div style={{ color: "#6b8caa", fontSize: 12, lineHeight: 1.45 }}>
                      Optical satellite path obscured. The LSTM temporal model reconstructs this surface PM2.5 field
                      from historical cycles and nearby CPCB stations.
                    </div>
                  </div>
                </Popup>
              </Polygon>
            )}

            {activeStations.map((station) => {
              const val = getValue(station);
              const color = getAQIColor(val);
              const isSelected = station.name === selectedStation.name;

              return (
                <CircleMarker
                  key={station.name}
                  center={[station.lat, station.lng]}
                  radius={Math.max(isSelected ? 11 : 7, val / 30)}
                  pathOptions={{
                    fillColor: color,
                    fillOpacity: 0.82,
                    color: isSelected ? "#00c9a7" : "#ffffff",
                    weight: isSelected ? 3 : 1.5,
                    opacity: 0.65,
                  }}
                  eventHandlers={{ click: () => setSelectedStationName(station.name) }}
                >
                  <Popup>
                    <div style={{ fontFamily: "Inter, sans-serif", padding: "12px 16px", minWidth: 190 }}>
                      <div
                        style={{
                          fontFamily: "Rajdhani, sans-serif",
                          fontWeight: 700,
                          fontSize: 15,
                          color: "#fff",
                          marginBottom: 8,
                        }}
                      >
                        {station.name}
                      </div>
                      {[
                        { label: "Dynamic PM2.5", val: station.pm25, color: getAQIColor(station.pm25) },
                        { label: "ML Predicted", val: station.predicted, color: "#4d96ff" },
                        { label: "Sat. Model", val: station.model, color: "#c77dff" },
                        { label: "AOD 9x9", val: station.aod, color: "#ff9100" },
                      ].map(({ label, val: v, color: c }) => (
                        <div
                          key={label}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 12,
                            marginBottom: 4,
                            color: "#c8daf0",
                          }}
                        >
                          <span style={{ color: "#6b8caa" }}>{label}</span>
                          <span style={{ color: c, fontWeight: 700, fontFamily: "JetBrains Mono, monospace" }}>
                            {v}
                          </span>
                        </div>
                      ))}
                      <div
                        style={{
                          marginTop: 8,
                          textAlign: "center",
                          fontSize: 11,
                          color,
                          fontWeight: 700,
                          padding: "4px 0",
                          borderRadius: 6,
                          background: `${color}1a`,
                          border: `1px solid ${color}40`,
                        }}
                      >
                        {getAQICategory(station.pm25)}
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>

          {splitSwath && (
            <div className="absolute inset-y-0 left-1/2 z-[999] pointer-events-none" style={{ width: 2, background: "#00c9a7" }}>
              <div
                className="absolute top-4 -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap"
                style={{ ...mapPanel, color: "#00c9a7", border: "1px solid rgba(0,201,167,0.25)" }}
              >
                WEST: RAW AOD | EAST: CALIBRATED PM2.5
              </div>
            </div>
          )}

          <div
            className="absolute bottom-5 left-4 z-[1000] rounded-xl p-3.5"
            style={{ ...mapPanel, border: "1px solid rgba(0,201,167,0.2)", borderRadius: "0.75rem" }}
          >
            <div
              className="text-xs font-bold mb-2.5"
              style={{ color: "#00c9a7", fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.08em" }}
            >
              AQI LEGEND
            </div>
            {[
              { cat: "Good", range: "0-50", color: "#00e676" },
              { cat: "Moderate", range: "51-100", color: "#ffe57f" },
              { cat: "USG", range: "101-150", color: "#ff9100" },
              { cat: "Unhealthy", range: "151-200", color: "#ff5252" },
              { cat: "Very Unhealthy", range: "201-300", color: "#aa00ff" },
              { cat: "Hazardous", range: "301+", color: "#b71c1c" },
            ].map(({ cat, range, color }) => (
              <div key={cat} className="flex items-center gap-2 mb-1.5 last:mb-0 text-xs">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                <span style={{ color: "#c8daf0", minWidth: 98 }}>{cat}</span>
                <span style={{ color: "#6b8caa", fontFamily: "JetBrains Mono, monospace" }}>{range}</span>
              </div>
            ))}
          </div>

          <div
            className="absolute top-4 right-4 z-[1000] px-3 py-1.5 rounded-lg"
            style={{ ...mapPanel, border: "1px solid rgba(0,201,167,0.2)", borderRadius: "0.5rem" }}
          >
            <span className="text-xs font-bold" style={{ fontFamily: "Rajdhani, sans-serif", color: "#00c9a7", letterSpacing: "0.1em" }}>
              {AQI_MODE_LABELS[mode]}
            </span>
          </div>

          <div
            className="absolute top-14 right-4 z-[1000] rounded-xl p-2 space-y-1"
            style={{ ...mapPanel, border: "1px solid rgba(0,201,167,0.2)" }}
          >
            {[
              { label: "Show Satellite Footprint Grid", active: showFootprint, onClick: () => setShowFootprint((v) => !v), icon: Grid3X3 },
              { label: "Show Simulated Cloud Mask", active: showCloudMask, onClick: () => setShowCloudMask((v) => !v), icon: CloudFog },
              { label: "Split Swath", active: splitSwath, onClick: () => setSplitSwath((v) => !v), icon: SplitSquareHorizontal },
            ].map(({ label, active, onClick, icon: Icon }) => (
              <button
                key={label}
                onClick={onClick}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-all duration-200"
                style={{
                  background: active ? "rgba(0,201,167,0.14)" : "transparent",
                  color: active ? "#00c9a7" : "#6b8caa",
                  border: active ? "1px solid rgba(0,201,167,0.28)" : "1px solid transparent",
                }}
              >
                <Icon size={13} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          className="w-[26rem] shrink-0 flex flex-col overflow-hidden"
          style={{ background: "rgba(5,9,20,0.92)", borderLeft: "1px solid rgba(0,201,167,0.1)" }}
        >
          <div className="p-4 shrink-0" style={{ borderBottom: "1px solid rgba(0,201,167,0.1)" }}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3
                  className="text-sm font-bold"
                  style={{ fontFamily: "Rajdhani, sans-serif", color: "#00c9a7", letterSpacing: "0.06em" }}
                >
                  ML Feature Tensor Inspector
                </h3>
                <p className="text-xs mt-0.5" style={{ color: "#6b8caa" }}>
                  Selected CPCB station: {selectedStation.name}
                </p>
              </div>
              <div
                className="text-xs px-2 py-1 rounded-md shrink-0"
                style={{ background: `${getAQIColor(selectedStation.pm25)}18`, color: getAQIColor(selectedStation.pm25) }}
              >
                {selectedStation.pm25} PM2.5
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="grid grid-cols-9 gap-1">
              {tensorCells.map((cell) => (
                <div
                  key={cell.key}
                  className="aspect-square rounded-[3px]"
                  style={{
                    background: cell.color,
                    opacity: 0.28 + cell.intensity * 0.72,
                    boxShadow: cell.intensity > 0.72 ? `0 0 12px ${cell.color}70` : undefined,
                  }}
                />
              ))}
            </div>

            <div className="rounded-xl p-3" style={glassAccent}>
              <div className="text-xs mb-2" style={{ color: "#6b8caa" }}>
                Calibration equation
              </div>
              <div className="text-sm font-bold leading-relaxed" style={{ color: "#c8daf0", fontFamily: "JetBrains Mono, monospace" }}>
                PM2.5 proportional to (AOD_9x9 x f(RH)) / PBLH
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                {[
                  { label: "AOD", value: selectedStation.aod, color: "#ff9100" },
                  { label: "f(RH)", value: `${activeStep.rh}%`, color: "#4d96ff" },
                  { label: "PBLH", value: `${activeStep.pblh}m`, color: "#00c9a7" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="text-xs" style={{ color: "#6b8caa" }}>
                      {item.label}
                    </div>
                    <div className="text-sm font-bold" style={{ color: item.color, fontFamily: "JetBrains Mono, monospace" }}>
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl p-3" style={glass}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold" style={{ color: "#00c9a7", fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.08em" }}>
                  TEMPORAL FOCUS
                </span>
                <span className="text-xs" style={{ color: "#6b8caa", fontFamily: "JetBrains Mono, monospace" }}>
                  {activeStep.time}
                </span>
              </div>
              <div style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timelineChart} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" tick={{ fill: "#6b8caa", fontSize: 10 }} tickLine={false} />
                    <YAxis tick={{ fill: "#6b8caa", fontSize: 10 }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "#08111f",
                        border: "1px solid rgba(0,201,167,0.25)",
                        borderRadius: 10,
                        fontSize: 12,
                      }}
                    />
                    <ReferenceLine x={timelineChart[timeStep].time} stroke="#00c9a7" strokeWidth={2} />
                    <Line type="monotone" dataKey="PM25" stroke="#ff5252" strokeWidth={2.3} dot={{ r: 2.5 }} />
                    <Line type="monotone" dataKey="PBLH" stroke="#4d96ff" strokeWidth={1.8} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {mode === "columnar" && (
              <div className="space-y-2">
                {[...activeStations]
                  .sort((a, b) => b.pm25 - a.pm25)
                  .map((station) => (
                    <button
                      key={station.name}
                      onClick={() => setSelectedStationName(station.name)}
                      className="w-full rounded-xl p-3 text-left"
                      style={{
                        background: station.name === selectedStation.name ? "rgba(0,201,167,0.08)" : "rgba(255,255,255,0.03)",
                        border:
                          station.name === selectedStation.name
                            ? "1px solid rgba(0,201,167,0.22)"
                            : "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold" style={{ color: "#c8daf0", fontFamily: "Rajdhani, sans-serif" }}>
                          {station.name}
                        </span>
                        <span className="text-xs font-bold" style={{ color: getAQIColor(station.pm25), fontFamily: "JetBrains Mono, monospace" }}>
                          {station.pm25}
                        </span>
                      </div>
                      <div className="text-xs mt-1" style={{ color: "#6b8caa" }}>
                        AOD {station.aod} / {getAQICategory(station.pm25)}
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HCHOMap() {
  const [selected, setSelected] = useState<(typeof HCHO_HOTSPOTS)[0] | null>(null);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div
        className="px-5 py-3.5 shrink-0 flex items-center justify-between flex-wrap gap-3"
        style={{ borderBottom: "1px solid rgba(199,125,255,0.12)" }}
      >
        <div>
          <h1
            className="text-xl font-bold text-white"
            style={{ fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.02em" }}
          >
            HCHO Hotspot Map
          </h1>
          <p className="text-xs mt-0.5" style={{ color: "#6b8caa" }}>
            Formaldehyde column density — TROPOMI Sentinel-5P | Biomass burning season
          </p>
        </div>
        <div className="flex items-center gap-2">
          {[
            { label: "Indo-Gangetic Plain", color: "#4d96ff" },
            { label: "Forest Fire Zones", color: "#ff5252" },
            { label: "Industrial Sources", color: "#ff9100" },
            { label: "Biogenic", color: "#69f0ae" },
          ].map(({ label, color }) => (
            <span
              key={label}
              className="text-xs px-2.5 py-1 rounded-lg"
              style={{
                background: `${color}12`,
                color,
                border: `1px solid ${color}30`,
                fontFamily: "Rajdhani, sans-serif",
                fontWeight: 600,
              }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={INDIA_CENTER}
            zoom={5}
            style={{ width: "100%", height: "100%" }}
          >
            <TileLayer url={DARK_TILE} attribution="&copy; CARTO" />
            {HCHO_HOTSPOTS.map((h) => {
              const color = getHCHOColor(h.hcho);
              return (
                <CircleMarker
                  key={h.name}
                  center={[h.lat, h.lng]}
                  radius={7 + h.hcho * 2.8}
                  pathOptions={{
                    fillColor: color,
                    fillOpacity: 0.55,
                    color,
                    weight: 2.5,
                    opacity: 0.85,
                  }}
                  eventHandlers={{ click: () => setSelected(h) }}
                >
                  <Popup>
                    <div style={{ fontFamily: "Inter, sans-serif", padding: "12px 16px", minWidth: 185 }}>
                      <div
                        style={{
                          fontFamily: "Rajdhani, sans-serif",
                          fontWeight: 700,
                          fontSize: 14,
                          color: "#fff",
                          marginBottom: 8,
                        }}
                      >
                        {h.name}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                        <span style={{ color: "#6b8caa" }}>HCHO Conc.</span>
                        <span style={{ color, fontWeight: 700, fontFamily: "JetBrains Mono, monospace" }}>
                          {h.hcho} ppb
                        </span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                        <span style={{ color: "#6b8caa" }}>Source Type</span>
                        <span style={{ color: "#c8daf0" }}>{h.type}</span>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>

          {/* HCHO Legend */}
          <div
            className="absolute bottom-5 left-4 z-[1000] rounded-xl p-3.5"
            style={{
              ...mapPanel,
              border: "1px solid rgba(199,125,255,0.22)",
              borderRadius: "0.75rem",
            }}
          >
            <div
              className="text-xs font-bold mb-2.5"
              style={{ color: "#c77dff", fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.08em" }}
            >
              HCHO CONCENTRATION
            </div>
            {[
              { label: "< 3 ppb", color: "#40e0d0" },
              { label: "3 – 5 ppb", color: "#69f0ae" },
              { label: "5 – 7 ppb", color: "#ffa726" },
              { label: "7 – 9 ppb", color: "#ff5252" },
              { label: "> 9 ppb", color: "#d500f9" },
            ].map(({ label, color }) => (
              <div key={label} className="flex items-center gap-2 mb-1.5 last:mb-0 text-xs">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                <span style={{ color: "#c8daf0" }}>{label}</span>
              </div>
            ))}
            <div
              className="text-xs mt-2 pt-2 border-t"
              style={{ borderColor: "rgba(255,255,255,0.08)", color: "#6b8caa" }}
            >
              Circle size ∝ concentration
            </div>
          </div>
        </div>

        {/* Info panel */}
        <div
          className="w-72 shrink-0 flex flex-col overflow-hidden"
          style={{ background: "rgba(5,9,20,0.92)", borderLeft: "1px solid rgba(199,125,255,0.12)" }}
        >
          <div
            className="p-4 shrink-0"
            style={{ borderBottom: "1px solid rgba(199,125,255,0.1)" }}
          >
            <h3
              className="text-sm font-bold"
              style={{ fontFamily: "Rajdhani, sans-serif", color: "#c77dff", letterSpacing: "0.06em" }}
            >
              SOURCE REGIONS
            </h3>
            {selected ? (
              <div className="mt-3">
                <div
                  className="text-base font-bold text-white"
                  style={{ fontFamily: "Rajdhani, sans-serif" }}
                >
                  {selected.name}
                </div>
                <div
                  className="text-2xl font-bold mt-1"
                  style={{ color: getHCHOColor(selected.hcho), fontFamily: "Rajdhani, sans-serif" }}
                >
                  {selected.hcho}{" "}
                  <span className="text-sm font-normal" style={{ color: "#6b8caa" }}>
                    ppb
                  </span>
                </div>
                <div className="text-xs mt-1" style={{ color: "#6b8caa" }}>
                  Type:{" "}
                  <span style={{ color: "#c8daf0" }}>{selected.type}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs mt-2" style={{ color: "#6b8caa" }}>
                Click a hotspot marker to inspect
              </p>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {[...HCHO_HOTSPOTS]
              .sort((a, b) => b.hcho - a.hcho)
              .map((h) => {
                const color = getHCHOColor(h.hcho);
                const active = selected?.name === h.name;
                return (
                  <button
                    key={h.name}
                    onClick={() => setSelected(h)}
                    className="w-full rounded-xl p-3 text-left transition-all duration-200"
                    style={{
                      background: active ? "rgba(199,125,255,0.1)" : "rgba(255,255,255,0.03)",
                      border: active
                        ? "1px solid rgba(199,125,255,0.35)"
                        : "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="text-xs font-semibold"
                        style={{ color: "#c8daf0", fontFamily: "Rajdhani, sans-serif" }}
                      >
                        {h.name}
                      </span>
                      <span
                        className="text-xs font-bold"
                        style={{ color, fontFamily: "JetBrains Mono, monospace" }}
                      >
                        {h.hcho}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs mb-1.5" style={{ color: "#6b8caa" }}>
                      <span>{h.type}</span>
                      <span>ppb</span>
                    </div>
                    <div
                      className="h-1 rounded-full overflow-hidden"
                      style={{ background: "rgba(255,255,255,0.07)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${(h.hcho / 10) * 100}%`, background: color }}
                      />
                    </div>
                  </button>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── BIOMASS BURNING ─────────────────────────────────────────────────────────

type BiomassView = "india" | "statewise";

const CHART_DATA = MONTHS.map((month, i) => {
  const row: Record<string, number | string> = {
    month,
    "Whole India": INDIA_HCHO[i],
  };
  Object.entries(STATE_HCHO).forEach(([state, vals]) => {
    row[state] = vals[i];
  });
  return row;
});

function BiomassBurning() {
  const [view, setView] = useState<BiomassView>("india");
  const [selectedFire, setSelectedFire] = useState<(typeof FIRE_EVENTS)[0] | null>(null);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div
        className="px-5 py-3.5 shrink-0 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,145,0,0.12)" }}
      >
        <div>
          <h1
            className="text-xl font-bold text-white"
            style={{ fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.02em" }}
          >
            Biomass Burning Analysis
          </h1>
          <p className="text-xs mt-0.5" style={{ color: "#6b8caa" }}>
            Fire Radiative Power (FRP) + HCHO transport — MODIS TERRA/AQUA
          </p>
        </div>
        {/* View toggle */}
        <div
          className="flex items-center gap-0.5 p-1 rounded-xl"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
        >
          {[
            { id: "india" as BiomassView, label: "Whole India", icon: Globe },
            { id: "statewise" as BiomassView, label: "State-wise", icon: MapPin },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs transition-all duration-200"
              style={{
                background:
                  view === id
                    ? "linear-gradient(135deg, rgba(255,145,0,0.22), rgba(255,82,82,0.15))"
                    : "transparent",
                color: view === id ? "#ff9100" : "#6b8caa",
                border: view === id ? "1px solid rgba(255,145,0,0.38)" : "1px solid transparent",
                fontFamily: "Rajdhani, sans-serif",
                fontWeight: 600,
                letterSpacing: "0.04em",
              }}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Body: map + side pane */}
      <div className="flex flex-1 overflow-hidden">
        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={INDIA_CENTER}
            zoom={5}
            style={{ width: "100%", height: "100%" }}
          >
            <TileLayer url={DARK_TILE} attribution="&copy; CARTO" />
            {FIRE_EVENTS.map((f) => {
              const color = getFireColor(f.intensity);
              return (
                <CircleMarker
                  key={f.name}
                  center={[f.lat, f.lng]}
                  radius={Math.max(7, f.frp / 9)}
                  pathOptions={{
                    fillColor: color,
                    fillOpacity: 0.78,
                    color: "#ffffff",
                    weight: 1.5,
                    opacity: 0.45,
                  }}
                  eventHandlers={{ click: () => setSelectedFire(f) }}
                >
                  <Popup>
                    <div style={{ fontFamily: "Inter, sans-serif", padding: "12px 16px", minWidth: 165 }}>
                      <div
                        style={{
                          fontFamily: "Rajdhani, sans-serif",
                          fontWeight: 700,
                          fontSize: 14,
                          color: "#fff",
                          marginBottom: 8,
                        }}
                      >
                        {f.name}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                        <span style={{ color: "#6b8caa" }}>FRP</span>
                        <span style={{ color, fontWeight: 700, fontFamily: "JetBrains Mono, monospace" }}>
                          {f.frp} MW
                        </span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                        <span style={{ color: "#6b8caa" }}>Intensity</span>
                        <span style={{ color, textTransform: "capitalize" }}>{f.intensity}</span>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>

          {/* Fire intensity legend */}
          <div
            className="absolute bottom-5 left-4 z-[1000] rounded-xl p-3.5"
            style={{ ...mapPanel, border: "1px solid rgba(255,145,0,0.22)", borderRadius: "0.75rem" }}
          >
            <div
              className="text-xs font-bold mb-2.5"
              style={{ color: "#ff9100", fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.08em" }}
            >
              FIRE INTENSITY — FRP
            </div>
            {[
              { label: "Low", range: "< 40 MW", color: "#ffe57f" },
              { label: "Medium", range: "40–70 MW", color: "#ffa726" },
              { label: "High", range: "70–110 MW", color: "#ef5350" },
              { label: "Extreme", range: "> 110 MW", color: "#b71c1c" },
            ].map(({ label, range, color }) => (
              <div key={label} className="flex items-center gap-2 mb-1.5 last:mb-0 text-xs">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                <span style={{ color: "#c8daf0", minWidth: 52 }}>{label}</span>
                <span style={{ color: "#6b8caa", fontFamily: "JetBrains Mono, monospace" }}>{range}</span>
              </div>
            ))}
            <div
              className="text-xs mt-2 pt-2 border-t"
              style={{ borderColor: "rgba(255,255,255,0.08)", color: "#6b8caa" }}
            >
              Circle size ∝ FRP
            </div>
          </div>
        </div>

        {/* Side pane */}
        <div
          className="w-[26rem] shrink-0 flex flex-col overflow-hidden"
          style={{ background: "rgba(5,9,20,0.92)", borderLeft: "1px solid rgba(255,145,0,0.12)" }}
        >
          {/* Selected fire card */}
          {selectedFire ? (
            <div
              className="p-4 shrink-0 border-b"
              style={{
                borderColor: "rgba(255,145,0,0.12)",
                background: "rgba(255,145,0,0.06)",
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs" style={{ color: "#6b8caa" }}>
                  Selected Event
                </span>
                <span
                  className="text-xs px-2 py-0.5 rounded-full capitalize"
                  style={{
                    background: `${getFireColor(selectedFire.intensity)}18`,
                    color: getFireColor(selectedFire.intensity),
                    border: `1px solid ${getFireColor(selectedFire.intensity)}35`,
                  }}
                >
                  {selectedFire.intensity}
                </span>
              </div>
              <div
                className="text-base font-bold text-white"
                style={{ fontFamily: "Rajdhani, sans-serif" }}
              >
                {selectedFire.name}
              </div>
              <div
                className="text-2xl font-bold mt-1"
                style={{ color: getFireColor(selectedFire.intensity), fontFamily: "Rajdhani, sans-serif" }}
              >
                {selectedFire.frp}{" "}
                <span className="text-sm font-normal" style={{ color: "#6b8caa" }}>
                  MW FRP
                </span>
              </div>
            </div>
          ) : (
            <div
              className="p-4 shrink-0 border-b text-center"
              style={{ borderColor: "rgba(255,145,0,0.1)" }}
            >
              <Flame size={20} style={{ color: "#ff910040", margin: "0 auto 6px" }} />
              <p className="text-xs" style={{ color: "#6b8caa" }}>
                Click a fire marker on the map
              </p>
            </div>
          )}

          {/* Graph area */}
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3
                className="text-xs font-bold"
                style={{ color: "#ff9100", fontFamily: "Rajdhani, sans-serif", letterSpacing: "0.1em" }}
              >
                HCHO TEMPORAL TRENDS
              </h3>
              <span
                className="text-xs"
                style={{ color: "#6b8caa", fontFamily: "JetBrains Mono, monospace" }}
              >
                ppb vs Month
              </span>
            </div>

            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={CHART_DATA} margin={{ top: 5, right: 5, left: -18, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#6b8caa", fontSize: 10, fontFamily: "Rajdhani, sans-serif" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#6b8caa", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }}
                    axisLine={false}
                    tickLine={false}
                    unit=" ppb"
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#08111f",
                      border: "1px solid rgba(0,201,167,0.25)",
                      borderRadius: 10,
                      fontSize: 12,
                      fontFamily: "Inter, sans-serif",
                      boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
                    }}
                    labelStyle={{
                      color: "#fff",
                      fontFamily: "Rajdhani, sans-serif",
                      fontWeight: 700,
                      marginBottom: 4,
                    }}
                    itemStyle={{ color: "#c8daf0", padding: "1px 0" }}
                  />
                  <Legend
                    wrapperStyle={{
                      fontSize: 11,
                      fontFamily: "Rajdhani, sans-serif",
                      paddingTop: 8,
                    }}
                  />
                  {view === "india" ? (
                    <Line
                      type="monotone"
                      dataKey="Whole India"
                      stroke="#00c9a7"
                      strokeWidth={2.5}
                      dot={{ fill: "#00c9a7", r: 3.5, strokeWidth: 0 }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                    />
                  ) : (
                    Object.keys(STATE_HCHO).map((state) => (
                      <Line
                        key={state}
                        type="monotone"
                        dataKey={state}
                        stroke={STATE_COLORS[state]}
                        strokeWidth={2}
                        dot={{ fill: STATE_COLORS[state], r: 3, strokeWidth: 0 }}
                        activeDot={{ r: 5, strokeWidth: 0 }}
                      />
                    ))
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Seasonal stats */}
            <div className="mt-5">
              <div
                className="text-xs font-bold mb-3"
                style={{
                  color: "#ff9100",
                  fontFamily: "Rajdhani, sans-serif",
                  letterSpacing: "0.1em",
                }}
              >
                {view === "india" ? "SEASONAL ANALYSIS" : "STATE PEAK VALUES"}
              </div>

              {view === "india" ? (
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Post-harvest Peak", value: "9.1 ppb", month: "November", color: "#ff5252" },
                    { label: "Pre-monsoon Peak", value: "5.8 ppb", month: "May", color: "#ffa726" },
                    { label: "Annual Mean", value: "4.8 ppb", month: "Average", color: "#00c9a7" },
                    { label: "Monsoon Low", value: "3.5 ppb", month: "August", color: "#4d96ff" },
                  ].map(({ label, value, month, color }) => (
                    <div
                      key={label}
                      className="rounded-xl p-3"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
                    >
                      <div className="text-xs mb-1" style={{ color: "#6b8caa" }}>
                        {label}
                      </div>
                      <div
                        className="text-lg font-bold"
                        style={{ color, fontFamily: "Rajdhani, sans-serif" }}
                      >
                        {value}
                      </div>
                      <div className="text-xs" style={{ color: "#6b8caa" }}>
                        {month}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.entries(STATE_HCHO).map(([state, vals]) => {
                    const peak = Math.max(...vals);
                    const peakMonth = MONTHS[vals.indexOf(peak)];
                    const mean = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
                    return (
                      <div
                        key={state}
                        className="flex items-center gap-3 py-2.5 border-b"
                        style={{ borderColor: "rgba(255,255,255,0.05)" }}
                      >
                        <div
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ background: STATE_COLORS[state] }}
                        />
                        <span
                          className="text-xs font-semibold flex-1"
                          style={{ color: "#c8daf0", fontFamily: "Rajdhani, sans-serif" }}
                        >
                          {state}
                        </span>
                        <span className="text-xs" style={{ color: "#6b8caa" }}>
                          Peak: {peakMonth}
                        </span>
                        <span className="text-xs" style={{ color: "#6b8caa" }}>
                          Avg: {mean}
                        </span>
                        <span
                          className="text-xs font-bold"
                          style={{
                            color: STATE_COLORS[state],
                            fontFamily: "JetBrains Mono, monospace",
                          }}
                        >
                          {peak} ppb
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#060c1a" }}>
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div
          style={{
            position: "absolute",
            top: "-15%",
            left: "-8%",
            width: "55%",
            height: "55%",
            background: "radial-gradient(ellipse, rgba(0,201,167,0.07) 0%, transparent 68%)",
            borderRadius: "50%",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-20%",
            right: "-10%",
            width: "50%",
            height: "55%",
            background: "radial-gradient(ellipse, rgba(8,145,178,0.06) 0%, transparent 68%)",
            borderRadius: "50%",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "40%",
            left: "40%",
            width: "40%",
            height: "40%",
            background: "radial-gradient(ellipse, rgba(199,125,255,0.035) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />
      </div>

      <div className="relative flex w-full h-full" style={{ zIndex: 1 }}>
        <Sidebar page={page} setPage={setPage} />
        <main className="flex-1 flex flex-col overflow-hidden">
          {page === "dashboard" && <Dashboard />}
          {page === "aqi" && <AQIMap />}
          {page === "hcho" && <HCHOMap />}
          {page === "biomass" && <BiomassBurning />}
        </main>
      </div>
    </div>
  );
}
