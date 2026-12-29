"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-bold transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94B1E] disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-[#D94B1E] text-[#FDFBF7] border-b-4 border-[#8F2A09] hover:bg-[#B83B12] active:translate-y-[2px] active:scale-[0.985] active:border-b-0",
        primary:
          "bg-[#D94B1E] text-[#FDFBF7] border-b-4 border-[#8F2A09] hover:bg-[#B83B12] active:translate-y-[2px] active:scale-[0.985] active:border-b-0",
        secondary:
          "bg-[#0E1117] text-[#FDFBF7] border-b-4 border-[#090C11] hover:bg-[#1F2937] active:translate-y-[2px] active:scale-[0.985] active:border-b-0",
        success:
          "bg-[#157A4B] text-[#FDFBF7] border-b-4 border-[#0F5936] hover:bg-[#0F5936] active:translate-y-[2px] active:scale-[0.985] active:border-b-0",
        outline:
          "bg-[#FDFBF7] text-[#14181F] border border-[#CBC2B3] border-b-[3px] border-b-[#ABA190] hover:bg-[#EFEAE0] hover:border-[#0E1117] active:translate-y-[2px] active:scale-[0.985] active:border-b",
        outlineDark:
          "bg-white/6 text-[#FDFBF7] border border-white/25 border-b-[3px] border-b-white/15 hover:bg-white/14 active:translate-y-[2px] active:scale-[0.985] active:border-b",
        ghost:
          "bg-transparent text-[#14181F] hover:bg-[#EFEAE0]",
        link:
          "bg-transparent text-[#0E1117] underline-offset-4 hover:underline hover:text-[#B83B12] p-0 min-h-0",
      },
      size: {
        default: "min-h-12 px-5 py-3 text-base",
        sm: "min-h-11 px-4 py-2 text-sm",
        lg: "min-h-14 px-7 py-3.5 text-base",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { buttonVariants };
