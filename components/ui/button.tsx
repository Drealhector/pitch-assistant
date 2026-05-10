"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { useClickRipple, RipplesLayer } from "@/components/shell/ClickRipple";

/**
 * Stage Black button system. Solid fills, hairline borders, mono labels.
 * No gradients.
 */
const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-[var(--radius-button)] font-[family-name:var(--font-geist-mono)] uppercase tracking-[0.14em] ring-offset-[var(--color-bg)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]",
        solid:
          "bg-[var(--color-text-primary)] text-[var(--color-bg)] hover:opacity-90",
        outline:
          "border border-[var(--color-line-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-line-bright)] hover:bg-[var(--color-surface-2)]",
        ghost:
          "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]",
        link: "text-[var(--color-accent)] underline-offset-4 hover:underline",
        /* Backward-compat aliases */
        gradient:
          "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]",
        glass:
          "border border-[var(--color-line-strong)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-line-bright)] hover:bg-[var(--color-surface-2)]",
      },
      size: {
        sm: "h-8 px-3 text-[10px]",
        default: "h-10 px-5 text-[11px]",
        lg: "h-12 px-7 text-xs",
        xl: "h-14 px-9 text-sm font-semibold",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  ripple?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      ripple = true,
      onPointerDown,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    const { ripples, onPointerDown: rippleHandler } = useClickRipple();

    const composedPointerDown = ripple
      ? (e: React.PointerEvent<HTMLButtonElement>) => {
          rippleHandler(e);
          onPointerDown?.(e);
        }
      : onPointerDown;

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        onPointerDown={composedPointerDown}
        {...props}
      >
        <>
          {children}
          {ripple && !asChild ? <RipplesLayer ripples={ripples} /> : null}
        </>
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
