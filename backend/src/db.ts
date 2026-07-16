import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { AircraftType, VoucherRecord } from "./types";

const DB_PATH = process.env.DB_PATH ?? path.join(__dirname, "..", "vouchers.db");

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS vouchers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    crew_name TEXT NOT NULL,
    crew_id TEXT NOT NULL,
    flight_number TEXT NOT NULL,
    flight_date TEXT NOT NULL,
    aircraft_type TEXT NOT NULL,
    seat1 TEXT NOT NULL,
    seat2 TEXT NOT NULL,
    seat3 TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_vouchers_flight_date
    ON vouchers (flight_number, flight_date);
`);

const findByFlightAndDateStmt = db.prepare(
  "SELECT * FROM vouchers WHERE flight_number = ? AND flight_date = ?"
);

const findAllStmt = db.prepare("SELECT * FROM vouchers ORDER BY created_at DESC");

const insertVoucherStmt = db.prepare(`
  INSERT INTO vouchers (
    crew_name, crew_id, flight_number, flight_date, aircraft_type,
    seat1, seat2, seat3, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

export function findVoucherByFlightAndDate(
  flightNumber: string,
  flightDate: string
): VoucherRecord | undefined {
  return findByFlightAndDateStmt.get(flightNumber, flightDate) as VoucherRecord | undefined;
}

export function getAllVouchers(): VoucherRecord[] {
  return findAllStmt.all() as unknown as VoucherRecord[];
}

export interface InsertVoucherInput {
  crewName: string;
  crewId: string;
  flightNumber: string;
  flightDate: string;
  aircraftType: AircraftType;
  seat1: string;
  seat2: string;
  seat3: string;
}

export function insertVoucher(input: InsertVoucherInput): void {
  insertVoucherStmt.run(
    input.crewName,
    input.crewId,
    input.flightNumber,
    input.flightDate,
    input.aircraftType,
    input.seat1,
    input.seat2,
    input.seat3,
    new Date().toISOString()
  );
}
