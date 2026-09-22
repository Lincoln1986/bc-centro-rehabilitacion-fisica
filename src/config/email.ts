import nodemailer from 'nodemailer';

// ============================================
// CONFIGURACIÓN DE EMAIL (Nodemailer)
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: Emails transaccionales
//
// - dev/test: usa Ethereal (cuentas de prueba, no envía correo real)
//   y loguea la preview URL en consola.
// - production: usa SMTP real configurado por variables de entorno.
// ============================================

let transporter: nodemailer.Transporter | null = null;

export async function getTransporter(): Promise<nodemailer.Transporter> {
  if (transporter) return transporter;

  const smtpHost = process.env.SMTP_HOST;
  const isProduction = process.env.NODE_ENV === 'production';

  // Fuera de producción (o sin SMTP configurado) → Ethereal
  if (!isProduction || !smtpHost) {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
    console.log('📧 Ethereal configurado:', testAccount.user);
    return transporter;
  }

  // Producción → SMTP real
  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth:
      process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });

  return transporter;
}
