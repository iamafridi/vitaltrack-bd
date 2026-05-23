import React from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  color: "primary" | "secondary" | "tertiary" | "error";
  isCritical?: boolean;
  onClick?: () => void;
}

export default function StatCard({ label, value, color, isCritical = false, onClick }: StatCardProps) {
  const colorMap = {
    primary: "text-primary from-primary/5",
    secondary: "text-secondary from-secondary/5",
    tertiary: "text-tertiary from-tertiary/5",
    error: "text-error from-error/5",
  };

  const borderClass = isCritical ? "border-error-container/50" : "border-white/10";
  const labelColorClass = isCritical ? "text-error" : "text-on-surface-variant";

  return (
    <div 
      onClick={onClick}
      className={`bg-surface-container/60 backdrop-blur-[40px] border ${borderClass} rounded-xl p-md flex flex-col justify-between shadow-lg relative overflow-hidden group cursor-pointer hover:bg-surface-container-high transition-all active:scale-[0.98]`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${colorMap[color].split(' ')[1]} to-transparent opacity-0 group-hover:opacity-100 transition-opacity`}></div>
      <span className={`font-label-sm text-label-sm uppercase tracking-wider mb-sm flex items-center gap-xs ${labelColorClass}`}>
        {isCritical && <span className="w-2 h-2 rounded-full bg-error animate-pulse"></span>}
        {label}
      </span>
      <span className={`font-data-heavy text-data-heavy ${colorMap[color].split(' ')[0]}`}>
        {value}
      </span>
      <div className="absolute bottom-xs right-xs opacity-0 group-hover:opacity-40 transition-opacity">
        <span className="material-symbols-outlined text-[16px]">open_in_new</span>
      </div>
    </div>
  );
}
