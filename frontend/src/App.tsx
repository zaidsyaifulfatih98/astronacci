import { useState } from "react";
import type { FormEvent } from "react";
import { ApiRequestError, checkVoucherExists, generateVoucher } from "./api";
import { toIsoDate } from "./dateUtils";
import { AIRCRAFT_OPTIONS } from "./types";
import type { AircraftType, VoucherFormValues } from "./types";
import type { FormErrors } from "./validation";
import { validateForm } from "./validation";

const INITIAL_FORM: VoucherFormValues = {
  crewName: "",
  crewId: "",
  flightNumber: "",
  flightDate: "",
  aircraft: "ATR",
};

type Status = "idle" | "loading" | "success" | "duplicate" | "error";

const baseInputClass =
  "rounded-lg border bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:ring-2 dark:bg-slate-800 dark:text-slate-100";

const validInputClass =
  "border-slate-300 focus:border-violet-500 focus:ring-violet-200 dark:border-slate-700 dark:focus:border-violet-400 dark:focus:ring-violet-900";

const invalidInputClass =
  "border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-500 dark:focus:border-red-400 dark:focus:ring-red-900";

function fieldClass(hasError: boolean): string {
  return `${baseInputClass} ${hasError ? invalidInputClass : validInputClass}`;
}

function App() {
  const [values, setValues] = useState<VoucherFormValues>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");
  const [seats, setSeats] = useState<string[]>([]);

  function updateField<K extends keyof VoucherFormValues>(field: K, value: VoucherFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors = validateForm(values);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setStatus("error");
      setMessage("Please fix the highlighted fields.");
      return;
    }

    setStatus("loading");
    setMessage("");
    setSeats([]);

    const isoDate = toIsoDate(values.flightDate.trim());
    const flightNumber = values.flightNumber.trim().toUpperCase();

    try {
      const { exists } = await checkVoucherExists(flightNumber, isoDate);

      if (exists) {
        setStatus("duplicate");
        setMessage(
          `Vouchers have already been generated for flight ${flightNumber} on ${values.flightDate}.`
        );
        return;
      }

      const result = await generateVoucher({
        name: values.crewName.trim(),
        id: values.crewId.trim(),
        flightNumber,
        date: isoDate,
        aircraft: values.aircraft,
      });

      setStatus("success");
      setSeats(result.seats);
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "VOUCHER_ALREADY_EXISTS") {
        setStatus("duplicate");
        setMessage(err.message);
        return;
      }

      setStatus("error");
      setMessage(err instanceof Error ? err.message : "An unexpected error occurred.");
    }
  }

  return (
    <div className="flex min-h-svh items-start justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
          Airline Voucher Seat Assignment
        </h1>
        <p className="mt-1 mb-6 text-sm text-slate-500 dark:text-slate-400">
          Generate 3 random voucher seats for a flight.
        </p>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>Crew Name</span>
            <input
              type="text"
              className={fieldClass(Boolean(fieldErrors.crewName))}
              value={values.crewName}
              onChange={(e) => updateField("crewName", e.target.value)}
              placeholder="e.g. Sarah"
              aria-invalid={Boolean(fieldErrors.crewName)}
            />
            {fieldErrors.crewName && (
              <span className="text-xs font-normal text-red-600 dark:text-red-400">
                {fieldErrors.crewName}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>Crew ID</span>
            <input
              type="text"
              inputMode="numeric"
              className={fieldClass(Boolean(fieldErrors.crewId))}
              value={values.crewId}
              onChange={(e) => updateField("crewId", e.target.value)}
              placeholder="e.g. 98123"
              aria-invalid={Boolean(fieldErrors.crewId)}
            />
            {fieldErrors.crewId && (
              <span className="text-xs font-normal text-red-600 dark:text-red-400">
                {fieldErrors.crewId}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>Flight Number</span>
            <input
              type="text"
              className={fieldClass(Boolean(fieldErrors.flightNumber))}
              value={values.flightNumber}
              onChange={(e) => updateField("flightNumber", e.target.value)}
              placeholder="e.g. GA102"
              aria-invalid={Boolean(fieldErrors.flightNumber)}
            />
            {fieldErrors.flightNumber && (
              <span className="text-xs font-normal text-red-600 dark:text-red-400">
                {fieldErrors.flightNumber}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>Flight Date (DD-MM-YYYY)</span>
            <input
              type="text"
              className={fieldClass(Boolean(fieldErrors.flightDate))}
              value={values.flightDate}
              onChange={(e) => updateField("flightDate", e.target.value)}
              placeholder="e.g. 12-07-2025"
              aria-invalid={Boolean(fieldErrors.flightDate)}
            />
            {fieldErrors.flightDate && (
              <span className="text-xs font-normal text-red-600 dark:text-red-400">
                {fieldErrors.flightDate}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>Aircraft Type</span>
            <select
              className={fieldClass(false)}
              value={values.aircraft}
              onChange={(e) => updateField("aircraft", e.target.value as AircraftType)}
            >
              {AIRCRAFT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            disabled={status === "loading"}
            className="mt-2 rounded-lg bg-violet-600 px-4 py-2.5 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "loading" ? "Generating..." : "Generate Vouchers"}
          </button>
        </form>

        {status === "error" && (
          <div className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
            {message}
          </div>
        )}

        {status === "duplicate" && (
          <div className="mt-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
            {message}
          </div>
        )}

        {status === "success" && (
          <div className="mt-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-400">
            <p>Vouchers generated successfully! Assigned seats:</p>
            <ul className="mt-2.5 flex gap-2">
              {seats.map((seat) => (
                <li
                  key={seat}
                  className="rounded-md border border-current px-3 py-1.5 font-semibold"
                >
                  {seat}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
