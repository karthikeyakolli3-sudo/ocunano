import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

let transporter: Transporter | null = null;

export function getTransporter(): Transporter | null {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass }
    });
  }
  return transporter;
}

export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendOrderConfirmation(to: string, orderNumber: string, total: number) {
  const t = getTransporter();
  if (!t) return;
  const from = process.env.EMAIL_FROM || 'Dwaraka Medical Agencies <no-reply@dwarkamedicalagencies.com>';
  // Email is best-effort: a bad/missing SMTP config must never fail checkout or crash the server.
  try {
    await t.sendMail({
      from,
      to,
      subject: `Order ${orderNumber} confirmed — Dwaraka Medical Agencies`,
      text: `Thank you for your order!\n\nOrder number: ${orderNumber}\nTotal: Rs. ${total.toFixed(2)}\n\nWe will process and dispatch your order shortly.\n\n— Dwaraka Medical Agencies`
    });
  } catch (e) {
    console.error(`[email] Failed to send order confirmation to ${to}:`, e instanceof Error ? e.message : e);
  }
}

export async function sendContactMessage(
  name: string,
  email: string,
  subject: string,
  message: string
) {
  const t = getTransporter();
  if (!t) return;
  const recipient = process.env.CONTACT_RECIPIENT || process.env.SMTP_USER;
  if (!recipient) return;
  const from = process.env.EMAIL_FROM || 'Dwaraka Medical Agencies <no-reply@dwarkamedicalagencies.com>';
  // Best-effort: a bad/missing SMTP config must never fail the contact form or crash the server.
  try {
    await t.sendMail({
      from,
      to: recipient,
      replyTo: from,
      subject: `[Website Contact] ${subject} — from ${name}`,
      text: `New contact form submission:\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`
    });
  } catch (e) {
    console.error(`[email] Failed to send contact message from ${from}:`, e instanceof Error ? e.message : e);
  }
}

export async function sendVerificationEmail(to: string, token: string, baseUrl: string) {
  const t = getTransporter();
  if (!t) return;
  const from = process.env.EMAIL_FROM || 'Dwaraka Medical Agencies <no-reply@dwarkamedicalagencies.com>';
  const verifyUrl = `${baseUrl.replace(/\/$/, '')}/verify-email?token=${token}`;
  // Best-effort: a bad/missing SMTP config must never fail registration or crash the server.
  try {
    await t.sendMail({
      from,
      to,
      subject: 'Verify your email — Dwaraka Medical Agencies',
      text: `Welcome to Dwaraka Medical Agencies!\n\nPlease verify your email address by clicking the link below:\n\n${verifyUrl}\n\nThis link expires in 24 hours. If you didn't create this account, you can safely ignore this email.\n\n— Dwaraka Medical Agencies`
    });
  } catch (e) {
    console.error(`[email] Failed to send verification email to ${to}:`, e instanceof Error ? e.message : e);
  }
}

export async function sendPasswordReset(to: string, token: string, baseUrl: string) {
  const t = getTransporter();
  if (!t) return;
  const from = process.env.EMAIL_FROM || 'Dwaraka Medical Agencies <no-reply@dwarkamedicalagencies.com>';
  const resetUrl = `${baseUrl.replace(/\/$/, '')}/reset-password?token=${token}`;
  // Best-effort: a bad/missing SMTP config must never fail the reset flow or crash the server.
  try {
    await t.sendMail({
      from,
      to,
      subject: 'Reset your password — Dwaraka Medical Agencies',
      text: `You requested a password reset for your Dwaraka Medical Agencies account.\n\nReset your password here: ${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, you can safely ignore this email.\n\n— Dwaraka Medical Agencies`
    });
  } catch (e) {
    console.error(`[email] Failed to send password reset to ${to}:`, e instanceof Error ? e.message : e);
  }
}
