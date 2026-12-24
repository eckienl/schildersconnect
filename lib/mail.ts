import 'server-only';
import nodemailer from 'nodemailer';
import { mailLayout, mailText } from './mailLayout';
import { COMPANY, SITE_BASE } from './site';

/**
 * E-mail via any SMTP account (e.g. a Gmail address with an app password, later your own domain).
 * Without SMTP settings, mails are only logged, so the site keeps working.
 */
export const MAIL_ENABLED = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter: nodemailer.Transporter | null = null;
function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export async function sendMail(to: string | undefined | null, subject: string, title: string, body: string, cta?: { label: string; url: string }, extra: { reason?: string; unsubscribe?: string } = {}) {
  if (!to) return;
  if (to.endsWith('@schildersconnect.nl') && to.startsWith('demo-')) return; // never mail demo accounts
  if (!MAIL_ENABLED) {
    console.log(`[mail uit] ${to} · ${subject}`);
    return;
  }
  try {
    await getTransporter().sendMail({
      from: process.env.MAIL_FROM || `SchildersConnect <${process.env.SMTP_USER}>`,
      replyTo: COMPANY.email, // the sender is noreply@; an answer still reaches us
      to,
      subject,
      html: mailLayout({ title, body, cta, site: SITE_BASE, company: COMPANY, ...extra }),
      text: mailText(title, body, cta, extra.unsubscribe),
      ...(extra.unsubscribe ? { headers: { 'List-Unsubscribe': `<${extra.unsubscribe}>` } } : {}),
    });
  } catch (e) {
    console.error('[mail fout]', subject, e);
  }
}

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '';
