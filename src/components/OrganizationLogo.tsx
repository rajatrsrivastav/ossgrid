"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export default function OrganizationLogo({ name, src, size = 40, className }: {
  name: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const [first = name, second] = name.match(/[\p{L}\p{N}]+/gu) ?? [];
  const initials = (second ? first.slice(0, 1) + second.slice(0, 1) : first.slice(0, 2)).toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-control)] border border-[var(--border)] bg-white", className)}
      style={{ width: size, height: size }}
    >
      {src && src !== failedSrc ? (
        <Image src={src} alt="" width={size} height={size} unoptimized className="h-full w-full object-contain p-1.5" onError={() => setFailedSrc(src)} />
      ) : (
        <span className="num text-xs font-semibold text-[#1a1917]">{initials}</span>
      )}
    </span>
  );
}
