import nodemailer from 'nodemailer';

function createTransport() {
  const host = process.env.EMAIL_HOST;
  const port = Number(process.env.EMAIL_PORT || 587);
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!host || !user || !pass) {
    // Missing email configuration: return null so callers can gracefully no-op
    return null;
  }
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendEmail({ to, subject, html, text }) {
  const from = process.env.EMAIL_FROM || 'no-reply@example.com';
  const transporter = createTransport();
  if (!transporter) {
    // Silently no-op with a helpful log to avoid crashing flows that send emails
    console.warn('Email disabled: missing EMAIL_HOST/USER/PASS. Skipping send to', to);
    return { accepted: [], rejected: [to], messageId: undefined, disabled: true };
  }
  return transporter.sendMail({ from, to, subject, html, text });
}


