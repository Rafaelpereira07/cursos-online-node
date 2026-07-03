import { type Response, Router } from "express";
import { prisma } from "../../lib/prisma";
import { verifyToken } from "../middlewares/auth.middleware";
import { sendMail } from "../utils";
import { activityReportTemplate } from "../templates/emailTemplates";

const router = Router();

router.post("/actions/report", verifyToken, async (req, res: Response) => {
  const userId = res.locals.user.userId as string;
  const logs = (await prisma.log.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
  })) as { createdAt: Date; action: string; success: boolean; details?: string }[];
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    return res.status(404).json({ message: "Usuário não encontrado." });
  }

  const html = activityReportTemplate(user.name, logs);

  await sendMail(user.email, "Relatório de ações", html);
  return res.json({ message: "Relatório enviado por e-mail." });
});

export default router;
