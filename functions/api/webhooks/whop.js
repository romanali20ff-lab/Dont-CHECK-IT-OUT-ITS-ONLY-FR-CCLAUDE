import { createClient } from "@supabase/supabase-js";

function supabase(env) {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function onRequestPost({ request, env }) {
  const db = supabase(env);
  const body = await request.json().catch(() => ({}));
  const { event, data } = body;

  try {
    if (event === "membership.went_valid" || event === "membership.created") {
      const metadata = data?.metadata ?? {};
      const userId    = data?.discord_user_id ?? data?.user_id ?? metadata?.user_id;
      const whopId    = data?.user_id ?? data?.whop_user_id;

      if (userId) {
        await db.from("profiles").update({ is_pro: true, whop_user_id: whopId }).eq("discord_id", userId);
      } else if (whopId) {
        await db.from("profiles").update({ is_pro: true, whop_user_id: whopId }).eq("whop_user_id", whopId);
      }
    } else if (event === "membership.went_invalid" || event === "membership.expired") {
      const metadata = data?.metadata ?? {};
      const userId    = data?.discord_user_id ?? data?.user_id ?? metadata?.user_id;
      const whopId    = data?.user_id;

      if (userId) {
        await db.from("profiles").update({ is_pro: false }).eq("discord_id", userId);
      } else if (whopId) {
        await db.from("profiles").update({ is_pro: false }).eq("whop_user_id", whopId);
      }
    }
  } catch {}

  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" },
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
