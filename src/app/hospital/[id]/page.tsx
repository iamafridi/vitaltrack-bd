"use client";

import React, { useMemo } from "react";
import TopNavBar from "@/components/TopNavBar";
import Footer from "@/components/Footer";
import { hospitals } from "@/data/mockData";
import { notFound } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

export default function HospitalDetail({ params }: { params: Promise<{ id: string }> }) {
  const { t, language } = useLanguage();
  const resolvedParams = React.use(params);
  const hospital = useMemo(() => {
    return hospitals.find(h => h.id === resolvedParams.id);
  }, [resolvedParams.id]);

  if (!hospital) {
    notFound();
  }

  const icuOccupancy = Math.round(((hospital.totalIcuBeds - hospital.availableIcuBeds) / hospital.totalIcuBeds) * 100);
  const generalOccupancy = Math.round(((hospital.totalGeneralBeds - hospital.availableGeneralBeds) / hospital.totalGeneralBeds) * 100);

  return (
    <>
      <TopNavBar />
      
      {/* Main Content Canvas */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-gutter py-xl flex flex-col gap-xl">
        {/* Hero Section */}
        <section className="bg-surface-container/40 backdrop-blur-3xl rounded-xl p-xl flex flex-col md:flex-row justify-between items-start md:items-end gap-md relative overflow-hidden border border-white/5 shadow-2xl animate-in fade-in slide-in-from-top duration-500">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary-container/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex flex-col gap-sm z-10">
            <div className="flex items-center gap-sm">
              <span className="bg-surface-variant/50 text-on-surface-variant font-label-sm text-label-sm px-xs py-1 rounded backdrop-blur-md">{hospital.division} {t("division")}</span>
              {hospital.isEmergency && (
                <span className="bg-error-container/50 text-on-error-container font-label-sm text-label-sm px-xs py-1 rounded flex items-center gap-xs border border-error/30 backdrop-blur-md">
                  <span className="material-symbols-outlined text-[14px]">warning</span> {language === "en" ? "Emergency Priority" : "জরুরী অগ্রাধিকার"}
                </span>
              )}
            </div>
            <h1 className="font-display-xl text-display-xl text-primary-fixed m-0">{hospital.name}</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">{hospital.address}. {t("district")}: {hospital.district}.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-sm z-10 mt-md md:mt-0">
            <a href={`tel:${hospital.phone}`} className="bg-primary-container text-on-primary-container font-label-sm text-label-sm px-md py-sm rounded-lg flex items-center justify-center gap-xs hover:bg-primary transition-all shadow-lg hover:scale-105 active:scale-95">
              <span className="material-symbols-outlined fill" style={{ fontVariationSettings: "'FILL' 1" }}>call</span> {t("call_hospital")}
            </a>
            <button className="bg-surface-bright text-on-surface font-label-sm text-label-sm px-md py-sm rounded-lg flex items-center justify-center gap-xs border border-outline-variant hover:border-outline transition-all backdrop-blur-md hover:bg-surface-container-high">
              <span className="material-symbols-outlined">directions</span> {t("navigate")}
            </button>
          </div>
        </section>
        
        {/* Bento Grid: Beds & Trends */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-md">
          {/* Bed Categories Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-md">
            {/* ICU Card */}
            <div className={`bg-surface-container/60 backdrop-blur-[40px] rounded-xl p-md flex flex-col justify-between relative overflow-hidden border transition-all duration-500 ${hospital.availableIcuBeds === 0 ? 'border-error/50 shadow-[0_0_20px_rgba(255,100,100,0.1)]' : 'border-white/5'}`}>
              <div className="absolute top-0 right-0 p-sm">
                <div className={`w-14 h-14 rounded-full border-4 flex items-center justify-center ${hospital.availableIcuBeds === 0 ? 'border-error/20 border-t-error' : 'border-secondary/20 border-t-secondary'}`}>
                  <span className={`font-bold text-sm ${hospital.availableIcuBeds === 0 ? 'text-error' : 'text-secondary'}`}>{icuOccupancy}%</span>
                </div>
              </div>
              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface">{t("icu")} {language === "en" ? "Status" : "অবস্থা"}</h3>
                <p className={`font-label-sm text-label-sm mt-xs flex items-center gap-1 ${hospital.availableIcuBeds === 0 ? 'text-error' : 'text-secondary'}`}>
                  {hospital.availableIcuBeds === 0 ? (
                    <><span className="w-2 h-2 rounded-full bg-error animate-pulse"></span> {t("critical_shortage")}</>
                  ) : (
                    <><span className="w-2 h-2 rounded-full bg-secondary"></span> {t("operational")}</>
                  )}
                </p>
              </div>
              <div className="mt-lg">
                <div className="font-data-heavy text-4xl text-on-surface">{hospital.availableIcuBeds}<span className="text-xl text-on-surface-variant font-normal"> / {hospital.totalIcuBeds}</span></div>
                <p className="font-label-sm text-label-sm text-on-surface-variant uppercase mt-1 tracking-widest">{t("available")} {t("beds")}</p>
              </div>
            </div>
            
            {/* General Card */}
            <div className="bg-surface-container/60 backdrop-blur-[40px] rounded-xl p-md flex flex-col justify-between relative overflow-hidden border border-white/5">
              <div className="absolute top-0 right-0 p-sm">
                <div className="w-14 h-14 rounded-full border-4 border-primary/20 border-t-primary flex items-center justify-center">
                  <span className="font-bold text-sm text-primary">{generalOccupancy}%</span>
                </div>
              </div>
              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface">{t("general")} {language === "en" ? "Ward" : "ওয়ার্ড"}</h3>
                <p className="font-label-sm text-label-sm text-primary mt-xs">{language === "en" ? "Active Telemetry" : "সক্রিয় টেলিম্যাট্রি"}</p>
              </div>
              <div className="mt-lg">
                <div className="font-data-heavy text-4xl text-on-surface">{hospital.availableGeneralBeds}<span className="text-xl text-on-surface-variant font-normal"> / {hospital.totalGeneralBeds}</span></div>
                <p className="font-label-sm text-label-sm text-on-surface-variant uppercase mt-1 tracking-widest">{t("available")} {t("beds")}</p>
              </div>
            </div>
            
            {/* Oxygen Status Card (Mock) */}
            <div className="bg-surface-container/60 backdrop-blur-[40px] rounded-xl p-md flex flex-col justify-between relative overflow-hidden border border-white/5">
              <div className="absolute top-0 right-0 p-sm">
                <span className="material-symbols-outlined text-secondary text-4xl animate-pulse">air</span>
              </div>
              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface">{t("oxygen")}</h3>
                <p className="font-label-sm text-label-sm text-secondary mt-xs">{language === "en" ? "Supply Stable" : "সরবরাহ স্থিতিশীল"}</p>
              </div>
              <div className="mt-lg">
                <div className="font-data-heavy text-4xl text-on-surface">94<span className="text-xl text-on-surface-variant font-normal">%</span></div>
                <p className="font-label-sm text-label-sm text-on-surface-variant uppercase mt-1 tracking-widest">{t("reserve_level")}</p>
              </div>
            </div>
          </div>
          
          {/* Trend Chart Area */}
          <div className="flex flex-col gap-md">
            <div className="bg-surface-container/60 backdrop-blur-[40px] rounded-xl p-md flex flex-col border border-white/5 shadow-lg">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">{t("occupancy_trend")}</h3>
              <p className="font-label-sm text-label-sm text-on-surface-variant mb-md">{language === "en" ? "7-Day normalized ICU utilization" : "৭-দিনের স্বাভাবিক আইসিইউ ব্যবহার"}</p>
              
              <div className="h-[200px] flex items-end justify-between gap-1 relative pt-lg border-b border-l border-white/10 pb-2 pl-2">
                {(hospital.occupancyHistory || []).map((val: number, i: number) => {
                  const height = (val / 100) * 100;
                  const isHigh = val > 90;
                  return (
                    <div 
                      key={i} 
                      className={`w-full transition-all duration-700 rounded-t-sm group relative ${isHigh ? 'bg-error/40 hover:bg-error/60' : 'bg-primary/30 hover:bg-primary/50'}`} 
                      style={{ height: `${height}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-container-high px-1 rounded text-[10px] z-10 border border-white/10">
                        {val}%
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-[10px] text-on-surface-variant">{language === "en" ? "7 Days Ago" : "৭ দিন আগে"}</span>
                <span className="text-[10px] text-primary font-bold">{language === "en" ? "Today" : "আজ"}</span>
              </div>
            </div>
            
            {/* Contact Card */}
            <div className="bg-surface-container/60 backdrop-blur-[40px] rounded-xl p-md border border-white/5 shadow-lg">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-md">{t("contact_telemetry")}</h3>
              <div className="flex flex-col gap-md">
                <div className="flex items-start gap-sm">
                  <span className="material-symbols-outlined text-primary-fixed-dim">location_on</span>
                  <span className="font-body-md text-on-surface-variant text-sm leading-relaxed">{hospital.address}</span>
                </div>
                <div className="flex items-center gap-sm">
                  <span className="material-symbols-outlined text-primary-fixed-dim">call</span>
                  <span className="font-body-md text-on-surface-variant text-sm">{hospital.phone}</span>
                </div>
                <div className="flex items-center gap-sm">
                  <span className="material-symbols-outlined text-primary-fixed-dim">mail</span>
                  <span className="font-body-md text-on-surface-variant text-sm">info@{hospital.name.toLowerCase().replace(/ /g, "")}.gov.bd</span>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Action Area */}
        <section className="flex flex-col md:flex-row justify-center gap-md mt-md">
          <button className="text-on-surface font-label-sm text-label-sm px-lg py-sm rounded-lg border border-white/10 hover:bg-white/5 transition-all flex items-center justify-center gap-xs backdrop-blur-md">
            <span className="material-symbols-outlined text-[20px]">report</span> {t("report_inaccuracy")}
          </button>
          <button className="text-secondary-fixed text-secondary font-label-sm text-label-sm px-lg py-sm rounded-lg border border-secondary/30 hover:bg-secondary/10 transition-all flex items-center justify-center gap-xs backdrop-blur-md">
            <span className="material-symbols-outlined text-[20px]">share</span> {t("share_analytics")}
          </button>
        </section>
      </main>
      
      <Footer />
    </>
  );
}
