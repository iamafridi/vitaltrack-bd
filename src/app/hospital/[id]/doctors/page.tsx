"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import TopNavBar from "@/components/TopNavBar";
import Modal from "@/components/Modal";

export default function DoctorListPage() {
  const { id } = useParams();
  const { t, language } = useLanguage();
  const router = useRouter();
  
  const [hospital, setHospital] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);

  useEffect(() => {
    const fetchHospitalData = async () => {
      setLoading(true);
      try {
        // Fetch hospital to get its name and basic info
        const hRes = await fetch(`/api/hospitals?id=${id}`);
        const hData = await hRes.json();
        // The API returns an array for the list, so we find the specific one
        const currentHospital = Array.isArray(hData) ? hData.find(h => h.id === id) : hData;
        setHospital(currentHospital);

        // Fetch doctors for this hospital
        const dRes = await fetch(`/api/doctors?hospitalId=${id}`);
        const dData = await dRes.json();
        if (Array.isArray(dData)) setDoctors(dData);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHospitalData();
  }, [id]);

  const departments = Array.from(new Set(doctors.map(d => d.department)));

  const filteredDoctors = doctors.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         d.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === "All" || d.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <TopNavBar />
      
      <main className="max-w-7xl mx-auto px-gutter py-xl">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-xs text-on-surface-variant hover:text-primary mb-lg transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          {language === "en" ? "Back to Hospital" : "হাসপাতালে ফিরে যান"}
        </button>

        <header className="mb-2xl">
          <h1 className="text-display-md font-black text-on-background mb-xs">
            {hospital?.name}
          </h1>
          <p className="text-on-surface-variant flex items-center gap-xs">
            <span className="material-symbols-outlined text-[18px]">medical_services</span>
            {language === "en" ? "Medical Specialists & Doctors" : "বিশেষজ্ঞ চিকিৎসক ও ডাক্তারগণ"}
          </p>
        </header>

        {/* Search & Filter */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-md mb-2xl">
          <div className="md:col-span-2 relative flex items-center">
            <span className="material-symbols-outlined absolute left-md text-on-surface-variant">search</span>
            <input 
              type="text" 
              placeholder={language === "en" ? "Search by name or department..." : "নাম বা বিভাগ দিয়ে খুঁজুন..."}
              className="w-full bg-surface-container-high border border-outline-variant rounded-xl pl-xl pr-md py-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select 
            className="bg-surface-container-high border border-outline-variant rounded-xl px-md py-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            <option value="All">{language === "en" ? "All Departments" : "সব বিভাগ"}</option>
            {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
          </select>
        </section>

        {/* Doctor Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
          {filteredDoctors.map((doc, idx) => (
            <div 
              key={idx}
              className="bg-surface-container border border-outline-variant rounded-2xl p-lg flex flex-col hover:border-primary/30 hover:shadow-lg transition-all group"
            >
              <div className="flex justify-between items-start mb-md">
                <div>
                  <h3 className="text-headline-sm font-bold text-on-surface group-hover:text-primary transition-colors">{doc.name}</h3>
                  <span className="inline-block bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 uppercase tracking-wider">
                    {doc.department}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-secondary font-bold">
                  <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  {doc.rating}
                </div>
              </div>
              
              <p className="text-sm text-on-surface-variant line-clamp-2 mb-lg flex-grow">
                {doc.education}
              </p>

              <button 
                onClick={() => setSelectedDoctor(doc)}
                className="w-full bg-surface-container-highest text-on-surface py-sm rounded-xl font-bold flex items-center justify-center gap-xs hover:bg-primary hover:text-on-primary transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                {language === "en" ? "Appointment Info" : "অ্যাপয়েন্টমেন্ট তথ্য"}
              </button>
            </div>
          ))}

          {filteredDoctors.length === 0 && (
            <div className="col-span-full py-2xl text-center bg-surface-container/20 rounded-3xl border-2 border-dashed border-outline-variant">
              <span className="material-symbols-outlined text-[48px] text-outline-variant mb-md">person_search</span>
              <p className="text-on-surface-variant font-medium">
                {language === "en" ? "No doctors found matching your criteria." : "আপনার খোঁজা অনুযায়ী কোনো ডাক্তার পাওয়া যায়নি।"}
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Doctor Detail Modal */}
      <Modal 
        isOpen={!!selectedDoctor} 
        onClose={() => setSelectedDoctor(null)} 
        title={selectedDoctor?.name || ""}
      >
        {selectedDoctor && (
          <div className="flex flex-col gap-lg">
            <div>
              <span className="text-primary font-bold text-xs uppercase tracking-widest block mb-1">{selectedDoctor.department}</span>
              <p className="text-on-surface-variant text-sm font-medium">{selectedDoctor.education}</p>
            </div>

            <div className="bg-surface-container-low p-md rounded-xl border border-outline-variant">
              <h4 className="font-bold text-sm mb-xs flex items-center gap-xs">
                <span className="material-symbols-outlined text-[18px]">info</span>
                {language === "en" ? "Professional Bio" : "পেশাদারী পরিচিতি"}
              </h4>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {selectedDoctor.bio}
              </p>
            </div>

            <div>
              <h4 className="font-bold text-sm mb-sm flex items-center gap-xs">
                <span className="material-symbols-outlined text-[18px]">home_health</span>
                {language === "en" ? "Chambers & Contact" : "চেম্বার এবং যোগাযোগ"}
              </h4>
              <div className="flex flex-col gap-sm">
                {selectedDoctor.chambers.map((chamber: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center bg-background p-sm rounded-lg border border-outline-variant group/chamber">
                    <div>
                      <p className="font-bold text-xs">{chamber.name}</p>
                    </div>
                    <a 
                      href={`tel:${chamber.contact}`}
                      className="bg-secondary/10 text-secondary hover:bg-secondary hover:text-on-secondary px-3 py-1 rounded-full text-xs font-bold flex items-center gap-xs transition-all"
                    >
                      <span className="material-symbols-outlined text-[14px]">call</span>
                      {chamber.contact}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
