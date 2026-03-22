import React, { useState } from "react";

const PHONE_W = 300;
const PHONE_H = 600;

export default function JogTrackerVariants() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#111827",
        padding: "40px 32px 64px",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <h1 style={{ color: "#F9FAFB", fontSize: 26, fontWeight: 700, letterSpacing: -0.5, margin: 0 }}>
          JogTracker — Design Exploration
        </h1>
        <p style={{ color: "#6B7280", fontSize: 14, marginTop: 8, margin: "8px 0 0" }}>
          Three distinct directions vs. current baseline · Track + Dashboard · App icon
        </p>
      </div>

      {/* Baseline row */}
      <div style={{ maxWidth: 1340, margin: "0 auto 48px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div style={{ height: 1, flex: 1, background: "#1F2937" }} />
          <span style={{ color: "#4B5563", fontSize: 11, letterSpacing: 2, fontWeight: 600 }}>
            CURRENT BASELINE
          </span>
          <div style={{ height: 1, flex: 1, background: "#1F2937" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 40 }}>
          <ScreenPanel label="Track Screen" screen={<CurrentTrack />} />
          <ScreenPanel label="Dashboard" screen={<CurrentDashboard />} />
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 12 }}>
            <p style={{ color: "#6B7280", fontSize: 12, margin: 0 }}>Current icon</p>
            <CurrentIcon />
          </div>
        </div>
      </div>

      {/* Divider */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28, maxWidth: 1340, margin: "0 auto 36px" }}>
        <div style={{ height: 1, flex: 1, background: "#1F2937" }} />
        <span style={{ color: "#4B5563", fontSize: 11, letterSpacing: 2, fontWeight: 600 }}>
          DESIGN VARIANTS
        </span>
        <div style={{ height: 1, flex: 1, background: "#1F2937" }} />
      </div>

      {/* Variants grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 36,
          maxWidth: 1340,
          margin: "0 auto",
          alignItems: "start",
        }}
      >
        <VariantColumn
          label="A — Elite Athlete"
          tagline="Precision sports equipment"
          tag="Monochrome / Data-first"
          tagColor="#38BDF8"
          track={<EliteTrack />}
          dashboard={<EliteDashboard />}
          icon={<EliteIcon />}
        />
        <VariantColumn
          label="B — Trail Explorer"
          tagline="Outdoor companion"
          tag="Earthy / Terrain-grounded"
          tagColor="#D97706"
          track={<TrailTrack />}
          dashboard={<TrailDashboard />}
          icon={<TrailIcon />}
        />
        <VariantColumn
          label="C — Gamified HUD"
          tagline="Sci-fi heads-up display"
          tag="Neon / Ring-based"
          tagColor="#22C55E"
          track={<HudTrack />}
          dashboard={<HudDashboard />}
          icon={<HudIcon />}
        />
      </div>
    </div>
  );
}

/* ─── Shared UI Helpers ───────────────────────────────────────── */

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: PHONE_W,
        height: PHONE_H,
        borderRadius: 36,
        border: "2px solid #374151",
        background: "#000",
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 16px 48px rgba(0,0,0,0.55)",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: 90,
          height: 24,
          background: "#000",
          borderRadius: "0 0 14px 14px",
          zIndex: 10,
        }}
      />
      <div style={{ height: "100%", overflowY: "auto" }}>{children}</div>
    </div>
  );
}

function ScreenPanel({ label, screen }: { label: string; screen: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <span style={{ color: "#6B7280", fontSize: 12 }}>{label}</span>
      <PhoneFrame>{screen}</PhoneFrame>
    </div>
  );
}

function VariantColumn({
  label, tagline, tag, tagColor, track, dashboard, icon,
}: {
  label: string; tagline: string; tag: string; tagColor: string;
  track: React.ReactNode; dashboard: React.ReactNode; icon: React.ReactNode;
}) {
  const [activeScreen, setActiveScreen] = useState<"track" | "dashboard">("track");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            background: tagColor + "22",
            border: `1px solid ${tagColor}55`,
            borderRadius: 20,
            padding: "3px 12px",
            color: tagColor,
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: 0.5,
            marginBottom: 8,
            textTransform: "uppercase" as const,
          }}
        >
          {tag}
        </div>
        <h2 style={{ color: "#F9FAFB", fontSize: 17, fontWeight: 700, margin: "0 0 3px" }}>{label}</h2>
        <p style={{ color: "#9CA3AF", fontSize: 12, margin: 0 }}>{tagline}</p>
      </div>

      <div style={{ display: "flex", gap: 6, background: "#1F2937", borderRadius: 10, padding: 3 }}>
        {(["track", "dashboard"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveScreen(tab)}
            style={{
              background: activeScreen === tab ? "#374151" : "transparent",
              border: "none", borderRadius: 7,
              color: activeScreen === tab ? "#F9FAFB" : "#6B7280",
              cursor: "pointer", fontSize: 11,
              fontWeight: activeScreen === tab ? 600 : 400,
              padding: "5px 14px",
            }}
          >
            {tab === "track" ? "Track" : "Dashboard"}
          </button>
        ))}
      </div>

      <PhoneFrame>{activeScreen === "track" ? track : dashboard}</PhoneFrame>

      <div style={{ textAlign: "center" }}>
        <p style={{ color: "#6B7280", fontSize: 11, marginBottom: 10 }}>App icon</p>
        {icon}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CURRENT BASELINE — glassmorphism, blue accent, Inter, dark bg
═══════════════════════════════════════════════════════════════ */

function CurrentTrack() {
  const bg = "#0F1117"; const surface = "#1C1F26"; const border = "#2D3139";
  const accent = "#2563EB"; const text = "#F9FAFB"; const muted = "#9CA3AF";
  return (
    <div style={{ background: bg, height: "100%", color: text, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "44px 18px 14px", flex: 1 }}>
        <div style={{ fontSize: 19, fontWeight: 700, textAlign: "center", marginBottom: 18 }}>Pacer</div>

        <div style={{ background: accent, borderRadius: 22, padding: "18px 22px", marginBottom: 14, textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, marginBottom: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "rgba(255,255,255,0.9)" }} />
            <span style={{ fontSize: 10, letterSpacing: 2.5, color: "rgba(255,255,255,0.8)" }}>RUNNING</span>
          </div>
          <div style={{ fontSize: 52, fontWeight: 700, letterSpacing: -2, color: "#fff", lineHeight: 1 }}>24:37</div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          {[
            { label: "Speed", value: "9.2 km/h", hi: true },
            { label: "Steps", value: "3,841" },
            { label: "Distance", value: "3.74 km" },
            { label: "Calories", value: "312 kcal" },
          ].map((m) => (
            <div key={m.label} style={{
              background: m.hi ? accent + "10" : surface,
              border: `1px solid ${m.hi ? accent + "35" : border}`,
              borderRadius: 16, padding: "13px 14px",
            }}>
              <div style={{ fontSize: 11, color: muted, marginBottom: 5 }}>{m.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: m.hi ? accent : text }}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "10px 18px 14px", borderTop: `1px solid ${border}` }}>
        <div style={{
          background: accent, borderRadius: 16, padding: "14px 0",
          textAlign: "center", color: "#fff", fontWeight: 700, fontSize: 15,
        }}>
          ▶ Start
        </div>
      </div>

      <div style={{ display: "flex", borderTop: `1px solid ${border}`, background: surface, padding: "8px 0 4px" }}>
        {[{ label: "Track", active: true }, { label: "Dashboard" }, { label: "History" }].map((t) => (
          <div key={t.label} style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontSize: 9, color: t.active ? accent : muted, fontWeight: t.active ? 600 : 400 }}>{t.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CurrentDashboard() {
  const bg = "#0F1117"; const surface = "#1C1F26"; const border = "#2D3139";
  const accent = "#2563EB"; const text = "#F9FAFB"; const muted = "#9CA3AF";
  const bars = [5.2, 0, 8.1, 3.4, 6.7, 12.3, 4.1];
  const max = Math.max(...bars, 1);
  return (
    <div style={{ background: bg, height: "100%", color: text, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "44px 18px 14px", flex: 1, overflowY: "auto" }}>
        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Dashboard</div>
        <div style={{ display: "flex", gap: 4, background: "#252830", borderRadius: 12, padding: 3, marginBottom: 16 }}>
          {["Today", "This Week", "All Time"].map((t, i) => (
            <div key={t} style={{
              flex: 1, textAlign: "center", padding: "7px 0", borderRadius: 9,
              fontSize: 10, fontWeight: i === 1 ? 600 : 400,
              color: i === 1 ? text : muted,
              background: i === 1 ? surface : "transparent",
            }}>{t}</div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
          {[
            { label: "Total Time", value: "5h 41m" }, { label: "Distance", value: "39.8 km" },
            { label: "Calories", value: "2,840 kcal", hi: true }, { label: "Sessions", value: "8 runs" },
          ].map((s) => (
            <div key={s.label} style={{
              background: (s as any).hi ? accent + "10" : surface,
              border: `1px solid ${(s as any).hi ? accent + "35" : border}`,
              borderRadius: 16, padding: "12px 14px",
            }}>
              <div style={{ fontSize: 10, color: muted, marginBottom: 5 }}>{s.label}</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: (s as any).hi ? accent : text }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{ background: accent, borderRadius: 16, padding: "14px 16px", marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginBottom: 3 }}>Pounds Lost</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#fff" }}>0.7 lbs</div>
          </div>
          <span style={{ fontSize: 28 }}>⚖️</span>
        </div>

        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 16, padding: "13px 14px" }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 12 }}>Weekly Distance</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 72 }}>
            {["M","T","W","T","F","S","S"].map((d, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{
                  width: "100%", height: bars[i] > 0 ? (bars[i] / max) * 56 : 3, minHeight: 3,
                  background: i === 6 ? accent : bars[i] > 0 ? accent + "50" : border, borderRadius: 4,
                }} />
                <span style={{ fontSize: 9, color: i === 6 ? accent : muted }}>{d}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", borderTop: `1px solid ${border}`, background: surface, padding: "8px 0 4px" }}>
        {[{ label: "Track" }, { label: "Dashboard", active: true }, { label: "History" }].map((t) => (
          <div key={t.label} style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontSize: 9, color: (t as any).active ? accent : muted, fontWeight: (t as any).active ? 600 : 400 }}>{t.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CurrentIcon() {
  return (
    <div style={{
      width: 80, height: 80, borderRadius: 18,
      background: "linear-gradient(135deg, #1C1F26 0%, #0F1117 100%)",
      border: "1px solid #2D3139",
      display: "flex", alignItems: "center", justifyContent: "center",
      margin: "0 auto", boxShadow: "0 4px 20px rgba(37,99,235,0.3)",
      overflow: "hidden",
    }}>
      <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
        <rect x="12" y="12" width="36" height="36" rx="8" fill="none" stroke="#2563EB" strokeWidth="1.5" />
        <text x="30" y="37" textAnchor="middle" fontSize="22" fill="#2563EB">🏃</text>
        <line x1="14" y1="46" x2="46" y2="46" stroke="#2563EB" strokeWidth="1.5" strokeOpacity="0.4" />
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   VARIANT A: "Elite Athlete"
   Key structural spec: timer 60% of screen, metrics as horizontal strip
═══════════════════════════════════════════════════════════════ */

function EliteTrack() {
  const bg = "#0A0A0A"; const accent = "#38BDF8";
  const text = "#FFFFFF"; const muted = "#666";

  return (
    <div style={{ background: bg, height: "100%", color: text, display: "flex", flexDirection: "column" }}>
      {/* Timer: ~60% */}
      <div style={{ flex: "0 0 60%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "40px 24px 20px" }}>
        <div style={{ fontSize: 10, letterSpacing: 3, color: muted, marginBottom: 12 }}>PACER</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: accent, boxShadow: `0 0 8px ${accent}` }} />
          <span style={{ fontSize: 9, letterSpacing: 2, color: accent, fontWeight: 600 }}>RUNNING</span>
        </div>
        <div style={{
          fontSize: 76, fontWeight: 800, letterSpacing: -5,
          fontVariantNumeric: "tabular-nums" as const, lineHeight: 1,
          color: text,
        }}>
          24:37
        </div>
        <div style={{ fontSize: 9, color: muted, letterSpacing: 2, marginTop: 8 }}>ELAPSED TIME</div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: "1px solid #1A1A1A", marginBottom: 0 }} />

      {/* Metrics: horizontal strip */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        <div style={{ display: "flex", borderBottom: "1px solid #141414" }}>
          {[
            { label: "SPEED", value: "9.2", unit: "km/h", hi: true },
            { label: "STEPS", value: "3,841", unit: "" },
            { label: "DIST", value: "3.74", unit: "km" },
            { label: "CAL", value: "312", unit: "kcal" },
          ].map((m, i) => (
            <div key={m.label} style={{
              flex: 1, padding: "14px 0", textAlign: "center",
              borderRight: i < 3 ? "1px solid #141414" : "none",
            }}>
              <div style={{ fontSize: 8, letterSpacing: 1.5, color: muted, marginBottom: 5 }}>{m.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: m.hi ? accent : text, fontVariantNumeric: "tabular-nums" as const }}>
                {m.value}
              </div>
              {m.unit && <div style={{ fontSize: 8, color: muted, marginTop: 2 }}>{m.unit}</div>}
            </div>
          ))}
        </div>

        <div style={{
          padding: "12px 24px", display: "flex", justifyContent: "space-between",
          borderBottom: "1px solid #141414",
        }}>
          <span style={{ fontSize: 9, letterSpacing: 2, color: muted }}>AVG SPEED</span>
          <span style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: "tabular-nums" as const }}>
            8.7 <span style={{ fontSize: 9, color: muted }}>km/h</span>
          </span>
        </div>
      </div>

      <div style={{ padding: "10px 20px 14px", display: "flex", gap: 10, borderTop: "1px solid #1A1A1A" }}>
        <button style={{
          flex: 1, background: "transparent", border: "1px solid #222", borderRadius: 11,
          color: text, padding: "12px 0", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>⏸ Pause</button>
        <button style={{
          flex: 1, background: "transparent", border: `1px solid ${accent}40`,
          borderRadius: 11, color: accent, padding: "12px 0", fontSize: 13, fontWeight: 600,
          cursor: "pointer", boxShadow: `0 0 12px ${accent}20`,
        }}>⏹ Stop</button>
      </div>

      <EliteTabBar />
    </div>
  );
}

function EliteDashboard() {
  const bg = "#0A0A0A"; const accent = "#38BDF8";
  const text = "#FFFFFF"; const muted = "#666"; const surface = "#141414";

  const bars = [5.2, 0, 8.1, 3.4, 6.7, 12.3, 4.1];
  const max = Math.max(...bars, 1);

  return (
    <div style={{ background: bg, height: "100%", color: text, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "44px 22px 14px", flex: 1, overflowY: "auto" }}>
        <div style={{ fontSize: 10, letterSpacing: 3, color: muted, marginBottom: 16 }}>DASHBOARD</div>

        <div style={{ display: "flex", gap: 3, marginBottom: 20, background: surface, borderRadius: 7, padding: 3 }}>
          {["Today", "Week", "All Time"].map((t, i) => (
            <div key={t} style={{
              flex: 1, textAlign: "center", padding: "6px 0", borderRadius: 5,
              fontSize: 10, fontWeight: i === 1 ? 600 : 400,
              color: i === 1 ? text : muted,
              background: i === 1 ? "#222" : "transparent",
            }}>{t}</div>
          ))}
        </div>

        {[
          { label: "TOTAL TIME", value: "5h 41m" }, { label: "DISTANCE", value: "39.8 km" },
          { label: "CALORIES", value: "2,840 kcal", hi: true }, { label: "SESSIONS", value: "8 runs" },
          { label: "AVG SPEED", value: "8.4 km/h" }, { label: "LBS LOST", value: "0.7 lbs", hi: true },
        ].map((r) => (
          <div key={r.label} style={{
            display: "flex", justifyContent: "space-between", alignItems: "baseline",
            borderBottom: "1px solid #181818", padding: "9px 0",
          }}>
            <span style={{ fontSize: 9, letterSpacing: 2, color: muted }}>{r.label}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: (r as any).hi ? accent : text }}>{r.value}</span>
          </div>
        ))}

        <div style={{ fontSize: 9, letterSpacing: 2, color: muted, marginTop: 18, marginBottom: 10 }}>WEEKLY DISTANCE</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 72, marginBottom: 16 }}>
          {["M","T","W","T","F","S","S"].map((d, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <div style={{
                width: "100%", height: bars[i] > 0 ? (bars[i] / max) * 56 : 3, minHeight: 3,
                background: i === 6 ? accent : bars[i] > 0 ? "#252525" : "#181818",
                borderRadius: 3, boxShadow: i === 6 ? `0 0 6px ${accent}60` : undefined,
              }} />
              <span style={{ fontSize: 8, color: i === 6 ? accent : muted }}>{d}</span>
            </div>
          ))}
        </div>

        <div style={{ background: surface, border: "1px solid #222", borderRadius: 11, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 9, letterSpacing: 2, color: muted, marginBottom: 4 }}>AVERAGE PACE</div>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -1 }}>7.1 <span style={{ fontSize: 11, color: muted, fontWeight: 400 }}>min/km</span></div>
          </div>
          <span style={{ fontSize: 24 }}>⏱</span>
        </div>
      </div>
      <EliteTabBar active="dashboard" />
    </div>
  );
}

function EliteTabBar({ active = "track" }: { active?: string }) {
  const accent = "#38BDF8"; const muted = "#444";
  return (
    <div style={{ display: "flex", borderTop: "1px solid #181818", background: "#0A0A0A", padding: "8px 0 4px" }}>
      {[{ id: "track", label: "TRACK" }, { id: "dashboard", label: "DASH" }, { id: "history", label: "LOG" }].map((t) => (
        <div key={t.id} style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontSize: 8, letterSpacing: 1.5, color: active === t.id ? accent : muted, fontWeight: active === t.id ? 700 : 400 }}>
            {t.label}
          </div>
          {active === t.id && <div style={{ height: 1.5, background: accent, margin: "3px auto 0", width: 20, borderRadius: 1, boxShadow: `0 0 4px ${accent}` }} />}
        </div>
      ))}
    </div>
  );
}

function EliteIcon() {
  return (
    <div style={{
      width: 80, height: 80, borderRadius: 16, background: "#0A0A0A",
      border: "1px solid #1E1E1E", display: "flex", alignItems: "center", justifyContent: "center",
      margin: "0 auto", boxShadow: "0 4px 24px rgba(0,0,0,0.6)",
    }}>
      <svg width="58" height="58" viewBox="0 0 58 58" fill="none">
        <rect x="4" y="4" width="50" height="50" rx="11" fill="#0A0A0A" />
        <text x="29" y="35" textAnchor="middle" fontSize="24" fill="white">🏃</text>
        <line x1="8" y1="44" x2="50" y2="44" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="44" cy="44" r="2.5" fill="#38BDF8" />
        <circle cx="44" cy="44" r="4" fill="none" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.4" />
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   VARIANT B: "Trail Explorer"
   Key structural spec: timer as elevation readout; dashboard replaces
   bar chart with trail-map-style weekly heatmap (grid cells)
═══════════════════════════════════════════════════════════════ */

function TrailTrack() {
  const bg = "#1A1410"; const accent = "#D97706";
  const text = "#F5F0E8"; const muted = "#8B7355";
  const surface = "#231E18"; const border = "#3D3226";

  return (
    <div style={{ background: bg, height: "100%", color: text, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "44px 18px 14px", flex: 1 }}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 18 }}>Trail Run</div>

        {/* Timer styled as elevation readout */}
        <div style={{
          background: surface, border: `1px solid ${border}`, borderRadius: 20,
          padding: "18px 20px", marginBottom: 14, position: "relative", overflow: "hidden",
        }}>
          {/* Topo contour texture */}
          <svg style={{ position: "absolute", inset: 0, opacity: 0.07, pointerEvents: "none" }} width="260" height="130" viewBox="0 0 260 130">
            {[15, 35, 55, 75, 95, 115].map((y, i) => (
              <path key={i} d={`M0 ${y} Q65 ${y - 16} 130 ${y + 8} T260 ${y - 4}`} stroke={accent} strokeWidth="1" fill="none" />
            ))}
          </svg>

          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: accent }} />
            <span style={{ fontSize: 9, letterSpacing: 2, color: accent, fontWeight: 600 }}>ON THE TRAIL</span>
          </div>

          <div style={{ fontSize: 8, color: muted, letterSpacing: 1.5, marginBottom: 2 }}>ELAPSED TIME</div>
          <div style={{ fontSize: 58, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" as const }}>
            24:37
          </div>

          <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
            <div>
              <div style={{ fontSize: 8, color: muted, marginBottom: 2 }}>ELEVATION</div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>▲ 142m</div>
            </div>
            <div>
              <div style={{ fontSize: 8, color: muted, marginBottom: 2 }}>GRADE</div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>+4.2%</div>
            </div>
            <div>
              <div style={{ fontSize: 8, color: muted, marginBottom: 2 }}>TERRAIN</div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>Trail</div>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
          {[
            { label: "Speed", value: "9.2", unit: "km/h", hi: true },
            { label: "Steps", value: "3,841", unit: "" },
            { label: "Distance", value: "3.74 km", unit: "" },
            { label: "Calories", value: "312 kcal", unit: "" },
          ].map((m) => (
            <div key={m.label} style={{
              background: surface, border: `1px solid ${m.hi ? accent + "40" : border}`,
              borderRadius: 14, padding: "11px 13px",
            }}>
              <div style={{ fontSize: 10, color: muted, marginBottom: 5 }}>{m.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: m.hi ? accent : text }}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "10px 18px 14px", display: "flex", gap: 9, borderTop: `1px solid ${border}` }}>
        <button style={{
          flex: 1, background: "transparent", border: `1px solid ${border}`, borderRadius: 13,
          color: muted, padding: "12px 0", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>⏸</button>
        <button style={{
          flex: 3, background: accent, border: "none", borderRadius: 13,
          color: "#FFF7E6", padding: "12px 0", fontSize: 14, fontWeight: 700,
          cursor: "pointer", boxShadow: `0 4px 14px ${accent}40`,
        }}>⏹ End Run</button>
      </div>

      <TrailTabBar />
    </div>
  );
}

function TrailDashboard() {
  const bg = "#1A1410"; const accent = "#D97706";
  const text = "#F5F0E8"; const muted = "#8B7355";
  const surface = "#231E18"; const border = "#3D3226";

  // Heatmap: 5 weeks × 7 days — intensity 0-3 (0=none, 1=light, 2=medium, 3=peak)
  const weeks = [
    [0, 1, 0, 2, 0, 3, 1],
    [0, 0, 2, 1, 0, 3, 2],
    [1, 0, 1, 0, 2, 2, 3],
    [0, 2, 0, 3, 1, 1, 2],
    [0, 0, 1, 0, 2, 3, 1],
  ];
  const cellColors = ["#2A2218", accent + "40", accent + "80", accent];

  return (
    <div style={{ background: bg, height: "100%", color: text, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "44px 18px 14px", flex: 1, overflowY: "auto" }}>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 14 }}>Dashboard</div>

        <div style={{ display: "flex", gap: 4, background: surface, borderRadius: 11, padding: 3, border: `1px solid ${border}`, marginBottom: 16 }}>
          {["Today", "Week", "All Time"].map((t, i) => (
            <div key={t} style={{
              flex: 1, textAlign: "center", padding: "6px 0", borderRadius: 8,
              fontSize: 11, fontWeight: i === 1 ? 600 : 400,
              color: i === 1 ? text : muted,
              background: i === 1 ? "#2D261E" : "transparent",
            }}>{t}</div>
          ))}
        </div>

        <div style={{ background: accent, borderRadius: 16, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, boxShadow: `0 4px 16px ${accent}30` }}>
          <div>
            <div style={{ fontSize: 10, color: "rgba(255,247,230,0.7)", marginBottom: 3 }}>Pounds Lost</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#FFF7E6", letterSpacing: -1 }}>0.7 lbs</div>
          </div>
          <span style={{ fontSize: 28 }}>⚖️</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9, marginBottom: 14 }}>
          {[
            { label: "Total Time", value: "5h 41m" }, { label: "Distance", value: "39.8 km" },
            { label: "Sessions", value: "8 runs" }, { label: "Avg Speed", value: "8.4 km/h" },
          ].map((s) => (
            <div key={s.label} style={{ background: surface, border: `1px solid ${border}`, borderRadius: 13, padding: "11px 13px" }}>
              <div style={{ fontSize: 10, color: muted, marginBottom: 5 }}>{s.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Trail-map-style heatmap */}
        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 16, padding: "13px 14px", marginBottom: 13 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 10 }}>Trail Activity · 5-Week Map</div>
          <div style={{ display: "flex", gap: 2, marginBottom: 5 }}>
            {["M","T","W","T","F","S","S"].map((d) => (
              <div key={d} style={{ flex: 1, textAlign: "center", fontSize: 8, color: muted }}>{d}</div>
            ))}
          </div>
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: "flex", gap: 2, marginBottom: 2 }}>
              {week.map((intensity, di) => (
                <div key={di} style={{
                  flex: 1, height: 14, borderRadius: 3,
                  background: cellColors[intensity],
                  border: intensity > 0 ? `1px solid ${accent}20` : `1px solid ${border}`,
                }} />
              ))}
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
            <span style={{ fontSize: 8, color: muted }}>Less</span>
            {[0, 1, 2, 3].map((v) => (
              <div key={v} style={{ width: 10, height: 10, borderRadius: 2, background: cellColors[v], border: `1px solid ${border}` }} />
            ))}
            <span style={{ fontSize: 8, color: muted }}>More</span>
          </div>
        </div>

        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 14, padding: "13px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 10, color: muted, marginBottom: 4 }}>Average Pace</div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>7.1 <span style={{ fontSize: 12, fontWeight: 400, color: muted }}>min/km</span></div>
          </div>
          <span style={{ fontSize: 24 }}>⏱</span>
        </div>
      </div>
      <TrailTabBar active="dashboard" />
    </div>
  );
}

function TrailTabBar({ active = "track" }: { active?: string }) {
  const accent = "#D97706"; const muted = "#5A4A30";
  return (
    <div style={{ display: "flex", borderTop: "1px solid #3D3226", background: "#1A1410", padding: "8px 0 4px" }}>
      {[{ id: "track", label: "Track" }, { id: "dashboard", label: "Dashboard" }, { id: "history", label: "History" }].map((t) => (
        <div key={t.id} style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontSize: 9, color: active === t.id ? accent : muted, fontWeight: active === t.id ? 600 : 400 }}>{t.label}</div>
          {active === t.id && <div style={{ height: 1.5, background: accent, margin: "3px auto 0", width: 20, borderRadius: 1 }} />}
        </div>
      ))}
    </div>
  );
}

function TrailIcon() {
  return (
    <div style={{
      width: 80, height: 80, borderRadius: 18,
      background: "linear-gradient(135deg, #D97706 0%, #B45309 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      margin: "0 auto", boxShadow: "0 4px 24px rgba(217,119,6,0.35)", overflow: "hidden",
    }}>
      <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
        <path d="M8 46 L22 24 L36 34 L50 14" stroke="rgba(255,247,230,0.7)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 46 L22 24 L36 34 L50 14" stroke="rgba(255,247,230,0.1)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="50" cy="14" r="4" fill="white" />
        <text x="50" y="14" textAnchor="middle" fontSize="7" dy="2.5" fill="#B45309">🏃</text>
        <path d="M8 50 Q18 47 30 50 Q42 53 52 50" stroke="rgba(255,247,230,0.3)" strokeWidth="1.5" fill="none" />
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   VARIANT C: "Gamified HUD"
   Key structural spec: timer replaced by large central ring; metrics
   orbit the ring as circular progress rings; scorecard dashboard
═══════════════════════════════════════════════════════════════ */

function HudTrack() {
  const bg = "#050814"; const accent = "#22C55E"; const cyan = "#06B6D4";
  const text = "#FFFFFF"; const muted = "#374151"; const surface = "#0D1424"; const border = "#1E2D44";

  const R = 68; const cx = 120; const cy = 120;
  const circ = 2 * Math.PI * R;
  const goalPct = 0.62;

  const metrics = [
    { label: "Speed", value: "9.2", unit: "km/h", pct: 0.72, color: accent, angle: -130 },
    { label: "Steps", value: "3841", unit: "steps", pct: 0.54, color: cyan, angle: -50 },
    { label: "Dist", value: "3.74", unit: "km", pct: 0.37, color: cyan, angle: 30 },
    { label: "Cal", value: "312", unit: "kcal", pct: 0.48, color: accent, angle: 110 },
  ];

  const ORBIT_R = 95;

  return (
    <div style={{ background: bg, height: "100%", color: text, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "40px 16px 10px", flex: 1, display: "flex", flexDirection: "column" }}>
        {/* XP bar */}
        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 8, padding: "6px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <span style={{ fontSize: 9, letterSpacing: 2, color: accent }}>XP PROGRESS</span>
          <span style={{ fontSize: 10, color: accent, fontWeight: 700 }}>LVL 12</span>
        </div>
        <div style={{ background: "#0D2218", borderRadius: 4, height: 5, marginBottom: 16, overflow: "hidden" }}>
          <div style={{ height: "100%", width: "67%", background: `linear-gradient(90deg, ${accent} 0%, ${cyan} 100%)`, borderRadius: 4, boxShadow: `0 0 8px ${accent}80` }} />
        </div>

        {/* Central ring + orbiting metric rings */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "relative", width: 240, height: 240 }}>
            <svg width="240" height="240" viewBox="0 0 240 240" style={{ position: "absolute", inset: 0 }}>
              {/* Dashed guide circle for orbit */}
              <circle cx={cx} cy={cy} r={ORBIT_R} fill="none" stroke={border} strokeWidth="1" strokeDasharray="3 4" />

              {/* Central ring track */}
              <circle cx={cx} cy={cy} r={R} fill="none" stroke="#0D2218" strokeWidth="13" />
              {/* Central ring progress */}
              <circle
                cx={cx} cy={cy} r={R} fill="none"
                stroke={accent} strokeWidth="13" strokeLinecap="round"
                strokeDasharray={`${circ * goalPct} ${circ}`}
                transform={`rotate(-90 ${cx} ${cy})`}
                style={{ filter: `drop-shadow(0 0 8px ${accent})` }}
              />

              {/* Metric orbit rings */}
              {metrics.map((m) => {
                const rad = (m.angle * Math.PI) / 180;
                const ox = cx + ORBIT_R * Math.cos(rad);
                const oy = cy + ORBIT_R * Math.sin(rad);
                const MR = 20; const mc = 2 * Math.PI * MR;
                return (
                  <g key={m.label}>
                    <circle cx={ox} cy={oy} r={MR} fill={surface} stroke={border} strokeWidth="1" />
                    <circle cx={ox} cy={oy} r={MR} fill="none" stroke={m.color + "30"} strokeWidth="4" />
                    <circle
                      cx={ox} cy={oy} r={MR} fill="none"
                      stroke={m.color} strokeWidth="4" strokeLinecap="round"
                      strokeDasharray={`${mc * m.pct} ${mc}`}
                      transform={`rotate(-90 ${ox} ${oy})`}
                      style={{ filter: `drop-shadow(0 0 4px ${m.color})` }}
                    />
                    <text x={ox} y={oy - 3} textAnchor="middle" fontSize="8" fontWeight="700" fill={m.color}>{m.value}</text>
                    <text x={ox} y={oy + 8} textAnchor="middle" fontSize="6" fill="#6B7280">{m.unit}</text>
                  </g>
                );
              })}
            </svg>

            {/* Central text */}
            <div style={{
              position: "absolute", inset: 0, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
            }}>
              <div style={{ fontSize: 9, color: "#4B5563", letterSpacing: 1.5, marginBottom: 2 }}>DAILY GOAL</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: accent, lineHeight: 1, textShadow: `0 0 16px ${accent}80` }}>
                {Math.round(goalPct * 100)}%
              </div>
              <div style={{ fontSize: 10, color: "#4B5563", marginTop: 3 }}>24:37</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: "8px 18px 12px", display: "flex", gap: 9, borderTop: `1px solid ${border}` }}>
        <button style={{ flex: 1, background: surface, border: `1px solid ${border}`, borderRadius: 11, color: muted, padding: "11px 0", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>⏸</button>
        <button style={{ flex: 3, background: `linear-gradient(90deg, ${accent} 0%, ${cyan} 100%)`, border: "none", borderRadius: 11, color: "#000", padding: "11px 0", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: `0 0 18px ${accent}50` }}>⏹ FINISH RUN</button>
      </div>

      <HudTabBar />
    </div>
  );
}

function HudDashboard() {
  const bg = "#050814"; const accent = "#22C55E"; const cyan = "#06B6D4";
  const text = "#FFFFFF"; const muted = "#4B5563"; const surface = "#0D1424"; const border = "#1E2D44";

  const badges = [
    { icon: "🏅", name: "First Run", earned: true },
    { icon: "🔥", name: "5-Day Streak", earned: true },
    { icon: "⚡", name: "Speed Demon", earned: true },
    { icon: "🌟", name: "10K Club", earned: false },
  ];

  const days = ["M","T","W","T","F","S","S"];
  const vals = [5, 0, 8, 3, 7, 12, 4];
  const max = Math.max(...vals, 1);

  return (
    <div style={{ background: bg, height: "100%", color: text, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "44px 18px 12px", flex: 1, overflowY: "auto" }}>
        <div style={{ fontSize: 10, letterSpacing: 3, color: accent, marginBottom: 4 }}>SCOREBOARD</div>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 14 }}>This Week</div>

        <div style={{ display: "flex", gap: 3, background: surface, borderRadius: 9, padding: 3, border: `1px solid ${border}`, marginBottom: 14 }}>
          {["Today", "Week", "All Time"].map((t, i) => (
            <div key={t} style={{
              flex: 1, textAlign: "center", padding: "6px 0", borderRadius: 7,
              fontSize: 10, fontWeight: i === 1 ? 600 : 400,
              color: i === 1 ? accent : muted,
              background: i === 1 ? "#0D2218" : "transparent",
            }}>{t}</div>
          ))}
        </div>

        <div style={{ background: `linear-gradient(135deg, ${accent}22 0%, ${cyan}11 100%)`, border: `1px solid ${accent}33`, borderRadius: 14, padding: "12px 14px", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 9, letterSpacing: 1, color: accent, marginBottom: 2 }}>POUNDS LOST</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: accent, textShadow: `0 0 12px ${accent}60`, letterSpacing: -1 }}>0.7 lbs</div>
          </div>
          <span style={{ fontSize: 28 }}>🏋️</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
          {[
            { label: "Total Time", value: "5h 41m", color: cyan },
            { label: "Distance", value: "39.8 km", color: cyan },
            { label: "Calories", value: "2,840", color: accent },
            { label: "Sessions", value: "8 runs", color: accent },
          ].map((s) => (
            <div key={s.label} style={{ background: surface, border: `1px solid ${s.color}25`, borderRadius: 11, padding: "10px 11px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 1.5, background: s.color }} />
              <div style={{ fontSize: 9, color: muted, marginBottom: 3 }}>{s.label}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 13, padding: "11px 13px", marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: cyan, marginBottom: 10 }}>WEEKLY ACTIVITY</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 60 }}>
            {days.map((d, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                <div style={{
                  width: "100%", height: vals[i] > 0 ? (vals[i] / max) * 44 : 3, borderRadius: 3, minHeight: 3,
                  background: i === 6 ? `linear-gradient(180deg, ${accent} 0%, ${cyan} 100%)` : vals[i] > 0 ? "#1A2A3A" : "#0D1424",
                  boxShadow: i === 6 ? `0 0 6px ${accent}60` : undefined,
                }} />
                <span style={{ fontSize: 8, color: i === 6 ? accent : muted }}>{d}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 13, padding: "11px 13px" }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: cyan, marginBottom: 10 }}>ACHIEVEMENTS</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
            {badges.map((b) => (
              <div key={b.name} style={{
                background: b.earned ? "#0A1F0A" : "#0A0A12",
                border: `1px solid ${b.earned ? accent + "40" : border}`,
                borderRadius: 9, padding: "8px 10px",
                display: "flex", alignItems: "center", gap: 7, opacity: b.earned ? 1 : 0.4,
              }}>
                <span style={{ fontSize: 16 }}>{b.icon}</span>
                <span style={{ fontSize: 9, color: b.earned ? accent : muted, fontWeight: 600, lineHeight: 1.3 }}>{b.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <HudTabBar active="dashboard" />
    </div>
  );
}

function HudTabBar({ active = "track" }: { active?: string }) {
  const accent = "#22C55E"; const muted = "#2D3748";
  return (
    <div style={{ display: "flex", borderTop: "1px solid #1E2D44", background: "#050814", padding: "8px 0 4px" }}>
      {[{ id: "track", label: "TRACK" }, { id: "dashboard", label: "SCORE" }, { id: "history", label: "LOG" }].map((t) => (
        <div key={t.id} style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontSize: 8, letterSpacing: 1.5, color: active === t.id ? accent : muted, fontWeight: active === t.id ? 700 : 400, textShadow: active === t.id ? `0 0 6px ${accent}` : undefined }}>
            {t.label}
          </div>
          {active === t.id && <div style={{ height: 1.5, background: accent, margin: "3px auto 0", width: 18, borderRadius: 1, boxShadow: `0 0 4px ${accent}` }} />}
        </div>
      ))}
    </div>
  );
}

function HudIcon() {
  const accent = "#22C55E"; const cyan = "#06B6D4";
  return (
    <div style={{
      width: 80, height: 80, borderRadius: 18, background: "#050814",
      border: "1px solid #1E2D44", display: "flex", alignItems: "center", justifyContent: "center",
      margin: "0 auto", boxShadow: `0 4px 24px ${accent}35`, overflow: "hidden",
    }}>
      <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
        <path d="M10 45 A26 26 0 0 1 50 45" stroke={accent} strokeWidth="4.5" strokeLinecap="round" fill="none" style={{ filter: `drop-shadow(0 0 4px ${accent})` }} />
        <path d="M16 45 A20 20 0 0 1 44 45" stroke={cyan + "50"} strokeWidth="2" strokeLinecap="round" fill="none" />
        <line x1="30" y1="16" x2="30" y2="35" stroke={accent} strokeWidth="3" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 4px ${accent})` }} />
        <polygon points="30,9 33.5,18 26.5,18" fill={accent} style={{ filter: `drop-shadow(0 0 6px ${accent})` }} />
        <circle cx="30" cy="45" r="2.5" fill={accent} style={{ filter: `drop-shadow(0 0 4px ${accent})` }} />
        <line x1="13" y1="44" x2="9" y2="42" stroke="#2D3748" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="47" y1="44" x2="51" y2="42" stroke="#2D3748" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
