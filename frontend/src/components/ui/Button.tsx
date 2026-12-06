import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "default" | "subtle" | "danger" | "link";
type Size = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const variantClass: Record<Variant, string> = {
  primary:
    "bg-[#0052CC] text-white border border-[#0052CC] hover:bg-[#0747A6] disabled:bg-[#4C9AFF] disabled:border-[#4C9AFF]",
  default:
    "bg-white text-[#172B4D] border border-[#DFE1E6] hover:bg-[#EBECF0] disabled:text-[#A5ADBA]",
  subtle:
    "bg-transparent text-[#172B4D] border border-transparent hover:bg-[#EBECF0] disabled:text-[#A5ADBA]",
  danger:
    "bg-[#DE350B] text-white border border-[#DE350B] hover:bg-[#BF2600]",
  link: "bg-transparent text-[#0052CC] border border-transparent hover:underline px-0",
};

const sizeClass: Record<Size, string> = {
  sm: "h-7 px-2 text-xs",
  md: "h-8 px-3 text-sm",
};

export function Button({
  variant = "default",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 rounded-[3px] font-medium transition-colors disabled:cursor-not-allowed ${variantClass[variant]} ${sizeClass[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
