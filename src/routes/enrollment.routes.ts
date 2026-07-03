import { type Request, type Response, Router } from "express";
import { prisma } from "../../lib/prisma";
import { verifyToken } from "../middlewares/auth.middleware";

const router = Router();

router.post("/", verifyToken, async (req: Request, res: Response) => {
  const userId = res.locals.user.userId as string;
  const { courseId } = req.body as { courseId?: string };
  if (!courseId) {
    return res.status(400).json({ message: "courseId é obrigatório." });
  }

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || course.deleted) {
    return res.status(404).json({ message: "Curso não encontrado." });
  }

  const enrollment = await prisma.$transaction(async () => {
    const result = await prisma.enrollment.create({ data: { userId, courseId } });
    await prisma.log.create({
      data: {
        userId,
        action: "enroll-course",
        success: true,
        details: `Matrícula no curso ${course.title}`,
      },
    });
    return result;
  });

  return res.status(201).json(enrollment);
});

router.get("/", verifyToken, async (req: Request, res: Response) => {
  const userId = res.locals.user.userId as string;
  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    include: { course: true },
  });
  return res.json(enrollments);
});

export default router;
