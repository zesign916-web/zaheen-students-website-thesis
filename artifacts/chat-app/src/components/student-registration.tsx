import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { supabase } from "@/integrations/supabase/client";

type Props = { onSuccess: (user: unknown) => void };
type Tab = "register" | "login" | "forgot";

export function StudentRegistration({ onSuccess }: Props) {
  const [location] = useLocation();
  const [tab, setTab] = useState<Tab>("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const callbackUrl = () => {
    const next = location.toLowerCase() === "/ai" ? "/AI" : "/student-portal";
    return new URL(`/auth/callback?next=${encodeURIComponent(next)}`, window.location.origin).href;
  };

  const verifySignupCode = async () => {
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: verificationCode.trim(),
      type: "signup",
    });
    if (verifyError || !data.user) {
      setError(verifyError?.message || "That verification code could not be verified.");
      return;
    }
    onSuccess({ id: data.user.id, name: name.trim(), email: data.user.email || email.trim().toLowerCase(), phone: phone.trim(), createdAt: data.user.created_at, authProvider: "supabase", isGuest: false });
  };

  const resendSignupCode = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo: callbackUrl() },
      });
      if (resendError) setError(resendError.message);
      else setNotice("A new verification email has been sent.");
    } catch {
      setError("Could not resend the verification email. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const normalizedEmail = email.trim().toLowerCase();
    try {
      if (tab === "register") {
        if (awaitingVerification) {
          await verifySignupCode();
          return;
        }
        if (!phone.trim()) { setError("Phone number is required."); return; }
        if (!accepted) { setError("Please agree to the terms to continue."); return; }
        const { data, error: authError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: callbackUrl(),
            data: { full_name: name.trim(), phone_number: phone.trim() },
          },
        });
        if (authError || !data.user || data.user.identities?.length === 0) {
          const message = authError?.message || "This email is already registered. Please log in instead.";
          setError(/already|registered|exists|user found/i.test(message) ? "This email is already registered. Please log in instead." : message);
          return;
        }
        if (!data.session) {
          setAwaitingVerification(true);
          setNotice("Enter the verification code sent to your email.");
          return;
        }
        onSuccess({ id: data.user.id, name: name.trim(), email: normalizedEmail, phone: phone.trim(), createdAt: data.user.created_at, authProvider: "supabase", isGuest: false });
        return;
      }
      if (tab === "login") {
        const { data, error: authError } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
        if (authError || !data.user) { setError(authError?.message || "Email or password is incorrect."); return; }
        onSuccess({ id: data.user.id, name: String(data.user.user_metadata?.full_name || data.user.email?.split("@")[0] || "Student"), email: data.user.email || normalizedEmail, phone: data.user.user_metadata?.phone_number || null, createdAt: data.user.created_at, authProvider: "supabase", isGuest: false });
        return;
      }
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, { redirectTo: callbackUrl() });
      if (resetError) setError(resetError.message);
      else setNotice("If an account exists for that email, a password reset link has been sent.");
    } catch {
      setError("Account services are unavailable right now. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const changeTab = (next: Tab) => { setTab(next); setAwaitingVerification(false); setVerificationCode(""); setError(""); setNotice(""); };
  return <div className="min-h-screen bg-neutral-50 text-neutral-900"><main className="flex min-h-screen items-center justify-center p-4 sm:p-6"><section className="w-full max-w-xl rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8">
    <header className="mb-5 flex items-center gap-3 border-b border-neutral-200 pb-4"><img src="/zei-mark.png" alt="" className="h-10 w-10 object-contain" /><div><h1 className="text-xl font-semibold">Zaheen Student Account</h1><p className="text-sm text-neutral-500">Register or sign in securely</p></div></header>
    <div className="mb-5 grid grid-cols-3 rounded-xl bg-neutral-100 p-1 text-sm font-semibold" role="tablist" aria-label="Account access">{(["register", "login", "forgot"] as const).map(item => <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => changeTab(item)} className={`rounded-lg px-2 py-2 ${tab === item ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500"}`}>{item === "register" ? "Register" : item === "login" ? "Login" : "Forgot password"}</button>)}</div>
    <form onSubmit={submit} className="flex flex-col gap-4">
      {tab === "register" && !awaitingVerification && <label className="block text-sm font-medium">Full Name *<input required autoComplete="name" value={name} onChange={event => setName(event.target.value)} placeholder="Enter your full name" className="mt-1 block h-11 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-normal" /></label>}
      <label className="block text-sm font-medium">Email Address *<input required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" disabled={awaitingVerification} className="mt-1 block h-11 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-normal disabled:bg-neutral-100" /></label>
      {tab === "register" && !awaitingVerification && <label className="block text-sm font-medium">Phone Number *<input required type="tel" autoComplete="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="Your phone number" className="mt-1 block h-11 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-normal" /></label>}
      {tab !== "forgot" && !(tab === "register" && awaitingVerification) && <label className="block text-sm font-medium">Password *<input required minLength={8} type="password" autoComplete={tab === "register" ? "new-password" : "current-password"} value={password} onChange={event => setPassword(event.target.value)} placeholder={tab === "register" ? "At least 8 characters" : "Enter your password"} className="mt-1 block h-11 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-normal" /></label>}
      {tab === "register" && awaitingVerification && <label className="block text-sm font-medium">Email verification code<input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={verificationCode} onChange={event => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit code" className="mt-1 block h-11 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm font-normal tracking-[0.3em]" /></label>}
      {tab === "register" && !awaitingVerification && <label className="flex items-start gap-2 text-xs leading-5 text-neutral-600"><input required type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} className="mt-1" />I agree to the Terms of Service and Privacy Policy.</label>}
      {error && <div role="alert" className="text-sm text-red-700"><p>{error}</p>{error === "This email is already registered. Please log in instead." && <button type="button" onClick={() => changeTab("login")} className="mt-1 font-semibold underline">Go to login</button>}</div>}
      {notice && <p role="status" className="text-sm text-neutral-600">{notice}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Please wait…" : tab === "register" ? awaitingVerification ? "Verify email" : "Create Account" : tab === "login" ? "Log In" : "Send Reset Link"}</button>
      {tab === "register" && awaitingVerification && <button type="button" disabled={busy} onClick={resendSignupCode} className="text-sm font-medium text-neutral-600 underline disabled:opacity-50">Resend code</button>}
    </form>
    <p className="mt-5 text-center text-sm text-neutral-500"><Link href="/" className="underline">Back to home</Link></p>
  </section></main></div>;
}

export default StudentRegistration;
