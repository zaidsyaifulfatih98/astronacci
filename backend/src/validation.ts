import { ValidationError } from "./errors";
import { isValidAircraft } from "./seatGenerator";
import { CheckRequestBody, GenerateRequestBody } from "./types";

const NAME_PATTERN = /^[A-Za-z\s]+$/;
const CREW_ID_PATTERN = /^[0-9]+$/;
const FLIGHT_NUMBER_PATTERN = /^[A-Za-z]{2}[0-9]{1,4}$/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function assertNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ValidationError(`${field} is required.`);
  }
  return value.trim();
}

function assertValidDate(value: unknown, field: string): string {
  const raw = assertNonEmptyString(value, field);
  const match = DATE_PATTERN.exec(raw);

  if (!match) {
    throw new ValidationError(`${field} must be a valid date in YYYY-MM-DD format.`);
  }

  const [, yearStr, monthStr, dayStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const date = new Date(Date.UTC(year, month - 1, day));

  const isRealCalendarDate =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;

  if (!isRealCalendarDate) {
    throw new ValidationError(`${field} must be a valid date in YYYY-MM-DD format.`);
  }

  return raw;
}

function assertValidFlightNumber(value: unknown): string {
  const raw = assertNonEmptyString(value, "flightNumber");
  if (!FLIGHT_NUMBER_PATTERN.test(raw)) {
    throw new ValidationError(
      "flightNumber must be a 2-letter IATA airline code followed by 1-4 digits (e.g. GA102)."
    );
  }
  return raw.toUpperCase();
}

function assertValidName(value: unknown): string {
  const raw = assertNonEmptyString(value, "name");
  if (!NAME_PATTERN.test(raw)) {
    throw new ValidationError("name must contain letters only.");
  }
  return raw;
}

function assertValidCrewId(value: unknown): string {
  const raw = assertNonEmptyString(value, "id");
  if (!CREW_ID_PATTERN.test(raw)) {
    throw new ValidationError("id must contain numbers only.");
  }
  return raw;
}

export function parseCheckRequest(body: unknown): CheckRequestBody {
  if (typeof body !== "object" || body === null) {
    throw new ValidationError("Request body must be a JSON object.");
  }
  const { flightNumber, date } = body as Record<string, unknown>;
  return {
    flightNumber: assertValidFlightNumber(flightNumber),
    date: assertValidDate(date, "date"),
  };
}

export function parseGenerateRequest(body: unknown): GenerateRequestBody {
  if (typeof body !== "object" || body === null) {
    throw new ValidationError("Request body must be a JSON object.");
  }
  const { name, id, flightNumber, date, aircraft } = body as Record<string, unknown>;

  const parsedAircraft = assertNonEmptyString(aircraft, "aircraft");
  if (!isValidAircraft(parsedAircraft)) {
    throw new ValidationError(
      "aircraft must be one of: ATR, Airbus 320, Boeing 737 Max."
    );
  }

  return {
    name: assertValidName(name),
    id: assertValidCrewId(id),
    flightNumber: assertValidFlightNumber(flightNumber),
    date: assertValidDate(date, "date"),
    aircraft: parsedAircraft,
  };
}
