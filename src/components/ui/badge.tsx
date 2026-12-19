import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#0F3D2E] text-white",
        mint: "bg-[#D1FAE5] text-[#0F3D2E]",
        emerald: "bg-[#10B981]/15 text-[#047857]",
        sage: "bg-[#6EE7B7]/30 text-[#0F3D2E]",
        outline: "border border-gray-200 bg-white text-gray-700",
        amber: "bg-amber-100 text-amber-800",
        muted: "bg-gray-100 text-gray-600",
      },
    },
    defaultVariants: {
      variant: "mint",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
