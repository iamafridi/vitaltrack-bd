"use client";

import React, { useState, useMemo, useEffect } from "react";
import TopNavBar from "@/components/TopNavBar";
import Footer from "@/components/Footer";
import Modal from "@/components/Modal";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { Hospital } from "@/data/mockData";

export default function Dashboard() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHospital, setSelectedHospital] = useState<any | null>(null);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isCriticalDivOpen, setIsCriticalDivOpen] = useState(false);
  const [isAvailableDivOpen, setIsAvailableDivOpen] = useState(false);

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const res = await fetch("/api/hospitals");
        const data = await res.json();
        if (Array.isArray(data)) setHospitals(data);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHospitals();
  }, []);

  const divisionStats = useMemo(() => {
    const stats: Record<string, number> = {};
    // Initialize all divisions with 0
    ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barishal", "Rangpur", "Mymensingh"].forEach(d => {
      stats[d] = 0;
    });
    hospitals.forEach(h => { 
      stats[h.division] = (stats[h.division] || 0) + h.availableIcuBeds; 
    });
    return stats;
  }, [hospitals]);

  const nationalTrend = useMemo(() => {
    // Aggregate occupancy history from all hospitals
    const trend = [0, 0, 0, 0, 0, 0, 0];
    hospitals.forEach(h => {
      if (Array.isArray(h.occupancyHistory)) {
        h.occupancyHistory.forEach((val: number, i: number) => {
          if (trend[i] !== undefined) trend[i] += val;
        });
      }
    });
    // Average it out
    return trend.map(v => v / (hospitals.length || 1));
  }, [hospitals]);

  const criticalHospitals = useMemo(() => hospitals.filter(h => h.availableIcuBeds === 0).slice(0, 5), [hospitals]);

  const mostCriticalDivision = useMemo(() =>
    Object.entries(divisionStats).reduce((a, b) => (a[1] < b[1] ? a : b), ["None", 999]),
    [divisionStats]
  );

  const mostAvailableDivision = useMemo(() =>
    Object.entries(divisionStats).reduce((a, b) => (a[1] > b[1] ? a : b), ["None", 0]),
    [divisionStats]
  );

  const criticalDivHospitals = useMemo(() =>
    hospitals.filter(h => h.division === mostCriticalDivision[0]).sort((a, b) => a.availableIcuBeds - b.availableIcuBeds),
    [mostCriticalDivision]
  );

  const availableDivHospitals = useMemo(() =>
    hospitals.filter(h => h.division === mostAvailableDivision[0]).sort((a, b) => b.availableIcuBeds - a.availableIcuBeds),
    [mostAvailableDivision]
  );

  const openAlertModal = (hospital: Hospital) => {
    setSelectedHospital(hospital);
    setIsAlertOpen(true);
  };

  const HospitalRow = ({ h, highlight }: { h: Hospital; highlight: "error" | "secondary" }) => (
    <div className="flex items-center justify-between p-md bg-surface-container rounded-lg border border-outline-variant hover:border-primary transition-all">
      <div>
        <p className="font-bold text-on-surface text-sm">{h.name}</p>
        <p className="text-xs text-on-surface-variant mt-0.5">{h.district} · {h.address}</p>
        <p className="text-xs text-outline mt-0.5">{h.phone}</p>
      </div>
      <div className="flex flex-col items-end gap-sm ml-md flex-shrink-0">
        <span className={`font-data-heavy text-2xl font-bold text-${highlight}`}>{h.availableIcuBeds}</span>
        <span className="text-xs text-on-surface-variant">{t("icu")} {t("beds")}</span>
      </div>
    </div>
  );

  return (
    <>
      <TopNavBar />
      <main className="flex-grow w-full max-w-7xl mx-auto px-gutter py-lg flex flex-col gap-lg">

        {/* Header */}
        <header>
          <h1 className="font-display-xl text-display-xl text-primary">{t("dashboard_title")}</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-xs">
            {language === "en"
              ? "Real-time bed availability distribution across Bangladesh divisions."
              : "সারা বাংলাদেশের বিভাগগুলোতে রিয়েল-টাইম বেড প্রাপ্যতা বন্টন।"}
          </p>
        </header>

        {/* ── Clickable Summary Cards ── */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-md">
          {/* Most Critical Division */}
          <button
            onClick={() => setIsCriticalDivOpen(true)}
            className="bg-surface border border-outline-variant rounded-xl p-md flex items-center justify-between shadow-sm hover:border-error hover:shadow-md transition-all cursor-pointer group text-left"
          >
            <div>
              <h3 className="font-label-sm text-label-sm text-error uppercase tracking-widest flex items-center gap-xs">
                <span className="status-dot-critical"></span>
                {t("most_critical_division")}
              </h3>
              <p className="font-headline-md text-headline-md mt-xs text-on-surface">{mostCriticalDivision[0]}</p>
              <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">{language === "en" ? "Click to view hospitals" : "হাসপাতাল দেখতে ক্লিক করুন"}</p>
            </div>
            <div className="text-right">
              <p className="font-data-heavy text-data-heavy text-error">{mostCriticalDivision[1]}</p>
              <p className="font-label-sm text-label-sm text-on-surface-variant">{t("beds")} {t("available")}</p>
              <span className="material-symbols-outlined text-error opacity-0 group-hover:opacity-100 transition-opacity mt-xs">arrow_forward</span>
            </div>
          </button>

          {/* Highest Availability Division */}
          <button
            onClick={() => setIsAvailableDivOpen(true)}
            className="bg-surface border border-outline-variant rounded-xl p-md flex items-center justify-between shadow-sm hover:border-secondary hover:shadow-md transition-all cursor-pointer group text-left"
          >
            <div>
              <h3 className="font-label-sm text-label-sm text-secondary uppercase tracking-widest flex items-center gap-xs">
                <span className="status-dot-available"></span>
                {t("highest_availability")}
              </h3>
              <p className="font-headline-md text-headline-md mt-xs text-on-surface">{mostAvailableDivision[0]}</p>
              <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">{language === "en" ? "Click to view hospitals" : "হাসপাতাল দেখতে ক্লিক করুন"}</p>
            </div>
            <div className="text-right">
              <p className="font-data-heavy text-data-heavy text-secondary">{mostAvailableDivision[1]}</p>
              <p className="font-label-sm text-label-sm text-on-surface-variant">{t("beds")} {t("available")}</p>
              <span className="material-symbols-outlined text-secondary opacity-0 group-hover:opacity-100 transition-opacity mt-xs">arrow_forward</span>
            </div>
          </button>
        </section>

        {/* Main Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          <div className="lg:col-span-2 flex flex-col gap-lg">
            {/* Regional Map */}
            <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden h-[360px] relative shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="Regional density map" className="w-full h-full object-cover opacity-80" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA88vmh2meaAx70eMTIOqJEggy6fA6Lok2kS8ixKXuv0tz2YM3HErsdEkrdktJ4JwhRFhdy7FZ1DJxmIJZ-ierdK347k_3CER4BSZJXkrj2D4V9GePYPqvb_ovyVxrshwQcyhz-Zey1ss-avYeDAhrLdSDPyjNVCB5zt4ztZqgEDhSqOzlC9IZ1C99fzOTdqsWJqYlNR50zgagofO1bnAbfX0GvpADlBzUvxFCOiuQwxbJmz55KfO4kH22qv6kqKQgp6-7lY_-T3BgW" />
              <div className="absolute bottom-md left-md">
                <h2 className="font-headline-md text-headline-md text-white drop-shadow">{t("regional_density_map")}</h2>
                <p className="text-xs text-white/80 drop-shadow">{t("live_telemetry_desc")}</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md min-h-[280px]">
              <div className="bg-surface border border-outline-variant rounded-xl p-md flex flex-col shadow-sm">
                <h3 className="font-label-sm text-label-sm text-on-surface-variant mb-md uppercase tracking-widest">{t("beds_by_division")}</h3>
                <div className="flex-grow relative mt-2">
                  <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 120">
                    {Object.entries(divisionStats).map(([div, count], i, arr) => {
                      const maxVal = Math.max(...Object.values(divisionStats)) || 10;
                      const barHeight = (count / maxVal) * 80; // Max 80 units height
                      const x = (i / arr.length) * 100 + (100 / arr.length / 4);
                      const width = (100 / arr.length / 2);
                      
                      return (
                        <g key={div} className="group cursor-pointer">
                          <defs>
                            <linearGradient id={`grad-${i}`} x1="0" x2="0" y1="0" y2="1">
                              <stop offset="0%" stopColor="var(--color-primary)" />
                              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.4" />
                            </linearGradient>
                          </defs>
                          {/* Background Bar (Track) */}
                          <rect 
                            x={x} 
                            y="0" 
                            width={width} 
                            height="80" 
                            fill="var(--color-surface-container-highest)" 
                            rx="2" 
                            opacity="0.1" 
                          />
                          {/* Active Bar */}
                          <rect 
                            x={x} 
                            y={80 - barHeight} 
                            width={width} 
                            height={barHeight} 
                            fill={count > 0 ? `url(#grad-${i})` : "var(--color-surface-container-highest)"} 
                            rx="2"
                            className="transition-all duration-500 group-hover:brightness-110"
                          />
                          {/* Label */}
                          <text 
                            x={x + width/2} 
                            y="95" 
                            textAnchor="end" 
                            transform={`rotate(-45, ${x + width/2}, 95)`}
                            className="text-[4px] fill-on-surface-variant font-bold"
                          >
                            {div.length > 8 ? div.substring(0, 6) + "." : div}
                          </text>
                          {/* Value on hover */}
                          <text 
                            x={x + width/2} 
                            y={80 - barHeight - 2} 
                            textAnchor="middle" 
                            className="text-[5px] fill-primary font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            {count}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className="bg-surface border border-outline-variant rounded-xl p-md flex flex-col shadow-sm">
                <h3 className="font-label-sm text-label-sm text-on-surface-variant mb-md uppercase tracking-widest">{t("national_trend")}</h3>
                <div className="flex-grow relative mt-sm">
                  <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <defs>
                      <linearGradient id="lineGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path 
                      d={`M ${nationalTrend.map((v, i) => `${(i / 6) * 100},${100 - v}`).join(" L ")}`} 
                      fill="none" 
                      stroke="var(--color-primary)" 
                      strokeWidth="3" 
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path 
                      d={`M 0,100 L ${nationalTrend.map((v, i) => `${(i / 6) * 100},${100 - v}`).join(" L ")} L 100,100 Z`} 
                      fill="url(#lineGradient)" 
                    />
                    {/* Data Points */}
                    {nationalTrend.map((v, i) => (
                      <circle 
                        key={i} 
                        cx={(i / 6) * 100} 
                        cy={100 - v} 
                        r="2" 
                        fill="var(--color-background)" 
                        stroke="var(--color-primary)" 
                        strokeWidth="1.5"
                      />
                    ))}
                  </svg>
                  <div className="absolute top-0 right-0 text-[10px] text-secondary font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">trending_up</span>
                    {language === "en" ? "+12% Avail" : "+১২% বৃদ্ধি"}
                  </div>
                </div>
                <div className="flex justify-between mt-2 text-[8px] text-on-surface-variant uppercase tracking-tighter">
                  <span>7D Ago</span>
                  <span>4D Ago</span>
                  <span>Today</span>
                </div>
              </div>
            </div>
          </div>

          {/* Alert Feed */}
          <div className="lg:col-span-1 bg-surface border border-outline-variant rounded-xl p-md flex flex-col shadow-sm max-h-[664px]">
            <div className="flex items-center justify-between mb-lg border-b border-outline-variant pb-sm">
              <h2 className="font-headline-md text-headline-md text-on-surface">{t("alert_feed")}</h2>
              <span className="badge-critical flex items-center gap-1 animate-pulse">
                <span className="status-dot-critical"></span> {t("live")}
              </span>
            </div>
            <div className="flex-grow overflow-y-auto space-y-md pr-sm custom-scrollbar">
              {criticalHospitals.map((h, i) => (
                <div
                  key={h.id}
                  onClick={() => openAlertModal(h)}
                  className="flex gap-sm items-start group cursor-pointer hover:bg-surface-container rounded-lg p-sm -mx-sm transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-error-container border border-error flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                    <span className="status-dot-critical"></span>
                  </div>
                  <div>
                    <div className="font-label-sm text-on-surface-variant flex justify-between">
                      <span>{i * 12 + 2} {t("mins_ago")}</span>
                      <span className="material-symbols-outlined text-[14px] opacity-0 group-hover:opacity-100">open_in_new</span>
                    </div>
                    <div className="font-body-md font-semibold text-error mt-xs leading-tight">{t("icu_capacity_reached")}</div>
                    <div className="font-label-sm text-on-surface-variant mt-xs">{h.name} — {language === "en" ? "0 beds available" : "০টি বেড উপলব্ধ"}</div>
                  </div>
                </div>
              ))}
              <div className="flex gap-sm items-start p-sm -mx-sm">
                <div className="w-6 h-6 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center shrink-0">
                  <span className="status-dot-available"></span>
                </div>
                <div>
                  <div className="font-label-sm text-on-surface-variant">45 {t("mins_ago")}</div>
                  <div className="font-body-md font-semibold text-secondary mt-xs">{language === "en" ? "Network Stable" : "নেটওয়ার্ক স্থিতিশীল"}</div>
                  <div className="font-label-sm text-on-surface-variant mt-xs">{language === "en" ? "Chattogram telemetry nodes synchronized." : "চট্টগ্রাম টেলিম্যাট্রি নোড সুসংগত।"}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Critical Division Modal ── */}
      <Modal isOpen={isCriticalDivOpen} onClose={() => setIsCriticalDivOpen(false)} title={`${t("most_critical_division")}: ${mostCriticalDivision[0]}`}>
        <div className="flex flex-col gap-md">
          <div className="bg-error-container border border-error/20 rounded-lg p-sm flex items-center gap-sm">
            <span className="material-symbols-outlined text-error">warning</span>
            <p className="text-sm text-on-error-container">
              {language === "en"
                ? `${mostCriticalDivision[0]} division has the lowest ICU availability. Immediate attention required.`
                : `${mostCriticalDivision[0]} বিভাগে সবচেয়ে কম আইসিইউ প্রাপ্যতা। তাৎক্ষণিক মনোযোগ প্রয়োজন।`}
            </p>
          </div>
          <div className="flex flex-col gap-sm max-h-[50vh] overflow-y-auto custom-scrollbar">
            {criticalDivHospitals.map(h => <HospitalRow key={h.id} h={h} highlight="error" />)}
          </div>
          <div className="grid grid-cols-2 gap-sm pt-sm border-t border-outline-variant">
            <button
              onClick={() => { setIsCriticalDivOpen(false); router.push("/map"); }}
              className="w-full bg-surface-container text-on-surface py-sm rounded-lg font-bold border border-outline-variant hover:bg-surface-container-high transition-colors flex items-center justify-center gap-xs"
            >
              <span className="material-symbols-outlined text-[18px]">map</span>
              {t("view_on_map")}
            </button>
            <button
              onClick={() => { setIsCriticalDivOpen(false); router.push("/compare"); }}
              className="w-full bg-error text-on-error py-sm rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-xs"
            >
              <span className="material-symbols-outlined text-[18px]">compare</span>
              {t("compare_facilities")}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Available Division Modal ── */}
      <Modal isOpen={isAvailableDivOpen} onClose={() => setIsAvailableDivOpen(false)} title={`${t("highest_availability")}: ${mostAvailableDivision[0]}`}>
        <div className="flex flex-col gap-md">
          <div className="bg-secondary-container border border-secondary/20 rounded-lg p-sm flex items-center gap-sm">
            <span className="material-symbols-outlined text-secondary">check_circle</span>
            <p className="text-sm text-on-secondary-container">
              {language === "en"
                ? `${mostAvailableDivision[0]} division has the best ICU availability. Consider routing patients here.`
                : `${mostAvailableDivision[0]} বিভাগে সর্বোচ্চ আইসিইউ প্রাপ্যতা। রোগী রুট করার বিষয়টি বিবেচনা করুন।`}
            </p>
          </div>
          <div className="flex flex-col gap-sm max-h-[50vh] overflow-y-auto custom-scrollbar">
            {availableDivHospitals.map(h => <HospitalRow key={h.id} h={h} highlight="secondary" />)}
          </div>
          <div className="grid grid-cols-2 gap-sm pt-sm border-t border-outline-variant">
            <button
              onClick={() => { setIsAvailableDivOpen(false); router.push("/map"); }}
              className="w-full bg-surface-container text-on-surface py-sm rounded-lg font-bold border border-outline-variant hover:bg-surface-container-high transition-colors flex items-center justify-center gap-xs"
            >
              <span className="material-symbols-outlined text-[18px]">map</span>
              {t("view_on_map")}
            </button>
            <button
              onClick={() => { setIsAvailableDivOpen(false); router.push("/compare"); }}
              className="w-full bg-secondary text-on-secondary py-sm rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-xs"
            >
              <span className="material-symbols-outlined text-[18px]">route</span>
              {t("route_patients")}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Alert Detail Modal ── */}
      <Modal isOpen={isAlertOpen && selectedHospital !== null} onClose={() => setIsAlertOpen(false)} title={language === "en" ? "Critical Alert" : "সংকটপূর্ণ সতর্কতা"}>
        {selectedHospital && (
          <div className="flex flex-col gap-md">
            <div className="bg-error-container border border-error/20 p-md rounded-lg flex items-start gap-sm">
              <span className="material-symbols-outlined text-error">warning</span>
              <div>
                <p className="font-bold text-error">{t("zero_beds_available")}</p>
                <p className="text-xs text-on-surface-variant mt-xs">{t("redirection_notice")}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-sm">
              <div className="p-sm bg-surface-container rounded border border-outline-variant">
                <p className="text-xs uppercase text-on-surface-variant">{t("location")}</p>
                <p className="font-bold text-on-surface">{selectedHospital.district}</p>
              </div>
              <div className="p-sm bg-surface-container rounded border border-outline-variant">
                <p className="text-xs uppercase text-on-surface-variant">{t("contact")}</p>
                <p className="font-bold text-on-surface">{selectedHospital.phone}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-sm">
              <button
                onClick={() => { setIsAlertOpen(false); router.push(`/hospital/${selectedHospital.id}`); }}
                className="w-full bg-surface-container-high text-on-surface py-sm rounded-lg font-bold border border-outline-variant hover:bg-surface-container-highest transition-colors flex items-center justify-center gap-xs"
              >
                <span className="material-symbols-outlined text-[18px]">analytics</span>
                {t("view_full_analytics")}
              </button>
              <button
                onClick={() => { setIsAlertOpen(false); router.push("/compare"); }}
                className="w-full bg-error text-on-error py-sm rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-xs"
              >
                <span className="material-symbols-outlined text-[18px]">route</span>
                {t("analyze_redirection")}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </>
  );
}
