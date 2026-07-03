import { type Request, type Response, Router } from "express";
import { prisma } from "../../lib/prisma";
import { verifyToken } from "../middlewares/auth.middleware";
import { timeWindow } from "../middlewares/time.middleware";
import { createCourseSchema } from "../validators/course.validator";

const router = Router();

router.post("/", verifyToken, timeWindow, async (req: Request, res: Response) => {
  try {
    const parsed = createCourseSchema.parse(req.body);
    const course = await prisma.course.create({ data: parsed });
    return res.status(201).json(course);
  } catch (error) {
    return res
      .status(400)
      .json({ message: error instanceof Error ? error.message : "Erro ao criar curso." });
  }
});

router.get("/", async (req: Request, res: Response) => {
  const courses = await prisma.course.findMany({ where: { deleted: false } });
  return res.json(courses);
});

router.delete(
  "/:courseId",
  verifyToken,
  timeWindow,
  async (req: Request, res: Response) => {
    const { courseId } = req.params;
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course || course.deleted) {
      return res.status(404).json({ message: "Curso não encontrado." });
    }

    await prisma.course.update({
      where: { id: courseId },
      data: { deleted: true, deletedAt: new Date() },
    });
    return res.json({ message: "Curso removido com sucesso (soft delete)." });
  },
);

export default router;
