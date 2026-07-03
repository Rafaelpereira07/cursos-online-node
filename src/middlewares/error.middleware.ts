import { type NextFunction, type Request, type Response } from "express";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  console.error(err);
  return res.status(500).json({ message: "Erro interno do servidor." });
}
