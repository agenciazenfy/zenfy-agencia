"use client";

import Link from "next/link";
import { track, type ConversionEvent } from "@/lib/track";

type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
  event: ConversionEvent;
  label?: string;
  external?: boolean;
  ariaLabel?: string;
};

export function TrackedLink({ href, children, className, event, label, external, ariaLabel }: Props) {
  const onClick = () => track(event, { label });
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick} aria-label={ariaLabel}>
        {children}
      </a>
    );
  return (
    <Link href={href} className={className} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
