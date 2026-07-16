import type { AircraftType, ApiErrorResponse, CheckResponse, GenerateResponse } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

export class ApiRequestError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorData = data as ApiErrorResponse;
    throw new ApiRequestError(
      errorData.error?.message ?? "Something went wrong. Please try again.",
      errorData.error?.code ?? "UNKNOWN_ERROR"
    );
  }

  return data as T;
}

export function checkVoucherExists(flightNumber: string, date: string): Promise<CheckResponse> {
  return postJson<CheckResponse>("/api/check", { flightNumber, date });
}

export function generateVoucher(input: {
  name: string;
  id: string;
  flightNumber: string;
  date: string;
  aircraft: AircraftType;
}): Promise<GenerateResponse> {
  return postJson<GenerateResponse>("/api/generate", input);
}
