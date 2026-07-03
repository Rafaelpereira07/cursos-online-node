import dotenv from "dotenv";
import express from "express";
import { prisma } from "../lib/prisma";
import { errorHandler } from "./middlewares/error.middleware";
import courseRoutes from "./routes/course.routes";
import enrollmentRoutes from "./routes/enrollment.routes";
import reportRoutes from "./routes/report.routes";
import userRoutes from "./routes/user.routes";

dotenv.config();

const app = express();
app.use(express.json());
const PORT = 3000;

app.use("/users", userRoutes);
app.use("/courses", courseRoutes);
app.use("/enrollments", enrollmentRoutes);
app.use("/reports", reportRoutes);

app.use(errorHandler);

app.listen(PORT, async () => {
  await prisma.$connect();
  console.log(`Rodando em  http://localhost:${PORT}`);
});
