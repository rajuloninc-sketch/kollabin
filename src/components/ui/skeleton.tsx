import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-emerald-950/[0.06]",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
