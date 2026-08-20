"use client";

import { useFormStatus } from "react-dom";
import { ButtonHTMLAttributes } from "react";
import Link from "next/link";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none";

const variants = {
  primary: `${base} bg-accent text-accent-foreground hover:bg-accent-hover`,
  secondary: `${base} bg-card border border-card-border text-foreground hover:border-accent`,
  ghost: `${base} text-muted hover:text-foreground`,
  danger: `${base} bg-danger text-white hover:opacity-90`,
};

type Variant = keyof typeof variants;

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`${variants[variant]} ${className}`} {...props} />;
}

/** Submit button that disables itself and shows pendingText while a Server Action runs. */
export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
  className = "",
}: {
  children: React.ReactNode;
  pendingText?: string;
  variant?: Variant;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`${variants[variant]} ${className} w-full`}
    >
      {pending ? (pendingText ?? "…") : children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "secondary",
  className = "",
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={`${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}
