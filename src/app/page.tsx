"use client";

import React, { useState, useEffect, useMemo } from "react";
import TopNavBar from "@/components/TopNavBar";
import Footer from "@/components/Footer";
import StatCard from "@/components/StatCard";
import HospitalCard from "@/components/HospitalCard";
import Modal from "@/components/Modal";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

export default function Home() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState("All Districts");
  const [icuOnly, setIcuOnly] = useState(false);

  useEffect(() => {
    const fetchHospitals = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/hospitals");
        const data = await res.json();
        if (Array.isArray(data)) setHospitals(data);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHospitals();
  }, []);

  // Modal State
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedHospital, setSelectedHospital] = useState<any | null>(null);

  // Filtered Hospitals
  const filteredHospitals = useMemo(() => {
    return hospitals.filter(h => {
      const matchesSearch = h.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            h.district.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDistrict = selectedDistrict === "All Districts" || h.division === selectedDistrict;
      const matchesIcu = !icuOnly || h.availableIcuBeds > 0;
      return matchesSearch && matchesDistrict && matchesIcu;
    });
  }, [hospitals, searchQuery, selectedDistrict, icuOnly]);

  const searchSuggestions = useMemo(() => {
    if (searchQuery.length < 2) return [];
    return hospitals.filter(h => 
      h.name.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 5);
  }, [hospitals, searchQuery]);

  const criticalHospitals = hospitals.filter(h => h.availableIcuBeds === 0);
  const totalIcuBeds = hospitals.reduce((acc, h) => acc + h.availableIcuBeds, 0);
  const divisions = Array.from(new Set(hospitals.map(h => h.division)));

  const handleHospitalClick = (hospital: any) => {
    setSelectedHospital(hospital);
    setActiveModal("hospital_detail");
  };

  return (
    <>
      <TopNavBar />
      <main className="flex-grow relative w-full overflow-hidden">
        <div className="absolute inset-0 pointer-events-none z-0" style={{ background: "radial-gradient(circle at 50% 0%, rgba(0,210,255,0.05) 0%, transparent 70%)" }}></div>
        <div className="max-w-7xl mx-auto px-gutter py-xl relative z-10">
          
          <section className="text-center mb-xl">
            <h1 className="font-display-xl text-display-xl md:text-[64px] text-on-background mb-sm animate-in fade-in slide-in-from-top duration-700">
              {language === "en" ? "Know Before You " : "যাওয়ার আগে "}<span className="text-primary">{language === "en" ? "Go" : "জানুন"}</span>
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto animate-in fade-in slide-in-from-top duration-1000">
              {language === "en" 
                ? "Real-time intensive care unit and hospital bed availability across Bangladesh. Powered by DGHS live data streams."
                : "সারা বাংলাদেশে রিয়েল-টাইম ইনটেনসিভ কেয়ার ইউনিট এবং হাসপাতালের বেড প্রাপ্যতা। ডিজিএইচএস লাইভ ডেটা স্ট্রিম দ্বারা চালিত।"}
            </p>
          </section>

          <section className="max-w-4xl mx-auto mb-xl relative z-50">
            <div className="bg-surface-container/60 backdrop-blur-[40px] border border-white/10 p-sm rounded-xl flex flex-col md:flex-row gap-sm items-center shadow-lg">
              <div className="flex-grow relative flex items-center bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs w-full focus-within:border-primary-container focus-within:ring-1 focus-within:ring-primary-container transition-all">
                <span className="material-symbols-outlined text-on-surface-variant mr-xs">search</span>
                <input 
                  className="bg-transparent border-none focus:ring-0 text-body-md font-body-md text-on-background w-full placeholder:text-on-surface-variant/50 outline-none" 
                  placeholder={t("search_placeholder")} 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                />
                
                {showSuggestions && searchSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 w-full mt-2 bg-surface-container-high border border-white/10 rounded-xl shadow-2xl overflow-hidden z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
                    {searchSuggestions.map(h => (
                      <button 
                        key={h.id}
                        onClick={() => {
                          handleHospitalClick(h);
                          setSearchQuery("");
                          setShowSuggestions(false);
                        }}
                        className="w-full text-left px-md py-sm hover:bg-surface-container-highest flex items-center justify-between border-b border-white/5 last:border-none transition-colors"
                      >
                        <div>
                          <p className="font-bold text-on-surface">{h.name}</p>
                          <p className="text-xs text-on-surface-variant">{h.district}</p>
                        </div>
                        <span className={`text-xs font-bold ${h.availableIcuBeds > 0 ? 'text-secondary' : 'text-error'}`}>
                          {h.availableIcuBeds} {t("icu")} {t("beds")}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-sm w-full md:w-auto">
                <select 
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-body-md font-body-md text-on-background focus:border-primary-container focus:ring-1 focus:ring-primary-container appearance-none w-full md:w-48 outline-none cursor-pointer"
                >
                  <option value="All Districts">{t("all_districts")}</option>
                  {divisions.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <label className="flex items-center gap-xs cursor-pointer bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs whitespace-nowrap hover:bg-surface-container-high transition-colors">
                  <input 
                    className="rounded bg-background border-outline-variant text-primary-container focus:ring-primary-container focus:ring-offset-background w-4 h-4" 
                    type="checkbox" 
                    checked={icuOnly}
                    onChange={(e) => setIcuOnly(e.target.checked)}
                  />
                  <span className="font-label-sm text-label-sm text-on-background">{t("icu_only")}</span>
                </label>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-2 md:grid-cols-4 gap-md mb-xl">
            <StatCard 
              label={t("total_hospitals")} 
              value={hospitals.length} 
              color="primary" 
              onClick={() => setActiveModal("total_hospitals")}
            />
            <StatCard 
              label={t("available_icu")} 
              value={totalIcuBeds} 
              color="secondary" 
              onClick={() => setActiveModal("icu_beds")}
            />
            <StatCard 
              label={t("critical_hospitals")} 
              value={criticalHospitals.length} 
              color="error" 
              isCritical 
              onClick={() => setActiveModal("critical_hospitals")}
            />
            <StatCard 
              label={t("divisions_covered")} 
              value={divisions.length} 
              color="tertiary" 
              onClick={() => setActiveModal("divisions")}
            />
          </section>

          <section className="mb-2xl">
            <div className="flex items-center justify-between mb-lg">
              <h2 className="font-headline-md text-headline-md text-on-background">
                {language === "en" ? "Nearby Facilities" : "নিকটস্থ সুবিধাসমূহ"}
                <span className="ml-sm px-2 py-0.5 bg-primary/10 text-primary text-sm rounded-full align-middle">
                  {filteredHospitals.length}
                </span>
              </h2>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="bg-surface-container/40 h-[200px] rounded-xl animate-pulse border border-outline-variant" />
                ))}
              </div>
            ) : filteredHospitals.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
                {filteredHospitals.map((h) => (
                  <HospitalCard
                    key={h.id}
                    id={h.id}
                    name={h.name}
                    location={h.district}
                    availableBeds={h.availableIcuBeds}
                    totalBeds={h.totalIcuBeds}
                    imageUrl={h.imageUrl}
                    googleMapsUrl={h.googleMapsUrl}
                    onClick={() => handleHospitalClick(h)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-2xl bg-surface-container/20 rounded-3xl border-2 border-dashed border-outline-variant">
                <span className="material-symbols-outlined text-outline-variant text-[64px] mb-md">sentiment_dissatisfied</span>
                <h3 className="text-xl font-bold text-on-surface-variant">{t("no_hospitals_found")}</h3>
                <p className="text-on-surface-variant/60 mt-xs">Try adjusting your filters or search query.</p>
              </div>
            )}
          </section>
        </div>
      </main>
      
      <Modal 
        isOpen={activeModal === "total_hospitals"} 
        onClose={() => setActiveModal(null)} 
        title={t("total_hospitals")}
      >
        <div className="flex flex-col gap-sm">
          {hospitals.map(h => (
            <div key={h.id} className="flex items-center justify-between p-sm bg-surface-container-low rounded-lg border border-white/5">
              <div>
                <p className="font-bold">{h.name}</p>
                <p className="text-xs text-on-surface-variant">{h.district}</p>
              </div>
              <button 
                onClick={() => handleHospitalClick(h)}
                className="text-primary-container font-label-sm text-label-sm hover:underline"
              >
                {t("view_details")}
              </button>
            </div>
          ))}
        </div>
      </Modal>

      <Modal 
        isOpen={activeModal === "icu_beds"} 
        onClose={() => setActiveModal(null)} 
        title={t("available_icu")}
      >
        <div className="flex flex-col gap-sm">
          {hospitals.filter(h => h.availableIcuBeds > 0).map(h => (
            <div key={h.id} className="flex items-center justify-between p-sm bg-surface-container-low rounded-lg border border-white/5">
              <div>
                <p className="font-bold">{h.name}</p>
                <p className="text-xs text-on-surface-variant">{h.availableIcuBeds} {t("beds")} {t("available")}</p>
              </div>
              <button 
                onClick={() => handleHospitalClick(h)}
                className="bg-secondary/10 text-secondary px-sm py-1 rounded text-xs font-bold"
              >
                Reserve/Info
              </button>
            </div>
          ))}
        </div>
      </Modal>

      <Modal 
        isOpen={activeModal === "critical_hospitals"} 
        onClose={() => setActiveModal(null)} 
        title={t("critical_shortage")}
      >
        <div className="flex flex-col gap-sm">
          {criticalHospitals.map(h => (
            <div key={h.id} className="flex items-center justify-between p-sm bg-error/5 rounded-lg border border-error/20">
              <div>
                <p className="font-bold text-error">{h.name}</p>
                <p className="text-xs text-on-surface-variant">0 ICU Beds Available</p>
              </div>
              <button 
                onClick={() => handleHospitalClick(h)}
                className="text-error font-label-sm text-label-sm hover:underline"
              >
                {language === "en" ? "Alternative Facilities" : "বিকল্প সুবিধা"}
              </button>
            </div>
          ))}
        </div>
      </Modal>

      <Modal 
        isOpen={activeModal === "divisions"} 
        onClose={() => setActiveModal(null)} 
        title={language === "en" ? "Coverage Area" : "কভারেজ এলাকা"}
      >
        <div className="grid grid-cols-2 gap-sm">
          {divisions.map(d => (
            <div key={d} className="p-md bg-surface-container-low rounded-lg border border-white/5 text-center">
              <p className="font-bold">{d}</p>
              <p className="text-xs text-on-surface-variant">
                {hospitals.filter(h => h.division === d).length} {t("total_hospitals")}
              </p>
            </div>
          ))}
        </div>
      </Modal>

      <Modal 
        isOpen={activeModal === "hospital_detail" && selectedHospital !== null} 
        onClose={() => setActiveModal(null)} 
        title={selectedHospital?.name || t("hospital_detail")}
      >
        {selectedHospital && (
          <div className="flex flex-col gap-md">
            <div className="grid grid-cols-2 gap-md">
              <div className="p-sm bg-surface-container-highest rounded-lg text-center">
                <p className="text-xs text-on-surface-variant uppercase">{t("icu")} {t("available")}</p>
                <p className={`text-2xl font-bold ${selectedHospital.availableIcuBeds > 0 ? 'text-secondary' : 'text-error'}`}>
                  {selectedHospital.availableIcuBeds} / {selectedHospital.totalIcuBeds}
                </p>
              </div>
              <div className="p-sm bg-surface-container-highest rounded-lg text-center">
                <p className="text-xs text-on-surface-variant uppercase">{t("general")} {t("beds")}</p>
                <p className="text-2xl font-bold text-primary">
                  {selectedHospital.availableGeneralBeds} / {selectedHospital.totalGeneralBeds}
                </p>
              </div>
            </div>
            
            <div className="space-y-sm">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary">location_on</span>
                <p className="text-sm">{selectedHospital.address}</p>
              </div>
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary">call</span>
                <p className="text-sm">{selectedHospital.phone}</p>
              </div>
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary">emergency</span>
                <p className="text-sm font-bold">{selectedHospital.isEmergency ? (language === "en" ? "24/7 Emergency Service Active" : "২৪/৭ জরুরী পরিষেবা চালু") : (language === "en" ? "No Emergency Support" : "কোন জরুরী পরিষেবা নেই")}</p>
              </div>
            </div>

            <button 
              onClick={() => router.push(`/hospital/${selectedHospital.id}`)}
              className="w-full bg-primary-container text-on-primary-container py-sm rounded-lg font-bold hover:bg-primary-fixed transition-colors flex items-center justify-center gap-xs"
            >
              <span className="material-symbols-outlined text-[20px]">analytics</span>
              {language === "en" ? "View Full Analytics" : "পূর্ণাঙ্গ বিশ্লেষণ দেখুন"}
            </button>
          </div>
        )}
      </Modal>

      <Footer />
    </>
  );
}
