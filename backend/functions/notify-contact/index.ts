/**
 * notify-contact — emails the site owner when a contact message is stored.
 *
 * Called by the portfolio contact form right after the message row is saved.
 * The recipient, subject and template are fixed here so the public form can
 * never be used to send arbitrary mail: the visitor only supplies the fields.
 * A failure is reported to the caller but never affects the visitor's success
 * screen — the message is already persisted.
 */

const EMAIL_ENDPOINT = Deno.env.get('AUTOMO_BUILD_EMAIL_URL');
const EMAIL_KEY = Deno.env.get('AUTOMO_BUILD_EMAIL_KEY');
const OWNER_EMAIL =
  Deno.env.get('CONTACT_NOTIFICATION_EMAIL') ?? 'contacto.sergiojurado@protonmail.com';
const INBOX_URL =
  Deno.env.get('CONTACT_INBOX_URL') ??
  'https://app.automo.build/w/senseikatana-s-workspace-e62y72/projects/aed63446-cefc-406f-a8c7-8a347fff2209/builder';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => HTML_ENTITIES[character] ?? character);
}

function oneLine(value: string) {
  const clean = Array.from(value, (character) => {
    const code = character.charCodeAt(0);
    return code <= 0x1f || code === 0x7f ? ' ' : character;
  }).join('');
  return clean.replace(/\s+/g, ' ').trim();
}

function buildEmail(name: string, email: string, message: string) {
  const safeName = escapeHtml(oneLine(name));
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message);
  const received = new Date().toUTCString();
  const subject = `New message from ${oneLine(name).slice(0, 60)} — portfolio`;
  const replyHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
    `Re: your message to Sergio Jurado`,
  )}`;

  const text = [
    `New message from ${oneLine(name)}`,
    '',
    `Name: ${oneLine(name)}`,
    `Email: ${email}`,
    `Received: ${received}`,
    '',
    message,
    '',
    `Reply: ${replyHref}`,
    `Open the inbox: ${INBOX_URL}`,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f4f1ea;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#221d17;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e4ddd0;border-radius:10px;overflow:hidden;">
      <div style="height:4px;background:#b45309;"></div>
      <div style="padding:28px 28px 0;">
        <p style="margin:0 0 10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#b45309;">// new portfolio message</p>
        <h1 style="margin:0;font-size:22px;line-height:1.3;color:#221d17;">New message from ${safeName}</h1>
        <p style="margin:6px 0 0;font-size:12px;color:#7a6f60;">${received}</p>
      </div>

      <div style="padding:20px 28px 0;">
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#7a6f60;">Name</p>
        <p style="margin:0 0 14px;font-size:14px;color:#221d17;">${safeName}</p>
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#7a6f60;">Email</p>
        <p style="margin:0;font-size:14px;"><a href="mailto:${safeEmail}" style="color:#b45309;text-decoration:underline;">${safeEmail}</a></p>
      </div>

      <div style="margin:20px 28px 0;padding:16px 18px;background:#faf8f4;border-left:3px solid #b45309;border-radius:4px;font-size:14px;line-height:1.65;color:#221d17;white-space:pre-wrap;">${safeMessage}</div>

      <div style="padding:22px 28px 28px;">
        <a href="${replyHref}" style="display:inline-block;background:#b45309;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:10px 16px;border-radius:999px;">Reply to ${safeName}</a>
        <a href="${INBOX_URL}" style="display:inline-block;margin-left:10px;color:#221d17;text-decoration:underline;font-size:13px;padding:10px 4px;">Open the inbox</a>
      </div>

      <div style="padding:14px 28px;border-top:1px solid #e4ddd0;font-size:11px;color:#7a6f60;">
        Sent automatically from the contact form on your portfolio.
      </div>
    </div>
  </body>
</html>`;

  return { subject, html, text };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const body = await req.json().catch(() => null);
    const name = oneLine(String(body?.name ?? '')).slice(0, 120);
    const email = oneLine(String(body?.email ?? '')).slice(0, 254);
    const message = String(body?.message ?? '')
      .trim()
      .slice(0, 4000);

    if (name.length < 2 || !EMAIL_PATTERN.test(email) || message.length < 20) {
      return json({ error: 'Invalid message' }, 400);
    }

    if (!EMAIL_ENDPOINT || !EMAIL_KEY) {
      console.error('notify-contact: email gateway is not configured');
      return json({ error: 'Email is not configured' }, 500);
    }

    const { subject, html, text } = buildEmail(name, email, message);

    const response = await fetch(EMAIL_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${EMAIL_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: OWNER_EMAIL,
        subject,
        html,
        text,
        replyTo: email,
        purpose: 'transactional',
      }),
    });

    if (!response.ok) {
      console.error('notify-contact: gateway responded', response.status);
      return json({ error: 'Email request failed' }, 502);
    }

    return json({ ok: true });
  } catch (error) {
    console.error(
      'notify-contact failed:',
      error instanceof Error ? error.message : 'unknown error',
    );
    return json({ error: 'Something went wrong' }, 500);
  }
});
