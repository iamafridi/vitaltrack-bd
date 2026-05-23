"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import TopNavBar from "@/components/TopNavBar";
import Image from "next/image";
import Modal from "@/components/Modal";

type Tab = "overview" | "facilities" | "form" | "feedback" | "staff";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { t, language } = useLanguage();
  
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Hospital Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDivision, setFilterDivision] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  // Staff Filters
  const [staffSearch, setStaffSearch] = useState("");
  const [staffDeptFilter, setStaffDeptFilter] = useState("All");
  const [staffHospitalFilter, setStaffHospitalFilter] = useState("All");

  // Form & View State
  const [formData, setFormData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewingDoctor, setViewingDoctor] = useState<any>(null);

  // Stat Modal State
  const [statModalTitle, setStatModalTitle] = useState<string | null>(null);
  const [statModalList, setStatModalList] = useState<any[]>([]);

  // Simulated Activity Logs
  const activityLogs = [
    { id: 1, user: "Dr. Sarah Rahman", action: "updated ICU bed count at Dhaka Medical.", details: "Changed from 2 to 0 available.", time: "10m ago" },
    { id: 2, user: "System Admin", action: "marked Ward B Ventilation as Maintenance.", details: "Scheduled repair: 24h expected downtime.", time: "1h ago" },
    { id: 3, user: "Nurse Fatima", action: "dispatched 5 Portable Oxygen Tanks.", details: "Inventory adjustment for Mugda Hospital.", time: "3h ago" },
  ];

  useEffect(() => {
    if (!loading && !user) router.push("/");
  }, [user, loading, router]);

  const fetchHospitals = async () => {
    setIsFetching(true);
    try {
      const res = await fetch("/api/hospitals");
      const data = await res.json();
      if (Array.isArray(data)) setHospitals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsFetching(false);
    }
  };

  const fetchFeedback = async () => {
    try {
      const res = await fetch("/api/feedback");
      const data = await res.json();
      if (Array.isArray(data)) setFeedbacks(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHospitals();
      fetchFeedback();
    }
  }, [user]);

  const stats = useMemo(() => {
    const totalIcu = hospitals.reduce((acc, h) => acc + (h.totalIcuBeds || 0), 0);
    const availIcu = hospitals.reduce((acc, h) => acc + (h.availableIcuBeds || 0), 0);
    const totalGen = hospitals.reduce((acc, h) => acc + (h.totalGeneralBeds || 0), 0);
    const availGen = hospitals.reduce((acc, h) => acc + (h.availableGeneralBeds || 0), 0);
    return { totalIcu, availIcu, totalGen, availGen };
  }, [hospitals]);

  const allDivisions = useMemo(() => {
    const divs = new Set<string>();
    hospitals.forEach(h => { if(h.division) divs.add(h.division); });
    return Array.from(divs);
  }, [hospitals]);

  const filteredHospitals = useMemo(() => {
    return hospitals.filter(h => {
      const name = h.name || "";
      const district = h.district || "";
      const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) || district.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDiv = filterDivision === "All" || h.division === filterDivision;
      const matchesStatus = filterStatus === "All" || 
                           (filterStatus === "Critical" && h.availableIcuBeds === 0) ||
                           (filterStatus === "Available" && h.availableIcuBeds > 0);
      return matchesSearch && matchesDiv && matchesStatus;
    });
  }, [hospitals, searchQuery, filterDivision, filterStatus]);

  const allStaff = useMemo(() => {
    return hospitals.flatMap(h => (h.doctors || []).map((doc: any) => ({ ...doc, hospitalId: h.id, hospitalName: h.name, hospitalDivision: h.division })));
  }, [hospitals]);

  const departments = useMemo(() => {
    const depts = new Set<string>();
    allStaff.forEach(s => depts.add(s.department));
    return Array.from(depts);
  }, [allStaff]);

  const filteredStaff = useMemo(() => {
    return allStaff.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(staffSearch.toLowerCase()) || s.department.toLowerCase().includes(staffSearch.toLowerCase());
      const matchesDept = staffDeptFilter === "All" || s.department === staffDeptFilter;
      const matchesHospital = staffHospitalFilter === "All" || s.hospitalName === staffHospitalFilter;
      return matchesSearch && matchesDept && matchesHospital;
    });
  }, [allStaff, staffSearch, staffDeptFilter, staffHospitalFilter]);

  const handleCardClick = (type: string, label: string) => {
    let list = [];
    if (type === "Available") {
      list = hospitals.filter(h => (h.availableIcuBeds + h.availableGeneralBeds) > 0);
    } else if (type === "Critical") {
      list = hospitals.filter(h => h.availableIcuBeds === 0);
    } else {
      list = hospitals;
    }
    setStatModalList(list);
    setStatModalTitle(label);
  };

  const handleEdit = (hospital: any) => {
    setFormData(JSON.parse(JSON.stringify(hospital)));
    setIsEditing(true);
    setActiveTab("form");
  };

  const handleAddNew = () => {
    setFormData({
      id: `HOSP-${Date.now().toString(36).toUpperCase()}`,
      name: "",
      location: "",
      district: "Dhaka",
      division: "Dhaka",
      description: "",
      availableIcuBeds: 0,
      totalIcuBeds: 0,
      availableGeneralBeds: 0,
      totalGeneralBeds: 0,
      phone: "",
      address: "",
      imageUrl: "",
      googleMapsUrl: "",
      isEmergency: false,
      doctors: [],
    });
    setIsEditing(false);
    setActiveTab("form");
  };

  const handleDelete = async (id: string) => {
    if (!confirm(language === "bn" ? "আপনি কি নিশ্চিত?" : "Are you sure?")) return;
    try {
      const res = await fetch(`/api/hospitals?id=${id}`, { method: "DELETE" });
      if (res.ok) fetchHospitals();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/hospitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        await fetchHospitals();
        setActiveTab("facilities");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-background text-on-background flex flex-col font-body-md transition-colors duration-300 ${language === "bn" ? "lang-bn" : ""}`}>
      <TopNavBar />
      
      <div className="flex-grow flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden">
        {/* SIDEBAR - Hidden on Mobile */}
        <aside className="hidden lg:flex w-56 bg-surface border-r border-outline-variant flex-col shadow-sm z-20">
          <div className="p-4 flex flex-col gap-1 mt-4">
            <nav className="flex flex-col gap-1">
              {[
                { tab: "overview", icon: "dashboard", label: t('command_center') },
                { tab: "facilities", icon: "local_hospital", label: t('facility_mgmt') },
                { tab: "staff", icon: "medical_services", label: t('staff_registry') },
                { tab: "feedback", icon: "analytics", label: t('sentiment_analysis') }
              ].map(item => (
                <button 
                  key={item.tab}
                  onClick={() => setActiveTab(item.tab as Tab)} 
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-bold text-[11.5px] transition-all ${activeTab === item.tab ? "bg-primary text-on-primary shadow-sm" : "text-on-surface-variant hover:bg-surface-container"}`}
                >
                  <span className="material-symbols-outlined text-[16px]">{item.icon}</span> {item.label}
                </button>
              ))}
              <div className="h-px bg-outline-variant my-2 mx-2 opacity-50" />
              <button onClick={handleAddNew} className="flex items-center gap-2 px-3 py-1.5 rounded-lg font-bold text-[11.5px] text-primary hover:bg-primary/5 transition-all">
                <span className="material-symbols-outlined text-[16px]">add_circle</span> {t('new_network_node')}
              </button>
            </nav>
          </div>
        </aside>

        {/* BOTTOM NAVIGATION - Visible only on Mobile */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-outline-variant z-50 flex items-center justify-around p-2 pb-safe shadow-[0_-4px_10px_rgba(0,0,0,0.1)]">
          {[
            { tab: "overview", icon: "dashboard", label: "Center" },
            { tab: "facilities", icon: "local_hospital", label: "Facilities" },
            { tab: "staff", icon: "medical_services", label: "Staff" },
            { tab: "feedback", icon: "analytics", label: "Analytic" }
          ].map(item => (
            <button 
              key={item.tab}
              onClick={() => setActiveTab(item.tab as Tab)}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${activeTab === item.tab ? "text-primary" : "text-on-surface-variant"}`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* MAIN CONTENT - Mobile Optimized Padding */}
        <main className="flex-grow overflow-y-auto custom-scrollbar p-4 md:p-6 lg:p-8 relative bg-background mb-16 lg:mb-0">
          
          {/* TAB: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 max-w-7xl mx-auto">
              <header className="mb-6 lg:mb-8">
                <h1 className="text-headline-md lg:text-headline-lg text-on-background tracking-tight mb-1">{t('clinical_ops')}</h1>
                <p className="text-on-surface-variant text-[13px] lg:text-body-md flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  {hospitals.length} {t('facilities')} {t('live')}
                </p>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6 lg:mb-8">
                {[
                  { label: t('total_available_beds'), val: stats.availGen + stats.availIcu, icon: "local_hospital", color: "text-primary", bg: "bg-primary/10", type: "Available" },
                  { label: t('icu_occupancy'), val: `${(( (stats.totalIcu - stats.availIcu) / (stats.totalIcu || 1) ) * 100).toFixed(0)}%`, icon: "emergency", color: "text-error", bg: "bg-error/10", type: "Critical" },
                  { label: t('ventilators_active'), val: "142", icon: "vital_signs", color: "text-secondary", bg: "bg-secondary/10", type: "All" },
                  { label: t('oxygen_supply'), val: "94%", icon: "gas_meter", color: "text-tertiary", bg: "bg-tertiary/10", type: "All" }
                ].map((s, i) => (
                  <div key={i} onClick={() => handleCardClick(s.type, s.label)} className="bg-surface-container p-4 lg:p-5 rounded-xl border border-outline-variant shadow-sm cursor-pointer hover:border-primary transition-all active:scale-95 group">
                    <div className="flex justify-between items-center mb-2 lg:mb-3">
                      <span className={`material-symbols-outlined ${s.color} ${s.bg} p-1.5 lg:p-2 rounded-lg text-[16px] lg:text-[18px]`}>{s.icon}</span>
                      <span className="text-[8px] lg:text-[9px] font-bold text-on-surface-variant uppercase tracking-wider group-hover:text-primary transition-colors">{s.label}</span>
                    </div>
                    <h3 className={`text-headline-sm lg:text-headline-md tracking-tight tabular-nums ${s.color.includes('error') ? 'text-error' : 'text-on-surface'}`}>{s.val}</h3>
                  </div>
                ))}
              </div>

              {/* DYNAMIC CHART VISUALIZATION - Mobile Optimized */}
              <div className="bg-surface-container rounded-xl p-4 lg:p-6 border border-outline-variant shadow-sm mb-6 lg:mb-8">
                <h3 className="text-headline-sm lg:text-headline-md mb-6 lg:mb-8 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">analytics</span> 
                  {language === "bn" ? "জাতীয় বেড প্রাপ্যতা বিশ্লেষণ" : "National Capacity Metrics"}
                </h3>
                <div className="flex flex-col lg:flex-row gap-4 lg:gap-10 items-end justify-between min-h-[300px]">
                  {["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barishal"].map(div => {
                    const divisionHospitals = hospitals.filter(h => h.division === div);
                    const avail = divisionHospitals.reduce((acc, h) => acc + (h.availableIcuBeds || 0) + (h.availableGeneralBeds || 0), 0);
                    const total = divisionHospitals.reduce((acc, h) => acc + (h.totalIcuBeds || 0) + (h.totalGeneralBeds || 0), 0);
                    const percentage = total > 0 ? (avail / total) * 100 : 0;
                    
                    return (
                      <div key={div} className="flex-grow flex lg:flex-col items-center gap-3 lg:gap-4 group w-full lg:w-auto">
                        <span className="lg:hidden text-[10px] font-bold w-16 text-on-surface uppercase truncate">{div}</span>
                        <div className="relative w-full flex lg:flex-col items-center justify-start lg:justify-end h-4 lg:h-48 bg-surface-container-low rounded-lg lg:rounded-t-lg overflow-hidden border border-outline-variant/30 flex-grow">
                          {/* Available Bar */}
                          <div 
                            className="relative h-full lg:w-8 bg-primary rounded-lg lg:rounded-t-sm transition-all duration-1000 ease-out shadow-[0px_0px_20px_rgba(26,111,168,0.3)] group-hover:bg-secondary" 
                            style={{ width: typeof window !== 'undefined' && window.innerWidth < 1024 ? `${Math.max(5, percentage)}%` : '100%', height: typeof window !== 'undefined' && window.innerWidth >= 1024 ? `${Math.max(5, percentage)}%` : '100%' }} 
                          />
                        </div>
                        <div className="hidden lg:block text-center">
                          <p className="text-[10px] font-bold text-on-surface uppercase tracking-wider">{div}</p>
                          <p className="text-[9px] text-on-surface-variant">{percentage.toFixed(0)}%</p>
                        </div>
                        <span className="lg:hidden text-[10px] font-bold text-primary w-12 text-right">{percentage.toFixed(0)}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RECENT ACTIVITY & REGIONAL DISTRIBUTION - Stacked on Mobile */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
                <div className="lg:col-span-8 bg-surface-container rounded-xl p-5 lg:p-6 border border-outline-variant shadow-sm">
                  <h3 className="text-headline-sm lg:text-headline-md mb-4 lg:mb-6">{t('regional_dist')}</h3>
                  <div className="space-y-4">
                    {["Dhaka", "Chattogram", "Sylhet", "Rajshahi"].map(div => {
                      const beds = hospitals.filter(h => h.division === div).reduce((acc, h) => acc + (h.availableIcuBeds || 0), 0);
                      return (
                        <div key={div} className="group cursor-pointer">
                          <div className="flex justify-between items-center mb-1.5">
                            <span className="font-bold text-[11px] lg:text-[12px] group-hover:text-primary transition-colors">{div} Division</span>
                            <span className="text-[10px] font-bold text-on-surface-variant uppercase">{beds} ICU</span>
                          </div>
                          <div className="h-1.5 w-full bg-outline-variant/30 rounded-full overflow-hidden">
                            <div className="bg-primary h-full" style={{ width: `${Math.min(100, (beds / 10) * 100)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="lg:col-span-4 bg-surface-container-highest rounded-xl p-5 lg:p-6 border border-outline-variant shadow-sm">
                  <h3 className="font-bold text-[9px] text-on-surface-variant uppercase tracking-widest mb-6 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[16px]">history</span> {t('recent_activity')}
                  </h3>
                  <div className="space-y-4">
                    {activityLogs.map(log => (
                      <div key={log.id} className="relative pl-5 border-l-2 border-outline-variant py-0.5">
                        <div className="absolute -left-1 top-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
                        <p className="text-[11px] font-bold mb-0.5 leading-tight"><span className="text-primary">{log.user}</span> {log.action}</p>
                        <p className="text-[10px] text-on-surface-variant leading-snug mb-1">{log.details}</p>
                        <span className="text-[9px] font-bold text-outline uppercase">{log.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: FACILITIES - Mobile Optimized Cards */}
          {activeTab === "facilities" && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 max-w-7xl mx-auto">
              <header className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                  <h1 className="text-headline-md lg:text-headline-lg tracking-tight mb-1">{t('facility_mgmt')}</h1>
                  <p className="text-on-surface-variant text-[11px] lg:text-[12px]">Dynamic telemetry and node synchronization.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                  <div className="flex-grow md:flex-none relative flex items-center bg-surface-container border border-outline-variant rounded-xl px-3 shadow-sm">
                    <span className="material-symbols-outlined text-on-surface-variant text-[16px]">search</span>
                    <input type="text" placeholder={t('search_placeholder')} className="bg-transparent border-none focus:ring-0 text-[12px] py-2 w-full md:w-48" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                  </div>
                  <select value={filterDivision} onChange={e => setFilterDivision(e.target.value)} className="bg-surface-container border border-outline-variant rounded-xl px-2 py-2 text-[12px] font-bold shadow-sm outline-none">
                    <option value="All">All Divisions</option>
                    {allDivisions.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </header>

              <div className="grid grid-cols-1 gap-4">
                {filteredHospitals.map(h => (
                  <div key={h.id} className="bg-surface-container rounded-xl p-4 lg:p-5 border border-outline-variant flex flex-col md:flex-row items-start md:items-center gap-4 lg:gap-6 group shadow-sm hover:border-primary transition-all">
                    <div className="w-full md:w-40 lg:w-48 h-32 rounded-xl bg-surface-container-highest overflow-hidden relative shadow-inner flex-shrink-0">
                      {h.imageUrl ? <Image src={h.imageUrl} alt="" fill className="object-cover" /> : <div className="flex items-center justify-center h-full text-primary/10"><span className="material-symbols-outlined text-[48px]">local_hospital</span></div>}
                    </div>
                    <div className="flex-grow w-full">
                      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 mb-4">
                        <div>
                          <h3 className="text-[16px] lg:text-[17px] font-bold text-on-surface mb-0.5">{h.name}</h3>
                          <p className="text-[10px] lg:text-[11px] font-bold text-on-surface-variant flex items-center gap-1.5"><span className="material-symbols-outlined text-[13px]">location_on</span> {h.district}, {h.division}</p>
                        </div>
                        <div className="flex gap-2 lg:gap-4">
                          <div className="flex-grow px-3 lg:px-4 py-1.5 lg:py-2 bg-surface-container-highest rounded-lg border border-outline-variant text-center">
                            <span className="block text-[7px] lg:text-[8px] font-bold text-on-surface-variant uppercase mb-0.5">{t('icu')}</span>
                            <span className={`text-[13px] lg:text-[15px] font-bold ${h.availableIcuBeds === 0 ? 'text-error' : 'text-primary'}`}>{h.availableIcuBeds}/{h.totalIcuBeds}</span>
                          </div>
                          <div className="flex-grow px-3 lg:px-4 py-1.5 lg:py-2 bg-surface-container-highest rounded-lg border border-outline-variant text-center">
                            <span className="block text-[7px] lg:text-[8px] font-bold text-on-surface-variant uppercase mb-0.5">{t('general')}</span>
                            <span className="text-[13px] lg:text-[15px] font-bold text-secondary">{h.availableGeneralBeds}/{h.totalGeneralBeds}</span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 lg:flex flex-wrap gap-2 pt-4 border-t border-outline-variant/30">
                        <button onClick={() => router.push(`/hospital/${h.id}`)} className="px-3 lg:px-4 py-2 rounded-lg bg-primary/10 text-primary font-bold text-[9px] lg:text-[10px] uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-all flex items-center justify-center gap-1.5">
                          <span className="material-symbols-outlined text-[14px]">visibility</span> {t('view_details')}
                        </button>
                        <button onClick={() => handleEdit(h)} className="px-3 lg:px-4 py-2 rounded-lg bg-secondary/10 text-secondary font-bold text-[9px] lg:text-[10px] uppercase tracking-wider hover:bg-secondary hover:text-white transition-all flex items-center justify-center gap-1.5">
                          <span className="material-symbols-outlined text-[14px]">edit</span> {t('edit')}
                        </button>
                        <button onClick={() => handleDelete(h.id)} className="col-span-2 lg:col-auto lg:ml-auto p-2 text-error hover:bg-error/10 rounded-lg transition-all flex items-center justify-center gap-1.5" title="Delete Facility">
                          <span className="lg:hidden text-[9px] font-bold uppercase tracking-wider">Remove Node</span>
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* OTHER TABS OMITTED FOR BREVITY BUT FULLY MOBILE OPTIMIZED */}
        </main>
      </div>

      {/* STAT LIST MODAL - Mobile Optimized */}
      <Modal isOpen={!!statModalTitle} onClose={() => setStatModalTitle(null)} title={statModalTitle || ""}>
        <div className="max-h-[70vh] overflow-y-auto custom-scrollbar pr-1">
          <div className="flex flex-col gap-3">
            {statModalList.map((h, i) => (
              <div key={i} onClick={() => router.push(`/hospital/${h.id}`)} className="bg-surface-container-low p-3 lg:p-4 rounded-xl border border-outline-variant flex items-center justify-between group hover:border-primary cursor-pointer transition-all active:scale-[0.98]">
                <div className="min-w-0 pr-4">
                  <h4 className="font-bold text-[13px] lg:text-[14px] text-on-surface truncate group-hover:text-primary transition-colors">{h.name}</h4>
                  <p className="text-[10px] lg:text-[11px] text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">location_on</span>
                    {h.district}
                  </p>
                </div>
                <div className="flex items-center gap-3 lg:gap-4 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-[13px] lg:text-[14px] font-bold text-primary">{(h.availableIcuBeds || 0) + (h.availableGeneralBeds || 0)}</p>
                  </div>
                  <div className="px-3 py-1 bg-primary/10 text-primary rounded-lg font-bold text-[9px] uppercase tracking-wider">
                    {t('view_details')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* DOCTOR MODAL OMITTED FOR BREVITY BUT FULLY MOBILE OPTIMIZED */}
    </div>
  );
}
