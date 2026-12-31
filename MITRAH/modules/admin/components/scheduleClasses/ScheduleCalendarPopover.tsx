"use client";

import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import moment from "moment";
import Tooltip from "@/components/ui/Tooltip";
import type { ScheduledClass } from "@/types/scheduleClass";
import {
  CalendarEventContext,
  getClusterItemTheme,
  parseClassDateTime,
  renderClassMetaLine,
  type CalendarEventItem,
} from "./ScheduleCalendarEvent";

export interface PopoverCoords {
  top: number;
  left: number;
  width: number;
  side: "right" | "left" | "center";
  arrowTop: number;
}

type ClusterPopoverState = {
  anchor: HTMLElement;
  coords: PopoverCoords;
  event: CalendarEventItem;
  pinned: boolean;
};

/** Computes viewport-clamped fixed coordinates beside an event cluster. */
function computePopoverCoords(
  anchor: HTMLElement,
  count: number,
): PopoverCoords {
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(390, window.innerWidth - 24);
  const estHeight = Math.min(340, 76 + count * 62);
  const gap = 10;

  let left = rect.right + gap;
  let side: PopoverCoords["side"] = "right";
  if (left + width > window.innerWidth - 12) {
    const leftSide = rect.left - width - gap;
    if (leftSide >= 12) {
      left = leftSide;
      side = "left";
    } else {
      left = Math.max(12, Math.round((window.innerWidth - width) / 2));
      side = "center";
    }
  }

  const maxTop = Math.max(12, window.innerHeight - estHeight - 12);
  const top = Math.max(12, Math.min(rect.top - 8, maxTop));
  const arrowTop = Math.max(
    18,
    Math.min(Math.round(rect.top + rect.height / 2 - top), estHeight - 18),
  );
  return { top, left, width, side, arrowTop };
}

/** Manages hover, click-pin, and outside/scroll dismissal for cluster popovers. */
export function useClusterPopover() {
  const [popover, setPopover] = useState<ClusterPopoverState | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  const closePopover = useCallback(() => {
    clearCloseTimer();
    setPopover(null);
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!popover) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopover(null);
    };
    const onScroll = (e: Event) => {
      if (popover.pinned) return;
      const target = e.target as Node | null;
      if (target && popoverRef.current?.contains(target)) return;
      setPopover(null);
    };
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        (popoverRef.current?.contains(target) ||
          popover.anchor.contains(target))
      )
        return;
      setPopover(null);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [popover]);

  const onHoverCluster = useCallback(
    (anchor: HTMLElement, event: CalendarEventItem) => {
      if (window.matchMedia("(max-width: 639px), (hover: none)").matches)
        return;
      clearCloseTimer();
      const count = event.cluster?.length ?? 1;
      setPopover((prev) => {
        if (prev?.pinned && prev.anchor !== anchor) return prev;
        return {
          anchor,
          coords: computePopoverCoords(anchor, count),
          event,
          pinned: prev?.pinned ?? false,
        };
      });
    },
    [clearCloseTimer],
  );

  const scheduleClose = useCallback(
    (delay = 160) => {
      clearCloseTimer();
      closeTimerRef.current = setTimeout(() => {
        setPopover((prev) => (prev?.pinned ? prev : null));
      }, delay);
    },
    [clearCloseTimer],
  );

  const onPinCluster = useCallback(
    (anchor: HTMLElement, event: CalendarEventItem) => {
      clearCloseTimer();
      setPopover((prev) =>
        prev?.pinned && prev.anchor === anchor
          ? null
          : {
              anchor,
              coords: computePopoverCoords(anchor, event.cluster?.length ?? 2),
              event,
              pinned: true,
            },
      );
    },
    [clearCloseTimer],
  );

  return {
    popover,
    popoverRef,
    closePopover,
    clearCloseTimer,
    onHoverCluster,
    scheduleClose,
    onPinCluster,
  };
}

export interface ScheduleCalendarClusterPopoverProps {
  event: CalendarEventItem | null;
  coords: PopoverCoords | null;
  pinned?: boolean;
  onClose?: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onSelectClass: (cls: ScheduledClass) => void;
  popoverRef: React.RefObject<HTMLDivElement | null>;
}

/** Floating hover popover (desktop) / bottom sheet modal (mobile) showing slot classes. */
export const ScheduleCalendarClusterPopover: React.FC<
  ScheduleCalendarClusterPopoverProps
> = ({
  event,
  coords,
  pinned = false,
  onClose,
  onMouseEnter,
  onMouseLeave,
  onSelectClass,
  popoverRef,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const classes = event
    ? event.cluster?.length
      ? event.cluster
      : [event.resource]
    : [];
  if (!mounted || !event || classes.length === 0 || !coords) return null;

  const headerDate = moment(event.start).format("ddd, MMM D");
  const headerRange = `${moment(event.start).format("h:mm A")} – ${moment(event.end).format("h:mm A")}`;
  const cssVars = {
    "--pop-top": `${coords.top}px`,
    "--pop-left": `${coords.left}px`,
    "--pop-w": `${coords.width}px`,
    boxShadow:
      "0 22px 50px -4px rgba(15, 23, 42, 0.26), 0 12px 26px -4px rgba(30, 41, 59, 0.18), 0 0 0 1px rgba(15, 23, 42, 0.06)",
  } as React.CSSProperties;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className={`${pinned ? "" : "hidden sm:block "}fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none sm:pointer-events-none`}
    >
      <div
        ref={popoverRef}
        role="dialog"
        aria-label="Scheduled classes in time slot"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={cssVars}
        className="pointer-events-auto fixed inset-x-3 bottom-3 sm:inset-auto sm:bottom-auto sm:[top:var(--pop-top)] sm:[left:var(--pop-left)] sm:[width:var(--pop-w)] rounded-2xl border border-slate-200 bg-white"
      >
        {coords.side !== "center" && (
          <span
            aria-hidden="true"
            style={{ top: `${coords.arrowTop - 6}px` }}
            className={`hidden sm:block absolute w-3 h-3 rotate-45 bg-white border-slate-200 z-10 ${
              coords.side === "right"
                ? "-left-1.5 border-l border-b"
                : "-right-1.5 border-r border-t"
            }`}
          />
        )}
        <div className="rounded-2xl overflow-hidden bg-white">
        <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 border-b border-slate-100 bg-slate-50/80">
          <Tooltip content={`${headerDate} • ${headerRange}`}>
            <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
              {headerDate} • {headerRange}
            </p>
          </Tooltip>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-[11px] font-bold text-indigo-700 whitespace-nowrap">
              {classes.length} {classes.length === 1 ? "Class" : "Classes"}
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close class list"
                className={`${pinned ? "inline-flex" : "inline-flex sm:hidden"} p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="max-h-[60dvh] sm:max-h-[260px] overflow-y-auto overscroll-contain divide-y divide-slate-100">
          {classes.map((cls, idx) => {
            const theme = getClusterItemTheme(cls, idx, classes.length);
            const start = parseClassDateTime(cls.classDate, cls.startTime);
            const end = parseClassTimeOrStart(cls);
            const timeText = `${moment(start).format("h:mm A")} – ${moment(end).format("h:mm A")}`;
            const meta = renderClassMetaLine(
              cls,
              "font-semibold text-slate-600",
            );

            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => onSelectClass(cls)}
                className="w-full flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 px-3.5 sm:px-4 py-3 text-left hover:bg-slate-50/90 active:bg-slate-100/80 transition cursor-pointer"
              >
                <div className="flex items-stretch gap-2.5 sm:gap-3 min-w-0 w-full sm:flex-1">
                  <span className={`w-1 rounded-full shrink-0 ${theme.bar}`} />
                  <div className="min-w-0 flex-1">
                    <Tooltip content={cls.title}>
                      <p
                        className={`text-sm font-bold text-slate-900 truncate ${theme.strike ? "line-through opacity-75" : ""}`}
                      >
                        {cls.title}
                      </p>
                    </Tooltip>
                    {meta && (
                      <Tooltip
                        content={[cls.courseTitle, cls.batchName, cls.mode]
                          .filter(Boolean)
                          .join(" • ")}
                      >
                        <p className="text-xs font-medium text-slate-500 truncate mt-0.5">
                          {meta}
                        </p>
                      </Tooltip>
                    )}
                  </div>
                </div>

                <Tooltip content={timeText}>
                  <span
                    className={`shrink-0 ml-3.5 sm:ml-0 px-2.5 py-0.5 sm:py-1 rounded-full border text-[11px] font-semibold tabular-nums whitespace-nowrap ${theme.pill}`}
                  >
                    {timeText}
                  </span>
                </Tooltip>
              </button>
            );
          })}
        </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

function parseClassTimeOrStart(cls: ScheduledClass) {
  return parseClassDateTime(cls.classDate, cls.endTime || cls.startTime);
}

/** Month cell "+N more" pill with hover & click-pin scrollable class popover. */
export const ScheduleMonthShowMore: React.FC<{
  slotDate: Date;
  count: number;
  events: CalendarEventItem[];
}> = ({ slotDate, count, events }) => {
  const { onHoverCluster, onLeaveCluster, onPinCluster, getDayCluster } =
    useContext(CalendarEventContext);

  const dayKey = moment(slotDate).format("YYYY-MM-DD");
  const first = events[0];
  if (!first) return null;
  const fallbackEnd = events.reduce(
    (max, item) => (item.end.getTime() > max.getTime() ? item.end : max),
    first.end,
  );
  const targetEvent: CalendarEventItem = getDayCluster?.(dayKey) ?? {
    title: first.title,
    start: first.start,
    end: fallbackEnd,
    resource: first.resource,
    cluster: events.map((item) => item.resource),
  };

  return (
    <button
      type="button"
      onMouseEnter={(e) => onHoverCluster(e.currentTarget, targetEvent)}
      onMouseLeave={onLeaveCluster}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onPinCluster(e.currentTarget, targetEvent);
      }}
      className="w-full mt-0.5 px-2 py-0.5 rounded-full bg-indigo-50/90 hover:bg-indigo-100 border border-indigo-200/80 text-[11px] font-bold text-indigo-700 text-center shadow-2xs transition cursor-pointer"
    >
      +{count} more
    </button>
  );
};
