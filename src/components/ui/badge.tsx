import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold leading-snug",
  {
    variants: {
      variant: {
        neutral: "bg-[#EFEAE0] text-[#14181F]",
        brand: "bg-[#EAEFF7] text-[#1B2A4A]",
        success: "bg-[#EAF7F0] text-[#157A4B]",
        accent: "bg-[#FFF1EB] text-[#B83B12]",
        solidBrand: "bg-[#0E1117] text-[#FDFBF7]",
        solidSuccess: "bg-[#157A4B] text-[#FDFBF7]",
        solidAccent: "bg-[#D94B1E] text-[#FDFBF7]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
