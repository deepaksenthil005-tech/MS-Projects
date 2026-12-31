/**
 * Shared learning/delivery mode across courses, enrolments, batches, and scheduled classes.
 */
export enum DeliveryModeEnum {
  Online = "Online",
  Offline = "Offline",
  Hybrid = "Hybrid",
}

export type DeliveryMode = `${DeliveryModeEnum}`;

export const DELIVERY_MODES: DeliveryMode[] = [
  DeliveryModeEnum.Online,
  DeliveryModeEnum.Offline,
  DeliveryModeEnum.Hybrid,
];

export const DELIVERY_MODE_OPTIONS: { value: DeliveryMode; label: string }[] = [
  { value: DeliveryModeEnum.Online, label: "Online" },
  { value: DeliveryModeEnum.Offline, label: "Offline" },
  { value: DeliveryModeEnum.Hybrid, label: "Hybrid" },
];

/**
 * Modes available for student course enrolment.
 * Matches backend EnrolmentService AllowedModes: Online, Offline, Hybrid.
 */
export const ENROLMENT_MODES: DeliveryMode[] = [
  DeliveryModeEnum.Online,
  DeliveryModeEnum.Offline,
  DeliveryModeEnum.Hybrid,
];
