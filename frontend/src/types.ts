export type AircraftType = "ATR" | "Airbus 320" | "Boeing 737 Max";

export const AIRCRAFT_OPTIONS: AircraftType[] = ["ATR", "Airbus 320", "Boeing 737 Max"];

export interface VoucherFormValues {
  crewName: string;
  crewId: string;
  flightNumber: string;
  flightDate: string; // DD-MM-YYYY, as entered by the user
  aircraft: AircraftType;
}

export interface CheckResponse {
  exists: boolean;
}

export interface GenerateResponse {
  success: true;
  seats: [string, string, string];
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}
