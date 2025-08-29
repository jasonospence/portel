import { NextResponse } from "next/server";
import { supaAdmin } from "@/lib/supabaseAdmin";

const isValid = (u: string) => /^[a-z0-9_]{3,20}$/.test(u);

export async function POST(req: Request) {
  const { username } = await req.json().catch(() => ({}));
  if (!username || !isValid(username)) {
    return NextResponse.json({ ok: false, error: "Invalid username", available: false }, { status: 400 });
  }
  const supa = supaAdmin();

  const [{ data: r1 }, { data: r2 }] = await Promise.all([
    supa.from("reserved_usernames").select("username").eq("username", username).maybeSingle(),
    supa.from("waitlist").select("username").eq("username", username).maybeSingle(),
  ]);

  const available = !r1 && !r2;
  return NextResponse.json({ ok: true, available });
}
