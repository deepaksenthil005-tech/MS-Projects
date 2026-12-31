"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Calendar as BigCalendar,
  Views,
  momentLocalizer,
  type SlotInfo,
  type View,
} from "react-big-calendar";
import moment from "moment";
import { Loader2, PanelRightOpen } from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import type { ScheduledClass } from "@/types/scheduleClass";
import { useClientTodayIso } from "@/modules/mentor/utils/formatters";
import {
  CalendarEventContext,
  ScheduleCalendarEvent,
  ScheduleCalendarEventWrapper,
  ScheduleWeekDayHeader,
  buildCalendarEventsAndClusters,
  getCalendarEventProps,
  groupOverlappingCalendarEvents,
  parseClassDateTime,
  type CalendarEventItem,
} from "./ScheduleCalendarEvent";
import {
  ScheduleCalendarClusterPopover,
  ScheduleMonthShowMore,
  useClusterPopover,
} from "./ScheduleCalendarPopover";
import {
  CalendarToolbarContext,
  ScheduleCalendarToolbar,
} from "./ScheduleCalendarToolbar";
import { ScheduleClassCalendarDayPanel } from "./ScheduleClassCalendarDayPanel";

const localizer = momentLocalizer(moment);
const SSR_FALLBACK_DATE = new Date(2026, 0, 1);
const DEFAULT_SCROLL_TIME = new Date(2026, 0, 1, 7, 30, 0);

const toIsoString = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const format12h = (date: Date) => moment(date).format("h:mm A");
const formatRange = ({ start, end }: { start: Date; end: Date }) =>
  `${format12h(start)} – ${format12h(end)}`;
const CALENDAR_FORMATS = {
  timeGutterFormat: format12h,
  eventTimeRangeFormat: formatRange,
  agendaTimeRangeFormat: formatRange,
};

export interface ScheduleClassCalendarProps {
  classes: ScheduledClass[];
  isLoading?: boolean;
  readOnly?: boolean;
  showDayPanel?: boolean;
  focusDate?: string;
  initialDate?: string;
  filteredDate?: string;
  onApplyDateFilter?: (isoDate: string) => void;
  onClearDateFilter?: () => void;
  filteredClassTitle?: string;
  onClearClassFilter?: () => void;
  activeStatusName?: string | null;
  onToggleStatus?: (statusName: string) => void;
  onVisibleMonthChange?: (year: number, month: number) => void;
  onVisibleRangeChange?: (range: { fromDate: string; toDate: string }) => void;
  onViewDetails?: (item: ScheduledClass) => void;
  onOpenEdit?: (item: ScheduledClass) => void;
  onOpenDelete?: (item: ScheduledClass) => void;
  getBatchAttendanceHref?: (item: ScheduledClass) => string;
  batchAttendanceLabel?: string;
  onCreateFromSlot?: (range: {
    classDate: string;
    startTime: string;
    endTime: string;
  }) => void;
}

export const ScheduleClassCalendar: React.FC<ScheduleClassCalendarProps> = ({
  classes,
  isLoading = false,
  readOnly = false,
  showDayPanel = true,
  focusDate,
  initialDate,
  filteredDate,
  onApplyDateFilter,
  onClearDateFilter,
  filteredClassTitle,
  onClearClassFilter,
  activeStatusName,
  onToggleStatus,
  onVisibleMonthChange,
  onVisibleRangeChange,
  onViewDetails,
  onOpenEdit,
  onOpenDelete,
  getBatchAttendanceHref,
  batchAttendanceLabel,
  onCreateFromSlot,
}) => {
  const clientTodayIso = useClientTodayIso();
  const anchorIso =
    focusDate ||
    initialDate ||
    clientTodayIso ||
    classes[0]?.classDate?.slice(0, 10) ||
    "";

  const anchorDate = useMemo(
    () =>
      anchorIso ? parseClassDateTime(anchorIso, "00:00") : SSR_FALLBACK_DATE,
    [anchorIso],
  );

  const [navDate, setNavDate] = useState<Date | null>(null);
  const [pickedDateIso, setPickedDateIso] = useState<string | null>(null);
  const [view, setView] = useState<View>(readOnly ? Views.WEEK : Views.MONTH);
  const [isDayPanelOpen, setIsDayPanelOpen] = useState(true);

  useEffect(() => {
    if (!focusDate && typeof window !== "undefined" && window.innerWidth < 1024) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsDayPanelOpen(false);
    }
  }, [focusDate]);
  const {
    popover: clusterPopover,
    popoverRef,
    closePopover,
    clearCloseTimer,
    onHoverCluster,
    scheduleClose,
    onPinCluster,
  } = useClusterPopover();

  const date = filteredDate
    ? parseClassDateTime(filteredDate, "00:00")
    : (navDate ?? anchorDate);
  const selectedDate = filteredDate ?? pickedDateIso ?? anchorIso;
  const activeView: View = filteredDate
    ? view === Views.AGENDA
      ? Views.AGENDA
      : Views.DAY
    : view;

  useEffect(() => {
    if (!anchorIso) return;
    onVisibleMonthChange?.(date.getFullYear(), date.getMonth());
    if (!onVisibleRangeChange) return;

    const m = moment(date);
    let fromDate: string;
    let toDate: string;
    if (activeView === Views.DAY) {
      fromDate = m.format("YYYY-MM-DD");
      toDate = fromDate;
    } else if (activeView === Views.WEEK) {
      fromDate = m.clone().startOf("week").format("YYYY-MM-DD");
      toDate = m.clone().endOf("week").format("YYYY-MM-DD");
    } else if (activeView === Views.AGENDA) {
      fromDate = m.format("YYYY-MM-DD");
      toDate = filteredDate
        ? fromDate
        : m.clone().add(30, "days").format("YYYY-MM-DD");
    } else {
      fromDate = m
        .clone()
        .startOf("month")
        .startOf("week")
        .format("YYYY-MM-DD");
      toDate = m.clone().endOf("month").endOf("week").format("YYYY-MM-DD");
    }
    onVisibleRangeChange({ fromDate, toDate });
  }, [
    date,
    activeView,
    anchorIso,
    filteredDate,
    onVisibleMonthChange,
    onVisibleRangeChange,
  ]);

  const effectiveClasses = useMemo(
    () =>
      filteredDate
        ? classes.filter((cls) => cls.classDate.slice(0, 10) === filteredDate)
        : classes,
    [classes, filteredDate],
  );

  const { events, dayClusterMap } = useMemo(
    () => buildCalendarEventsAndClusters(effectiveClasses),
    [effectiveClasses],
  );

  const displayedEvents = useMemo(
    () =>
      activeView === Views.WEEK
        ? groupOverlappingCalendarEvents(events)
        : events,
    [events, activeView],
  );

  const scrollToTime = useMemo(() => {
    if (activeView !== Views.DAY) return DEFAULT_SCROLL_TIME;
    const dayIso = toIsoString(date);
    const dayClasses = effectiveClasses
      .filter((cls) => cls.classDate.slice(0, 10) === dayIso && cls.startTime)
      .sort((a, b) => `${a.startTime}`.localeCompare(`${b.startTime}`));
    if (dayClasses.length === 0) return DEFAULT_SCROLL_TIME;
    const [hh, mm] = dayClasses[0].startTime.split(":").map(Number);
    if (Number.isNaN(hh)) return DEFAULT_SCROLL_TIME;
    const totalMinutes = Math.max(0, hh * 60 + (mm || 0) - 30);
    return new Date(
      2026,
      0,
      1,
      Math.floor(totalMinutes / 60),
      totalMinutes % 60,
      0,
    );
  }, [activeView, date, effectiveClasses]);

  const activeDayClasses = useMemo(() => {
    if (!showDayPanel) return [];
    return effectiveClasses
      .filter((cls) => cls.classDate.slice(0, 10) === selectedDate)
      .sort((a, b) => `${a.startTime}`.localeCompare(`${b.startTime}`));
  }, [effectiveClasses, selectedDate, showDayPanel]);

  const handleNavigate = useCallback(
    (nextDate: Date) => {
      closePopover();
      const nextIso = toIsoString(nextDate);
      if (filteredDate && onApplyDateFilter) {
        onApplyDateFilter(nextIso);
        return;
      }
      setNavDate(nextDate);
      setPickedDateIso(nextIso);
    },
    [closePopover, filteredDate, onApplyDateFilter],
  );

  const handlePickDate = useCallback(
    (isoDate: string) => {
      closePopover();
      if (filteredDate && onApplyDateFilter) {
        onApplyDateFilter(isoDate);
        setIsDayPanelOpen(true);
        return;
      }
      setNavDate(parseClassDateTime(isoDate, "00:00"));
      setPickedDateIso(isoDate);
      setIsDayPanelOpen(true);
    },
    [closePopover, filteredDate, onApplyDateFilter],
  );

  const handleSelectClass = useCallback(
    (cls: ScheduledClass) => {
      closePopover();
      const iso = (cls.classDate || "").slice(0, 10);
      if (iso) setPickedDateIso(iso);
      onViewDetails?.(cls);
    },
    [closePopover, onViewDetails],
  );

  const handleSelectEvent = useCallback(
    (event: CalendarEventItem) => {
      if (event.cluster && event.cluster.length > 1) return;
      handleSelectClass(event.resource);
    },
    [handleSelectClass],
  );

  const handleSelectSlot = useCallback(
    (slot: SlotInfo) => {
      if (readOnly && slot.action === "select") return;
      const d = slot.start;
      setPickedDateIso(toIsoString(d));
      setNavDate(d);
      setIsDayPanelOpen(true);

      if (!readOnly && onCreateFromSlot && slot.action === "select") {
        onCreateFromSlot({
          classDate: toIsoString(slot.start),
          startTime: moment(slot.start).format("HH:mm"),
          endTime: moment(slot.end).format("HH:mm"),
        });
      }
    },
    [readOnly, onCreateFromSlot],
  );

  const dayPropGetter = useCallback(
    (d: Date) =>
      selectedDate && toIsoString(d) === selectedDate
        ? { className: "schedule-rbc-selected-day" }
        : {},
    [selectedDate],
  );

  const eventContextValue = useMemo(
    () => ({
      selectedDate,
      onSelectClass: handleSelectClass,
      onHoverCluster,
      onLeaveCluster: () => scheduleClose(160),
      onPinCluster,
      getDayCluster: (isoDate: string) => dayClusterMap.get(isoDate),
    }),
    [
      selectedDate,
      handleSelectClass,
      onHoverCluster,
      scheduleClose,
      onPinCluster,
      dayClusterMap,
    ],
  );

  const toolbarContextValue = useMemo(
    () => ({
      selectedDate,
      readOnly,
      onPickDate: handlePickDate,
      filteredDate,
      onApplyDateFilter,
      onClearDateFilter,
      filteredClassTitle,
      onClearClassFilter,
      activeStatusName,
      onToggleStatus,
    }),
    [
      selectedDate,
      readOnly,
      handlePickDate,
      filteredDate,
      onApplyDateFilter,
      onClearDateFilter,
      filteredClassTitle,
      onClearClassFilter,
      activeStatusName,
      onToggleStatus,
    ],
  );

  const calendarComponents = useMemo(
    () => ({
      toolbar: ScheduleCalendarToolbar,
      event: ScheduleCalendarEvent,
      eventWrapper: ScheduleCalendarEventWrapper,
      showMore: ScheduleMonthShowMore,
      week: { header: ScheduleWeekDayHeader },
      day: { header: ScheduleWeekDayHeader },
    }),
    [],
  );

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-12 shadow-xs flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-500">
          Loading class calendar...
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        showDayPanel
          ? "flex flex-col lg:flex-row items-stretch gap-3 sm:gap-4 xl:gap-5"
          : "w-full"
      }
    >
      <div
        className={`flex-1 min-w-0 p-3 sm:p-4 xl:p-5 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden schedule-rbc ${
          readOnly ? "schedule-rbc-readonly" : ""
        } transition-all duration-300 ease-in-out`}
      >
        <CalendarToolbarContext.Provider value={toolbarContextValue}>
          <CalendarEventContext.Provider value={eventContextValue}>
            <div className="h-[480px] sm:h-[560px] lg:h-[calc(100vh-260px)] min-h-[420px] max-h-[760px]">
              <BigCalendar
                localizer={localizer}
                events={displayedEvents}
                startAccessor="start"
                endAccessor="end"
                date={date}
                onNavigate={handleNavigate}
                view={activeView}
                views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
                toolbar
                components={calendarComponents}
                onView={(nextView) => {
                  closePopover();
                  if (
                    filteredDate &&
                    (nextView === Views.MONTH || nextView === Views.WEEK)
                  ) {
                    onClearDateFilter?.();
                  }
                  setView(nextView);
                }}
                popup={false}
                selectable
                onSelecting={readOnly ? () => false : undefined}
                onSelectEvent={handleSelectEvent}
                onSelectSlot={handleSelectSlot}
                onDrillDown={(d: Date) =>
                  handleSelectSlot({
                    start: d,
                    end: d,
                    slots: [d],
                    action: "click",
                  } as SlotInfo)
                }
                eventPropGetter={getCalendarEventProps}
                dayPropGetter={dayPropGetter}
                scrollToTime={scrollToTime}
                step={30}
                timeslots={2}
                style={{ height: "100%" }}
                formats={CALENDAR_FORMATS}
                messages={{ showMore: (total: number) => `+${total} more` }}
              />
            </div>
            <ScheduleCalendarClusterPopover
              event={clusterPopover?.event ?? null}
              coords={clusterPopover?.coords ?? null}
              pinned={Boolean(clusterPopover?.pinned)}
              onClose={closePopover}
              onMouseEnter={clearCloseTimer}
              onMouseLeave={() => scheduleClose(140)}
              onSelectClass={handleSelectClass}
              popoverRef={popoverRef}
            />
          </CalendarEventContext.Provider>
        </CalendarToolbarContext.Provider>
      </div>

      {showDayPanel && (
        <>
          <div
            className={`transition-all duration-300 ease-in-out shrink-0 ${
              isDayPanelOpen
                ? "w-full lg:w-[240px] xl:w-[300px] 2xl:w-[340px] opacity-100"
                : "h-0 lg:h-auto lg:w-0 opacity-0 overflow-hidden pointer-events-none"
            }`}
          >
            <ScheduleClassCalendarDayPanel
              selectedDate={selectedDate}
              classes={activeDayClasses}
              readOnly={readOnly}
              onViewDetails={onViewDetails}
              onOpenEdit={onOpenEdit}
              onOpenDelete={onOpenDelete}
              getBatchAttendanceHref={getBatchAttendanceHref}
              batchAttendanceLabel={batchAttendanceLabel}
              onCollapse={() => setIsDayPanelOpen(false)}
            />
          </div>

          {!isDayPanelOpen && (
            <Tooltip content="Expand Selected Day Agenda" position="left">
              <button
                type="button"
                onClick={() => setIsDayPanelOpen(true)}
                aria-label="Expand Selected Day Agenda"
                className="flex lg:flex-col items-center justify-center lg:justify-start gap-2.5 lg:gap-3 w-full lg:w-11 shrink-0 py-2.5 lg:py-4 px-3 lg:px-0 rounded-2xl border border-slate-200/90 bg-white hover:bg-indigo-50/70 text-slate-500 hover:text-indigo-600 shadow-xs transition-colors cursor-pointer"
              >
                <PanelRightOpen className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold tracking-wide lg:[writing-mode:vertical-rl] lg:rotate-180">
                  Selected Day Agenda
                </span>
                {activeDayClasses.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                    {activeDayClasses.length}
                  </span>
                )}
              </button>
            </Tooltip>
          )}
        </>
      )}
    </div>
  );
};
