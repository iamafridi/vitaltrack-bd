"use client";

import TopNavBar from "@/components/TopNavBar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";

export default function About() {
  const { t, language } = useLanguage();
  return (
    <>
      <TopNavBar />
      <main className="flex-grow w-full max-w-4xl mx-auto px-gutter py-xl flex flex-col gap-xl">
        <section className="text-center flex flex-col gap-md">
          <h1 className="font-display-xl text-display-xl text-primary-fixed">{t("about_title")}</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            {t("about_desc")}
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-lg">
          <div className="bg-surface-container/40 p-md rounded-xl border border-white/5">
            <h2 className="font-headline-md text-headline-md text-primary mb-sm">{t("our_mission")}</h2>
            <p className="text-on-surface-variant leading-relaxed">
              {t("mission_desc")}
            </p>
          </div>
          <div className="bg-surface-container/40 p-md rounded-xl border border-white/5">
            <h2 className="font-headline-md text-headline-md text-secondary mb-sm">{t("live_telemetry")}</h2>
            <p className="text-on-surface-variant leading-relaxed">
              {t("telemetry_desc")}
            </p>
          </div>
        </section>

        <section className="bg-surface-container/60 p-xl rounded-2xl border border-white/10 text-center">
          <h2 className="font-headline-md text-headline-md mb-md">{t("emergency_support")}</h2>
          <p className="text-on-surface-variant mb-lg">
            {t("emergency_support_desc")}
          </p>
          <div className="flex justify-center gap-md">
            <div className="p-md bg-error/10 rounded-lg border border-error/20">
              <p className="text-error font-bold text-2xl">999</p>
              <p className="text-xs text-on-surface-variant uppercase">{t("national")}</p>
            </div>
            <div className="p-md bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-primary font-bold text-2xl">16263</p>
              <p className="text-xs text-on-surface-variant uppercase">{t("health_line")}</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
