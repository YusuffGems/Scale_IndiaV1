import Image from "next/image";
import { cn } from "@/lib/utils/cn";

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Image src="/logo.png" alt="SCALE INDIA" width={compact ? 34 : 132} height={compact ? 34 : 52}
        className={cn(compact ? "h-8 w-8 object-cover object-left" : "h-9 w-auto")} priority />
      {compact ? null : <span className="sr-only">SCALE INDIA</span>}
    </div>
  );
}
