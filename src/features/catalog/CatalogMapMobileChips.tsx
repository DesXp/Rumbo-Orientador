"use client";

import React from "react";
import type {
  LayoutNode,
  SelectedNode,
} from "@/features/catalog/sankey-layout";

interface CatalogMapMobileChipsProps {
  col1: LayoutNode[];
  col2: LayoutNode[];
  col3: LayoutNode[];
  effectiveSelected: SelectedNode;
  onSelectNode: (node: LayoutNode) => void;
}

export function CatalogMapMobileChips({
  col1,
  col2,
  col3,
  effectiveSelected,
  onSelectNode,
}: CatalogMapMobileChipsProps) {
  return (
    <div className="mt-4 select-none space-y-4 md:hidden">
      {(
        [
          ["Actividad", col1],
          ["Sector", col2],
          ["Modalidad", col3],
        ] as const
      ).map(([title, list]) => (
        <div key={title}>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#52525B]">
            {title}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {list.map((node) => {
              const active =
                effectiveSelected?.col === node.col &&
                effectiveSelected.id === node.id;
              return (
                <button
                  key={node.key}
                  type="button"
                  onClick={() => onSelectNode(node)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    active
                      ? "border-[#0E1117] bg-[#0E1117] text-white"
                      : "border-[#E4E4E7] bg-white text-[#18181B]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 shrink-0 ${
                      node.col === "area" ? "rounded-full" : "rounded-[2px]"
                    }`}
                    style={{
                      backgroundColor: active ? "#FFFFFF" : node.color,
                    }}
                    aria-hidden="true"
                  />
                  <span>
                    {node.label} ({node.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
