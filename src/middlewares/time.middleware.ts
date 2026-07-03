import { type NextFunction, type Request, type Response } from "express";

export function timeWindow(req: Request, res: Response, next: NextFunction) {
  const now = new Date();
  const hour = now.getHours();

  if (hour < 10 || hour >= 23) {
    return res.status(403).json({ message: "Ação permitida apenas entre 10h e 22h." });
  }

  return next();
}
