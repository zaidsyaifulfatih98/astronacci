import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import { ApiError } from "./errors";
import { vouchersRouter } from "./routes/vouchers";
import { ApiErrorBody } from "./types";

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

app.use("/api", vouchersRouter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use((req, res) => {
  const body: ApiErrorBody = {
    error: { code: "NOT_FOUND", message: `Route ${req.method} ${req.path} not found.` },
  };
  res.status(404).json(body);
});


app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ApiError) {
    const body: ApiErrorBody = { error: { code: err.code, message: err.message } };
    res.status(err.status).json(body);
    return;
  }

  console.error(err);
  const body: ApiErrorBody = {
    error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." },
  };
  res.status(500).json(body);
});

app.listen(PORT, () => {
  console.log(`Voucher backend listening on http://localhost:${PORT}`);
});
