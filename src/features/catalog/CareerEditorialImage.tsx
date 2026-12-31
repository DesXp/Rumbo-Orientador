import Image from "next/image";
import { CareerAreaIcon } from "@/features/shared/CareerAreaIcon";
import { getAreaVisualTheme } from "@/lib/career-area-theme";

// Ilustraciones curadas en assets/revision/gemini (formato nativo 825x1100, proporción 3:4 vertical).
const SCENE_BY_CAREER: Record<string, number> = {
  C01: 2, C02: 5, C03: 4, C04: 23, C05: 6, C06: 9, C07: 12,
  C08: 3, C09: 1, C10: 19, C11: 24, C12: 28, C13: 31, C14: 36,
  C16: 8, C17: 10, C18: 11, C19: 13, C20: 14, C21: 15, C22: 16,
  C23: 18, C24: 20, C25: 21, C26: 22, C27: 4, C28: 25, C29: 26,
  C30: 27, C31: 29, C32: 30, C33: 32, C34: 33, C35: 34, C36: 35,
  C37: 37, C38: 9, C39: 13,
};

interface CareerEditorialImageProps {
  careerId: string;
  area: string;
  variant?: "portrait" | "card";
}

export function CareerEditorialImage({
  careerId,
  area,
  variant = "portrait",
}: CareerEditorialImageProps) {
  const scene = SCENE_BY_CAREER[careerId];
  const theme = getAreaVisualTheme(area);

  // Las fotos reales son 3:4 verticales (825x1100). En desktop usamos proporción 3:4 nativa
  // para mostrar rostros, manos y herramientas completos sin recortar cabezas ni mostrar techo vacío.
  const frameClass =
    variant === "portrait"
      ? "relative aspect-[1/1] w-full overflow-hidden bg-[#F4F4F5] sm:h-full sm:w-[168px] sm:aspect-[3/4] sm:shrink-0 lg:w-[172px] xl:w-[186px]"
      : "relative aspect-[4/5] w-full overflow-hidden bg-[#F4F4F5]";

  return (
    <div className={frameClass}>
      {scene ? (
        <Image
          src={`/images/careers/escena-${scene}.webp`}
          alt=""
          fill
          sizes="(max-width: 639px) 100vw, 200px"
          className="object-cover object-[center_30%] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="rumbo-scene-fallback flex h-full w-full flex-col items-center justify-center gap-2 p-4"
          style={{ color: theme.hex }}
          aria-hidden="true"
        >
          <CareerAreaIcon area={area} className="h-11 w-11 opacity-85" />
          <span className="text-center text-xs font-bold text-[#4E5563]">
            {area}
          </span>
        </div>
      )}
    </div>
  );
}
