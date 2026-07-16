import { AircraftType } from "./types";

interface SeatLayout {
  rows: number;
  letters: string[];
}

const SEAT_LAYOUTS: Record<AircraftType, SeatLayout> = {
  ATR: { rows: 18, letters: ["A", "C", "D", "F"] },
  "Airbus 320": { rows: 32, letters: ["A", "B", "C", "D", "E", "F"] },
  "Boeing 737 Max": { rows: 32, letters: ["A", "B", "C", "D", "E", "F"] },
};

function allSeatsFor(aircraft: AircraftType): string[] {
  const { rows, letters } = SEAT_LAYOUTS[aircraft];
  const seats: string[] = [];
  for (let row = 1; row <= rows; row++) {
    for (const letter of letters) {
      seats.push(`${row}${letter}`);
    }
  }
  return seats;
}

export function generateRandomSeats(aircraft: AircraftType, count = 3): [string, string, string] {
  const pool = allSeatsFor(aircraft);
  const chosen = new Set<string>();

  while (chosen.size < count) {
    const index = Math.floor(Math.random() * pool.length);
    chosen.add(pool[index]);
  }

  return [...chosen] as [string, string, string];
}

export function isValidAircraft(value: string): value is AircraftType {
  return Object.prototype.hasOwnProperty.call(SEAT_LAYOUTS, value);
}
