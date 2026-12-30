import { Resend } from "resend";
import { deleteOldNotifications } from "@/lib/notifications";
import { redis } from "@/redis/redis";

// Called by Vercel Cron (see vercel.json). Upstash archives free databases
// after 30 days without traffic, so a write every ~15 days keeps it alive.
// It also deletes old notifications.

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  await deleteOldNotifications();

  try {
    await redis.set("keepalive", new Date().toISOString());
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Redis keep-alive failed:", error);
    await sendFailureAlert(error);
    // A 500 marks the run as failed in Vercel's Cron Jobs tab
    return Response.json({ ok: false }, { status: 500 });
  }
}

async function sendFailureAlert(error: unknown) {
  const to = process.env.ALERT_EMAIL;
  if (!to) {
    console.error("ALERT_EMAIL is not set, skipping keep-alive alert email");
    return;
  }

  try {
    const { error: sendError } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to,
      subject: "AppointMe: Redis keep-alive failed",
      text: [
        "The scheduled Redis keep-alive could not reach Upstash.",
        "Sign-in and sign-up will fail until Redis is reachable again.",
        "",
        `Time: ${new Date().toISOString()}`,
        `Error: ${error instanceof Error ? error.message : String(error)}`,
        "",
        "Check the database in the Upstash console and the UPSTASH_REDIS_* env vars in Vercel.",
      ].join("\n"),
    });
    if (sendError) console.error("Keep-alive alert email failed:", sendError);
  } catch (sendError) {
    console.error("Keep-alive alert email threw:", sendError);
  }
}
