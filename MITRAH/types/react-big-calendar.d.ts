declare module "react-big-calendar" {
  import type { ComponentType } from "react";
  export const Views: {
    MONTH: "month";
    WEEK: "week";
    DAY: "day";
    AGENDA: "agenda";
  };
  export type View = "month" | "week" | "day" | "agenda";
  export type NavigateAction = "PREV" | "NEXT" | "TODAY" | "DATE";
  export interface SlotInfo {
    start: Date;
    end: Date;
    slots: Date[];
    action: "select" | "click" | "doubleClick";
  }
  export interface ToolbarProps {
    date: Date;
    view: View;
    views: View[];
    label: string;
    localizer: { messages: Record<string, string> };
    onNavigate: (action: NavigateAction, newDate?: Date) => void;
    onView: (view: View) => void;
  }
  export interface EventPropGetter<TEvent> {
    (
      event: TEvent,
      start: Date,
      end: Date,
      isSelected: boolean,
    ): { className?: string; style?: Record<string, unknown> } | void;
  }
  export interface CalendarProps<TEvent = unknown> {
    localizer: unknown;
    events?: TEvent[];
    date?: Date;
    view?: View;
    views?: View[];
    startAccessor?: string | ((event: TEvent) => Date);
    endAccessor?: string | ((event: TEvent) => Date);
    titleAccessor?: string | ((event: TEvent) => string);
    toolbar?: boolean;
    components?: {
      toolbar?: ComponentType<ToolbarProps>;
      event?: ComponentType<{ event: TEvent; title: string }>;
      eventWrapper?: ComponentType<{
        event: TEvent;
        type?: "date" | "time";
        children: React.ReactElement;
      }>;
      showMore?: ComponentType<{
        slotDate: Date;
        slot: number;
        count: number;
        events: TEvent[];
        remainingEvents: TEvent[];
      }>;
      header?: ComponentType<{ date: Date; label: string }>;
      month?: {
        event?: ComponentType<{ event: TEvent; title: string }>;
        header?: ComponentType<{ date: Date; label: string }>;
      };
      week?: {
        event?: ComponentType<{ event: TEvent; title: string }>;
        header?: ComponentType<{ date: Date; label: string }>;
      };
      day?: {
        event?: ComponentType<{ event: TEvent; title: string }>;
        header?: ComponentType<{ date: Date; label: string }>;
      };
      agenda?: {
        event?: ComponentType<{ event: TEvent; title: string }>;
      };
    };
    min?: Date;
    max?: Date;
    scrollToTime?: Date;
    step?: number;
    timeslots?: number;
    formats?: Record<string, unknown>;
    popup?: boolean;
    selectable?: boolean;
    style?: Record<string, unknown>;
    messages?: Record<string, unknown>;
    onNavigate?: (date: Date, view?: View, action?: string) => void;
    onView?: (view: View) => void;
    onSelectEvent?: (event: TEvent, e?: unknown) => void;
    onSelectSlot?: (slotInfo: SlotInfo) => void;
    onSelecting?: (range: { start: Date; end: Date }) => boolean | undefined;
    onDrillDown?: (date: Date, view: View) => void;
    eventPropGetter?: EventPropGetter<TEvent>;
    dayPropGetter?: (
      date: Date,
    ) => { className?: string; style?: Record<string, unknown> } | void;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export const Calendar: ComponentType<CalendarProps<any>>;
  export function momentLocalizer(moment: unknown): unknown;
  export function dateFnsLocalizer(config: unknown): unknown;
}
