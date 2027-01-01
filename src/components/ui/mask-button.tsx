"use client";

import * as React from "react";

export type MaskButtonMask = "nature" | "urban" | "forest";
export type MaskButtonVariant = "primary" | "secondary";
export type MaskButtonSize = "sm" | "md" | "lg";

export type MaskButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Sprite-sheet mask animated on hover to reveal the label */
  mask?: MaskButtonMask;
  /** Color of the masked face */
  variant?: MaskButtonVariant;
  size?: MaskButtonSize;
};

const MASK_ASSETS: Record<
  MaskButtonMask,
  {
    src: string;
    size: string;
    inClass: string;
    outClass: string;
  }
> = {
  nature: {
    src: "https://cdn.21st.dev/assets/localized/7553e2e81c1db164045f012818048daa5d89f1d8dfc1c6fa19f2771153ef5c65.png",
    size: "2300% 100%",
    inClass: "animate-mask-nature-in",
    outClass: "animate-mask-nature-out",
  },
  urban: {
    src: "https://cdn.21st.dev/assets/localized/841aa7000857f65ecbfcfe6d33d3b3bf2d50efedf8d72917027def38f3d79570.png",
    size: "3000% 100%",
    inClass: "animate-mask-urban-in",
    outClass: "animate-mask-urban-out",
  },
  forest: {
    src: "https://cdn.21st.dev/assets/localized/81c9867f906a33633679ecdb90fc3063b8ebc1bfa1a5a02c6dd8bb539552d5da.png",
    size: "7100% 100%",
    inClass: "animate-mask-forest-in",
    outClass: "animate-mask-forest-out",
  },
};

const SIZE_CLASSES: Record<MaskButtonSize, string> = {
  sm: "h-[var(--button-height-sm)] rounded-[var(--radius-button-sm)] px-4 text-xs",
  md: "h-[var(--button-height-md)] rounded-[var(--radius-button-md)] px-6 text-sm",
  lg: "h-[var(--button-height-lg)] rounded-[var(--radius-button-lg)] px-8 text-base",
};

const VARIANT_CLASSES: Record<MaskButtonVariant, { base: string; fill: string }> = {
  primary: {
    base: "border-[#C49A6C] bg-[#1A120D] text-[#F7F2EB]",
    fill: "bg-[#B8895C] text-[#18110C]",
  },
  secondary: {
    base: "border-[#C49A6C]/45 bg-[#2A1D15] text-[#F7F2EB]",
    fill: "bg-[#18110C] text-[#F7F2EB]",
  },
};

export const MaskButton = React.forwardRef<HTMLButtonElement, MaskButtonProps>(
  function MaskButton(
    {
      mask = "nature",
      variant = "primary",
      size = "md",
      type = "button",
      className = "",
      children,
      disabled,
      onPointerEnter,
      onPointerLeave,
      onFocus,
      onBlur,
      onKeyDown,
      onKeyUp,
      ...rest
    },
    ref
  ) {
    const [active, setActive] = React.useState(false);
    const [touched, setTouched] = React.useState(false);
    const [pressed, setPressed] = React.useState(false);

    const cfg = MASK_ASSETS[mask];
    const tone = VARIANT_CLASSES[variant];

    const maskStyle: React.CSSProperties = {
      WebkitMaskImage: `url(${cfg.src})`,
      maskImage: `url(${cfg.src})`,
      WebkitMaskRepeat: "no-repeat",
      maskRepeat: "no-repeat",
      WebkitMaskSize: cfg.size,
      maskSize: cfg.size,
      WebkitMaskPosition: active ? "100% 0" : "0 0",
      maskPosition: active ? "100% 0" : "0 0",
    };

    const animClass = !touched
      ? ""
      : active
      ? `motion-safe:${cfg.inClass}`
      : `motion-safe:${cfg.outClass}`;

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        data-pressed={pressed ? "true" : undefined}
        onPointerEnter={(e) => {
          setTouched(true);
          setActive(true);
          onPointerEnter?.(e);
        }}
        onPointerLeave={(e) => {
          setActive(false);
          setPressed(false);
          onPointerLeave?.(e);
        }}
        onFocus={(e) => {
          setTouched(true);
          setActive(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setActive(false);
          setPressed(false);
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") setPressed(true);
          onKeyDown?.(e);
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") setPressed(false);
          onKeyUp?.(e);
        }}
        className={[
          "relative inline-flex items-center justify-center overflow-hidden border font-semibold uppercase tracking-[0.14em] select-none transition-transform duration-150 active:scale-[0.96] data-[pressed=true]:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:pointer-events-none disabled:opacity-50",
          SIZE_CLASSES[size],
          tone.base,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        <span className="relative z-0 inline-flex items-center justify-center gap-2 whitespace-nowrap">
          {children}
        </span>
        <span
          aria-hidden="true"
          style={maskStyle}
          className={[
            "pointer-events-none absolute inset-0 z-10 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[inherit]",
            tone.fill,
            animClass,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {children}
        </span>
      </button>
    );
  }
);

MaskButton.displayName = "MaskButton";
export default MaskButton;
