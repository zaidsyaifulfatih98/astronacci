import { isValidDisplayDate } from "./dateUtils";
import type { VoucherFormValues } from "./types";

const NAME_PATTERN = /^[A-Za-z\s]+$/;
const CREW_ID_PATTERN = /^[0-9]+$/;
const FLIGHT_NUMBER_PATTERN = /^[A-Za-z]{2}[0-9]{1,4}$/;

export type FormErrors = Partial<Record<keyof VoucherFormValues, string>>;

export function validateForm(values: VoucherFormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.crewName.trim()) {
    errors.crewName = "Crew Name is required.";
  } else if (!NAME_PATTERN.test(values.crewName.trim())) {
    errors.crewName = "Crew Name must contain letters only.";
  }

  if (!values.crewId.trim()) {
    errors.crewId = "Crew ID is required.";
  } else if (!CREW_ID_PATTERN.test(values.crewId.trim())) {
    errors.crewId = "Crew ID must contain numbers only.";
  }

  if (!values.flightNumber.trim()) {
    errors.flightNumber = "Flight Number is required.";
  } else if (!FLIGHT_NUMBER_PATTERN.test(values.flightNumber.trim())) {
    errors.flightNumber =
      "Flight Number must be a 2-letter IATA airline code followed by 1-4 digits (e.g. GA102).";
  }

  if (!values.flightDate.trim()) {
    errors.flightDate = "Flight Date is required.";
  } else if (!isValidDisplayDate(values.flightDate.trim())) {
    errors.flightDate = "Flight Date must be a valid date in DD-MM-YYYY format.";
  }

  return errors;
}
