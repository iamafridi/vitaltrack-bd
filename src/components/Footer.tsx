"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { t, language } = useLanguage();
  return (
    <footer className="bg-surface-container-lowest dark:bg-surface-container-lowest full-width py-xl mt-auto border-t border-outline-variant/30">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-lg px-gutter max-w-7xl mx-auto">
        <div className="flex flex-col gap-sm">
          <span className="text-headline-sm font-headline-sm text-primary">VitalTrack BD</span>
          <p className="font-body-md text-body-md text-on-surface-variant">© 2024 VitalTrack BD. {t("data_source_dghs")}</p>
        </div>
        <div className="flex flex-col gap-sm">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{t("emergency_contact")}</span>
          <a className="font-body-md text-body-md text-on-surface-variant hover:text-secondary-fixed-dim transition-all group flex items-center gap-xs" href="#">
            <span className="w-2 h-2 rounded-full bg-error opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-all"></span>
            {language === "en" ? "999 Emergency" : "৯৯৯ জরুরি"}
          </a>
          <a className="font-body-md text-body-md text-on-surface-variant hover:text-secondary-fixed-dim transition-all group flex items-center gap-xs" href="#">
            <span className="w-2 h-2 rounded-full bg-tertiary opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-all"></span>
            {language === "en" ? "333 National Helpline" : "৩৩৩ জাতীয় হেল্পলাইন"}
          </a>
          <a className="font-body-md text-body-md text-on-surface-variant hover:text-secondary-fixed-dim transition-all group flex items-center gap-xs" href="#">
            <span className="w-2 h-2 rounded-full bg-secondary opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-all"></span>
            {language === "en" ? "16263 Shastho Batayon" : "১৬২৬৩ স্বাস্থ্য বাতায়ন"}
          </a>
        </div>
        <div className="flex flex-col gap-sm">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{t("legal_info")}</span>
          <Link className="font-body-md text-body-md text-on-surface-variant hover:text-secondary-fixed-dim transition-all" href="#">{t("privacy_policy")}</Link>
          <Link className="font-body-md text-body-md text-on-surface-variant hover:text-secondary-fixed-dim transition-all" href="#">{t("data_sources")}</Link>
        </div>
      </div>
    </footer>
  );
}
