"use client";

import React, { useState, useMemo, useEffect } from "react";
import TopNavBar from "@/components/TopNavBar";
import Footer from "@/components/Footer";
import Modal from "@/components/Modal";
import { hospitals } from "@/data/mockData";
import { useLanguage } from "@/context/LanguageContext";
import { useRouter } from "next/navigation";

export default function Compare() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSelectorOpen, setIsSelectorOpen] = useState<{open: boolean, index: number}>({ open: false, index: -1 });

  useEffect(() => {
    if (hospitals.length >= 3 && selectedIds.length === 0) {
      setSelectedIds([hospitals[0].id, hospitals[1].id, hospitals[2].id]);
    }
  }, [selectedIds.length]);

  const selectedHospitals = useMemo(() => {
    return selectedIds.map(id => hospitals.find(h => h.id === id) || hospitals[0]);
  }, [selectedIds]);

  const handleSelectHospital = (id: string) => {
    const newSelectedIds = [...selectedIds];
    newSelectedIds[isSelectorOpen.index] = id;
    setSelectedIds(newSelectedIds);
    setIsSelectorOpen({ open: false, index: -1 });
  };

  const getCapacityColor = (beds: number) => {
    if (beds === 0) return "text-error";
    if (beds < 5) return "text-tertiary";
    return "text-secondary";
  };

  const maxIcu = useMemo(() => {
    if (selectedHospitals.length === 0) return 0;
    return Math.max(...selectedHospitals.map(h => h?.availableIcuBeds || 0));
  }, [selectedHospitals]);

  return (
    <>
      <TopNavBar />
      
      <main className="flex-1 w-full max-w-7xl mx-auto px-gutter py-xl flex flex-col gap-xl">
        {/* Header Section */}
        <section className="flex flex-col gap-sm animate-in fade-in slide-in-from-top duration-500">
          <h1 className="font-display-xl text-display-xl text-primary-fixed">{t("multi_facility_comparison")}</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl">
            {t("comparison_desc")}
          </p>
        </section>
        
        {/* Central Radar Chart Visualization */}
        <section className="w-full bg-surface-container/40 backdrop-blur-3xl border border-white/5 rounded-xl p-md flex flex-col items-center justify-center relative overflow-hidden shadow-2xl animate-in fade-in duration-700">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-container/5 via-background/0 to-background/0 pointer-events-none"></div>
          <h2 className="font-headline-md text-headline-md text-on-surface mb-lg z-10 w-full text-center">{t("capacity_index")}</h2>
          
          <div className="relative w-full max-w-md aspect-square z-10">
            <svg className="w-full h-full drop-shadow-[0_0_15px_rgba(0,210,255,0.1)]" viewBox="0 0 400 400">
              {/* Radar Rings */}
              {[0.2, 0.4, 0.6, 0.8, 1.0].map((ring, i) => (
                <circle 
                  key={i} 
                  cx="200" 
                  cy="200" 
                  r={150 * ring} 
                  fill="none" 
                  stroke="currentColor" 
                  strokeOpacity="0.05" 
                  strokeWidth="1"
                />
              ))}
              
              {/* Radar Axes */}
              {selectedHospitals.map((_, i) => {
                const angle = (i * 2 * Math.PI) / selectedHospitals.length - Math.PI / 2;
                const x2 = 200 + 150 * Math.cos(angle);
                const y2 = 200 + 150 * Math.sin(angle);
                return (
                  <line 
                    key={i} 
                    x1="200" 
                    y1="200" 
                    x2={x2} 
                    y2={y2} 
                    stroke="currentColor" 
                    strokeOpacity="0.1" 
                    strokeWidth="1"
                  />
                );
              })}

              {/* Data Polygon */}
              <polygon 
                points={selectedHospitals.map((h, i) => {
                  const score = Math.min(1, (h.availableIcuBeds + 5) / 25);
                  const angle = (i * 2 * Math.PI) / selectedHospitals.length - Math.PI / 2;
                  const x = 200 + 150 * score * Math.cos(angle);
                  const y = 200 + 150 * score * Math.sin(angle);
                  return `${x},${y}`;
                }).join(" ")}
                fill="rgba(0, 210, 255, 0.15)"
                stroke="var(--md-sys-color-primary)"
                strokeWidth="2"
                className="transition-all duration-1000"
              />

              {/* Data Points */}
              {selectedHospitals.map((h, i) => {
                const score = Math.min(1, (h.availableIcuBeds + 5) / 25);
                const angle = (i * 2 * Math.PI) / selectedHospitals.length - Math.PI / 2;
                const x = 200 + 150 * score * Math.cos(angle);
                const y = 200 + 150 * score * Math.sin(angle);
                return (
                  <g key={i} className="transition-all duration-1000">
                    <circle cx={x} cy={y} r="5" fill="var(--md-sys-color-primary)" />
                    <text 
                      x={200 + 175 * Math.cos(angle)} 
                      y={200 + 175 * Math.sin(angle)} 
                      textAnchor="middle" 
                      className="fill-on-surface-variant font-label-sm text-[10px] uppercase"
                    >
                      {h.name.split(" ")[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          
          <div className="mt-md flex gap-lg z-10">
            <div className="flex items-center gap-xs">
              <span className="w-3 h-3 rounded-full bg-primary"></span>
              <span className="text-xs text-on-surface-variant uppercase tracking-tighter">{t("icu")} {t("beds")}</span>
            </div>
            <div className="flex items-center gap-xs">
              <span className="w-3 h-3 rounded-full bg-secondary"></span>
              <span className="text-xs text-on-surface-variant uppercase tracking-tighter">{t("general")} {t("beds")}</span>
            </div>
          </div>
        </section>

        {/* Comparison Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {selectedHospitals.map((h, index) => {
            const isBest = h.availableIcuBeds === maxIcu && maxIcu > 0;
            return (
              <div 
                key={index} 
                className={`relative flex flex-col bg-surface-container/60 backdrop-blur-xl border rounded-2xl overflow-hidden transition-all duration-500 ${
                  isBest ? "border-primary shadow-[0_0_30px_rgba(0,210,255,0.15)] scale-[1.02] z-10" : "border-white/5"
                }`}
              >
                {isBest && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary animate-pulse"></div>
                )}
                
                <div 
                  onClick={() => setIsSelectorOpen({ open: true, index })}
                  className={`p-md flex items-center justify-between cursor-pointer transition-colors ${
                    isBest ? "bg-primary-container/5 hover:bg-primary-container/10" : "bg-surface-container-high/50 hover:bg-surface-container-high"
                  }`}
                >
                  <div className="flex flex-col">
                    <span className={`font-label-sm text-label-sm mb-xs ${isBest ? "text-primary-fixed-dim" : "text-on-surface-variant"}`}>{t("selection")} {index + 1}</span>
                    <span className={`font-headline-md text-headline-md leading-tight ${isBest ? "text-primary-fixed" : "text-on-surface"}`}>{h.name}</span>
                  </div>
                  <span className={`material-symbols-outlined ${isBest ? "text-primary-container" : "text-outline"}`}>swap_vert</span>
                </div>

                <div className="p-md flex flex-col gap-md">
                   <div className="flex justify-between items-end border-b border-white/5 pb-sm">
                    <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-xs">
                      <span className="material-symbols-outlined text-[16px]">monitor_heart</span> {t("icu")} {t("beds")}
                    </span>
                    <span className={`font-data-heavy text-3xl font-bold flex items-center gap-2 ${getCapacityColor(h.availableIcuBeds)}`}>
                      <div className={`w-2 h-2 rounded-full ring-2 ${h.availableIcuBeds === 0 ? 'bg-error ring-error/30 animate-pulse' : 'bg-secondary ring-secondary/30'}`}></div>
                      {h.availableIcuBeds}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-end border-b border-white/5 pb-sm">
                    <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-xs">
                      <span className="material-symbols-outlined text-[16px]">cardiology</span> {t("ccu_beds")}
                    </span>
                    <span className="font-data-heavy text-2xl font-bold text-on-surface">
                      {Math.floor(Math.random() * 10)} {/* Mock CCU */}
                    </span>
                  </div>

                  <div className="flex justify-between items-end pb-sm">
                    <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-xs">
                      <span className="material-symbols-outlined text-[16px]">bed</span> {t("general")} {t("beds")}
                    </span>
                    <span className="font-data-heavy text-2xl font-bold text-on-surface">{h.availableGeneralBeds}</span>
                  </div>

                  <button 
                    onClick={() => router.push(`/hospital/${h.id}`)}
                    className={`mt-sm w-full py-2.5 rounded-lg font-bold transition-all flex items-center justify-center gap-xs ${
                      isBest 
                      ? "bg-primary-container text-on-primary-container hover:bg-primary-fixed shadow-[0_0_15px_rgba(0,210,255,0.4)]" 
                      : "border border-outline-variant text-on-surface hover:bg-surface-variant"
                    }`}
                  >
                    {isBest ? (
                      <><span className="material-symbols-outlined fill text-[18px]">route</span> {t("initiate_transfer")}</>
                    ) : (
                      <><span className="material-symbols-outlined text-[18px]">info</span> {t("view_details")}</>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </main>

      {/* Hospital Selection Modal */}
      <Modal 
        isOpen={isSelectorOpen.open} 
        onClose={() => setIsSelectorOpen({ open: false, index: -1 })} 
        title={t("select_facility_compare")}
      >
        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar flex flex-col gap-sm p-1">
          {hospitals.map(h => (
            <div 
              key={h.id}
              onClick={() => handleSelectHospital(h.id)}
              className="p-md rounded-lg bg-surface-container-low hover:bg-primary-container/20 border border-white/5 cursor-pointer transition-colors flex justify-between items-center group"
            >
              <div>
                <p className="font-bold text-on-surface group-hover:text-primary transition-colors">{h.name}</p>
                <p className="text-xs text-on-surface-variant">{h.district} {t("district")}</p>
              </div>
              <div className={`text-sm font-bold ${getCapacityColor(h.availableIcuBeds)}`}>
                {h.availableIcuBeds} {t("beds")}
              </div>
            </div>
          ))}
        </div>
      </Modal>
      
      <Footer />
    </>
  );
}
