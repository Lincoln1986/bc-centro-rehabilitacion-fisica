// ============================================
// TEMPLATES DE EMAIL (HTML)
// ============================================
// Dominio: Centro de Rehabilitación Física
// Semana 10: Emails transaccionales con Nodemailer
// ============================================

const BRAND_COLOR = '#0e7490'; // teal — identidad visual del centro
const FOOTER = `© ${new Date().getFullYear()} Centro de Rehabilitación Física`;

function layout(title: string, body: string): string {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${title}</title>
    </head>
    <body style="margin:0;padding:0;background-color:#f4f7f9;font-family:Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td align="center" style="padding:40px 0;">
            <table width="600" cellpadding="0" cellspacing="0"
                   style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
              <tr>
                <td style="background:${BRAND_COLOR};padding:28px;text-align:center;">
                  <h1 style="color:#ffffff;margin:0;font-size:22px;">Centro de Rehabilitación Física</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:32px;">
                  ${body}
                </td>
              </tr>
              <tr>
                <td style="background:#f4f7f9;padding:16px;text-align:center;">
                  <p style="font-size:12px;color:#8899a6;margin:0;">${FOOTER}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

/** Enviado al registrar un nuevo usuario (fire-and-forget). */
export function welcomeEmailTemplate(name: string): string {
  return layout(
    'Bienvenido',
    `
      <p style="font-size:16px;color:#333333;">Hola <strong>${name}</strong>,</p>
      <p style="font-size:16px;color:#555555;line-height:1.6;">
        Tu cuenta en el <strong>Centro de Rehabilitación Física</strong> ha sido creada
        exitosamente. Ya puedes iniciar sesión para gestionar pacientes, terapeutas y
        sesiones de rehabilitación.
      </p>
      <p style="font-size:14px;color:#888888;margin-top:32px;">
        Si no creaste esta cuenta, puedes ignorar este correo.
      </p>
    `,
  );
}

/** Enviado al solicitar la recuperación de contraseña (token temporal, expira en 1 hora). */
export function resetPasswordEmailTemplate(name: string, resetUrl: string): string {
  return layout(
    'Recuperar contraseña',
    `
      <p style="font-size:16px;color:#333333;">Hola <strong>${name}</strong>,</p>
      <p style="font-size:16px;color:#555555;line-height:1.6;">
        Recibimos una solicitud para restablecer tu contraseña.
        Haz clic en el botón a continuación para crear una nueva.
        El enlace expira en <strong>1 hora</strong>.
      </p>
      <div style="text-align:center;margin:32px 0;">
        <a href="${resetUrl}"
           style="background:${BRAND_COLOR};color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:6px;font-size:16px;display:inline-block;">
          Restablecer contraseña
        </a>
      </div>
      <p style="font-size:14px;color:#888888;">
        Si no solicitaste este cambio, ignora este correo. Tu contraseña no cambiará.
      </p>
      <p style="font-size:12px;color:#aaaaaa;word-break:break-all;">
        O copia este enlace: ${resetUrl}
      </p>
    `,
  );
}

/**
 * Notificación al crear el recurso principal del dominio (paciente).
 * Se envía al terapeuta/administrador que registró el paciente.
 */
export function patientCreatedEmailTemplate(
  recipientName: string,
  patientName: string,
): string {
  return layout(
    'Paciente registrado',
    `
      <p style="font-size:16px;color:#333333;">Hola <strong>${recipientName}</strong>,</p>
      <p style="font-size:16px;color:#555555;line-height:1.6;">
        El paciente <strong>${patientName}</strong> fue registrado exitosamente en el
        Centro de Rehabilitación Física.
      </p>
      <p style="font-size:14px;color:#888888;">
        Ya puedes programar sus sesiones de rehabilitación y asignar ejercicios.
      </p>
    `,
  );
}
