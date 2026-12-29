"use client";

import React from "react";

export type AtmosphereMood = "neutral" | "calm" | "R" | "I" | "A" | "S" | "E" | "C";

interface RumboAtmosphereProps {
  variant: "obsidian" | "paper" | "explore";
  mood?: AtmosphereMood;
  stepProgress?: number;
  className?: string;
}

const MOOD_WASH_EXPLORE: Record<AtmosphereMood, { a: string; b: string }> = {
  neutral: {
    a: "rgba(217, 75, 30, 0.08)",
    b: "rgba(21, 122, 75, 0.07)",
  },
  calm: {
    a: "rgba(21, 122, 75, 0.11)",
    b: "rgba(234, 247, 240, 0.9)",
  },
  R: {
    a: "rgba(37, 99, 235, 0.09)",
    b: "rgba(27, 42, 74, 0.06)",
  },
  I: {
    a: "rgba(2, 132, 199, 0.09)",
    b: "rgba(20, 24, 31, 0.05)",
  },
  A: {
    a: "rgba(217, 75, 30, 0.11)",
    b: "rgba(217, 119, 6, 0.07)",
  },
  S: {
    a: "rgba(21, 122, 75, 0.11)",
    b: "rgba(15, 89, 54, 0.05)",
  },
  E: {
    a: "rgba(217, 119, 6, 0.11)",
    b: "rgba(217, 75, 30, 0.06)",
  },
  C: {
    a: "rgba(27, 42, 74, 0.1)",
    b: "rgba(78, 85, 99, 0.06)",
  },
};

export function RumboAtmosphere({
  variant,
  mood = "neutral",
  stepProgress = 0,
  className = "",
}: RumboAtmosphereProps) {
  const isDark = variant === "obsidian";
  const clamped = Math.max(0, Math.min(1, stepProgress));
  const shiftX = variant === "explore" ? Math.round(-clamped * 36) : 0;
  const shiftY = variant === "explore" ? Math.round(clamped * 16) : 0;

  const strokeColor = isDark ? "#FDFBF7" : "#14181F";
  const strokeOpacity = isDark ? 0.085 : 0.06;

  const wash = isDark
    ? "radial-gradient(ellipse 68% 58% at 18% 8%, rgba(217, 75, 30, 0.16), transparent 72%), radial-gradient(ellipse 56% 52% at 88% 82%, rgba(27, 42, 74, 0.45), transparent 70%), radial-gradient(circle at 60% 18%, rgba(21, 122, 75, 0.1), transparent 62%)"
    : variant === "explore"
      ? `radial-gradient(ellipse 60% 54% at 12% 10%, ${MOOD_WASH_EXPLORE[mood].a}, transparent 70%), radial-gradient(ellipse 55% 50% at 90% 85%, ${MOOD_WASH_EXPLORE[mood].b}, transparent 72%)`
      : "radial-gradient(ellipse 60% 45% at 8% 12%, rgba(217, 75, 30, 0.055), transparent 70%), radial-gradient(ellipse 55% 45% at 92% 78%, rgba(21, 122, 75, 0.055), transparent 70%)";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Lavado cromático ambiental */}
      <div
        className="absolute inset-0 transition-[background,opacity] duration-500 ease-out motion-reduce:transition-none"
        style={{ background: wash }}
      />

      {/* Curvas topográficas cartográficas ("Rumbo") */}
      <svg
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none motion-reduce:transform-none"
        style={
          variant === "explore"
            ? { transform: `translate3d(${shiftX}px, ${shiftY}px, 0)` }
            : undefined
        }
      >
        <g
          fill="none"
          stroke={strokeColor}
          strokeWidth="1"
          strokeOpacity={strokeOpacity}
        >
          <path d="M-80 120 C 180 40, 390 210, 640 130 C 890 50, 1020 180, 1280 95" />
          <path d="M-80 190 C 170 110, 410 270, 670 185 C 920 105, 1040 245, 1280 170" />
          <path d="M-80 275 C 160 195, 430 340, 710 255 C 950 185, 1060 325, 1280 255" />
          <path d="M-80 370 C 190 295, 440 430, 740 345 C 980 275, 1080 410, 1280 345" />
          <path d="M-80 470 C 210 390, 470 520, 760 445 C 1010 380, 1110 490, 1280 435" />
          <path d="M120 640 C 310 510, 520 570, 810 490 C 980 445, 1120 530, 1280 510" />
        </g>
        <g fill={strokeColor} fillOpacity={strokeOpacity * 2.1}>
          <circle cx="640" cy="130" r="2.5" />
          <circle cx="710" cy="255" r="2.5" />
          <circle cx="740" cy="345" r="2" />
          <circle cx="410" cy="215" r="2" />
        </g>
      </svg>
    </div>
  );
}
