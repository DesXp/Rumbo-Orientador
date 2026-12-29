"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type {
  AutoeficaciaScct,
  MineduCourse,
  MineduGrade,
  OrientarInput,
  RiasecKey,
  ValorOcupacional,
} from "@/lib/schemas";
import {
  RIASEC_LABELS,
  SONDA_SCCT_OPCIONES,
  TURNO1_OPCIONES,
} from "@/lib/sjt-content";
import { buildGuidanceSnapshot } from "@/hooks/useGuidanceContext";
import { useStudentMemory } from "@/hooks/useStudentMemory";
import {
  extractSafeFreeTokens,
  interestIdToLabel,
  interestLabelToId,
  skillIdToLabel,
  skillLabelToId,
} from "@/lib/student-memory";

export function useGuidedFlowState(onSubmit: (payload: OrientarInput) => void) {
  const [step, setStep] = useState<number>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [turno1Triaje, setTurno1Triaje] = useState<"descubrir" | "comparar" | "bloqueo">(
    "descubrir"
  );
  const [sjt1Best, setSjt1Best] = useState<"R" | "C" | "S" | null>(null);
  const [sjt1Worst, setSjt1Worst] = useState<"R" | "C" | "S" | null>(null);
  const [sjt1Skipped, setSjt1Skipped] = useState<boolean>(false);
  const [sjt2Best, setSjt2Best] = useState<"I" | "A" | "E" | null>(null);
  const [sjt2Worst, setSjt2Worst] = useState<"I" | "A" | "E" | null>(null);
  const [sjt2Skipped, setSjt2Skipped] = useState<boolean>(false);
  const [selectedSondaPole, setSelectedSondaPole] = useState<RiasecKey | null>(null);
  const [sondaMotivo, setSondaMotivo] = useState<
    "no_gusto" | "falta_exposicion" | "dificultad" | null
  >(null);
  const [autoeficaciaScct, setAutoeficaciaScct] = useState<AutoeficaciaScct>({});
  const [valorOcupacional, setValorOcupacional] = useState<ValorOcupacional | undefined>(
    undefined
  );
  const [fortalezasSeleccionadas, setFortalezasSeleccionadas] = useState<string[]>([]);
  const [interesesSeleccionados, setInteresesSeleccionados] = useState<string[]>([]);
  const [horizonte2Anios, setHorizonte2Anios] = useState<string>("");
  const [notas, setNotas] = useState<Partial<Record<MineduCourse, MineduGrade>>>({});
  const [ciudad, setCiudad] = useState<string>("");
  const [presupuestoMensual, setPresupuestoMensual] = useState<number | null>(null);
  const [preferencia, setPreferencia] = useState<string>("");
  const [preocupacion, setPreocupacion] = useState<string>("");
  const [presionFamiliar, setPresionFamiliar] = useState<boolean>(false);
  const [triajeConfirmed, setTriajeConfirmed] = useState<boolean>(false);
  const [sondaConfirmed, setSondaConfirmed] = useState<boolean>(false);
  const [ciudadConfirmed, setCiudadConfirmed] = useState<boolean>(false);
  const [presupuestoConfirmed, setPresupuestoConfirmed] = useState<boolean>(false);
  const [preferenciaConfirmed, setPreferenciaConfirmed] = useState<boolean>(false);
  const [preocupacionConfirmed, setPreocupacionConfirmed] = useState<boolean>(false);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fortalezasTouchedRef = useRef<boolean>(false);
  const interesesTouchedRef = useRef<boolean>(false);
  const { memory: studentMemory, patchMemory } = useStudentMemory();

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    };
  }, []);

  // Sincronización viva: si el estudiante contó ciudad, presupuesto, intereses o fortalezas
  // en el chatbot o en el catálogo, los pre-cargamos aquí como datos confirmados (siempre editables).
  useEffect(() => {
    if (studentMemory.ciudad && !ciudadConfirmed) {
      setCiudad(studentMemory.ciudad);
      setCiudadConfirmed(true);
    }
    if (studentMemory.presupuestoMensual !== undefined && !presupuestoConfirmed) {
      setPresupuestoMensual(studentMemory.presupuestoMensual);
      setPresupuestoConfirmed(true);
    }
    if (studentMemory.triaje && !triajeConfirmed) {
      setTurno1Triaje(studentMemory.triaje);
      setTriajeConfirmed(true);
    }
    if (studentMemory.presionFamiliar) {
      setPresionFamiliar(true);
    }
    if (
      studentMemory.interesesIds.length > 0 &&
      !interesesTouchedRef.current &&
      interesesSeleccionados.length === 0
    ) {
      interesesTouchedRef.current = true;
      setInteresesSeleccionados(
        studentMemory.interesesIds.map(interestIdToLabel).slice(0, 3)
      );
    }
    if (
      studentMemory.fortalezasIds.length > 0 &&
      !fortalezasTouchedRef.current &&
      fortalezasSeleccionadas.length === 0
    ) {
      fortalezasTouchedRef.current = true;
      setFortalezasSeleccionadas(
        studentMemory.fortalezasIds.map(skillIdToLabel).slice(0, 3)
      );
    }
  }, [
    studentMemory.updatedAt,
    studentMemory.ciudad,
    studentMemory.presupuestoMensual,
    studentMemory.triaje,
    studentMemory.presionFamiliar,
    studentMemory.interesesIds,
    studentMemory.fortalezasIds,
    ciudadConfirmed,
    presupuestoConfirmed,
    triajeConfirmed,
    interesesSeleccionados.length,
    fortalezasSeleccionadas.length,
  ]);

  const delegatedCandidates = useMemo(
    () => [sjt1Worst, sjt2Worst].filter((x): x is RiasecKey => Boolean(x)),
    [sjt1Worst, sjt2Worst]
  );

  const activeSondaPole: RiasecKey | null = useMemo(() => {
    if (selectedSondaPole && delegatedCandidates.includes(selectedSondaPole)) {
      return selectedSondaPole;
    }
    return delegatedCandidates[0] ?? null;
  }, [selectedSondaPole, delegatedCandidates]);

  const canAdvance = useMemo(() => {
    if (step === 2)
      return Boolean((sjt1Best && sjt1Worst && sjt1Best !== sjt1Worst) || sjt1Skipped);
    if (step === 3)
      return Boolean((sjt2Best && sjt2Worst && sjt2Best !== sjt2Worst) || sjt2Skipped);
    return true;
  }, [step, sjt1Best, sjt1Worst, sjt1Skipped, sjt2Best, sjt2Worst, sjt2Skipped]);

  function scrollStepToTop() {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }

  function advanceToStep(target: number) {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setDirection(target < step ? -1 : 1);
    setStep(Math.max(1, Math.min(5, target)));
    scrollStepToTop();
  }

  // Atajos de teclado [1]-[3] en Paso 1
  useEffect(() => {
    function onKeyDown(ev: KeyboardEvent) {
      const target = ev.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      if (step === 1 && ["1", "2", "3"].includes(ev.key)) {
        const option = TURNO1_OPCIONES[Number(ev.key) - 1];
        if (option) {
          setTurno1Triaje(option.id);
          setTriajeConfirmed(true);
          patchMemory({ triaje: option.id });
          if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
          autoAdvanceTimerRef.current = setTimeout(() => {
            setDirection(1);
            setStep(2);
            scrollStepToTop();
          }, 220);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step, patchMemory]);

  const delegatedShortLabel = activeSondaPole
    ? RIASEC_LABELS[activeSondaPole].nombre.split("/")[0].trim()
    : "";

  useEffect(() => {
    const energyPoles = [sjt1Best, sjt2Best]
      .filter((pole): pole is RiasecKey => Boolean(pole))
      .map((pole) => RIASEC_LABELS[pole].nombre);
    const delegatePoles = [sjt1Worst, sjt2Worst]
      .filter((pole): pole is RiasecKey => Boolean(pole))
      .map((pole) => RIASEC_LABELS[pole].nombre);
    const snapshot = buildGuidanceSnapshot({
      step,
      triaje: triajeConfirmed ? turno1Triaje : undefined,
      energyPoles,
      delegatePoles,
      delegatedLabel: delegatedShortLabel,
      sondaMotivo: sondaConfirmed && sondaMotivo ? sondaMotivo : undefined,
      sondaMotivoLabel:
        sondaConfirmed && sondaMotivo
          ? SONDA_SCCT_OPCIONES.find((o) => o.id === sondaMotivo)?.etiqueta
          : undefined,
      fortalezasSeleccionadas,
      interesesSeleccionados,
      valorOcupacional,
      horizonte2Anios,
      ciudad: ciudadConfirmed && ciudad ? ciudad : undefined,
      presupuestoMensual:
        presupuestoConfirmed && presupuestoMensual !== null
          ? presupuestoMensual
          : undefined,
      preferencia: preferenciaConfirmed && preferencia ? preferencia : undefined,
      preocupacion: preocupacionConfirmed && preocupacion ? preocupacion : undefined,
      presionFamiliar,
    });
    window.dispatchEvent(new CustomEvent("rumbo:guidance-context", { detail: snapshot }));
  }, [
    step,
    turno1Triaje,
    triajeConfirmed,
    sjt1Best,
    sjt1Worst,
    sjt2Best,
    sjt2Worst,
    delegatedShortLabel,
    sondaMotivo,
    sondaConfirmed,
    fortalezasSeleccionadas,
    interesesSeleccionados,
    valorOcupacional,
    horizonte2Anios,
    ciudad,
    ciudadConfirmed,
    presupuestoMensual,
    presupuestoConfirmed,
    preferencia,
    preferenciaConfirmed,
    preocupacion,
    preocupacionConfirmed,
    presionFamiliar,
  ]);

  useEffect(() => {
    return () => {
      window.dispatchEvent(new CustomEvent("rumbo:guidance-context", { detail: null }));
    };
  }, []);

  function handleNext() {
    if (step === 1) setTriajeConfirmed(true);
    if (step === 4 && sondaMotivo) setSondaConfirmed(true);
    advanceToStep(Math.min(5, step + 1));
  }

  function jumpToStep(target: number) {
    advanceToStep(target);
  }

  function handleSelectSjt1(polo: "R" | "C" | "S", role: "best" | "worst") {
    setSjt1Skipped(false);
    if (role === "best") {
      setSjt1Best(polo);
      if (sjt1Worst === polo) setSjt1Worst(null);
    } else {
      setSjt1Worst(polo);
      if (sjt1Best === polo) setSjt1Best(null);
    }
  }

  function handleSelectSjt2(polo: "I" | "A" | "E", role: "best" | "worst") {
    setSjt2Skipped(false);
    if (role === "best") {
      setSjt2Best(polo);
      if (sjt2Worst === polo) setSjt2Worst(null);
    } else {
      setSjt2Worst(polo);
      if (sjt2Best === polo) setSjt2Best(null);
    }
  }

  function toggleSelection(
    item: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) {
    setter((prev) => {
      if (prev.includes(item)) return prev.filter((x) => x !== item);
      if (prev.length >= 3) return prev;
      return [...prev, item];
    });
  }

  function handleFinish(e: React.FormEvent) {
    e.preventDefault();
    const hasAutoeficacia = Object.keys(autoeficaciaScct).length > 0;
    const horizonteTokens = extractSafeFreeTokens(horizonte2Anios, {
      minLen: 3,
      maxLen: 60,
      maxItems: 7,
    });
    const interesesLibres = Array.from(
      new Set([...interesesSeleccionados, ...horizonteTokens])
    )
      .map((item) => item.slice(0, 60))
      .slice(0, 10);

    onSubmit({
      modo: "conversacional",
      turno1Triaje,
      sjt1: sjt1Best && sjt1Worst ? { best: sjt1Best, worst: sjt1Worst } : undefined,
      sjt2: sjt2Best && sjt2Worst ? { best: sjt2Best, worst: sjt2Worst } : undefined,
      sondaScct:
        activeSondaPole && sondaMotivo
          ? { polo: activeSondaPole, motivo: sondaMotivo }
          : undefined,
      autoeficaciaScct: hasAutoeficacia ? autoeficaciaScct : undefined,
      valorOcupacional,
      horizonte2Anios: horizonte2Anios.trim().slice(0, 300),
      interesesLibres,
      fortalezasLibres: fortalezasSeleccionadas
        .map((item) => item.slice(0, 60))
        .slice(0, 10),
      notas,
      contexto: {
        ciudad: ciudadConfirmed && ciudad ? ciudad.slice(0, 60) : "Por definir",
        presupuestoMensual:
          presupuestoConfirmed && presupuestoMensual !== null
            ? Math.min(10000, Math.max(0, Math.round(presupuestoMensual)))
            : undefined,
        preferencia:
          preferenciaConfirmed && preferencia
            ? preferencia.slice(0, 120)
            : "comparar opciones",
        preocupacion: preocupacionConfirmed ? preocupacion.slice(0, 220) : "",
        presionFamiliar,
      },
    });
  }

  return {
    step,
    direction,
    turno1Triaje,
    sjt1Best,
    sjt1Worst,
    sjt1Skipped,
    sjt2Best,
    sjt2Worst,
    sjt2Skipped,
    delegatedCandidates,
    activeSondaPole,
    delegatedShortLabel,
    sondaMotivo,
    autoeficaciaScct,
    valorOcupacional,
    fortalezasSeleccionadas,
    interesesSeleccionados,
    horizonte2Anios,
    notas,
    ciudad,
    presupuestoMensual,
    preferencia,
    preocupacion,
    presionFamiliar,
    canAdvance,
    handleNext,
    jumpToStep,
    handleFinish,
    handleSelectSjt1,
    handleSelectSjt2,
    onSelectTriaje: (id: "descubrir" | "comparar" | "bloqueo") => {
      setTurno1Triaje(id);
      setTriajeConfirmed(true);
      patchMemory({ triaje: id });
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = setTimeout(() => {
        setDirection(1);
        setStep(2);
        scrollStepToTop();
      }, 220);
    },
    onResetSjt1: (role: "best" | "worst") => {
      if (role === "best") setSjt1Best(null);
      else setSjt1Worst(null);
    },
    onSkipSjt1: () => {
      setSjt1Best(null);
      setSjt1Worst(null);
      setSjt1Skipped(true);
    },
    onResetSjt2: (role: "best" | "worst") => {
      if (role === "best") setSjt2Best(null);
      else setSjt2Worst(null);
    },
    onSkipSjt2: () => {
      setSjt2Best(null);
      setSjt2Worst(null);
      setSjt2Skipped(true);
    },
    onSelectSondaPole: (pole: RiasecKey) => {
      setSelectedSondaPole(pole);
      if (sondaMotivo) setSondaConfirmed(true);
    },
    onChangeSondaMotivo: (m: "no_gusto" | "falta_exposicion" | "dificultad") => {
      if (sondaMotivo === m) {
        setSondaMotivo(null);
        setSondaConfirmed(false);
      } else {
        setSondaMotivo(m);
        setSondaConfirmed(true);
      }
    },
    onToggleFortaleza: (fortaleza: string) => {
      fortalezasTouchedRef.current = true;
      toggleSelection(fortaleza, setFortalezasSeleccionadas);
      const id = skillLabelToId(fortaleza);
      if (id && !fortalezasSeleccionadas.includes(fortaleza)) {
        patchMemory({ fortalezasIds: [id] });
      }
    },
    onChangeAutoeficacia: (key: keyof AutoeficaciaScct, value: number) =>
      setAutoeficaciaScct((prev) => {
        if (prev[key] === value) {
          const next = { ...prev };
          delete next[key];
          return next;
        }
        return { ...prev, [key]: value };
      }),
    onToggleInteres: (interes: string) => {
      interesesTouchedRef.current = true;
      toggleSelection(interes, setInteresesSeleccionados);
      const id = interestLabelToId(interes);
      if (id && !interesesSeleccionados.includes(interes)) {
        patchMemory({ interesesIds: [id] });
      }
    },
    setHorizonte2Anios,
    setValorOcupacional,
    onChangeNota: (course: MineduCourse, grade: MineduGrade | undefined) =>
      setNotas((prev) => {
        if (grade === undefined || prev[course] === grade) {
          const next = { ...prev };
          delete next[course];
          return next;
        }
        return { ...prev, [course]: grade };
      }),
    onChangeCiudad: (c: string) => {
      setCiudad(c);
      setCiudadConfirmed(Boolean(c));
      if (c) patchMemory({ ciudad: c });
    },
    onChangePresupuesto: (p: number | null) => {
      setPresupuestoMensual(p);
      setPresupuestoConfirmed(p !== null);
      if (p !== null) patchMemory({ presupuestoMensual: p });
    },
    onChangePreferencia: (pref: string) => {
      setPreferencia((prev) => {
        const next = prev === pref ? "" : pref;
        setPreferenciaConfirmed(Boolean(next));
        return next;
      });
    },
    onChangePreocupacion: (worry: string) => {
      setPreocupacion((prev) => {
        const next = prev === worry ? "" : worry;
        setPreocupacionConfirmed(Boolean(next));
        return next;
      });
    },
    onChangePresionFamiliar: (pf: boolean) => {
      setPresionFamiliar(pf);
      patchMemory({ presionFamiliar: pf || undefined });
    },
  };
}
