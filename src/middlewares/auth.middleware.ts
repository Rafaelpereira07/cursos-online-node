import dotenv from "dotenv";
import { type NextFunction, type Request, type Response } from "express";
import jwt from "jsonwebtoken";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET ?? "secret-key";

export function verifyToken(req: Request, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token não fornecido." });
  }

  const token = authorization.replace("Bearer ", "");

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    res.locals.user = payload;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Token inválido." });
  }
}
