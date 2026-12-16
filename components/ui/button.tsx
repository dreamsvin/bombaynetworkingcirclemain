import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Club style: square buttons in spaced capitals. Primary is latte gold with espresso text (white on brown bands)
 * ("Request access"). Secondary is a 1px gold outline ("Explore BNC"); ghost is a text link. Never put two primaries side by side.
 */
export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "lg";

const base =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-none font-medium uppercase tracking-[0.18em] whitespace-nowrap transition-colors duration-base ease-out disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary: "border-2 border-accent bg-accent text-on-accent hover:border-accent-hover hover:bg-accent-hover active:bg-accent-press",
  secondary: "border-2 border-accent text-accent-text hover:bg-accent hover:text-on-accent",
  ghost: "text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg px-1",
};

const sizes: Record<ButtonSize, string> = {
  md: "px-5 text-[0.72rem]",
  lg: "px-8 text-[0.78rem]",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(base, variants[variant], variant !== "ghost" && sizes[size], className);
}

type LinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({ variant = "primary", size = "md", className, children, ...rest }: LinkProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize };

export function Button({ variant = "primary", size = "md", className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />;
}
