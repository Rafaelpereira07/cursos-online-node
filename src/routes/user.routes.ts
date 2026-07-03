import bcrypt from "bcrypt";
import { type Request, type Response, Router } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../../lib/prisma";
import { verifyToken } from "../middlewares/auth.middleware";
import { timeWindow } from "../middlewares/time.middleware";
import { formatDate, sendMail } from "../utils";
import { loginSchema, userSchema } from "../validators/user.validator";
import { resetPasswordTemplate } from "../templates/emailTemplates";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET ?? "secret-key";

async function createLog(
  userId: string,
  action: string,
  success: boolean,
  details?: string,
) {
  await prisma.log.create({ data: { userId, action, success, details } });
}

router.post("/", timeWindow, async (req: Request, res: Response) => {
  try {
    const parsed = userSchema.parse(req.body);
    const existingUser = await prisma.user.findUnique({ where: { email: parsed.email } });
    if (existingUser) {
      return res.status(400).json({ message: "Já existe um usuário com esse e-mail." });
    }

    const passwordHash = await bcrypt.hash(parsed.password, 10);
    const user = await prisma.user.create({
      data: { name: parsed.name, email: parsed.email, password: passwordHash },
    });

    await createLog(user.id, "create-user", true, "Usuário cadastrado com sucesso.");
    return res.status(201).json({ id: user.id, name: user.name, email: user.email });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error ? error.message : "Erro ao criar usuário.",
    });
  }
});

router.get("/", verifyToken, async (req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, createdAt: true, lastLogin: true },
  });
  return res.json(users);
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: "Credenciais inválidas." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      await createLog(user.id, "login", false, "Senha incorreta.");
      return res.status(401).json({ message: "Credenciais inválidas." });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "8h",
    });
    const lastLogin = user.lastLogin;

    await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });
    await createLog(user.id, "login", true, "Login realizado com sucesso.");

    const welcomeMessage = lastLogin
      ? `Bem-vindo ${user.name}! Seu último acesso ao sistema foi ${formatDate(lastLogin)}.`
      : `Bem-vindo ${user.name}! Este é o seu primeiro acesso ao sistema.`;

    return res.json({ token, message: welcomeMessage });
  } catch (error) {
    return res
      .status(400)
      .json({ message: error instanceof Error ? error.message : "Erro ao fazer login." });
  }
});

router.post("/password/forgot", async (req: Request, res: Response) => {
  const email = String(req.body.email || "").trim();
  if (!email) {
    return res.status(400).json({ message: "Email é obrigatório." });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(200).json({ message: "Email não cadastrado." });
  }

  const code = Math.random().toString(36).slice(-8).toUpperCase();
  const expires = new Date(Date.now() + 1000 * 60 * 30);

  await prisma.user.update({
    where: { email },
    data: { passwordResetCode: code, passwordResetExpires: expires },
  });

  await sendMail(
    email,
    "Recuperação de senha",
    resetPasswordTemplate(code),
  );

  await createLog(user.id, "forgot-password", true, "Código de recuperação enviado.");
  return res.json({ message: "Código de recuperação enviado por e-mail." });
});

router.post("/password/reset", async (req: Request, res: Response) => {
  const { email, code, password } = req.body as {
    email?: string;
    code?: string;
    password?: string;
  };
  if (!email || !code || !password) {
    return res
      .status(400)
      .json({ message: "Email, código e nova senha são obrigatórios." });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (
    !user ||
    user.passwordResetCode !== code ||
    !user.passwordResetExpires ||
    user.passwordResetExpires < new Date()
  ) {
    return res.status(400).json({ message: "Código inválido ou expirado." });
  }

  const validated = userSchema.safeParse({ name: user.name, email, password });
  if (!validated.success) {
    return res
      .status(400)
      .json({ message: validated.error.errors.map((err) => err.message).join(" ") });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.update({
    where: { email },
    data: { password: passwordHash, passwordResetCode: null, passwordResetExpires: null },
  });

  await createLog(user.id, "reset-password", true, "Senha redefinida com sucesso.");
  return res.json({ message: "Senha redefinida com sucesso." });
});

export default router;
