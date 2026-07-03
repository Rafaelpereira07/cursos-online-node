import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

export async function sendMail(to: string, subject: string, html: string) {
  await transporter.sendMail({
    from: "no-reply@orderSystema.com",
    to,
    subject,
    html,
  });
}

export function formatDate(date: Date | null | undefined) {
  if (!date) return "Nunca";
  return date.toISOString().replace("T", " ").substring(0, 19);
}
