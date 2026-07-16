import { Router } from "express";
import { findVoucherByFlightAndDate, getAllVouchers, insertVoucher } from "../db";
import { ConflictError } from "../errors";
import { generateRandomSeats } from "../seatGenerator";
import { CheckResponseBody, GenerateResponseBody } from "../types";
import { parseCheckRequest, parseGenerateRequest } from "../validation";

export const vouchersRouter = Router();

vouchersRouter.get("/vouchers", (_req, res) => {
  res.json({ vouchers: getAllVouchers() });
});

vouchersRouter.post("/check", (req, res) => {
  const { flightNumber, date } = parseCheckRequest(req.body);
  const existing = findVoucherByFlightAndDate(flightNumber, date);

  const body: CheckResponseBody = { exists: Boolean(existing) };
  res.json(body);
});

vouchersRouter.post("/generate", (req, res) => {
  const { name, id, flightNumber, date, aircraft } = parseGenerateRequest(req.body);

  const existing = findVoucherByFlightAndDate(flightNumber, date);
  if (existing) {
    throw new ConflictError(
      `Vouchers have already been generated for flight ${flightNumber} on ${date}.`
    );
  }

  const [seat1, seat2, seat3] = generateRandomSeats(aircraft);

  try {
    insertVoucher({
      crewName: name,
      crewId: id,
      flightNumber,
      flightDate: date,
      aircraftType: aircraft,
      seat1,
      seat2,
      seat3,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes("UNIQUE constraint failed")) {
      throw new ConflictError(
        `Vouchers have already been generated for flight ${flightNumber} on ${date}.`
      );
    }
    throw err;
  }

  const body: GenerateResponseBody = { success: true, seats: [seat1, seat2, seat3] };
  res.status(201).json(body);
});
