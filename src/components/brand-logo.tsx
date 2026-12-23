import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "full" | "horizontal" | "sidebar" | "mark";
  className?: string;
}

export function BrandLogo({ variant = "horizontal", className }: BrandLogoProps) {
  if (variant === "full") {
    return (
      <div className={cn("flex flex-col items-center select-none", className)}>
        <img
          src="/images/swetha-logo-full.png"
          alt="Swetha Hospitals — A Better Place To Get Better"
          className="h-auto w-full max-w-[260px] object-contain"
        />
      </div>
    );
  }

  if (variant === "mark") {
    return (
      <img
        src="/images/swetha-mark.png"
        alt="Swetha Hospitals"
        className={cn("h-8 w-auto object-contain select-none", className)}
      />
    );
  }

  if (variant === "sidebar") {
    return (
      <div className={cn("flex items-center gap-2 select-none min-w-0", className)}>
        <img
          src="/images/swetha-mark.png"
          alt="SH"
          className="h-6 w-auto object-contain shrink-0"
        />
        <div className="flex flex-col leading-none min-w-0">
          <div className="flex items-baseline gap-1 tracking-tight whitespace-nowrap">
            <span className="text-[13.5px] font-extrabold text-brand-orange">
              SWETHA
            </span>
            <span className="text-[13.5px] font-extrabold text-brand-teal">
              HOSPITALS
            </span>
          </div>
          <span className="mt-0.5 text-[7.5px] font-semibold tracking-[0.09em] text-brand-charcoal uppercase whitespace-nowrap">
            A Better Place To Get Better
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <img
        src="/images/swetha-mark.png"
        alt="SH"
        className="h-8 w-auto object-contain"
      />
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1 tracking-tight">
          <span className="text-[16px] font-extrabold text-brand-orange">
            SWETHA
          </span>
          <span className="text-[16px] font-extrabold text-brand-teal">
            HOSPITALS
          </span>
        </div>
        <span className="mt-0.5 text-[9px] font-semibold tracking-[0.14em] text-brand-charcoal uppercase">
          A Better Place To Get Better
        </span>
      </div>
    </div>
  );
}
