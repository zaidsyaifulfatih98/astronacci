export type AircraftType = "ATR" | "Airbus 320" | "Boeing 737 Max";

export const AIRCRAFT_TYPES: AircraftType[] = ["ATR", "Airbus 320", "Boeing 737 Max"];

export interface CheckRequestBody {
  flightNumber: string;
  date: string;
}

export interface CheckResponseBody {
  exists: boolean;
}

export interface GenerateRequestBody {
  name: string;
  id: string;
  flightNumber: string;
  date: string;
  aircraft: AircraftType;
}

export interface GenerateResponseBody {
  success: true;
  seats: [string, string, string];
}

export interface VoucherRecord {
  id: number;
  crew_name: string;
  crew_id: string;
  flight_number: string;
  flight_date: string;
  aircraft_type: AircraftType;
  seat1: string;
  seat2: string;
  seat3: string;
  created_at: string;
}

export interface ApiErrorBody {
  error: {
    message: string;
    code: string;
  };
}
