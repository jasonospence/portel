import { NextResponse } from "next/server";
import { supaAdmin } from "@/lib/supabaseAdmin";

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const userOk  = (u?: string) => !u || /^[a-z0-9_]{3,20}$/.test(u);

export async function POST(req: Request) {
  const { email, username, source } = await req.json().catch(() => ({}));

  if (!email || !emailOk(email) || !userOk(username)) {
    return NextResponse.json({ ok:false, error:"Invalid input" }, { status: 400 });
  }

  const supa = supaAdmin();

  // 1) Hard-stop if this email is already on the waitlist
  const { data: existingWait } = await supa
    .from("waitlist")
    .select("email, username")
    .eq("email", email)
    .maybeSingle();

  if (existingWait) {
    // Optional: if you wanted to allow adding a username when previous was null, remove this block
    return NextResponse.json(
      {
        ok: false,
        error:
          existingWait.username
            ? `This email is already registered with username "${existingWait.username}".`
            : "This email is already registered.",
      },
      { status: 409 }
    );
  }

  // 2) If a username is provided, ensure:
  //    a) that username isn't taken
  //    b) this email hasn't already reserved some other username
  if (username) {
    // a) username not taken
    const { data: taken } = await supa
      .from("reserved_usernames")
      .select("username")
      .eq("username", username)
      .maybeSingle();
    if (taken) {
      return NextResponse.json(
        { ok:false, error:"Username taken" },
        { status: 409 }
      );
    }

    // b) same email hasn't reserved a different username
    const { data: emailReserved } = await supa
      .from("reserved_usernames")
      .select("username")
      .eq("email", email)
      .maybeSingle();

    if (emailReserved && emailReserved.username !== username) {
      return NextResponse.json(
        { ok:false, error:`This email already reserved username "${emailReserved.username}".` },
        { status: 409 }
      );
    }
  }

  // 3) Create reservation (if username provided)
  if (username) {
    const { error: rErr } = await supa
      .from("reserved_usernames")
      .insert({ username, email });
    if (rErr) {
      return NextResponse.json({ ok:false, error:rErr.message }, { status: 500 });
    }
  }

  // 4) Insert into waitlist (NO upsert — reject duplicates)
  const { error: wErr } = await supa
    .from("waitlist")
    .insert({ email, username: username ?? null, source: source ?? null });

  if (wErr) {
    // If unique constraint triggers anyway, normalize message
    const msg = /duplicate key/i.test(wErr.message)
      ? "This email is already registered."
      : wErr.message;
    return NextResponse.json({ ok:false, error: msg }, { status: 409 });
  }

  return NextResponse.json({ ok:true });
}