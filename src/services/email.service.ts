import nodemailer from 'nodemailer';
import { getTransporter } from '../config/email';
import {
  welcomeEmailTemplate,
  resetPasswordEmailTemplate,
  patientCreatedEmailTemplate,
} from '../utils/email-templates';

// ============================================
// SERVICIO DE EMAILS
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: Emails transaccionales con Nodemailer + Ethereal
//
// En NODE_ENV=test no se envían correos (los tests no deben
// depender de la red). En dev se loguea la preview de Ethereal.
// ============================================

function emailFrom(): string {
  return process.env.EMAIL_FROM ?? '"Centro de Rehabilitación Física" <noreply@rehab.local>';
}

function isTestEnv(): boolean {
  return process.env.NODE_ENV === 'test';
}

async function send(
  to: string,
  subject: string,
  html: string,
): Promise<void> {
  const transporter = await getTransporter();
  const info = await transporter.sendMail({ from: emailFrom(), to, subject, html });

  if (process.env.NODE_ENV !== 'production') {
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log('📧 Vista previa del email:', preview);
  }
}

/** Email de bienvenida — llamado desde auth.service.register (fire-and-forget). */
export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  if (isTestEnv()) return;
  await send(to, '¡Bienvenido al Centro de Rehabilitación Física!', welcomeEmailTemplate(name));
}

/** Email de reset de contraseña con token temporal (válido 1 hora). */
export async function sendResetPasswordEmail(
  to: string,
  name: string,
  resetUrl: string,
): Promise<void> {
  if (isTestEnv()) return;
  await send(to, 'Recuperar contraseña', resetPasswordEmailTemplate(name, resetUrl));
}

/** Notificación al registrar un paciente (recurso principal del dominio). */
export async function sendPatientCreatedEmail(
  to: string,
  recipientName: string,
  patientName: string,
): Promise<void> {
  if (isTestEnv()) return;
  await send(
    to,
    `Paciente registrado: ${patientName}`,
    patientCreatedEmailTemplate(recipientName, patientName),
  );
}
