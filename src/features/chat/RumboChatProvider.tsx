"use client";

import type { ReactNode } from "react";
import type { OrientarResponse } from "@/lib/schemas";
import type { AudienceMode } from "@/types/audience";
import type { ViewMode } from "@/features/shell/SiteNavbar";
import { RumboChatContext, useRumboChatState } from "@/hooks/useRumboChat";

export function RumboChatProvider({
  viewMode,
  audience,
  result,
  children,
}: {
  viewMode: ViewMode;
  audience: AudienceMode;
  result: OrientarResponse | null;
  children: ReactNode;
}) {
  const chat = useRumboChatState({ viewMode, audience, result });
  return (
    <RumboChatContext.Provider value={chat}>{children}</RumboChatContext.Provider>
  );
}
