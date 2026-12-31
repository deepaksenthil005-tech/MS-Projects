"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useId,
  useCallback,
  isValidElement,
  ReactNode,
  Suspense,
} from "react";
import { createPortal } from "react-dom";
import PathnameObserver from "@/components/common/PathnameObserver";

export type TooltipPosition = "top" | "bottom" | "left" | "right";
export type TooltipVariant = "dark" | "light" | "glass" | "indigo";

export interface TooltipProps {
  /** The text or custom element to display inside the tooltip */
  content?: ReactNode;
  /** The target element that triggers the tooltip */
  children: ReactNode;
  /** Preferred tooltip position relative to the trigger. Defaults to 'top' */
  position?: TooltipPosition;
  /** Visual variant. Defaults to 'dark' */
  variant?: TooltipVariant;
  /** Delay before displaying the tooltip in ms. Defaults to 100ms */
  delay?: number;
  /** Whether to render the pointer arrow. Defaults to true */
  arrow?: boolean;
  /** Distance in pixels between the trigger and the tooltip. Defaults to 7 */
  offset?: number;
  /** Whether the tooltip is disabled */
  disabled?: boolean;
  /** Additional custom classes for the tooltip container */
  className?: string;
  /** Inline / block display wrapper — only used when children is plain text (not a React element) */
  inline?: boolean;
  /**
   * Max characters to show in the tooltip before truncating with "…".
   * Only applies when `content` is a plain string. Defaults to 250.
   * Set to 0 or Infinity to disable truncation.
   */
  maxLength?: number;
}

interface TooltipCoords {
  top: number;
  left: number;
  arrowOffset: number;
  actualPosition: TooltipPosition;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = "top",
  variant = "dark",
  delay = 100,
  arrow = true,
  offset = 7,
  disabled = false,
  className = "",
  inline = false,
  maxLength = 250,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);
  const [mounted, setMounted] = useState(false);

  const triggerRef = useRef<HTMLElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const tooltipId = useId();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const calculatePositionFromCursor = useCallback(
    (cursorX: number, cursorY: number): TooltipCoords | null => {
      const tooltipEl = tooltipRef.current;
      const tooltipWidth = tooltipEl ? tooltipEl.offsetWidth : 160;
      const tooltipHeight = tooltipEl ? tooltipEl.offsetHeight : 34;

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const screenPadding = 8;

      if (position === "right" || position === "left") {
        let actualPosition: TooltipPosition = position;
        if (actualPosition === "right" && cursorX + tooltipWidth + offset + 12 > viewportWidth - screenPadding) {
          actualPosition = "left";
        } else if (actualPosition === "left" && cursorX - tooltipWidth - offset - 12 < screenPadding) {
          actualPosition = "right";
        }

        const left =
          actualPosition === "right"
            ? cursorX + offset + 12
            : cursorX - tooltipWidth - offset - 12;

        const idealTop = cursorY - tooltipHeight / 2;
        const top = Math.max(
          screenPadding,
          Math.min(idealTop, viewportHeight - tooltipHeight - screenPadding)
        );

        const arrowOffset = Math.max(10, Math.min(cursorY - top, tooltipHeight - 10));

        return {
          top: Math.round(top),
          left: Math.round(left),
          arrowOffset: Math.round(arrowOffset),
          actualPosition,
        };
      }

      // Default: show above cursor
      let actualPosition: TooltipPosition = position === "bottom" ? "bottom" : "top";

      // Flip if not enough space
      if (actualPosition === "top" && cursorY - tooltipHeight - offset < screenPadding) {
        actualPosition = "bottom";
      } else if (actualPosition === "bottom" && cursorY + tooltipHeight + offset > viewportHeight - screenPadding) {
        actualPosition = "top";
      }

      const top =
        actualPosition === "top"
          ? cursorY - tooltipHeight - offset
          : cursorY + offset + 16; // +16 to clear the cursor pointer

      const idealLeft = cursorX - tooltipWidth / 2;
      const left = Math.max(
        screenPadding,
        Math.min(idealLeft, viewportWidth - tooltipWidth - screenPadding)
      );

      const arrowOffset = Math.max(12, Math.min(cursorX - left, tooltipWidth - 12));

      return {
        top: Math.round(top),
        left: Math.round(left),
        arrowOffset: Math.round(arrowOffset),
        actualPosition,
      };
    },
    [position, offset]
  );

  const updatePositionFromCursor = useCallback(() => {
    const next = calculatePositionFromCursor(mousePos.current.x, mousePos.current.y);
    if (next) setCoords(next);
  }, [calculatePositionFromCursor]);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      if (isOpen) {
        const next = calculatePositionFromCursor(e.clientX, e.clientY);
        if (next) setCoords(next);
      }
    },
    [isOpen, calculatePositionFromCursor]
  );

  const show = useCallback((e?: React.MouseEvent<HTMLElement>) => {
    if (disabled || !content) return;
    if (e) mousePos.current = { x: e.clientX, y: e.clientY };
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      const initialCoords = calculatePositionFromCursor(mousePos.current.x, mousePos.current.y);
      if (initialCoords) setCoords(initialCoords);
      setIsOpen(true);
    }, delay);
  }, [disabled, content, delay, calculatePositionFromCursor]);

  const hide = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsOpen(false);
    setCoords(null);
  }, []);

  // Track mouse movement over trigger to keep tooltip near cursor
  useEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    trigger.addEventListener("mousemove", handleMouseMove);
    return () => trigger.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  // Recalculate on scroll / resize
  useEffect(() => {
    if (!isOpen) return;
    updatePositionFromCursor();
    window.addEventListener("scroll", updatePositionFromCursor, { capture: true, passive: true });
    window.addEventListener("resize", updatePositionFromCursor, { passive: true });
    return () => {
      window.removeEventListener("scroll", updatePositionFromCursor, { capture: true });
      window.removeEventListener("resize", updatePositionFromCursor);
    };
  }, [isOpen, updatePositionFromCursor]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Hide tooltip on route changes so it never lingers across navigation or back/forward
  // Hide tooltip on browser history navigation, bfcache restore, or window blur
  useEffect(() => {
    const handleHide = () => hide();
    window.addEventListener("pagehide", handleHide);
    window.addEventListener("pageshow", handleHide);
    window.addEventListener("popstate", handleHide);
    window.addEventListener("blur", handleHide);
    return () => {
      window.removeEventListener("pagehide", handleHide);
      window.removeEventListener("pageshow", handleHide);
      window.removeEventListener("popstate", handleHide);
      window.removeEventListener("blur", handleHide);
    };
  }, [hide]);

  /**
   * Stable ref callback — never recreated between renders.
   * React 19 forbids ref callbacks that change identity during render.
   */
  const setTriggerRef = useCallback((node: HTMLElement | null) => {
    triggerRef.current = node;
  }, []);

  if (!content || (typeof content === "string" && !content.trim()) || disabled) {
    return <>{children}</>;
  }


  const triggerElement = (() => {
    // asChild: merge handlers directly onto the child element — no extra DOM node
    if (isValidElement(children)) {
      const child = children as React.ReactElement<React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }>;
      return React.cloneElement(child, {
        ref: setTriggerRef,
        "aria-describedby": isOpen ? tooltipId : undefined,
        onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
          child.props.onMouseEnter?.(e);
          show(e);
        },
        onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
          child.props.onMouseLeave?.(e);
          hide();
        },
        onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
          child.props.onPointerDown?.(e);
          hide();
        },
        onClick: (e: React.MouseEvent<HTMLElement>) => {
          child.props.onClick?.(e);
          hide();
        },
        onFocus: (e: React.FocusEvent<HTMLElement>) => {
          child.props.onFocus?.(e);
          if (e.currentTarget.matches(":focus-visible")) {
            show();
          }
        },
        onBlur: (e: React.FocusEvent<HTMLElement>) => {
          child.props.onBlur?.(e);
          hide();
        },
      });
    }

    // Fallback: wrap plain text / fragments in a span
    return (
      <span
        ref={setTriggerRef}
        className={inline ? "inline-flex items-center" : "inline-block"}
        onMouseEnter={(e) => show(e)}
        onMouseLeave={hide}
        onPointerDown={hide}
        onClick={hide}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) {
            show();
          }
        }}
        onBlur={hide}
        aria-describedby={isOpen ? tooltipId : undefined}
      >
        {children}
      </span>
    );
  })();

  // Variant themes
  const themeStyles = {
    dark: {
      bg: "bg-slate-900/95 text-slate-100 border-slate-700/60 shadow-xl shadow-slate-950/40 backdrop-blur-md",
      arrowFill: "#0f172a",
      arrowBorder: "rgba(51, 65, 85, 0.6)",
    },
    glass: {
      bg: "bg-slate-900/85 text-white border-white/15 shadow-2xl shadow-black/40 backdrop-blur-lg",
      arrowFill: "rgba(15, 23, 42, 0.85)",
      arrowBorder: "rgba(255, 255, 255, 0.15)",
    },
    light: {
      bg: "bg-white text-slate-800 border-slate-200 shadow-xl shadow-slate-900/10",
      arrowFill: "#ffffff",
      arrowBorder: "rgba(226, 232, 240, 1)",
    },
    indigo: {
      bg: "bg-indigo-950/95 text-indigo-100 border-indigo-700/60 shadow-xl shadow-indigo-950/40 backdrop-blur-md",
      arrowFill: "#1e1b4b",
      arrowBorder: "rgba(67, 56, 202, 0.6)",
    },
  }[variant];

  // Truncate long string content
  const displayContent: ReactNode = (() => {
    if (typeof content === "string" && maxLength > 0 && isFinite(maxLength) && content.length > maxLength) {
      return content.slice(0, maxLength).trimEnd() + "…";
    }
    return content;
  })();

  // Micro-offset for entrance animation based on actual position
  const getInitialTransform = (pos: TooltipPosition) => {
    switch (pos) {
      case "top":
        return "translateY(3px) scale(0.97)";
      case "bottom":
        return "translateY(-3px) scale(0.97)";
      case "left":
        return "translateX(3px) scale(0.97)";
      case "right":
        return "translateX(-3px) scale(0.97)";
    }
  };

  const isShortText = typeof displayContent === "string" && displayContent.length < 45;

  const tooltipPortal =
    mounted && isOpen && coords
      ? createPortal(
        <div
          id={tooltipId}
          ref={(node) => {
            tooltipRef.current = node;
          }}
          role="tooltip"
          style={{
            position: "fixed",
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            transition: "opacity 120ms cubic-bezier(0.16, 1, 0.3, 1), transform 120ms cubic-bezier(0.16, 1, 0.3, 1)",
            transform: isOpen ? "translate(0, 0) scale(1)" : getInitialTransform(coords.actualPosition),
          }}
          className={`z-[99999] pointer-events-none select-none max-w-xs px-2.5 py-1.5 text-xs font-medium leading-snug rounded-lg border tracking-normal antialiased ${isShortText ? "whitespace-nowrap text-center" : "text-left whitespace-normal break-words"
            } ${themeStyles.bg} ${className}`}
        >
          {displayContent}

          {arrow && (
            <span
              style={{
                position: "absolute",
                width: "10px",
                height: "5px",
                ...(coords.actualPosition === "top"
                  ? {
                    bottom: "-5px",
                    left: `${coords.arrowOffset}px`,
                    transform: "translateX(-50%)",
                  }
                  : coords.actualPosition === "bottom"
                    ? {
                      top: "-5px",
                      left: `${coords.arrowOffset}px`,
                      transform: "translateX(-50%) rotate(180deg)",
                    }
                    : coords.actualPosition === "left"
                      ? {
                        right: "-7px",
                        top: `${coords.arrowOffset}px`,
                        transform: "translateY(-50%) rotate(270deg)",
                      }
                      : {
                        left: "-7px",
                        top: `${coords.arrowOffset}px`,
                        transform: "translateY(-50%) rotate(90deg)",
                      }),
              }}
              className="pointer-events-none flex items-center justify-center"
            >
              <svg
                width="10"
                height="5"
                viewBox="0 0 10 5"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="block"
              >
                <path
                  d="M0 0L5 5L10 0H0Z"
                  fill={themeStyles.arrowFill}
                />
                <path
                  d="M0 0L5 5L10 0"
                  stroke={themeStyles.arrowBorder}
                  strokeWidth="1"
                />
              </svg>
            </span>
          )}
        </div>,
        document.body
      )
      : null;

  return (
    <>
      <Suspense fallback={null}>
        <PathnameObserver onChange={hide} />
      </Suspense>
      {triggerElement}
      {tooltipPortal}
    </>
  );
};

export default Tooltip;
