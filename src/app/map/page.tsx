"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import TopNavBar from "@/components/TopNavBar";
import Modal from "@/components/Modal";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { Hospital } from "@/data/mockData";

// Real GPS coordinates for each hospital
const COORDS: Record<string, [number, number]> = {
  dmc:       [23.7231, 90.3897],
  evercare:  [23.8133, 90.4249],
  square:    [23.7516, 90.3748],
  labaid:    [23.7465, 90.3719],
  kurmitola: [23.8241, 90.4012],
  bsmmu:     [23.7390, 90.3966],
  osmani:    [24.8939, 91.8697],
};

export default function MapPage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("All Regions");
  const [selectedHospital, setSelectedHospital] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const res = await fetch("/api/hospitals");
        const data = await res.json();
        if (Array.isArray(data)) setHospitals(data);
      } catch (err) {
        console.error("Map fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHospitals();
  }, []);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  const filteredHospitals = useMemo(() =>
    hospitals.filter(h => {
      const q = searchQuery.toLowerCase();
      const matchSearch = h.name.toLowerCase().includes(q) || h.district.toLowerCase().includes(q);
      const matchDiv = selectedDivision === "All Regions" || h.division === selectedDivision;
      return matchSearch && matchDiv;
    }),
    [searchQuery, selectedDivision]
  );

  const handleHospitalClick = useCallback((hospital: Hospital) => {
    setSelectedHospital(hospital);
    setIsDetailOpen(true);
  }, []);

  const getStatusColor = (beds: number) =>
    beds === 0 ? "error" : beds <= 10 ? "tertiary" : "secondary";

  // ── Load Leaflet once ────────────────────────────────
  useEffect(() => {
    let alive = true;

    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const initMap = () => {
      if (!alive || !mapContainerRef.current || leafletMap.current) return;
      const L = (window as any).L;
      leafletMap.current = L.map(mapContainerRef.current, {
        center: [23.8103, 90.4125],
        zoom: 7,
        zoomControl: true,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(leafletMap.current);
      setMapReady(true);
    };

    if ((window as any).L) {
      initMap();
    } else {
      const script = document.createElement("script");
      script.id = "leaflet-js";
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = initMap;
      document.head.appendChild(script);
    }

    return () => {
      alive = false;
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  // ── Sync markers ─────────────────────────────────────
  useEffect(() => {
    if (!mapReady || !leafletMap.current) return;
    const L = (window as any).L;
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    filteredHospitals.forEach(h => {
      const coords = COORDS[h.id];
      if (!coords) return;
      const color = h.availableIcuBeds === 0 ? "#C0392B" : h.availableIcuBeds <= 10 ? "#B87400" : "#1B8A4E";
      const pulse = h.availableIcuBeds === 0 ? "animation:leaflet-pulse 1.5s ease-in-out infinite;" : "";

      const icon = L.divIcon({
        html: `<div style="width:14px;height:14px;background:${color};border-radius:50%;border:2.5px solid #fff;box-shadow:0 0 0 3px ${color}40,0 2px 8px rgba(0,0,0,0.2);${pulse}"></div>`,
        className: "",
        iconSize: [14, 14],
        iconAnchor: [7, 7],
        popupAnchor: [0, -12],
      });

      const badgeColor = h.availableIcuBeds === 0 ? "#C0392B" : h.availableIcuBeds <= 10 ? "#B87400" : "#1B8A4E";
      const badgeBg   = h.availableIcuBeds === 0 ? "#FDECEA" : h.availableIcuBeds <= 10 ? "#FDF3DC" : "#D4F0E0";
      const statusTxt = h.availableIcuBeds === 0 ? "CRITICAL" : h.availableIcuBeds <= 10 ? "LIMITED" : "AVAILABLE";

      const popup = L.popup({ maxWidth: 220 }).setContent(`
        <div style="font-family:Inter,sans-serif;padding:4px 2px">
          <div style="font-weight:700;font-size:14px;color:#1a2b3c;margin-bottom:2px">${h.name}</div>
          <div style="font-size:11px;color:#4a6478;margin-bottom:10px">${h.district} · ${h.division}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;background:#f4f7fb;padding:8px 10px;border-radius:6px;margin-bottom:8px">
            <span style="font-size:12px;color:#4a6478">ICU Beds</span>
            <span style="font-size:22px;font-weight:800;color:${badgeColor}">${h.availableIcuBeds}</span>
          </div>
          <div style="display:inline-block;background:${badgeBg};color:${badgeColor};border:1px solid ${badgeColor}40;border-radius:4px;padding:2px 8px;font-size:10px;font-weight:700;letter-spacing:0.05em">${statusTxt}</div>
          <div style="font-size:11px;color:#8ba3b5;margin-top:8px">${h.address}</div>
        </div>
      `);

      const marker = L.marker(coords, { icon }).bindPopup(popup).addTo(leafletMap.current);
      markersRef.current.push(marker);
    });
  }, [mapReady, filteredHospitals]);

  return (
    <div className="h-screen overflow-hidden flex flex-col">
      <TopNavBar />
      <main className="flex-1 flex flex-col md:flex-row w-full h-[calc(100vh-64px)] overflow-hidden">

        {/* ── Sidebar ── */}
        <aside className="w-full md:w-[380px] bg-surface flex flex-col h-full border-r border-outline-variant z-10 shadow-sm">
          <div className="p-gutter border-b border-outline-variant bg-surface-container-low">
            <div className="flex justify-between items-center mb-sm">
              <h2 className="font-headline-md text-headline-md text-on-surface">{t("facilities")}</h2>
              <div className="flex items-center gap-xs text-secondary font-label-sm text-label-sm">
                <span className="status-dot-available"></span> {t("live")}
              </div>
            </div>
            <div className="relative w-full mb-sm">
              <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-outline text-[20px]">search</span>
              <input
                className="w-full bg-surface-container text-on-surface border border-outline-variant rounded-lg pl-10 pr-sm py-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none placeholder:text-outline font-body-md text-body-md transition-colors"
                placeholder={t("search_placeholder")}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-xs overflow-x-auto pb-xs scrollbar-hide">
              {["All Regions","Dhaka","Sylhet","Chattogram"].map(region => (
                <button
                  key={region}
                  onClick={() => setSelectedDivision(region)}
                  className={`whitespace-nowrap px-sm py-xs rounded-full border transition-all font-label-sm text-label-sm ${
                    selectedDivision === region
                      ? "border-primary text-primary bg-primary/10"
                      : "border-outline-variant text-on-surface-variant hover:border-outline"
                  }`}
                >
                  {region === "All Regions" ? t("all_regions") : `${region} ${t("division")}`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-gutter space-y-sm custom-scrollbar bg-surface-container-lowest">
            {filteredHospitals.map(h => {
              const sc = getStatusColor(h.availableIcuBeds);
              return (
                <div
                  key={h.id}
                  onClick={() => handleHospitalClick(h)}
                  className="bg-surface border border-outline-variant rounded-lg p-md cursor-pointer hover:border-primary hover:shadow-md transition-all group"
                >
                  <div className="flex justify-between items-start mb-sm">
                    <div>
                      <h3 className="font-headline-md text-headline-md text-on-surface leading-tight mb-xs">{h.name}</h3>
                      <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">location_on</span>
                        {h.district}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className={`font-data-heavy text-data-heavy leading-none text-${sc}`}>{h.availableIcuBeds}</span>
                      <span className={`font-label-sm text-label-sm mt-xs uppercase tracking-wider flex items-center justify-end gap-1 text-${sc}`}>
                        {h.availableIcuBeds === 0 && <span className="status-dot-critical"></span>}
                        {t("beds")}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-sm border-t border-outline-variant">
                    <span className="font-label-sm text-label-sm text-outline">{t("last_updated")}: {t("just_now")}</span>
                    <button className="text-primary font-label-sm text-label-sm hover:underline flex items-center gap-xs">
                      {t("view_details")} <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              );
            })}
            {filteredHospitals.length === 0 && (
              <div className="py-xl text-center text-on-surface-variant italic">{t("no_facilities_found")}</div>
            )}
          </div>
        </aside>

        {/* ── Map Area ── */}
        <section className="flex-1 relative overflow-hidden">
          <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-0" />

          {/* Legend overlay */}
          <div className="absolute top-md right-md z-[500] flex flex-col gap-sm items-end pointer-events-none">
            <div className="bg-surface/90 backdrop-blur-md border border-outline-variant rounded-xl p-sm shadow-lg w-[190px]">
              <h4 className="font-label-sm text-label-sm text-on-surface-variant mb-sm uppercase tracking-wider">{t("availability_status")}</h4>
              <div className="space-y-xs">
                <div className="flex items-center gap-sm">
                  <span className="status-dot-available"></span>
                  <span className="font-body-md text-body-md text-on-surface">{t("available")} (&gt;10)</span>
                </div>
                <div className="flex items-center gap-sm">
                  <span className="status-dot-warning"></span>
                  <span className="font-body-md text-body-md text-on-surface">{t("limited")} (1-10)</span>
                </div>
                <div className="flex items-center gap-sm">
                  <span className="status-dot-critical"></span>
                  <span className="font-body-md text-body-md text-on-surface">{t("critical")} (0)</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Detail Modal ── */}
      <Modal isOpen={isDetailOpen && selectedHospital !== null} onClose={() => setIsDetailOpen(false)} title={selectedHospital?.name || t("hospital_detail")}>
        {selectedHospital && (
          <div className="flex flex-col gap-md">
            <div className="grid grid-cols-2 gap-md">
              <div className="p-sm bg-surface-container rounded-lg text-center">
                <p className="text-xs text-on-surface-variant uppercase tracking-tighter">{t("icu")} {language === "en" ? "Status" : "অবস্থা"}</p>
                <p className={`text-2xl font-bold ${selectedHospital.availableIcuBeds > 0 ? "text-secondary" : "text-error"}`}>
                  {selectedHospital.availableIcuBeds} / {selectedHospital.totalIcuBeds}
                </p>
              </div>
              <div className="p-sm bg-surface-container rounded-lg text-center">
                <p className="text-xs text-on-surface-variant uppercase tracking-tighter">{t("general")} {language === "en" ? "Status" : "অবস্থা"}</p>
                <p className="text-2xl font-bold text-primary">{selectedHospital.availableGeneralBeds} / {selectedHospital.totalGeneralBeds}</p>
              </div>
            </div>
            <div className="space-y-sm py-sm">
              <div className="flex items-start gap-sm">
                <span className="material-symbols-outlined text-primary mt-1">location_on</span>
                <div>
                  <p className="text-sm font-bold text-on-surface">{t("address")}</p>
                  <p className="text-sm text-on-surface-variant">{selectedHospital.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-sm">
                <span className="material-symbols-outlined text-primary mt-1">call</span>
                <div>
                  <p className="text-sm font-bold text-on-surface">{t("emergency_contact")}</p>
                  <p className="text-sm text-on-surface-variant">{selectedHospital.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-sm">
                <span className="material-symbols-outlined text-primary mt-1">emergency</span>
                <div>
                  <p className="text-sm font-bold text-on-surface">{t("service_status")}</p>
                  <p className="text-sm text-on-surface-variant">
                    {selectedHospital.isEmergency
                      ? (language === "en" ? "Emergency Triage Active" : "জরুরী ট্রায়াজ সক্রিয়")
                      : (language === "en" ? "General Services Only" : "শুধুমাত্র সাধারণ পরিষেবা")}
                  </p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-sm">
              <button
                onClick={() => { window.open(`tel:${selectedHospital.phone}`); }}
                className="w-full bg-surface-container-high text-on-surface py-sm rounded-lg font-bold border border-outline-variant hover:bg-surface-container-highest transition-colors flex items-center justify-center gap-xs"
              >
                <span className="material-symbols-outlined text-[18px]">call</span>
                {t("call_hospital")}
              </button>
              <button
                onClick={() => router.push(`/hospital/${selectedHospital.id}`)}
                className="w-full bg-primary text-on-primary py-sm rounded-lg font-bold hover:bg-primary-fixed-dim transition-colors flex items-center justify-center gap-xs"
              >
                <span className="material-symbols-outlined text-[18px]">analytics</span>
                {t("view_full_analytics")}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
