import Image from "next/image";
import { CareerAreaIcon } from "@/features/shared/CareerAreaIcon";

// Curated illustrations from assets/revision/gemini. Several related programs share a scene.
// The image is decorative, and the career name remains accessible as live text.
const SCENE_BY_CAREER: Record<string, number> = {
  C01: 2, C02: 5, C03: 4, C04: 23, C05: 6, C06: 9, C07: 12,
  C08: 3, C09: 1, C10: 19, C11: 24, C12: 28, C13: 31, C14: 36,
  C16: 8, C17: 10, C18: 11, C19: 13, C20: 14, C21: 15, C22: 16,
  C23: 18, C24: 20, C25: 21, C26: 22, C27: 4, C28: 25, C29: 26,
  C30: 27, C31: 29, C32: 30, C33: 32, C34: 33, C35: 34, C36: 35,
  C37: 37, C38: 9, C39: 13,
};

export function CareerEditorialImage({ careerId, area }: { careerId: string; area: string }) {
  const scene = SCENE_BY_CAREER[careerId];
  return (
    <div className="relative aspect-[16/9] overflow-hidden bg-[#E7E0D2]">
      {scene ? (
        <Image
          src={`/images/careers/escena-${scene}.webp`}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
          className="object-cover object-[center_35%]"
        />
      ) : (
        <div className="rumbo-scene-fallback flex h-full items-center justify-center text-[#315B48]" aria-hidden="true">
          <CareerAreaIcon area={area} className="h-12 w-12" />
        </div>
      )}
    </div>
  );
}
