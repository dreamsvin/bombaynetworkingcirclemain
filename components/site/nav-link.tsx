"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Header link with aria-current for the active section. */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const path = usePathname();
  const active = path === href || path.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center border-b-2 px-3 text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-fg hover:border-accent hover:text-accent-text",
        active ? "border-accent text-accent-text" : "border-transparent",
      )}
    >
      {children}
    </Link>
  );
}
