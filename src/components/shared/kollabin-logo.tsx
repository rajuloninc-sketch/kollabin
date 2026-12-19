import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface KollabinLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function KollabinLogo({
  href = "/",
  size = "md",
  className,
}: KollabinLogoProps) {
  const iconSize =
    size === "lg" ? "h-10 w-10" : size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const textSize =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-lg" : "text-xl";

  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5 group", className)}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-xl bg-gradient-to-br from-[#0F3D2E] to-[#10B981] text-white shadow-sm transition-transform group-hover:scale-105",
          iconSize
        )}
      >
        <Sparkles className="h-4 w-4" />
      </span>
      <span
        className={cn(
          "font-extrabold tracking-tight text-[#0F3D2E]",
          textSize
        )}
      >
        Kollab<span className="text-[#10B981]">in</span>
      </span>
    </Link>
  );
}
