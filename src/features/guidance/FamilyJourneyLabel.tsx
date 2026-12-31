import { Users } from "lucide-react";
import type { AudienceMode } from "@/types/audience";

export function FamilyJourneyLabel() {
  return (
    <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-1.5 text-xs font-bold text-[#0E1117]">
      <Users className="h-3.5 w-3.5" aria-hidden="true" />
      Recorrido en familia
    </span>
  );
}

export function FamilyJourneyNote({ audience }: { audience: AudienceMode }) {
  if (audience !== "familia") return null;

  return (
    <p className="mb-4 rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] px-4 py-3 text-sm leading-relaxed text-[#14181F]">
      Completen el recorrido juntos. Las respuestas deben reflejar lo que le interesa al estudiante; la familia puede ayudar a conversarlas.
    </p>
  );
}
