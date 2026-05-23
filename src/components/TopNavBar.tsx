"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";

export default function TopNavBar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { user, login, logout } = useAuth();

  // Sync theme from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("vitaltrack-theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    } else {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("vitaltrack-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("vitaltrack-theme", "light");
    }
  };

  const toggleLanguage = () => setLanguage(language === "en" ? "bn" : "en");

  const navLinks = [
    { href: "/",          label: t("home") },
    { href: "/map",       label: t("map") },
    { href: "/compare",   label: t("compare") },
    { href: "/dashboard", label: t("analytics") },
    { href: "/about",     label: t("about") },
    ...(user ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="bg-surface-container/80 backdrop-blur-xl sticky top-0 w-full z-50 border-b border-outline-variant shadow-sm">
      <div className="flex justify-between items-center w-full px-gutter py-md max-w-7xl mx-auto">

        {/* Left: logo + mobile hamburger */}
        <div className="flex items-center gap-md">
          <button
            className="md:hidden text-on-surface-variant p-1"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <span className="material-symbols-outlined">{isMobileMenuOpen ? "close" : "menu"}</span>
          </button>
          <Link href="/" className="text-headline-md font-headline-lg font-black text-primary tracking-tight">
            VitalTrack BD
          </Link>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex gap-lg items-center">
          {navLinks.map(link => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`pb-1 transition-colors duration-200 ${
                  isActive
                    ? "text-primary border-b-2 border-primary font-bold"
                    : "text-on-surface-variant font-medium hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: theme toggle + lang toggle + emergency */}
        <div className="flex items-center gap-sm">

          {/* Dark / Light toggle */}
          <button
            onClick={toggleTheme}
            title={isDark ? "Switch to Light" : "Switch to Dark"}
            className="flex items-center gap-xs font-label-sm text-label-sm text-on-surface-variant hover:text-primary border border-outline-variant px-2 py-1.5 rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">
              {isDark ? "light_mode" : "dark_mode"}
            </span>
            <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
          </button>

          {/* Language toggle */}
          <button
            onClick={toggleLanguage}
            className="hidden sm:flex items-center gap-xs font-label-sm text-label-sm text-on-surface-variant hover:text-primary border border-outline-variant px-2 py-1.5 rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">translate</span>
            {language === "en" ? "BN" : "EN"}
          </button>

          {/* Auth Button */}
          {user ? (
            <div className="flex items-center gap-xs ml-xs">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20 bg-surface shadow-sm">
                {user.photoURL ? (
                  <Image src={user.photoURL} alt={user.displayName || "User"} width={32} height={32} />
                ) : (
                  <span className="material-symbols-outlined flex items-center justify-center h-full text-on-surface-variant">person</span>
                )}
              </div>
              <button 
                onClick={logout}
                title="Logout"
                className="text-on-surface-variant hover:text-error p-1 rounded-lg transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">logout</span>
              </button>
            </div>
          ) : (
            <button
              onClick={login}
              className="bg-primary/10 text-primary hover:bg-primary/20 font-label-sm text-label-sm px-3 py-1.5 rounded-lg font-bold flex items-center gap-xs transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">login</span>
              <span className="hidden md:inline">Sign In</span>
            </button>
          )}

          {/* Emergency hotline */}
          <button className="bg-error text-on-error font-label-sm text-label-sm px-3 py-1.5 rounded-full font-bold flex items-center gap-xs shadow-sm hover:opacity-90 transition-opacity ml-xs">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1", fontSize: "16px" }}>call</span>
            <span className="hidden sm:inline">{t("emergency_hotline")}</span>
            <span className="sm:hidden">999</span>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-surface border-b border-outline-variant animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col p-md gap-sm">
            {navLinks.map(link => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-lg py-2 transition-colors ${
                    isActive ? "text-primary font-bold" : "text-on-surface-variant font-medium"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Mobile: theme + lang */}
            <div className="flex gap-sm pt-sm border-t border-outline-variant mt-sm">
              <button
                onClick={toggleTheme}
                className="flex items-center gap-xs font-label-sm text-label-sm text-on-surface-variant border border-outline-variant px-3 py-2 rounded-lg flex-1 justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">{isDark ? "light_mode" : "dark_mode"}</span>
                {isDark ? "Light Mode" : "Dark Mode"}
              </button>
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-xs font-label-sm text-label-sm text-on-surface-variant border border-outline-variant px-3 py-2 rounded-lg flex-1 justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">translate</span>
                {language === "en" ? "বাংলা" : "English"}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
