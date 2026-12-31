"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Toaster } from "sonner";
import { useRumboSession } from "@/hooks/useRumboSession";
import type { AudienceMode } from "@/types/audience";
import type { CatalogExplorerItem } from "@/types/catalog";
import {
  SiteNavbar,
  type LandingSectionId,
  type ViewMode,
} from "@/features/shell/SiteNavbar";
import { SiteFooter } from "@/features/shell/SiteFooter";
import { RumboChatProvider } from "@/features/chat/RumboChatProvider";
import type { FamilyCatalogPreset } from "@/features/family/LandingFamilySection";
import { GuidanceCoordinator } from "@/features/shell/GuidanceCoordinator";

const RecoverSessionDialog = dynamic(
  () =>
    import("@/features/session/RecoverSessionDialog").then(
      (mod) => mod.RecoverSessionDialog
    ),
  { ssr: false }
);

const RumboAgentRail = dynamic(
  () => import("@/features/chat/RumboAgentRail").then((mod) => mod.RumboAgentRail),
  { ssr: false }
);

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
  const [familyBudgetCareerId, setFamilyBudgetCareerId] = useState<string | null>(null);
  const [pendingCatalogCareerId, setPendingCatalogCareerId] = useState<
    string | null
  >(null);
  const [pendingCatalogPreset, setPendingCatalogPreset] =
    useState<FamilyCatalogPreset | null>(null);
  const [pendingChatCareerId, setPendingChatCareerId] = useState<string | null>(
    null
  );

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
    lastInput,
    isLoading,
    errorMsg,
    clearError,
    requestGuidance,
    refineGuidance,
    clearSession,
    exportSessionJson,
    importSessionJson,
    restoreSessionResult,
  } = useRumboSession();

  const totalOfficialCareers = catalogItems.length;
  const publicCareersCount = catalogItems.filter(
    (i) => i.career.pension_mensual_min_soles_ref === 0,
  ).length;

  function getUrlForView(mode: ViewMode): string {
    switch (mode) {
      case "catalog":
        return "/?vista=catalogo";
      case "focus":
        return "/?vista=orientador";
      case "families":
        return "/?vista=familias";
      case "chat":
        return "/?vista=conversar";
      case "results":
        return "/?vista=resultados";
      default:
        return "/";
    }
  }

  useEffect(() => {
    function syncFromLocation() {
      const vista = new URLSearchParams(window.location.search).get("vista");
      if (vista === "catalogo") {
        setViewMode("catalog");
        if (window.location.hash) {
          window.history.replaceState(null, "", "/?vista=catalogo");
        }
        window.scrollTo({ top: 0, behavior: "auto" });
      } else if (vista === "orientador") {
        setViewMode("focus");
        window.scrollTo({ top: 0, behavior: "auto" });
      } else if (vista === "familias") {
        const requestedCareer = new URLSearchParams(window.location.search).get("carrera");
        setFamilyBudgetCareerId(catalogItems.some((item) => item.career.id === requestedCareer) ? requestedCareer : null);
        setAudience("familia");
        setViewMode("families");
        if (!window.location.hash) window.scrollTo({ top: 0, behavior: "auto" });
      } else if (vista === "conversar") {
        const rawCareer = new URLSearchParams(window.location.search)
          .get("carrera")
          ?.trim()
          .toUpperCase();
        if (rawCareer && /^C(0[1-9]|[1-3][0-9]|40)$/.test(rawCareer)) {
          setPendingChatCareerId(rawCareer);
          window.history.replaceState(null, "", "/?vista=conversar");
        }
        setAgentOpen(false);
        setViewMode("chat");
        window.scrollTo({ top: 0, behavior: "auto" });
      } else if (vista === "resultados") {
        setViewMode(result ? "results" : "landing");
      } else {
        setViewMode("landing");
      }
    }

    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [result, catalogItems]);

  function handleNavigate(mode: ViewMode) {
    if (mode === "chat") {
      setAgentOpen(false);
    }
    if (mode === "families") {
      setFamilyBudgetCareerId(null);
      setAudience("familia");
    }
    const targetUrl = getUrlForView(mode);
    if (
      typeof window !== "undefined" &&
      window.location.pathname + window.location.search + window.location.hash !==
        targetUrl
    ) {
      window.history.pushState(null, "", targetUrl);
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

  function handleOpenFamilyBudget(id: string) {
    if (!catalogItems.some((item) => item.career.id === id)) return;
    handleNavigate("families");
    setFamilyBudgetCareerId(id);
    window.history.replaceState(null, "", `/?vista=familias&carrera=${encodeURIComponent(id)}#presupuesto-familiar`);
  }

  function handleJumpToSection(sectionId: LandingSectionId) {
    if (sectionId === "para-familias") {
      if (viewMode === "results" && result) {
        setFamilyJumpSignal((n) => n + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setAudience("familia");
      setFamilyBudgetCareerId(null);
      if (typeof window !== "undefined") {
        window.history.pushState(null, "", "/?vista=familias");
      }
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
        window.history.pushState(null, "", "/");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      window.history.pushState(null, "", `/#${targetDomId}`);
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

  useEffect(() => {
    if (viewMode !== "landing" && !(viewMode === "families" && window.location.hash)) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [viewMode]);

  return (
    <RumboChatProvider viewMode={viewMode} audience={audience} result={result}>
      <div
        className={`flex min-h-screen flex-col bg-white transition-[margin] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          agentOpen && viewMode !== "chat" ? "md:mr-[380px] xl:mr-[370px]" : ""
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

        {recoverOpen && (
          <RecoverSessionDialog
            open={recoverOpen}
            onOpenChange={setRecoverOpen}
            onRecovered={(recovered) => {
              restoreSessionResult(recovered);
              handleNavigate("results");
            }}
          />
        )}

        <GuidanceCoordinator
          viewMode={viewMode}
          audience={audience}
          familyJumpSignal={familyJumpSignal}
          familyBudgetCareerId={familyBudgetCareerId}
          onOpenFamilyBudget={handleOpenFamilyBudget}
          isAgentOpen={agentOpen}
          onAudienceChange={setAudience}
          catalogItems={catalogItems}
          initialCatalogCareerId={pendingCatalogCareerId}
          onClearInitialCatalogCareer={() => setPendingCatalogCareerId(null)}
          initialCatalogPreset={pendingCatalogPreset}
          onClearInitialCatalogPreset={() => setPendingCatalogPreset(null)}
          initialChatCareerId={pendingChatCareerId}
          onClearInitialChatCareer={() => setPendingChatCareerId(null)}
          totalCareers={totalOfficialCareers}
          publicCareersCount={publicCareersCount}
          result={result}
          lastInput={lastInput}
          isLoading={isLoading}
          errorMsg={errorMsg}
          onClearError={clearError}
          onNavigate={handleNavigate}
          onOpenCatalogCareer={(careerId) => {
            setPendingCatalogCareerId(careerId);
            handleNavigate("catalog");
          }}
          onOpenCatalogPreset={(preset) => {
            setPendingCatalogPreset(preset);
            handleNavigate("catalog");
          }}
          onOpenFamilyChat={() => {
            setAudience("familia");
            handleNavigate("chat");
          }}
          onOpenResultsFamily={() => {
            if (result) {
              setFamilyJumpSignal((n) => n + 1);
              handleNavigate("results");
            }
          }}
          onExportJson={exportSessionJson}
          onRefineGuidance={refineGuidance}
          onSubmitGuidance={(payload) =>
            requestGuidance(payload, {
              onSuccess: () => handleNavigate("results"),
            })
          }
        />

        <SiteFooter
          onJumpToSection={handleJumpToSection}
          onOpenRecoverCode={() => setRecoverOpen(true)}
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
