/**
 * The house style for every e-mail: tables and inline styles, because Outlook and Gmail ignore the rest.
 * Anton and Instrument Sans show in Apple Mail (iPhone, Mac); other apps fall back to Arial.
 */
export type MailCompany = { name: string; address: string; kvk: string; email: string };
export type MailCta = { label: string; url: string };

// Avenir Next Condensed is on every iPhone and Mac: close to Anton where an app (Outlook) refuses our own fonts.
const HEAD = "Anton,'Avenir Next Condensed','Arial Narrow',Arial,Helvetica,sans-serif";
const TEXT = "'Instrument Sans','Avenir Next','Segoe UI',Arial,Helvetica,sans-serif";
const NAVY = '#0e2140', BUTTON = '#c84f0e', INK = '#12213b', MUTED = '#5a6478', LINE = '#98a1b3', BG = '#ffffff';
/** Outlook and Gmail recolour backgrounds in dark mode, but leave a "gradient" alone. So the button stays orange. */
const LOCK = (c: string) => `background-color:${c};background-image:linear-gradient(${c},${c})`;

export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Job titles, company names and notes come from users: only plain p, strong and br survive, every other tag is shown as text. */
export const safeBody = (html: string) =>
  html.replace(/<(?!\/?(?:p|strong)>|br\s*\/?>)/gi, '&lt;');

const paragraphs = (html: string) =>
  safeBody(html).replace(/<p>/gi, `<p class="t" style="margin:0 0 14px;font-family:${TEXT};font-size:17px;line-height:26px;color:${INK}">`);

/** Plain-text version: better for spam filters and for people who read mail as text. */
export function mailText(title: string, body: string, cta?: MailCta, unsubscribe?: string) {
  const text = safeBody(body)
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<\/?(?:p|strong)>/gi, '')
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return `${title}\n\n${text}${cta ? `\n\n${cta.label}: ${cta.url}` : ''}${unsubscribe ? `\n\nAfmelden: ${unsubscribe}` : ''}\n\nSchildersConnect, het landelijke platform voor schilderwerk`;
}

export function mailLayout(o: { title: string; body: string; cta?: MailCta; site: string; company: MailCompany; reason?: string; unsubscribe?: string }) {
  const { site, company: c } = o;
  const url = o.cta ? escapeHtml(o.cta.url) : '';
  const details = [c.name, c.address, c.kvk && !c.kvk.startsWith('[') ? `KvK ${c.kvk}` : ''].filter((x) => x && !x.startsWith('[')).map(escapeHtml).join(', ');
  const preview = escapeHtml(mailText('', o.body).split('\n\nSchildersConnect,')[0].replace(/\s+/g, ' ').trim().slice(0, 130));
  const link = `color:${MUTED};text-decoration:underline`;
  return `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${escapeHtml(o.title)}</title>
<style>
:root{color-scheme:light dark}
@font-face{font-family:Anton;src:url(${site}/fonts/anton.woff2) format("woff2");font-weight:400 900}
@font-face{font-family:"Instrument Sans";src:url(${site}/fonts/instrument-sans.woff2) format("woff2");font-weight:400 700}
@media (max-width:480px){.pad{padding-left:22px!important;padding-right:22px!important}.btn,.btn a{display:block!important;text-align:center!important}.btnt{width:100%!important}.h{font-size:34px!important;line-height:40px!important}}
@media (prefers-color-scheme:dark){.bg{background-color:#0b1426!important}.h,.t{color:#ffffff!important}.m,.m a{color:#aebad0!important}}
[data-ogsc] .h,[data-ogsc] .t{color:#ffffff!important}[data-ogsc] .m,[data-ogsc] .m a{color:#aebad0!important}[data-ogsb] .bg{background-color:#0b1426!important}
</style></head>
<body class="bg" style="margin:0;padding:0;background-color:${BG}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preview}</div>
<table role="presentation" class="bg" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BG}"><tr><td align="center" style="padding:16px 12px 24px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
<tr><td style="${LOCK(NAVY)};border-radius:12px;line-height:0;font-size:0"><a href="${site}" style="text-decoration:none;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:24px;line-height:60px;font-weight:bold"><img src="${site}/img/mail-kop.jpg" width="600" alt="SchildersConnect" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:12px"></a></td></tr>
<tr><td class="pad" style="padding:32px 36px 16px">
<h1 class="h" style="margin:0 0 16px;font-family:${HEAD};font-size:38px;line-height:45px;font-weight:800;color:${NAVY}">${escapeHtml(o.title)}</h1>
${paragraphs(o.body)}
${o.cta ? `<table role="presentation" class="btnt" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 16px"><tr><td class="btn" style="${LOCK(BUTTON)};border-radius:10px"><a href="${url}" style="display:inline-block;padding:17px 30px;font-family:${TEXT};font-size:18px;line-height:22px;font-weight:700;color:#ffffff;text-decoration:none">${escapeHtml(o.cta.label)}</a></td></tr></table>
<p class="m" style="margin:0 0 8px;font-family:${TEXT};font-size:14px;line-height:21px;color:${MUTED}">Werkt de knop niet? Open dan <a href="${url}" style="${link}">deze link</a>.</p>` : ''}
</td></tr>
<tr><td class="pad" style="padding:0 36px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid ${LINE};font-size:0;line-height:0">&nbsp;</td></tr></table></td></tr>
<tr><td class="pad m" style="padding:14px 36px 8px;font-family:${TEXT};font-size:13px;line-height:21px;color:${MUTED}">Vraag? Mail naar <a href="mailto:${escapeHtml(c.email)}" style="${link}">${escapeHtml(c.email)}</a>.<br>${o.reason ?? 'Je krijgt deze mail omdat je een account hebt bij SchildersConnect.'}<br>${details}<br><a href="${site}/voorwaarden" style="${link}">Voorwaarden</a> &nbsp; <a href="${site}/privacy" style="${link}">Privacy</a>${o.unsubscribe ? ` &nbsp; <a href="${escapeHtml(o.unsubscribe)}" style="${link}">Afmelden</a>` : ''}</td></tr>
</table></td></tr></table></body></html>`;
}
