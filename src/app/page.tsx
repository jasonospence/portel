"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";

export default function Home() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [status, setStatus] = useState<"idle"|"checking"|"available"|"taken">("idle");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [emailError, setEmailError] = useState<string>("");


  async function checkUsername(u: string) {
    if (!u) { 
      setStatus("idle");
      setErrorMsg("");
      return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(u)) {
      setStatus("idle");
      setErrorMsg("Use 3–20 characters: a–z, 0–9, _");
      return;
    }
  
    try {
      setStatus("checking");
      setErrorMsg("");
      const res = await fetch("/api/username/check", {
        method: "POST",
        body: JSON.stringify({ username: u }),
        headers: { "Content-Type": "application/json" }
      });
      const data = await res.json();
      if (res.ok && data.available) {
        setStatus("available");
        setErrorMsg("");
      } else {
        setStatus("taken");
        setErrorMsg("That username isn’t available.");
      }
    } catch {
      setStatus("idle");
      setErrorMsg("Couldn’t check right now. Try again.");
    }
  }
  

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setEmailError("");
  
    const payload = {
      email,
      username: username || undefined,
      source: typeof window !== "undefined" ? document.referrer || undefined : undefined
    };
  
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  
    setLoading(false);
  
    if (res.ok) {
      setSubmitted(true);
      return;
    }
  
    const data = await res.json().catch(() => ({}));
    const msg = data?.error || "Couldn’t reserve right now. Try again.";
  
    // Route the message: username-related vs email-related
    if (/username/i.test(msg)) {
      setErrorMsg(msg.includes("taken") ? "That username isn’t available." : msg);
      setStatus("taken");
    } else if (/email/i.test(msg)) {
      setEmailError(msg);
    } else {
      // Generic (show under email)
      setEmailError(msg);
    }
  }
  
  const emailValid = /\S+@\S+\.\S+/.test(email);
const ctaDisabled = loading || !emailValid || status === "taken" || !!errorMsg || !!emailError;

  return (
    <>
      <Navbar />

      <main className="container-xl">
        {/* HERO */}
        <section className="grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div>
            <div className="badge mb-4">
              <span className="h-2 w-2 rounded-full bg-[var(--mint)]" />
              New — “More for free” link hub
            </div>

            <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">
              The link in bio <span className="underline decoration-[var(--mint)] decoration-4 underline-offset-8">reimagined</span>.
            </h1>

            <p className="mt-5 max-w-xl text-base text-[var(--muted)] md:text-lg">
              Build a beautiful link hub with analytics that actually help you grow. Unlimited links, themes, embeds, and a tip jar — free.
            </p>

            {!submitted ? (
              <form onSubmit={submit} className="mt-8 space-y-4">
                {/* email + CTA (stack on mobile) */}
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start">
  <div className="sm:max-w-sm w-full">
    <input
      className={`input ${emailError ? "border-red-400 focus:border-red-500" : ""}`}
      type="email"
      placeholder="Email address"
      value={email}
      onChange={(e)=>{ setEmail(e.target.value); setEmailError(""); }}
      required
      aria-invalid={emailError ? "true" : undefined}
      aria-describedby="email-help"
    />
    <div id="email-help" className="min-h-[18px] text-xs sm:text-sm">
      {emailError && <span className="text-red-600">{emailError}</span>}
    </div>
  </div>

  <button
    disabled={ctaDisabled}
    className="inline-flex items-center justify-center rounded-lg bg-[var(--mint)] px-4 py-2 text-sm font-semibold text-black shadow-sm transition hover:opacity-90 active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed"
  >
    {loading ? "Reserving…" : "Reserve a spot"}
  </button>
</div>

                {/* username row */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
  <div className="flex w-full flex-col gap-1 sm:w-auto">
    <div className="flex items-center gap-2">
      <span className="rounded-lg bg-gray-100 px-3 py-3 text-gray-500">portel.to/</span>
      <input
  className={`input ${errorMsg ? "border-red-400 focus:border-red-500" : ""}`}
  placeholder="username (optional)"
  value={username}
  onChange={(e) => {
    const v = e.target.value.toLowerCase();
    setUsername(v);
    clearTimeout((window as any)._uT);
    (window as any)._uT = setTimeout(() => checkUsername(v), 300);
  }}
  onBlur={() => checkUsername(username)}
  inputMode="latin"
  aria-invalid={errorMsg ? "true" : undefined}
  aria-describedby="username-help"
/>
    </div>

    <div id="username-help" className="min-h-[18px] text-xs sm:text-sm">
      {errorMsg ? (
        <span className="text-red-600">{errorMsg}</span>
      ) : status === "checking" ? (
        <span className="text-gray-500">Checking…</span>
      ) : status === "available" ? (
        <span className="text-green-600">Available ✓</span>
      ) : status === "taken" ? (
        <span className="text-red-600">That username isn’t available.</span>
      ) : null}
    </div>
  </div>
</div>


                <p className="text-xs text-gray-500">
                  We’ll email you when Portel launches. No spam. Unsubscribe anytime.
                </p>
              </form>
            ) : (
              <div className="mt-8 card">
                <h3 className="text-xl font-semibold">You're on the list 🎉</h3>
                <p className="mt-2 text-[var(--muted)]">
                  We’ll reach out soon with early access.{` `}
                  {username && <>Your username <b>{username}</b> is reserved.</>}
                </p>
              </div>
            )}
          </div>

          {/* Visual preview */}
          <div className="card md:mx-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white text-2xl font-bold">P</div>
              <div>
                <div className="font-semibold">Portel</div>
                <div className="text-sm text-gray-500">Sleek link hub, smarter analytics</div>
              </div>
            </div>

            <div className="space-y-3">
              <button className="btn w-full rounded-xl border border-gray-200 bg-white py-4">My latest video</button>
              <button className="btn w-full rounded-xl border border-gray-200 bg-white py-4">Shop my presets</button>
              <button className="btn w-full rounded-xl border border-gray-200 bg-white py-4">Spotify playlist</button>
            </div>

            <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
              <b>Free includes:</b> unlimited links, themes, embeds, basic analytics, tip jar.
            </div>
          </div>
        </section>

        {/* FEATURE CARDS (richer detail, responsive) */}
        <section className="grid gap-6 pb-12 md:grid-cols-3">
          <div className="card">
            <h3 className="text-lg font-semibold">More for free</h3>
            <p className="mt-2 text-[var(--muted)]">
              Switch from Linktree without losing features—our free plan is stacked.
            </p>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-gray-700">
              <li>Unlimited links & multiple themes</li>
              <li>Embeds for YouTube, TikTok, Spotify</li>
              <li>Basic analytics (clicks, device, top link)</li>
              <li>Tip jar with Stripe / PayPal</li>
            </ul>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold">Design-first</h3>
            <p className="mt-2 text-[var(--muted)]">
              Minimal, premium, and fast. Your link hub should look like your brand.
            </p>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-gray-700">
              <li>Luxury-minimal default theme</li>
              <li>Clean typography (Inter)</li>
              <li>Auto OG images for sharing</li>
              <li>Accessible and mobile-perfect</li>
            </ul>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold">Pro that pays</h3>
            <p className="mt-2 text-[var(--muted)]">
              Insights that help you grow, not just numbers on a chart.
            </p>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-gray-700">
              <li>Heatmaps & A/B testing</li>
              <li>Conversion tracking to sales</li>
              <li>AI smart link ordering</li>
              <li>Custom domains & white-label</li>
            </ul>
          </div>
        </section>

        <footer className="my-12 flex flex-col items-center justify-between gap-3 border-t border-gray-200 py-8 text-sm text-gray-500 md:flex-row">
          <span>© {new Date().getFullYear()} Portel</span>
          <span className="text-center md:text-right">
            Made for <b>creators</b>, <b>musicians</b>, and <b>small businesses</b>.
          </span>
        </footer>
      </main>
    </>
  );
}