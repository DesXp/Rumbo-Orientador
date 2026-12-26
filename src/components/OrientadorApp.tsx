"use client";

import React, { useEffect, useRef, useState } from "react";
import { Toaster } from "sonner";
import { useRumboSession } from "@/hooks/useRumboSession";
import type { AudienceMode } from "./LandingHero";
import type { CatalogExplorerItem } from "./CareerExplorerPanel";
import {
  SiteNavbar,
  type LandingSectionId,
  type ViewMode,
} from "./rumbo/SiteNavbar";
import { SiteFooter } from "./rumbo/SiteFooter";
import { RecoverSessionDialog } from "./rumbo/RecoverSessionDialog";
import { RumboAgentRail } from "./rumbo/RumboAgentRail";
import { RumboChatProvider } from "./rumbo/RumboChatProvider";
import { GuidanceCoordinator } from "./GuidanceCoordinator";

interface OrientadorAppProps {
  catalogItems: CatalogExplorerItem[];
}

type TrackedLandingSection = Exclude<LandingSectionId, "preguntas-frecuentes">;

const TRACKED_SECTIONS: readonly TrackedLandingSection[] = [
  "inicio",
  "como-funciona",
  "para-familias",
  "evidencia",
];

export function OrientadorApp({ catalogItems }: OrientadorAppProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollLockUntilRef = useRef<number>(0);
  const [viewMode, setViewMode] = useState<ViewMode>("landing");
  const [activeSection, setActiveSection] =
    useState<TrackedLandingSection>("inicio");
  const [audience, setAudience] = useState<AudienceMode>("estudiante");
  const [recoverOpen, setRecoverOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [familyJumpSignal, setFamilyJumpSignal] = useState(0);
  const [pendingCatalogCareerId, setPendingCatalogCareerId] = useState<
    string | null
  >(null);

  function handleAgentOpenChange(next: boolean) {
    setAgentOpen(next);
  }

  useEffect(() => {
    if (viewMode !== "landing") return;

    function syncActiveSection() {
      if (Date.now() < scrollLockUntilRef.current) return;

      const offset = 180;
      const measured = TRACKED_SECTIONS.map((id) => {
        const el = document.getElementById(id);
        return el ? { id, top: el.getBoundingClientRect().top } : null;
      })
        .filter((item): item is { id: TrackedLandingSection; top: number } =>
          Boolean(item),
        )
        .sort((a, b) => a.top - b.top);

      let current: TrackedLandingSection = measured[0]?.id ?? "inicio";
      for (const item of measured) {
        if (item.top <= offset) {
          current = item.id;
        }
      }

      if (
        measured.length > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 40
      ) {
        current = measured[measured.length - 1].id;
      }

      setActiveSection(current);
    }

    syncActiveSection();
    window.addEventListener("scroll", syncActiveSection, { passive: true });
    window.addEventListener("resize", syncActiveSection, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncActiveSection);
      window.removeEventListener("resize", syncActiveSection);
    };
  }, [viewMode, audience]);

  const {
    result,
    isLoading,
    errorMsg,
    clearError,
    requestGuidance,
    clearSession,
    exportSessionJson,
    importSessionJson,
    restoreSessionResult,
  } = useRumboSession();

  const totalOfficialCareers = catalogItems.length;
  const publicCareersCount = catalogItems.filter(
    (i) => i.career.pension_mensual_min_soles_ref === 0,
  ).length;

  useEffect(() => {
    const vista = new URLSearchParams(window.location.search).get("vista");
    if (vista === "catalogo") setViewMode("catalog");
    else if (vista === "orientador") setViewMode("focus");
    else if (vista === "familias") {
      setAudience("familia");
      setViewMode("families");
    } else if (vista === "conversar") setViewMode("chat");
  }, []);

  function handleNavigate(mode: ViewMode) {
    if (mode === "chat") {
      setAgentOpen(false);
    }
    if (mode === "families") {
      setAudience("familia");
    }
    setViewMode(mode);
    if (mode === "landing") {
      scrollLockUntilRef.current = Date.now() + 700;
      setActiveSection("inicio");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function handleJumpToSection(sectionId: LandingSectionId) {
    if (sectionId === "para-familias") {
      if (viewMode === "results" && result) {
        setFamilyJumpSignal((n) => n + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setAudience("familia");
      setViewMode("families");
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const tracked: TrackedLandingSection =
      sectionId === "preguntas-frecuentes" || sectionId === "evidencia"
        ? "como-funciona"
        : sectionId;
    scrollLockUntilRef.current = Date.now() + 900;
    setActiveSection(tracked);

    const targetDomId =
      sectionId === "evidencia" ? "preguntas-frecuentes" : sectionId;

    const scrollTarget = () => {
      if (targetDomId === "inicio") {
        window.history.replaceState(null, "", window.location.pathname);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      window.history.replaceState(null, "", `#${targetDomId}`);
      document
        .getElementById(targetDomId)
        ?.scrollIntoView({ behavior: "smooth" });
    };

    if (viewMode !== "landing") {
      setViewMode("landing");
      setTimeout(scrollTarget, 90);
    } else {
      scrollTarget();
    }
  }

  function handleJumpToFamily() {
    handleJumpToSection("para-familias");
  }

  function handleClearSession() {
    clearSession();
    window.dispatchEvent(new Event("rumbo:clear-chat"));
    handleNavigate("landing");
  }

  function handleImportChange(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    importSessionJson(file, () => handleNavigate("results"));
    ev.target.value = "";
  }

  return (
    <RumboChatProvider viewMode={viewMode} audience={audience} result={result}>
      <div
        className={`flex min-h-screen flex-col bg-[#F8FAFC] transition-[padding] duration-300 ${
          agentOpen ? "xl:pr-[360px]" : ""
        }`}
      >
        <Toaster position="bottom-left" richColors closeButton />
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleImportChange}
          aria-label="Importar archivo de avance guardado"
          className="hidden"
        />

        <SiteNavbar
          viewMode={viewMode}
          activeSection={activeSection}
          totalCareers={totalOfficialCareers}
          hasResult={Boolean(result)}
          compact={agentOpen}
          onNavigate={handleNavigate}
          onJumpToSection={handleJumpToSection}
          onOpenRecoverCode={() => setRecoverOpen(true)}
          onExportJson={exportSessionJson}
          onTriggerImport={() => fileInputRef.current?.click()}
          onClearSession={handleClearSession}
        />

        <RecoverSessionDialog
          open={recoverOpen}
          onOpenChange={setRecoverOpen}
          onRecovered={(recovered) => {
            restoreSessionResult(recovered);
            handleNavigate("results");
          }}
        />

        <GuidanceCoordinator
          viewMode={viewMode}
          audience={audience}
          familyJumpSignal={familyJumpSignal}
          isAgentOpen={agentOpen}
          onAudienceChange={setAudience}
          catalogItems={catalogItems}
          initialCatalogCareerId={pendingCatalogCareerId}
          onClearInitialCatalogCareer={() => setPendingCatalogCareerId(null)}
          totalCareers={totalOfficialCareers}
          publicCareersCount={publicCareersCount}
          result={result}
          isLoading={isLoading}
          errorMsg={errorMsg}
          onClearError={clearError}
          onNavigate={handleNavigate}
          onOpenCatalogCareer={(careerId) => {
            setPendingCatalogCareerId(careerId);
            handleNavigate("catalog");
          }}
          onExportJson={exportSessionJson}
          onSubmitGuidance={(payload) =>
            requestGuidance(payload, {
              onSuccess: () => handleNavigate("results"),
            })
          }
        />

        <SiteFooter
          totalCareers={totalOfficialCareers}
          onNavigate={handleNavigate}
          onJumpToFamily={handleJumpToFamily}
          onClearSession={handleClearSession}
        />

        <RumboAgentRail
          viewMode={viewMode}
          audience={audience}
          onAudienceChange={setAudience}
          result={result}
          isOpen={agentOpen}
          catalogCareers={catalogItems.map((i) => ({
            id: i.career.id,
            nombre: i.career.nombre,
            tipo: i.career.tipo,
            duracionAnios: i.career.duracion_anios,
            pensionMinSolesRef: i.career.pension_mensual_min_soles_ref,
            pensionMaxSolesRef: i.career.pension_mensual_max_soles_ref,
          }))}
          onOpenChange={handleAgentOpenChange}
          onNavigate={handleNavigate}
          onOpenCatalogCareer={(careerId) => {
            setPendingCatalogCareerId(careerId);
            handleNavigate("catalog");
          }}
          onJumpToFamily={handleJumpToFamily}
          onGenerateRoutes={(payload) =>
            requestGuidance(payload, {
              onSuccess: () => handleNavigate("results"),
            })
          }
        />
      </div>
    </RumboChatProvider>
  );
}
