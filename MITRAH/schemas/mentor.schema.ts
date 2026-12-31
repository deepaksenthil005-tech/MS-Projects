import { z } from "zod";

export const MENTOR_MIN_AGE = 18;

export interface ParsedCalendarDate {
  year: number;
  month: number;
  day: number;
  iso: string;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Strictly parses a calendar date string (YYYY-MM-DD, DD-MM-YYYY, or DD/MM/YYYY),
 * rejecting out-of-range months/days (such as Feb 29 on non-leap years).
 */
export function parseValidDobDate(
  raw?: string | null,
): ParsedCalendarDate | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const clean = trimmed.includes("T") ? trimmed.split("T")[0] : trimmed;
  let year: number;
  let month: number;
  let day: number;

  const isoMatch = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else {
    const dmyMatch = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (!dmyMatch) return null;
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  }

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1900 ||
    month < 1 ||
    month > 12 ||
    day < 1
  ) {
    return null;
  }

  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }

  return { year, month, day, iso: `${year}-${pad2(month)}-${pad2(day)}` };
}

/**
 * Checks whether a parsed calendar date is strictly after today's local date.
 */
export function isFutureDob(
  parsed: ParsedCalendarDate,
  referenceDate = new Date(),
): boolean {
  const dob = new Date(parsed.year, parsed.month - 1, parsed.day);
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  return dob.getTime() > today.getTime();
}

/**
 * Accurately calculates age in completed years, handling exact birthdays and Feb 29 leap dates.
 */
export function calculateAgeFromDob(
  raw?: string | null,
  referenceDate?: Date | string,
): number | null {
  if (!referenceDate) return null;
  const resolvedRef =
    typeof referenceDate === "string"
      ? parseValidDobDate(referenceDate)
      : {
          year: referenceDate.getFullYear(),
          month: referenceDate.getMonth() + 1,
          day: referenceDate.getDate(),
          iso: "",
        };
  if (!resolvedRef) return null;

  const parsed = parseValidDobDate(raw);
  if (
    !parsed ||
    isFutureDob(
      parsed,
      new Date(resolvedRef.year, resolvedRef.month - 1, resolvedRef.day),
    )
  ) {
    return null;
  }

  let age = resolvedRef.year - parsed.year;
  if (
    resolvedRef.month < parsed.month ||
    (resolvedRef.month === parsed.month && resolvedRef.day < parsed.day)
  ) {
    age -= 1;
  }
  return age;
}

/**
 * Generic adult date-ofBirth validation: required, valid calendar date,
 * non-future, and at least 18 years old.
 */
export function validateDateOfBirth(value: string): string | null {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return "Date of birth is required";
  const parsed = parseValidDobDate(trimmed);
  if (!parsed) return "Please enter a valid date of birth";
  if (isFutureDob(parsed)) return "Date of birth cannot be in the future";
  const age = calculateAgeFromDob(parsed.iso, new Date());
  if (age === null || age < MENTOR_MIN_AGE) {
    return `You must be at least ${MENTOR_MIN_AGE} years old`;
  }
  return null;
}

export const dateOfBirthSchema = z.string().superRefine((value, ctx) => {
  const message = validateDateOfBirth(value);
  if (message) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message });
  }
});

export function getMaxDobDate(referenceDate = new Date()): string {
  const max = new Date(
    referenceDate.getFullYear() - MENTOR_MIN_AGE,
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const y = max.getFullYear();
  const m = String(max.getMonth() + 1).padStart(2, "0");
  const d = String(max.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Zod schema validating required Mentor Date of Birth: valid calendar date, non-future, 18+ years.
 */
export function createMentorDobSchema(referenceDate = new Date()) {
  return z.string().superRefine((val, ctx) => {
    const trimmed = (val ?? "").trim();
    if (!trimmed) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Date of birth is required.",
      });
      return;
    }

    const parsed = parseValidDobDate(trimmed);
    if (!parsed) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter a valid date of birth.",
      });
      return;
    }

    if (isFutureDob(parsed, referenceDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Date of birth cannot be in the future.",
      });
      return;
    }

    const age = calculateAgeFromDob(parsed.iso, referenceDate);
    if (age === null || age < MENTOR_MIN_AGE) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Mentor must be at least 18 years old.",
      });
    }
  });
}

/**
 * React Hook Form field validator delegating directly to the Zod Mentor DOB schema.
 */
export function validateMentorDateOfBirth(value: string): true | string {
  const result = createMentorDobSchema().safeParse(value ?? "");
  if (result.success) return true;
  return (
    result.error.issues[0]?.message || "Please enter a valid date of birth."
  );
}
