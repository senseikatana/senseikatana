/**
 * Email gateway function (Autobase layout: backend/functions/send-email/).
 *
 * Sends email through the Automo Build email gateway. The frontend never talks to
 * Postal or any email provider directly and this app never holds email keys —
 * the gateway authenticates with the project-scoped AUTOMO_BUILD_EMAIL_KEY and sends
 * from the platform's mail.automo.build domain.
 *
 * Example frontend call:
 *   import { db } from "@/integrations/autobase/client";
 *
 *   const { data, error } = await db.functions.invoke("send-email", {
 *     body: {
 *       to: "someone@example.com",
 *       subject: "Welcome!",
 *       html: "<p>Hello there.</p>",
 *       replyTo: visitorEmail,
 *       purpose: "contact",
 *     },
 *   });
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const AUTOMO_BUILD_EMAIL_URL = Deno.env.get("AUTOMO_BUILD_EMAIL_URL");
const AUTOMO_BUILD_EMAIL_KEY = Deno.env.get("AUTOMO_BUILD_EMAIL_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const json = (body: Record<string, unknown>, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    if (!AUTOMO_BUILD_EMAIL_URL || !AUTOMO_BUILD_EMAIL_KEY) {
      return json({ error: "Email gateway not configured" }, 500);
    }

    const body = await req.json();

    // Every visitor may trigger a send (contact forms are public by design,
    // and the gateway rate-limits per project). For sends that must NOT be
    // public — internal notifications, order events — extend this function
    // with the app's own auth check before forwarding.
    const payload = {
      to: body?.to,
      subject: body?.subject,
      html: body?.html,
      text: body?.text,
      replyTo: body?.replyTo,
      from: body?.from,
      purpose: body?.purpose,
    };

    if (!payload.to || !payload.subject) {
      return json({ error: "to and subject are required" }, 400);
    }

    // Forward only the fields the gateway accepts. The key never leaves this
    // function: it rides the Authorization header to the gateway and is never
    // echoed back to the browser.
    const res = await fetch(AUTOMO_BUILD_EMAIL_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AUTOMO_BUILD_EMAIL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return json({ error: data.error || "Email request failed", id: data.id }, res.status);
    }

    return json({ id: data.id, status: data.status });
  } catch (_err) {
    return json({ error: "Something went wrong" }, 500);
  }
});
