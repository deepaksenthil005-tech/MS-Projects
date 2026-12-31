"use client";

import React, { createContext, useContext } from "react";
import moment from "moment";
import type { ScheduledClass } from "@/types/scheduleClass";

export type CalendarEventItem = {
  title: string;
  start: Date;
  end: Date;
  resource: ScheduledClass;
  cluster?: ScheduledClass[];
  colorIndex?: number;
  dayTotal?: number;
};

export interface CalendarEventContextValue {
  selectedDate?: string;
  onSelectClass: (cls: ScheduledClass) => void;
  onHoverCluster: (anchor: HTMLElement, event: CalendarEventItem) => void;
  onLeaveCluster: () => void;
  onPinCluster: (anchor: HTMLElement, event: CalendarEventItem) => void;
  getDayCluster?: (isoDate: string) => CalendarEventItem | undefined;
}

export const CalendarEventContext = createContext<CalendarEventContextValue>({
  onSelectClass: () => {},
  onHoverCluster: () => {},
  onLeaveCluster: () => {},
  onPinCluster: () => {},
});

const CLUSTER_ITEM_THEMES = [
  {
    bar: "bg-indigo-600",
    sub: "text-indigo-700/90",
    card: "hover:border-indigo-300 hover:bg-indigo-50/30",
    pill: "bg-indigo-50/90 border-indigo-200/80 text-indigo-700",
    box: {
      backgroundColor: "#eef2ff",
      color: "#3730a3",
      borderColor: "#c7d2fe",
      borderLeftColor: "#4f46e5",
    },
  },
  {
    bar: "bg-emerald-600",
    sub: "text-emerald-700/90",
    card: "hover:border-emerald-300 hover:bg-emerald-50/30",
    pill: "bg-emerald-50/90 border-emerald-200/80 text-emerald-700",
    box: {
      backgroundColor: "#ecfdf5",
      color: "#065f46",
      borderColor: "#a7f3d0",
      borderLeftColor: "#059669",
    },
  },
  {
    bar: "bg-amber-500",
    sub: "text-amber-700/90",
    card: "hover:border-amber-300 hover:bg-amber-50/30",
    pill: "bg-amber-50/90 border-amber-200/80 text-amber-700",
    box: {
      backgroundColor: "#fffbeb",
      color: "#92400e",
      borderColor: "#fde68a",
      borderLeftColor: "#d97706",
    },
  },
  {
    bar: "bg-violet-600",
    sub: "text-violet-700/90",
    card: "hover:border-violet-300 hover:bg-violet-50/30",
    pill: "bg-violet-50/90 border-violet-200/80 text-violet-700",
    box: {
      backgroundColor: "#f5f3ff",
      color: "#5b21b6",
      borderColor: "#ddd6fe",
      borderLeftColor: "#7c3aed",
    },
  },
  {
    bar: "bg-sky-600",
    sub: "text-sky-700/90",
    card: "hover:border-sky-300 hover:bg-sky-50/30",
    pill: "bg-sky-50/90 border-sky-200/80 text-sky-700",
    box: {
      backgroundColor: "#f0f9ff",
      color: "#075985",
      borderColor: "#bae6fd",
      borderLeftColor: "#0284c7",
    },
  },
  {
    bar: "bg-teal-600",
    sub: "text-teal-700/90",
    card: "hover:border-teal-300 hover:bg-teal-50/30",
    pill: "bg-teal-50/90 border-teal-200/80 text-teal-700",
    box: {
      backgroundColor: "#f0fdfa",
      color: "#115e59",
      borderColor: "#99f6e4",
      borderLeftColor: "#0d9488",
    },
  },
];

const STATUS_THEMES = {
  scheduled: CLUSTER_ITEM_THEMES[1],
  live: CLUSTER_ITEM_THEMES[1],
  completed: {
    bar: "bg-slate-500",
    sub: "text-slate-600",
    card: "hover:border-slate-300 hover:bg-slate-50",
    pill: "bg-slate-100 border-slate-200 text-slate-700",
    box: {
      backgroundColor: "#f1f5f9",
      color: "#334155",
      borderColor: "#cbd5e1",
      borderLeftColor: "#64748b",
    },
  },
  cancelled: {
    bar: "bg-rose-600",
    sub: "text-rose-700/85",
    card: "hover:border-rose-300 hover:bg-rose-50/30",
    pill: "bg-rose-50 border-rose-200 text-rose-700",
    box: {
      backgroundColor: "#fff1f2",
      color: "#9f1239",
      borderColor: "#fecdd3",
      borderLeftColor: "#e11d48",
    },
  },
};

export const getStatusTheme = (status?: string | null) => {
  const key = (status || "scheduled").toLowerCase();
  if (key.includes("live") || key.includes("progress"))
    return STATUS_THEMES.live;
  if (key.includes("complete")) return STATUS_THEMES.completed;
  if (key.includes("cancel")) return STATUS_THEMES.cancelled;
  return STATUS_THEMES.scheduled;
};

/** Returns consistent status-based colors across single and multi-class days. */
export const getClusterItemTheme = (
  cls: ScheduledClass,
  _index = 0,
  _total = 1,
) => {
  const key = (cls.status || "scheduled").toLowerCase();
  return {
    ...getStatusTheme(cls.status),
    strike: key.includes("cancel"),
  };
};

/** Returns React Big Calendar event styling for single events, Month cells, or Week/Day clusters. */
export function getCalendarEventProps(event: CalendarEventItem) {
  if (event.cluster && event.cluster.length > 1)
    return { className: "rbc-event-cluster" };
  const theme = getClusterItemTheme(
    event.resource,
    event.colorIndex ?? 0,
    event.dayTotal ?? 1,
  );
  return {
    style: {
      ...theme.box,
      borderWidth: "1px",
      borderStyle: "solid",
      borderLeftWidth: "3px",
      borderRadius: "8px",
      fontSize: "13px",
      fontWeight: 600,
      padding: "3px 8px",
      boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
    },
  };
}

export const parseClassDateTime = (
  dateStr: string,
  timeStr?: string | null,
) => {
  const [y, m, d] = (dateStr || "").slice(0, 10).split("-").map(Number);
  const [hh, mm] = (timeStr || "00:00").split(":").map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0);
};

/** Builds color-indexed calendar events and per-day cluster lookups for Month/Week/Day views. */
export function buildCalendarEventsAndClusters(classes: ScheduledClass[]) {
  const byDay = new Map<string, CalendarEventItem[]>();
  const sorted = [...classes].sort(
    (a, b) =>
      `${a.classDate}T${a.startTime}`.localeCompare(
        `${b.classDate}T${b.startTime}`,
      ) || a.title.localeCompare(b.title),
  );
  for (const cls of sorted) {
    const start = parseClassDateTime(cls.classDate, cls.startTime);
    const end = parseClassDateTime(cls.classDate, cls.endTime || cls.startTime);
    const key = cls.classDate.slice(0, 10);
    const list = byDay.get(key) ?? [];
    list.push({ title: cls.title, start, end, resource: cls });
    byDay.set(key, list);
  }

  const events: CalendarEventItem[] = [];
  const dayClusterMap = new Map<string, CalendarEventItem>();
  for (const [key, list] of byDay.entries()) {
    const total = list.length;
    const end = list.reduce(
      (max, i) => (i.end.getTime() > max.getTime() ? i.end : max),
      list[0].end,
    );
    dayClusterMap.set(key, {
      title: list[0].title,
      start: list[0].start,
      end,
      resource: list[0].resource,
      cluster: list.map((i) => i.resource),
    });
    list.forEach((ev, idx) =>
      events.push({ ...ev, colorIndex: idx, dayTotal: total }),
    );
  }
  return { events, dayClusterMap };
}

export const renderClassMetaLine = (
  cls: ScheduledClass,
  modeClassName = "font-semibold",
) => {
  const courseBatch = [cls.courseTitle, cls.batchName]
    .filter(Boolean)
    .join(" • ");
  const mode = cls.mode?.trim();
  if (!courseBatch && !mode) return null;
  return (
    <>
      {courseBatch}
      {mode && (
        <span className={modeClassName}>
          {courseBatch ? ` • ${mode}` : mode}
        </span>
      )}
    </>
  );
};

/** Groups overlapping same-day events into stacked time clusters for Week/Day views. */
export function groupOverlappingCalendarEvents(
  events: CalendarEventItem[],
): CalendarEventItem[] {
  const byDay = new Map<string, CalendarEventItem[]>();
  for (const ev of events) {
    const dayKey = (ev.resource.classDate || "").slice(0, 10);
    const list = byDay.get(dayKey) ?? [];
    list.push(ev);
    byDay.set(dayKey, list);
  }

  const grouped: CalendarEventItem[] = [];
  for (const dayEvents of byDay.values()) {
    const sorted = [...dayEvents].sort(
      (a, b) =>
        a.start.getTime() - b.start.getTime() ||
        a.end.getTime() - b.end.getTime() ||
        a.title.localeCompare(b.title),
    );
    let cluster: CalendarEventItem[] = [];
    let clusterEnd = 0;
    const flushCluster = () => {
      if (cluster.length === 0) return;
      if (cluster.length === 1) {
        grouped.push(cluster[0]);
        return;
      }
      const end = cluster.reduce(
        (max, i) => (i.end.getTime() > max.getTime() ? i.end : max),
        cluster[0].end,
      );
      grouped.push({
        title: cluster[0].title,
        start: cluster[0].start,
        end,
        resource: cluster[0].resource,
        cluster: cluster.map((i) => i.resource),
      });
    };
    for (const ev of sorted) {
      const sMs = ev.start.getTime();
      const eMs = Math.max(ev.end.getTime(), sMs + 1);
      if (cluster.length === 0) {
        cluster = [ev];
        clusterEnd = eMs;
      } else if (sMs < clusterEnd) {
        cluster.push(ev);
        clusterEnd = Math.max(clusterEnd, eMs);
      } else {
        flushCluster();
        cluster = [ev];
        clusterEnd = eMs;
      }
    }
    flushCluster();
  }
  return grouped;
}

/** Two-line day header (e.g. Sun / 13) for Week and Day columns. */
export const ScheduleWeekDayHeader: React.FC<{ date: Date }> = ({ date }) => {
  const { selectedDate } = useContext(CalendarEventContext);
  const iso = moment(date).format("YYYY-MM-DD");
  const isSelected = Boolean(selectedDate && iso === selectedDate);

  return (
    <div className="flex flex-col items-center leading-tight py-0.5">
      <span
        className={`text-[11px] font-semibold normal-case tracking-normal ${
          isSelected ? "text-indigo-600" : "text-slate-500"
        }`}
      >
        {moment(date).format("ddd")}
      </span>
      <span
        className={`text-sm font-extrabold mt-0.5 px-1.5 py-0.5 rounded-full transition-colors ${
          isSelected
            ? "bg-indigo-600 !text-white shadow-2xs"
            : "text-slate-900"
        }`}
      >
        {moment(date).format("DD")}
      </span>
    </div>
  );
};

/** Clones Month/Week/Day event boxes to attach hover listeners across the entire card. */
export const ScheduleCalendarEventWrapper: React.FC<{
  event: CalendarEventItem;
  type?: "date" | "time";
  children: React.ReactElement;
}> = ({ event, type, children }) => {
  const { onHoverCluster, onLeaveCluster, getDayCluster } =
    useContext(CalendarEventContext);
  if ((type !== "time" && type !== "date") || !React.isValidElement(children))
    return children;

  const child = children as React.ReactElement<{
    title?: string;
    onMouseEnter?: (e: React.MouseEvent<HTMLElement>) => void;
    onMouseLeave?: () => void;
  }>;
  const existingEnter = child.props?.onMouseEnter;
  const existingLeave = child.props?.onMouseLeave;
  return React.cloneElement(child, {
    title: undefined,
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      existingEnter?.(e);
      const dayKey = (event.resource.classDate || "").slice(0, 10);
      const targetEvent =
        type === "date" ? (getDayCluster?.(dayKey) ?? event) : event;
      onHoverCluster(e.currentTarget, targetEvent);
    },
    onMouseLeave: () => {
      existingLeave?.();
      onLeaveCluster();
    },
  });
};

/** Event renderer supporting single class cards and stacked multi-class clusters. */
export const ScheduleCalendarEvent: React.FC<{
  event: CalendarEventItem;
  title: string;
}> = ({ event, title }) => {
  const { onSelectClass, onPinCluster } = useContext(CalendarEventContext);

  const cluster = event.cluster;
  if (!cluster || cluster.length <= 1) {
    const meta = renderClassMetaLine(event.resource);
    return (
      <div className="min-w-0 leading-snug">
        <p className="font-bold truncate">{title}</p>
        {meta && (
          <p className="schedule-rbc-event-meta text-[11px] font-medium opacity-85 truncate mt-0.5">
            {meta}
          </p>
        )}
      </div>
    );
  }

  const visible = cluster.slice(0, 3);
  const remaining = cluster.length - visible.length;
  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-full rounded-xl border border-indigo-200/85 bg-indigo-50/55 p-1.5 shadow-xs space-y-1">
        {visible.map((cls, idx) => {
          const theme = getClusterItemTheme(cls, idx, cluster.length);
          const meta = renderClassMetaLine(cls);
          return (
            <div
              key={cls.id}
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onSelectClass(cls);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectClass(cls);
                }
              }}
              className={`flex items-stretch gap-2 rounded-lg border border-slate-200/85 bg-white px-2 py-1.5 text-left shadow-2xs transition cursor-pointer ${theme.card}`}
            >
              <span className={`w-1 rounded-full shrink-0 ${theme.bar}`} />
              <div className="min-w-0 flex-1">
                <p
                  className={`text-xs font-bold text-slate-900 truncate leading-tight ${theme.strike ? "line-through opacity-75" : ""}`}
                >
                  {cls.title}
                </p>
                {meta && (
                  <p
                    className={`text-[11px] font-medium truncate leading-tight mt-0.5 ${theme.sub}`}
                  >
                    {meta}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {remaining > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPinCluster(
              (e.currentTarget.closest(".rbc-event") as HTMLElement) ??
                e.currentTarget,
              event,
            );
          }}
          className="-mt-1.5 relative z-10 inline-flex items-center justify-center px-3 py-0.5 rounded-full bg-white hover:bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-700 shadow-sm transition cursor-pointer"
        >
          +{remaining} more
        </button>
      )}
    </div>
  );
};
