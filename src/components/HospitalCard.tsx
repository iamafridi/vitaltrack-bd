import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface HospitalCardProps {
  id: string;
  name: string;
  location: string;
  availableBeds: number;
  totalBeds: number;
  imageUrl?: string;
  googleMapsUrl?: string;
  onClick?: () => void;
}

export default function HospitalCard({ id, name, location, availableBeds, totalBeds, imageUrl, googleMapsUrl, onClick }: HospitalCardProps) {
  const { t, language } = useLanguage();
  const router = useRouter();
  const occupancyRate = totalBeds > 0 ? ((totalBeds - availableBeds) / totalBeds) * 100 : 100;
  
  let statusColor = "secondary";
  let statusText = t("available");
  let statusBg = "bg-secondary";
  let isCritical = false;

  if (availableBeds === 0) {
    statusColor = "error";
    statusText = t("at_capacity");
    statusBg = "bg-error";
    isCritical = true;
  } else if (availableBeds <= 2) {
    statusColor = "tertiary";
    statusText = t("limited");
    statusBg = "bg-tertiary";
  }

  return (
    <div 
      onClick={onClick}
      className={`bg-surface-container/${isCritical ? '80' : '60'} backdrop-blur-[40px] border ${isCritical ? 'border-error/30 shadow-[0_0_20px_rgba(147,0,10,0.2)]' : 'border-white/10 hover:border-white/20 shadow-lg'} rounded-xl overflow-hidden flex flex-col transition-all group relative cursor-pointer hover:bg-surface-container-high active:scale-[0.99] h-full`}
    >
      {/* Hospital Image Header */}
      <div className="relative h-32 w-full bg-surface-container-highest overflow-hidden">
        {imageUrl ? (
          <Image 
            src={imageUrl} 
            alt={name} 
            fill 
            className="object-cover group-hover:scale-110 transition-transform duration-700" 
          />
        ) : (
          <div className="flex items-center justify-center h-full text-primary/20">
            <span className="material-symbols-outlined text-[48px]">local_hospital</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        {isCritical && <div className="absolute inset-0 bg-error/10 pointer-events-none animate-pulse"></div>}
      </div>

      <div className="p-md flex flex-col flex-grow relative z-10">
        <div className="flex justify-between items-start mb-sm">
          <div className="flex-grow min-w-0">
            <h3 className="font-headline-md text-headline-md text-on-background line-clamp-1 group-hover:text-primary transition-colors">{name}</h3>
            <p className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-xs mt-xs">
              <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>location_on</span> {location}
            </p>
          </div>
          <div className="text-right flex-shrink-0 ml-md">
            <span className={`font-data-heavy text-[32px] text-${statusColor} leading-none`}>{availableBeds}</span>
            <span className="block font-label-sm text-label-sm text-on-surface-variant mt-xs">{t("icu")} {t("beds")}</span>
          </div>
        </div>
      
      <div className="mt-auto relative z-10">
        <div className="flex justify-between font-label-sm text-label-sm mb-xs">
          <span className={`text-${statusColor} ${isCritical ? 'font-bold' : ''} flex items-center gap-xs`}>
            {isCritical ? (
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${statusBg} opacity-75`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${statusBg}`}></span>
              </span>
            ) : (
              <span className={`w-2 h-2 rounded-full ${statusBg}`}></span>
            )}
            {statusText}
          </span>
          <span className="text-on-surface-variant">{Math.round(occupancyRate)}% {language === "en" ? "Full" : "পূর্ণ"}</span>
        </div>
        
        <div className="w-full bg-surface-container-highest rounded-full h-2 overflow-hidden">
          <div className={`${statusBg} h-2 rounded-full`} style={{ width: `${occupancyRate}%` }}></div>
        </div>

        <div className="mt-md pt-sm border-t border-white/5 flex gap-sm">
          <button 
            onClick={(e) => { e.stopPropagation(); router.push(`/hospital/${id}/doctors`); }}
            className="flex-grow bg-primary/10 hover:bg-primary/20 text-primary py-xs px-sm rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
          >
            <span className="material-symbols-outlined text-[14px]">stethoscope</span>
            {language === "en" ? "Doctor List" : "ডাক্তার তালিকা"}
          </button>
          
          {googleMapsUrl && (
            <a 
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="bg-secondary/10 hover:bg-secondary/20 text-secondary py-xs px-sm rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
            >
              <span className="material-symbols-outlined text-[14px]">directions</span>
              {language === "en" ? "Direction" : "পথনির্দেশ"}
            </a>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
