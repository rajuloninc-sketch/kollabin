import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#0F3D2E] text-white shadow-sm hover:bg-[#14523E] active:scale-[0.99]",
        accent:
          "bg-[#10B981] text-white shadow-sm hover:bg-[#059669] active:scale-[0.99]",
        mint:
          "bg-[#D1FAE5] text-[#0F3D2E] hover:bg-[#A7F3D0]",
        outline:
          "border border-gray-200 bg-white text-[#1F2937] hover:border-[#10B981]/50 hover:bg-[#F8FAF9]",
        ghost:
          "text-[#1F2937] hover:bg-[#D1FAE5]/50 hover:text-[#0F3D2E]",
        destructive:
          "bg-red-600 text-white hover:bg-red-700",
        link: "text-[#0F3D2E] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-10 w-10",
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
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
