"use client";

import React from "react";
import {
  BAR_W,
  LEFT_PILL_W,
  LEFT_PILL_X,
  MID_CENTER_X,
  RIGHT_PILL_W,
  RIGHT_PILL_X,
  SVG_H,
  SVG_W,
  buildRibbonPath,
  getSnugSectorPillWidth,
  type LayoutNode,
  type RibbonLink,
  type SelectedNode,
} from "@/features/catalog/sankey-layout";

interface SankeySvgCanvasProps {
  col1: LayoutNode[];
  col2: LayoutNode[];
  col3: LayoutNode[];
  ribbonTiers: {
    dimmed: RibbonLink[];
    idle: RibbonLink[];
    active: RibbonLink[];
  };
  visibleSecondaryRibbons: RibbonLink[];
  activeSecondaryNodeKeys: Set<string>;
  effectiveSelected: SelectedNode;
  activeNode: LayoutNode | null;
  hoveredKey: string | null;
  usingMemoryHighlight: boolean;
  nodeMatchCounts: Map<string, number>;
  onHoverNode: (key: string | null) => void;
  onSelectNode: (node: LayoutNode) => void;
}

export function SankeySvgCanvas({
  col1,
  col2,
  col3,
  ribbonTiers,
  visibleSecondaryRibbons,
  activeSecondaryNodeKeys,
  effectiveSelected,
  activeNode,
  hoveredKey,
  usingMemoryHighlight,
  nodeMatchCounts,
  onHoverNode,
  onSelectNode,
}: SankeySvgCanvasProps) {
  function handleNodeKeyDown(
    event: React.KeyboardEvent<SVGGElement>,
    node: LayoutNode
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelectNode(node);
    }
  }

  return (
    <div className="mt-1 hidden min-h-0 flex-1 items-center overflow-hidden md:flex">
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        preserveAspectRatio="xMidYMid meet"
        onMouseLeave={() => onHoverNode(null)}
        className="block h-full w-full select-none"
        style={{ fontFamily: "inherit" }}
        role="img"
        aria-label="Diagrama de flujo conectando actividad, sector y modalidad en Perú"
      >
        <defs>
          <filter
            id="sankey-pill-shadow"
            x="-12%"
            y="-30%"
            width="124%"
            height="170%"
          >
            <feDropShadow
              dx="0"
              dy="1"
              stdDeviation="1.4"
              floodColor="#0E1117"
              floodOpacity="0.08"
            />
          </filter>
          <filter
            id="sankey-pill-shadow-hover"
            x="-15%"
            y="-35%"
            width="130%"
            height="185%"
          >
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="2.6"
              floodColor="#0E1117"
              floodOpacity="0.16"
            />
          </filter>
        </defs>

        {/* Encabezados de columna */}
        <text
          x={LEFT_PILL_X + LEFT_PILL_W / 2}
          y={18}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={700}
          letterSpacing="0.06em"
          fill="#4E5563"
        >
          ACTIVIDAD
        </text>
        <text
          x={MID_CENTER_X}
          y={18}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={700}
          letterSpacing="0.06em"
          fill="#4E5563"
        >
          SECTOR
        </text>
        <text
          x={RIGHT_PILL_X + RIGHT_PILL_W / 2}
          y={18}
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={700}
          letterSpacing="0.06em"
          fill="#4E5563"
        >
          MODALIDAD
        </text>

        {/* 1. Bandas principales en capas agrupadas (sin costuras por doble alfa) */}
        <g
          style={{ opacity: 0.09 }}
          className="pointer-events-none transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        >
          {ribbonTiers.dimmed.map((r) => (
            <path key={r.key} d={buildRibbonPath(r)} fill={r.color} />
          ))}
        </g>
        <g
          style={{ opacity: usingMemoryHighlight ? 0.44 : 0.34 }}
          className="pointer-events-none transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        >
          {ribbonTiers.idle.map((r) => (
            <path key={r.key} d={buildRibbonPath(r)} fill={r.color} />
          ))}
        </g>
        <g
          style={{ opacity: 0.78 }}
          className="pointer-events-none transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        >
          {ribbonTiers.active.map((r) => (
            <path key={r.key} d={buildRibbonPath(r)} fill={r.color} />
          ))}
        </g>

        {/* 2. Rutas afines punteadas por encima de las bandas principales */}
        {visibleSecondaryRibbons.map((r) => {
          const d = buildRibbonPath(r);
          return (
            <g key={r.key} className="pointer-events-none">
              <path
                d={d}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={3.1}
                strokeOpacity={0.82}
              />
              <path
                d={d}
                fill={r.color}
                fillOpacity={0.22}
                stroke={r.color}
                strokeWidth={1.65}
                strokeDasharray="6 4"
                strokeOpacity={0.95}
              />
            </g>
          );
        })}

        {/* 3. Columna central: barras reales por Sector + píldoras blancas sólidas */}
        {col2.map((sector) => {
          const isSelected =
            effectiveSelected?.col === "area" &&
            effectiveSelected.id === sector.id;
          const isHovered = hoveredKey === sector.key;
          const matchCount = nodeMatchCounts.get(sector.key) ?? 0;
          const isDimmed =
            activeNode !== null && !isSelected && !isHovered && matchCount === 0;
          const isConnected =
            activeNode !== null && !isSelected && !isHovered && matchCount > 0;
          const showRatio =
            activeNode !== null &&
            activeNode.col !== "area" &&
            matchCount > 0 &&
            matchCount < sector.count;

          const pillLabel = showRatio
            ? `${sector.shortLabel} (${matchCount}/${sector.count})`
            : `${sector.shortLabel} (${sector.count})`;
          const pillW = getSnugSectorPillWidth(pillLabel);
          const pillX = MID_CENTER_X - pillW / 2;
          const pillH = 26;
          const pillY = sector.y + sector.h / 2 - pillH / 2;

          const pillFill = isSelected
            ? "#0E1117"
            : isHovered
              ? "#FAFAFA"
              : "#FFFFFF";
          const pillStroke =
            isSelected || isHovered || isConnected
              ? sector.color
              : isDimmed
                ? "#E4E4E7"
                : "#D4D4D8";
          const pillStrokeW = isSelected ? 2 : isHovered ? 1.8 : isConnected ? 1.25 : 1;

          return (
            <g
              key={sector.key}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`${sector.label}, ${sector.count} carreras${
                showRatio ? `, ${matchCount} en el filtro activo` : ""
              }`}
              onMouseEnter={() => onHoverNode(sector.key)}
              onMouseLeave={() => onHoverNode(null)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelectNode(sector)}
              onKeyDown={(e) => handleNodeKeyDown(e, sector)}
              style={{ outline: "none" }}
              className="cursor-pointer"
            >
              <rect
                x={sector.x}
                y={sector.y}
                width={BAR_W}
                height={sector.h}
                rx={3}
                fill={sector.color}
                style={{ opacity: isDimmed ? 0.34 : 0.96 }}
                className="transition-opacity duration-200 motion-reduce:transition-none"
              />
              {isSelected && (
                <rect
                  x={pillX - 2.5}
                  y={pillY - 2.5}
                  width={pillW + 5}
                  height={pillH + 5}
                  rx={15.5}
                  fill="none"
                  stroke="#0E1117"
                  strokeOpacity={0.2}
                  strokeWidth={2}
                  className="pointer-events-none"
                />
              )}
              <rect
                x={pillX}
                y={pillY}
                width={pillW}
                height={pillH}
                rx={13}
                fill={pillFill}
                stroke={pillStroke}
                strokeWidth={pillStrokeW}
                filter={
                  isHovered || isSelected
                    ? "url(#sankey-pill-shadow-hover)"
                    : "url(#sankey-pill-shadow)"
                }
              />
              <circle
                cx={pillX + 12}
                cy={sector.y + sector.h / 2}
                r={3.5}
                fill={isSelected ? "#FFFFFF" : sector.color}
                style={{ opacity: isDimmed ? 0.55 : 1 }}
                className="pointer-events-none"
              />
              <text
                x={pillX + 21}
                y={sector.y + sector.h / 2 + 4.3}
                textAnchor="start"
                fontSize={12.5}
                fontWeight={isSelected || isHovered || isConnected ? 700 : 600}
                fill={isSelected ? "#FFFFFF" : isDimmed ? "#52525B" : "#0E1117"}
                style={{ fontVariantNumeric: "tabular-nums" }}
                className="pointer-events-none"
              >
                {pillLabel}
              </text>
            </g>
          );
        })}

        {/* 4. Columnas laterales: Actividad y Modalidad */}
        {[...col1, ...col3].map((node) => {
          const isMod = node.col === "modality";
          const isSelected =
            effectiveSelected?.col === node.col &&
            effectiveSelected.id === node.id;
          const isHovered = hoveredKey === node.key;
          const matchCount = nodeMatchCounts.get(node.key) ?? 0;
          const hasSecMatch = activeSecondaryNodeKeys.has(node.key);
          const isDimmed =
            activeNode !== null &&
            !isSelected &&
            !isHovered &&
            matchCount === 0 &&
            !hasSecMatch;
          const isConnected =
            activeNode !== null &&
            !isSelected &&
            !isHovered &&
            (matchCount > 0 || hasSecMatch);

          const pillX = isMod ? RIGHT_PILL_X : LEFT_PILL_X;
          const pillW = isMod ? RIGHT_PILL_W : LEFT_PILL_W;
          const pillH = isMod ? 58 : 38;
          const pillY = node.y + node.h / 2 - pillH / 2;

          const barFill = isSelected
            ? "#0E1117"
            : isHovered
              ? "#27272A"
              : node.color;
          const pillFill = isSelected
            ? "#0E1117"
            : isHovered
              ? "#F4F4F5"
              : "#FFFFFF";
          const pillStroke = isSelected
            ? "#0E1117"
            : isHovered
              ? "#3F3F46"
              : hasSecMatch && matchCount === 0
                ? "#52525B"
                : isConnected
                  ? "#71717A"
                  : isDimmed
                    ? "#E4E4E7"
                    : "#D4D4D8";
          const pillStrokeW = isSelected || isHovered ? 1.6 : isConnected ? 1.2 : 1;
          const titleColor = isSelected
            ? "#FFFFFF"
            : isDimmed
              ? "#52525B"
              : "#0E1117";
          const subColor = isSelected
            ? "#E4E4E7"
            : isDimmed
              ? "#52525B"
              : "#3F3F46";

          const showActRatio =
            !isMod &&
            activeNode !== null &&
            activeNode.col !== "activity" &&
            matchCount > 0 &&
            matchCount < node.count;

          return (
            <g
              key={node.key}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`${node.label}, ${node.count} carreras${
                activeNode !== null ? `, ${matchCount} en el filtro activo` : ""
              }`}
              onMouseEnter={() => onHoverNode(node.key)}
              onMouseLeave={() => onHoverNode(null)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelectNode(node)}
              onKeyDown={(e) => handleNodeKeyDown(e, node)}
              style={{ outline: "none" }}
              className="cursor-pointer"
            >
              <rect
                x={node.x}
                y={node.y}
                width={BAR_W}
                height={node.h}
                rx={3}
                fill={barFill}
                style={{ opacity: isDimmed ? 0.3 : 1 }}
                className="transition-opacity duration-200 motion-reduce:transition-none"
              />
              {isSelected && (
                <rect
                  x={pillX - 2.5}
                  y={pillY - 2.5}
                  width={pillW + 5}
                  height={pillH + 5}
                  rx={isMod ? 14 : 17}
                  fill="none"
                  stroke="#0E1117"
                  strokeOpacity={0.2}
                  strokeWidth={2}
                  className="pointer-events-none"
                />
              )}
              <rect
                x={pillX}
                y={pillY}
                width={pillW}
                height={pillH}
                rx={isMod ? 12 : 15}
                fill={pillFill}
                stroke={pillStroke}
                strokeDasharray={
                  !isSelected && hasSecMatch && matchCount === 0
                    ? "4 2.5"
                    : undefined
                }
                strokeWidth={pillStrokeW}
                filter={
                  isHovered || isSelected
                    ? "url(#sankey-pill-shadow-hover)"
                    : "url(#sankey-pill-shadow)"
                }
              />

              {isMod ? (
                <>
                  <rect
                    x={pillX + 12}
                    y={pillY + 19}
                    width={7}
                    height={7}
                    rx={2}
                    fill={isSelected ? "#FFFFFF" : node.color}
                    style={{ opacity: isDimmed ? 0.5 : 1 }}
                    className="pointer-events-none"
                  />
                  <text
                    x={pillX + 26}
                    y={pillY + 27}
                    textAnchor="start"
                    fontSize={13.5}
                    fontWeight={700}
                    fill={titleColor}
                    className="pointer-events-none"
                  >
                    {node.shortLabel}
                  </text>
                  <text
                    x={pillX + 26}
                    y={pillY + 45}
                    textAnchor="start"
                    fontSize={12}
                    fontWeight={500}
                    fill={subColor}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                    className="pointer-events-none"
                  >
                    {activeNode !== null
                      ? "en el filtro"
                      : node.id === "universitaria"
                        ? "En universidad"
                        : "Instituto técnico"}
                  </text>
                  <text
                    x={pillX + pillW - 14}
                    y={pillY + (activeNode !== null ? 29 : 35)}
                    textAnchor="end"
                    fontSize={activeNode !== null ? 16 : 19}
                    fontWeight={800}
                    fill={titleColor}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                    className="pointer-events-none"
                  >
                    {activeNode !== null ? matchCount : node.count}
                  </text>
                  {activeNode !== null && (
                    <text
                      x={pillX + pillW - 14}
                      y={pillY + 45}
                      textAnchor="end"
                      fontSize={12}
                      fontWeight={600}
                      fill={subColor}
                      style={{ fontVariantNumeric: "tabular-nums" }}
                      className="pointer-events-none"
                    >
                      /{node.count}
                    </text>
                  )}
                </>
              ) : (
                <>
                  <rect
                    x={pillX + 12}
                    y={node.y + node.h / 2 - 3.5}
                    width={7}
                    height={7}
                    rx={2}
                    fill={isSelected ? "#FFFFFF" : node.color}
                    style={{ opacity: isDimmed ? 0.5 : 1 }}
                    className="pointer-events-none"
                  />
                  <text
                    x={pillX + 26}
                    y={node.y + node.h / 2 + 4.8}
                    textAnchor="start"
                    fontSize={13}
                    fontWeight={isSelected || isHovered || isConnected ? 700 : 600}
                    fill={titleColor}
                    className="pointer-events-none"
                  >
                    {node.shortLabel}
                  </text>
                  <text
                    x={pillX + pillW - 12}
                    y={node.y + node.h / 2 + 4.8}
                    textAnchor="end"
                    fontSize={12.5}
                    fontWeight={700}
                    fill={isSelected ? "#E4E4E7" : isDimmed ? "#52525B" : "#3F3F46"}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                    className="pointer-events-none"
                  >
                    {showActRatio ? `${matchCount}/${node.count}` : node.count}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
