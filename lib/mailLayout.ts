/**
 * The house style for every e-mail: tables and inline styles, because Outlook and Gmail ignore the rest.
 * Anton and Instrument Sans show in Apple Mail (iPhone, Mac); other apps fall back to Arial.
 */
export type MailCompany = { name: string; address: string; kvk: string; email: string };
export type MailCta = { label: string; url: string };

const HEAD = "Anton,'Arial Narrow',Arial,Helvetica,sans-serif";
const TEXT = "'Instrument Sans',Arial,Helvetica,sans-serif";
const NAVY = '#0e2140', ORANGE = '#f26a1b', BUTTON = '#c84f0e', INK = '#12213b', MUTED = '#5a6478', LINE = '#e2e6ee', BG = '#f4f6fa';

export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Job titles, company names and notes come from users: only plain p, strong and br survive, every other tag is shown as text. */
export const safeBody = (html: string) =>
  html.replace(/<(?!\/?(?:p|strong)>|br\s*\/?>)/gi, '&lt;');

const paragraphs = (html: string) =>
  safeBody(html).replace(/<p>/gi, `<p style="margin:0 0 14px;font-family:${TEXT};font-size:16px;line-height:25px;color:${INK}">`);

/** Plain-text version: better for spam filters and for people who read mail as text. */
export function mailText(title: string, body: string, cta?: MailCta) {
  const text = safeBody(body)
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<\/?(?:p|strong)>/gi, '')
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return `${title}\n\n${text}${cta ? `\n\n${cta.label}: ${cta.url}` : ''}\n\nSchildersConnect, het landelijke platform voor schilderwerk`;
}

export function mailLayout(o: { title: string; body: string; cta?: MailCta; site: string; company: MailCompany; reason?: string }) {
  const { site, company: c } = o;
  const url = o.cta ? escapeHtml(o.cta.url) : '';
  const details = [c.name, c.address, c.kvk && !c.kvk.startsWith('[') ? `KvK ${c.kvk}` : ''].filter((x) => x && !x.startsWith('[')).map(escapeHtml).join(', ');
  const preview = escapeHtml(mailText('', o.body).split('\n\nSchildersConnect,')[0].replace(/\s+/g, ' ').trim().slice(0, 130));
  const link = `color:${MUTED};text-decoration:underline`;
  return `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${escapeHtml(o.title)}</title>
<style>
@font-face{font-family:Anton;src:url(${site}/fonts/anton.woff2) format("woff2");font-weight:400 700}
@font-face{font-family:"Instrument Sans";src:url(${site}/fonts/instrument-sans.woff2) format("woff2");font-weight:400 700}
@media (max-width:480px){.pad{padding-left:22px!important;padding-right:22px!important}.btn,.btn a{display:block!important;text-align:center!important}.btnt{width:100%!important}}
</style></head>
<body style="margin:0;padding:0;background:${BG}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BG}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
<tr><td class="pad" bgcolor="${NAVY}" style="background:${NAVY};padding:26px 36px 24px;border-bottom:5px solid ${ORANGE};border-radius:10px 10px 0 0">
<a href="${site}" style="text-decoration:none;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold"><img src="${site}/img/sc-logo-wit.png?v=3" width="242" alt="SchildersConnect" style="display:block;width:242px;max-width:100%;height:auto;border:0;color:#ffffff"></a></td></tr>
<tr><td class="pad" bgcolor="#ffffff" style="background:#ffffff;padding:36px 36px 22px;border-left:1px solid ${LINE};border-right:1px solid ${LINE}">
<h1 style="margin:0 0 18px;font-family:${HEAD};font-size:30px;line-height:37px;font-weight:700;color:${NAVY}">${escapeHtml(o.title)}</h1>
${paragraphs(o.body)}
${o.cta ? `<table role="presentation" class="btnt" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 14px"><tr><td class="btn" bgcolor="${BUTTON}" style="background:${BUTTON};border-radius:8px"><a href="${url}" style="display:inline-block;padding:15px 26px;font-family:${TEXT};font-size:17px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none">${escapeHtml(o.cta.label)}</a></td></tr></table>
<p style="margin:0 0 14px;font-family:${TEXT};font-size:13px;line-height:19px;color:${MUTED}">Werkt de knop niet? Open dan <a href="${url}" style="${link}">deze link</a>.</p>` : ''}
</td></tr>
<tr><td class="pad" bgcolor="#ffffff" style="background:#ffffff;padding:18px 36px 24px;border:1px solid ${LINE};border-radius:0 0 10px 10px;font-family:${TEXT};font-size:14px;line-height:21px;color:${MUTED}">Vraag? Mail naar <a href="mailto:${escapeHtml(c.email)}" style="${link}">${escapeHtml(c.email)}</a>.</td></tr>
<tr><td class="pad" align="center" style="padding:20px 36px 8px;font-family:${TEXT};font-size:12px;line-height:19px;color:${MUTED}">${o.reason ?? 'Je krijgt deze mail omdat je een account hebt bij SchildersConnect.'}<br>${details}<br><a href="${site}/voorwaarden" style="${link}">Voorwaarden</a> &nbsp; <a href="${site}/privacy" style="${link}">Privacy</a></td></tr>
</table></td></tr></table></body></html>`;
}
